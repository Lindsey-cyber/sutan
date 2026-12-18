"""Bake the reading nook for the web: lighting is baked into textures (Cycles), then the scene is
exported as one GLB that three.js shows unlit. Things that must move or refract in the browser
(window glass + rain, whisky glass, lamp shade glow, the city outside) are exported plain or not at
all and are rebuilt in the web viewer.

Run:  blender -b --python-use-system-env --factory-startup -P bake_web.py -- \
          --out OUT --assets ASSETS --work WORK [--bake_samples 96] [--room_res 4096] [--quick]
Writes OUT/nook_web.glb (uncompressed; compress it with gltf-transform afterwards).
"""
import os, time
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "nook.py")).read().split("# ------------------------------------------------------------------ shots")[0]
import sys
# scene without the heavy parts the web rebuilds itself
sys.argv += ["--beads", "0", "--drops", "0", "--runs", "0", "--cond", "0", "--buildings", "0"]
exec(src)

SAMPLES = int(A.get("bake_samples", "96"))
ROOM_RES = int(A.get("room_res", "4096"))
OUT = A["out"]
sc = bpy.context.scene
sc.cycles.samples = 8 if QUICK else SAMPLES
sc.cycles.use_adaptive_sampling = False
sc.cycles.use_denoising = False
sc.render.bake.margin = 8
sc.render.bake.target = "IMAGE_TEXTURES"

# ------------------------------------------------------------------ what goes where
hide = ["Haze", "RainDrops", "Condensation", "WaterRing", "WaterFilm", "Bulb", "Slab"]
for o in sc.objects:
    if o.name in hide or o.name.startswith(("SL", "Car", "Bldg", "BuildingProto", "Sphere")):
        o.hide_render = True

def objs(*prefixes):
    return [o for o in sc.objects if o.type in ("MESH", "CURVE") and not o.hide_render
            and any(o.name == p or o.name.startswith(p + ".") or (p.endswith("*") and o.name.startswith(p[:-1])) for p in prefixes)]

chair_mesh = [o for o in chair.children_recursive if o.type == "MESH"]
table_mesh = [o for o in table.children_recursive if o.type == "MESH"]
plant_parts = [o for o in plant.children_recursive if o.type == "MESH"]
plant_leaves = [o for o in plant_parts if "leaves" in o.name]
plant_solid = [o for o in plant_parts if o not in plant_leaves]
frame_mesh = [o for o in frame.children_recursive if o.type == "MESH"]

GROUPS = [
    ("Room", objs("Floor", "Ceiling", "WallLeft", "WallRight", "WallBack", "WinWallL", "WinWallR", "WinWallTop",
                  "WainBoard", "WainCap", "WainBase", "PanelT*", "PanelB*", "PanelF*", "PanelK*", "SkirtWin", "SkirtRight"), ROOM_RES),
    ("WindowFrame", objs("Mullion*", "Transom*", "TopBar*", "Ledge", "Spandrel"), 1024),
    ("Rug", objs("Rug"), 1024),
    ("Chair", chair_mesh, 2048),
    ("Table", table_mesh, 1024),
    ("Blanket", objs("Blanket"), 1024),
    ("LampBody", objs("LampBase", "LampFoot", "LampStem", "Socket", "ShadeRing", "ShadeRing2"), 512),
    ("Book", objs("Cover*", "PageBlock*", "Spine"), 512),
    ("Cord", objs("Cord"), 256),
    ("PlantPot", plant_solid, 1024),
    ("Frame", frame_mesh, 512),
]
if QUICK:
    GROUPS = [(n, o, min(r, 256)) for n, o, r in GROUPS]

dg = bpy.context.evaluated_depsgraph_get()

def baked_copy(name, sources):
    """One mesh, in world space, modifiers applied, keeping the source materials."""
    parts = []
    for o in sources:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=False, depsgraph=dg)
        me.transform(o.matrix_world)
        p = bpy.data.objects.new(name + "_part", me)
        sc.collection.objects.link(p)
        parts.append(p)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    # fresh, non-overlapping UVs for the bake
    me = ob.data
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name="bake")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob

t0 = time.time()
BAKED = []
for name, sources, res in GROUPS:
    if not sources:
        log("bake group empty:", name)
        continue
    ob = baked_copy(name, sources)
    for s in sources:
        s.hide_render = True
    BAKED.append((ob, res))
log("prepared %d bake objects in %.1fs" % (len(BAKED), time.time() - t0))

# ------------------------------------------------------------------ denoise helper (OIDN through the compositor)
dn = bpy.data.scenes.new("Denoise")
dn.render.engine = "CYCLES"; dn.cycles.samples = 1; dn.cycles.device = "CPU"
cam_d = bpy.data.objects.new("dncam", bpy.data.cameras.new("dncam")); dn.collection.objects.link(cam_d); dn.camera = cam_d
dn.view_settings.view_transform = "Standard"; dn.view_settings.look = "None"
dn.view_settings.exposure = -1.0          # store baked*0.5 so lamp-lit areas (up to 2.0) do not clip
dn.render.image_settings.file_format = "JPEG"; dn.render.image_settings.quality = 92
dn.use_nodes = True
dnt = dn.node_tree; dnt.nodes.clear()
n_img = dnt.nodes.new("CompositorNodeImage"); n_alb = dnt.nodes.new("CompositorNodeImage")
n_dn = dnt.nodes.new("CompositorNodeDenoise"); n_dn.use_hdr = True
try: n_dn.prefilter = "ACCURATE"
except Exception: pass
n_out = dnt.nodes.new("CompositorNodeComposite")
dnt.links.new(n_img.outputs["Image"], n_dn.inputs["Image"])
dnt.links.new(n_alb.outputs["Image"], n_dn.inputs["Albedo"])
dnt.links.new(n_dn.outputs["Image"], n_out.inputs["Image"])

def set_target(ob, img):
    for slot in ob.material_slots:
        m = slot.material
        if not m or not m.use_nodes:
            continue
        nt = m.node_tree
        n = nt.nodes.get("BAKE_TARGET") or nt.nodes.new("ShaderNodeTexImage")
        n.name = "BAKE_TARGET"; n.image = img
        nt.nodes.active = n

texdir = os.path.join(OUT, "web_tex"); os.makedirs(texdir, exist_ok=True)
bk = sc.render.bake
for ob, res in BAKED:
    t = time.time()
    m_users = {s.material.name for s in ob.material_slots if s.material}
    light_img = bpy.data.images.new(ob.name + "_light", res, res, float_buffer=True)
    alb_img = bpy.data.images.new(ob.name + "_alb", res, res, float_buffer=True)
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    # albedo (1 sample is enough) -> helps the denoiser keep texture detail
    set_target(ob, alb_img)
    bk.use_pass_direct = False; bk.use_pass_indirect = False; bk.use_pass_color = True
    s_keep = sc.cycles.samples; sc.cycles.samples = 1
    bpy.ops.object.bake(type="DIFFUSE")
    sc.cycles.samples = s_keep
    # full view-independent appearance: diffuse (+translucency) lit directly and indirectly, plus emission
    set_target(ob, light_img)
    bk.use_pass_direct = True; bk.use_pass_indirect = True
    bk.use_pass_diffuse = True; bk.use_pass_glossy = False; bk.use_pass_transmission = False; bk.use_pass_emit = True
    bpy.ops.object.bake(type="COMBINED")
    # denoise and save as an sRGB JPEG holding baked*0.5
    n_img.image = light_img; n_alb.image = alb_img
    dn.render.resolution_x = dn.render.resolution_y = res; dn.render.resolution_percentage = 100
    path = os.path.join(texdir, ob.name + ".jpg")
    dn.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=dn.name)
    # swap the object's materials for one texture: the web shows it unlit
    final = bpy.data.images.load(path)
    mat = bpy.data.materials.new("BAKE_" + ob.name); mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    tx = mat.node_tree.nodes.new("ShaderNodeTexImage"); tx.image = final
    mat.node_tree.links.new(tx.outputs["Color"], b.inputs["Base Color"])
    ob.data.materials.clear(); ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.material_index = 0
    log("baked %-12s %5d px  %d mats  %.1fs" % (ob.name, res, len(m_users), time.time() - t))

# ------------------------------------------------------------------ markers the viewer reads
def marker(name, loc):
    e = bpy.data.objects.new(name, None); e.location = loc; sc.collection.objects.link(e); return e
marker("M_Lamp", lamp_light.location)
marker("M_CamMid", (-1.95, -3.85, 1.2)); marker("M_CamMidTarget", (0.05, -0.45, 0.82))
marker("M_Glass", GL)
marker("M_Window", ((WIN_X0 + WIN_X1) / 2, GLASS_Y, (WIN_Z0 + WIN_Z1) / 2))
marker("M_WindowSize", (WIN_X1 - WIN_X0, 0, WIN_Z1 - WIN_Z0))

# ------------------------------------------------------------------ export
live = ["Glass", "Shade", "Tumbler", "Whisky", "Ice"]
bpy.ops.object.select_all(action="DESELECT")
for ob, _ in BAKED:
    ob.select_set(True)
for n in live:
    o = bpy.data.objects.get(n)
    if o:
        o.hide_render = False; o.select_set(True)
for o in plant_leaves:
    o.select_set(True)
for o in sc.objects:
    if o.name.startswith("M_"):
        o.select_set(True)
glb = os.path.join(OUT, "nook_web.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=True, export_apply=True,
                          export_image_format="JPEG", export_extras=False, export_lights=False, export_cameras=False)
log("exported", glb, "%.1f MB" % (os.path.getsize(glb) / 1e6), "total %.1fs" % (time.time() - T0))
