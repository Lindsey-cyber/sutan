"""Reading nook, late night, rain.  StoryDate render test.

Run:  blender -b --python-use-system-env --factory-startup -P nook.py -- \
          --out OUT --assets ASSETS --work WORK [--shot mid,close,macro] [--res 960x540]
          [--samples 128] [--engine cycles|workbench] [--border x0,x1,y0,y1]

Room axes: floor z=0, window wall at y=0 (outside is +y), room is y<0.
"""
import math, random
from mathutils import Vector, Euler
from lib_sd import *

SHOTS = A.get("shot", "mid").split(",")
RES = tuple(int(v) for v in A.get("res", "960x540").split("x"))
SAMPLES = int(A.get("samples", "128"))
ENGINE = A.get("engine", "cycles")
BORDER = tuple(float(v) for v in A["border"].split(",")) if A.get("border") else None
SEED = 7
rnd = random.Random(SEED)
D = math.radians

sc = reset()
if ENGINE == "workbench":
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.light = "STUDIO"
    sc.display.shading.color_type = "MATERIAL"
    sc.display.shading.show_shadows = True
else:
    cycles(max_samples=SAMPLES, min_samples=min(24, SAMPLES))
    sc.cycles.volume_step_rate = 4.0
    # glass + condensation bead + ice + liquid stacks many transmission events; 8 total turns them black
    sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 20; sc.cycles.transparent_max_bounces = 24
    sc.cycles.glossy_bounces = 12
    if A.get("bvh2"):   # Embree (CPU) occasionally segfaults while uploading geometry; Cycles' own BVH avoids it
        sc.cycles.debug_bvh_layout = "BVH2"
look("AgX - Base Contrast", exposure=float(A.get("exposure", "0.6")))

# ------------------------------------------------------------------ dimensions
ROOM_X0, ROOM_X1 = -2.6, 2.4      # side walls
ROOM_Y0 = -5.0                    # back wall (behind camera)
CEIL = 2.85
WIN_X0, WIN_X1 = -2.0, 1.7        # window opening
WIN_Z0, WIN_Z1 = 0.0, 2.62
WALL_T = 0.22                     # window wall thickness (y 0 .. WALL_T)
GLASS_Y = 0.10

# ------------------------------------------------------------------ materials
M = {}
M["floor"] = pbr("Floor", "herringbone_parquet", scale=0.55, tint=(0.62, 0.48, 0.36), bump=0.08, rough_add=0.22)
M["wall"] = pbr("Wall", "painted_plaster_wall", scale=0.6, tint=(0.62, 0.57, 0.50), bump=0.1)
M["ceil"] = simple("Ceiling", (0.55, 0.52, 0.48), 0.9)
M["panel"] = pbr("Wainscot", "walnut_veneer", scale=1.2, tint=(0.55, 0.42, 0.33), rough_add=0.15)
M["steel"] = simple("BlackSteel", (0.018, 0.018, 0.02), 0.38, metal=0.0)
M["sill"] = pbr("Sill", "walnut_veneer", scale=1.5, tint=(0.6, 0.45, 0.35), rough_add=0.1)
M["glass"] = thin_glass()
M["water"] = water_mat()
M["rug"] = pbr("Rug", "poly_wool_herringbone", scale=3.0, tint=(0.55, 0.47, 0.40), bump=0.4)

# ------------------------------------------------------------------ world: rainy night sky + a built city
# No HDRI here: Poly Haven's night HDRIs are street-level (some with people). We sit on ~9th floor.
def night_sky(top=(0.004, 0.006, 0.011), horizon=(0.075, 0.07, 0.08), strength=1.0):
    w = sc.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -0.05; mr.inputs["From Max"].default_value = 0.45
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    ramp = nt.nodes.new("ShaderNodeMix"); ramp.data_type = "RGBA"
    ramp.inputs[6].default_value = (*horizon, 1); ramp.inputs[7].default_value = (*top, 1)
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 0.6
    nt.links.new(mr.outputs["Result"], pw.inputs[0]); nt.links.new(pw.outputs[0], ramp.inputs["Factor"])
    bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = strength
    nt.links.new(ramp.outputs[2], bg.inputs["Color"])
    out = nt.nodes.new("ShaderNodeOutputWorld"); nt.links.new(bg.outputs[0], out.inputs["Surface"])

FLOOR_H = 26.0     # our floor is this high above the street
FOG = (0.035, 0.040, 0.050)

def building_mat():
    m = bpy.data.materials.new("Facade"); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.02, 0.02, 0.022, 1); b.inputs["Roughness"].default_value = 0.35
    geo = N.new("ShaderNodeNewGeometry"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
    oi = N.new("ShaderNodeObjectInfo")
    # window grid: one axis along the facade (x+y), floors along z
    u = N.new("ShaderNodeMath"); u.operation = "ADD"; L.new(sep.outputs["X"], u.inputs[0]); L.new(sep.outputs["Y"], u.inputs[1])
    us = N.new("ShaderNodeMath"); us.operation = "DIVIDE"; us.inputs[1].default_value = 1.7; L.new(u.outputs[0], us.inputs[0])
    vs = N.new("ShaderNodeMath"); vs.operation = "DIVIDE"; vs.inputs[1].default_value = 3.2; L.new(sep.outputs["Z"], vs.inputs[0])
    def frac_lt(src, k):
        f = N.new("ShaderNodeMath"); f.operation = "FRACT"; L.new(src.outputs[0], f.inputs[0])
        lt = N.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = k; L.new(f.outputs[0], lt.inputs[0])
        return lt
    mu, mv = frac_lt(us, 0.7), frac_lt(vs, 0.6)
    mask = N.new("ShaderNodeMath"); mask.operation = "MULTIPLY"; L.new(mu.outputs[0], mask.inputs[0]); L.new(mv.outputs[0], mask.inputs[1])
    fu = N.new("ShaderNodeMath"); fu.operation = "FLOOR"; L.new(us.outputs[0], fu.inputs[0])
    fv = N.new("ShaderNodeMath"); fv.operation = "FLOOR"; L.new(vs.outputs[0], fv.inputs[0])
    cmb = N.new("ShaderNodeCombineXYZ"); L.new(fu.outputs[0], cmb.inputs[0]); L.new(fv.outputs[0], cmb.inputs[1]); L.new(oi.outputs["Random"], cmb.inputs[2])
    wn = N.new("ShaderNodeTexWhiteNoise"); wn.noise_dimensions = "3D"; L.new(cmb.outputs[0], wn.inputs["Vector"])
    sepc = N.new("ShaderNodeSeparateColor"); L.new(wn.outputs["Color"], sepc.inputs[0])
    lit = N.new("ShaderNodeMath"); lit.operation = "LESS_THAN"; lit.inputs[1].default_value = 0.17; L.new(sepc.outputs[0], lit.inputs[0])
    on = N.new("ShaderNodeMath"); on.operation = "MULTIPLY"; L.new(lit.outputs[0], on.inputs[0]); L.new(mask.outputs[0], on.inputs[1])
    br = N.new("ShaderNodeMapRange"); br.inputs["To Min"].default_value = 0.3; br.inputs["To Max"].default_value = 4.0
    L.new(sepc.outputs[1], br.inputs["Value"])
    st0 = N.new("ShaderNodeMath"); st0.operation = "MULTIPLY"; L.new(on.outputs[0], st0.inputs[0]); L.new(br.outputs["Result"], st0.inputs[1])
    bv = N.new("ShaderNodeMapRange"); bv.inputs["To Min"].default_value = 0.15; bv.inputs["To Max"].default_value = 1.4
    L.new(oi.outputs["Random"], bv.inputs["Value"])
    st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; L.new(st0.outputs[0], st.inputs[0]); L.new(bv.outputs["Result"], st.inputs[1])
    col = N.new("ShaderNodeMix"); col.data_type = "RGBA"
    col.inputs[6].default_value = (*kelvin(2900), 1); col.inputs[7].default_value = (*kelvin(6000), 1)
    cf = N.new("ShaderNodeMath"); cf.operation = "GREATER_THAN"; cf.inputs[1].default_value = 0.7; L.new(sepc.outputs[2], cf.inputs[0])
    L.new(cf.outputs[0], col.inputs["Factor"])
    stg = N.new("ShaderNodeMath"); stg.operation = "MULTIPLY"; stg.inputs[1].default_value = float(A.get("citylum", "0.55"))
    L.new(st.outputs[0], stg.inputs[0])
    L.new(col.outputs[2], b.inputs["Emission Color"]); L.new(stg.outputs[0], b.inputs["Emission Strength"])
    # distance haze over the city (rain): fade toward fog colour with distance
    cam = N.new("ShaderNodeCameraData")
    fd = N.new("ShaderNodeMapRange"); fd.inputs["From Min"].default_value = 30; fd.inputs["From Max"].default_value = 700
    fd.inputs["To Max"].default_value = 0.92
    L.new(cam.outputs["View Distance"], fd.inputs["Value"])
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*FOG, 1); em.inputs["Strength"].default_value = 1.0
    mx = N.new("ShaderNodeMixShader"); L.new(fd.outputs["Result"], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N["Material Output"].inputs["Surface"])
    return m

def city():
    crnd = random.Random(11)
    fm = building_mat()
    proto = box("BuildingProto", (1, 1, 1), (0, 0, -1000), bevel=0); proto.data.materials.append(fm)
    proto.hide_render = True
    n = 0
    for _ in range(int(A.get("buildings", "260"))):
        d = 110 + crnd.random() ** 1.3 * 900          # distance out from the window
        x = crnd.uniform(-1.2, 1.2) * (d * 0.9 + 40)
        w = crnd.uniform(16, 45); dp = crnd.uniform(16, 45)
        # most blocks are below our eye line (we look over roofs); some towers rise above it
        h = crnd.uniform(10, 40) if crnd.random() < 0.75 else crnd.uniform(45, 190)
        o = bpy.data.objects.new("Bldg", proto.data); sc.collection.objects.link(o)
        o.location = (x, d, -FLOOR_H + h / 2); o.scale = (w, dp, h); o.rotation_euler = (0, 0, D(crnd.uniform(-20, 20)))
        n += 1
    # street level: rows of warm / white street lamps and some car lights
    lm_w = simple("StreetWarm", (0, 0, 0), 1, emit=kelvin(2200), emit_strength=60)
    lm_c = simple("StreetCool", (0, 0, 0), 1, emit=kelvin(5000), emit_strength=40)
    lm_r = simple("TailRed", (0, 0, 0), 1, emit=(1.0, 0.04, 0.02), emit_strength=40)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=6, location=(0, 0, -1000))
    sph = bpy.context.object; sph.hide_render = True
    sph.data.materials.append(lm_w)
    def setmat(o, mat):
        o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = mat
    for road_y in (45, 80, 140, 230, 380, 600):
        for i in range(70):
            x = -260 + i * 7.5 + crnd.uniform(-1, 1)
            for side in (-6, 6):
                o = bpy.data.objects.new("SL", sph.data); sc.collection.objects.link(o)
                o.location = (x, road_y + side, -FLOOR_H + 8.5); o.scale = (0.25, 0.25, 0.25)
                setmat(o, lm_w if (road_y < 150 or crnd.random() < 0.6) else lm_c)
            if crnd.random() < 0.25:
                o = bpy.data.objects.new("Car", sph.data); sc.collection.objects.link(o)
                o.location = (x, road_y + crnd.uniform(-3, 3), -FLOOR_H + 0.8); o.scale = (0.18, 0.18, 0.12)
                setmat(o, lm_r if crnd.random() < 0.5 else lm_c)
    log("city buildings", n)

if A.get("hdri"):
    world_hdri(A["hdri"], strength=float(A.get("sky", "0.35")), rot_deg=float(A.get("hrot", "200")), bg_strength=float(A.get("bg", "1.2")))
else:
    night_sky(strength=float(A.get("sky", "1.0")))
    city()

# ------------------------------------------------------------------ shell
plane("Floor", (ROOM_X1 - ROOM_X0, -ROOM_Y0 + WALL_T), ((ROOM_X0 + ROOM_X1) / 2, ROOM_Y0 / 2, 0), mat=M["floor"])
box("Slab", (ROOM_X1 - ROOM_X0 + 0.4, -ROOM_Y0 + WALL_T + 0.4, 0.3), ((ROOM_X0 + ROOM_X1) / 2, ROOM_Y0 / 2, -0.1505),
    mat=simple("SlabDark", (0.05, 0.05, 0.05), 0.9), bevel=0)
box("Spandrel", (WIN_X1 - WIN_X0 + 0.4, WALL_T, 1.2), ((WIN_X0 + WIN_X1) / 2, WALL_T / 2 + 0.02, -0.6), mat=M["steel"], bevel=0)
plane("Ceiling", (ROOM_X1 - ROOM_X0, -ROOM_Y0 + WALL_T), ((ROOM_X0 + ROOM_X1) / 2, ROOM_Y0 / 2, CEIL),
      rot=(D(180), 0, 0), mat=M["ceil"])
box("WallLeft", (0.2, -ROOM_Y0 + 0.6, CEIL + 0.4), (ROOM_X0 - 0.1, ROOM_Y0 / 2 + 0.3, CEIL / 2), mat=M["wall"], bevel=0)
box("WallRight", (0.2, -ROOM_Y0 + 0.6, CEIL + 0.4), (ROOM_X1 + 0.1, ROOM_Y0 / 2 + 0.3, CEIL / 2), mat=M["wall"], bevel=0)
box("WallBack", (ROOM_X1 - ROOM_X0, 0.2, CEIL), ((ROOM_X0 + ROOM_X1) / 2, ROOM_Y0 - 0.1, CEIL / 2), mat=M["wall"], bevel=0)
# window wall pieces around the opening
box("WinWallL", (WIN_X0 - ROOM_X0, WALL_T, CEIL), ((ROOM_X0 + WIN_X0) / 2, WALL_T / 2, CEIL / 2), mat=M["wall"], bevel=0.01)
box("WinWallR", (ROOM_X1 - WIN_X1, WALL_T, CEIL), ((ROOM_X1 + WIN_X1) / 2, WALL_T / 2, CEIL / 2), mat=M["wall"], bevel=0.01)
box("WinWallTop", (WIN_X1 - WIN_X0, WALL_T, CEIL - WIN_Z1), ((WIN_X0 + WIN_X1) / 2, WALL_T / 2, (CEIL + WIN_Z1) / 2), mat=M["wall"], bevel=0.01)

# wainscot on left wall: base rail, panels, cap rail
WX = ROOM_X0 + 0.0
H = 0.92
box("WainBoard", (0.012, -ROOM_Y0 - 0.02, H), (WX + 0.006, ROOM_Y0 / 2, H / 2), mat=M["panel"], bevel=0.002)
box("WainCap", (0.035, -ROOM_Y0 - 0.02, 0.045), (WX + 0.0175, ROOM_Y0 / 2, H + 0.02), mat=M["panel"], bevel=0.006)
box("WainBase", (0.025, -ROOM_Y0 - 0.02, 0.11), (WX + 0.0125, ROOM_Y0 / 2, 0.055), mat=M["panel"], bevel=0.004)
y = -0.15
while y > ROOM_Y0 + 0.5:
    w = 0.62
    for (zc, hh) in ((0.5, 0.62),):
        # raised panel frame: four mouldings
        box("PanelT", (0.016, w, 0.025), (WX + 0.02, y - w / 2, zc + hh / 2), mat=M["panel"], bevel=0.004)
        box("PanelB", (0.016, w, 0.025), (WX + 0.02, y - w / 2, zc - hh / 2), mat=M["panel"], bevel=0.004)
        box("PanelF", (0.016, 0.025, hh), (WX + 0.02, y, zc), mat=M["panel"], bevel=0.004)
        box("PanelK", (0.016, 0.025, hh), (WX + 0.02, y - w, zc), mat=M["panel"], bevel=0.004)
    y -= w + 0.1
# skirting boards on the other walls
box("SkirtWin", (ROOM_X1 - ROOM_X0, 0.018, 0.1), ((ROOM_X0 + ROOM_X1) / 2, -0.009, 0.05), mat=M["panel"], bevel=0.003)
box("SkirtRight", (0.018, -ROOM_Y0, 0.1), (ROOM_X1 - 0.009, ROOM_Y0 / 2, 0.05), mat=M["panel"], bevel=0.003)

# ------------------------------------------------------------------ window: steel frame grid
FW = 0.045  # frame member width (face)
FD = 0.06   # depth
verts_x = [WIN_X0, WIN_X0 + 0.92, (WIN_X0 + WIN_X1) / 2 + 0.3, WIN_X1]
verts_x = [WIN_X0 + i * (WIN_X1 - WIN_X0) / 4 for i in range(5)]
for i, x in enumerate(verts_x):
    w = FW * (1.6 if i in (0, 4) else 1.0)
    box("Mullion%d" % i, (w, FD, WIN_Z1 - WIN_Z0), (x, GLASS_Y, (WIN_Z0 + WIN_Z1) / 2), mat=M["steel"], bevel=0.004)
for z, k in ((WIN_Z0 + 0.03, 1.6), (0.55, 1.0), (2.05, 1.0), (WIN_Z1 - 0.02, 1.6)):
    box("Transom%.2f" % z, (WIN_X1 - WIN_X0, FD, FW * k), ((WIN_X0 + WIN_X1) / 2, GLASS_Y, z), mat=M["steel"], bevel=0.004)
# thin glazing bars on the small top lights
for i in range(4):
    x0 = verts_x[i]
    box("TopBar%d" % i, (0.02, 0.03, WIN_Z1 - 2.05), (x0 + (verts_x[1] - verts_x[0]) / 2, GLASS_Y, (2.05 + WIN_Z1) / 2),
        mat=M["steel"], bevel=0.003)
GLASS = plane("Glass", (WIN_X1 - WIN_X0, WIN_Z1 - WIN_Z0), ((WIN_X0 + WIN_X1) / 2, GLASS_Y, (WIN_Z0 + WIN_Z1) / 2),
              rot=(D(90), 0, 0), mat=M["glass"])
# deep inner sill at floor height is just floor; add a low wooden ledge inside
box("Ledge", (WIN_X1 - WIN_X0 + 0.1, 0.09, 0.03), ((WIN_X0 + WIN_X1) / 2, GLASS_Y - 0.075, 0.015), mat=M["sill"], bevel=0.004)

# ------------------------------------------------------------------ rain on the glass (outside face)
drop = drop_mesh("Bead", mat=M["water"])
pts = []
GX0, GX1 = WIN_X0 + 0.03, WIN_X1 - 0.03
GZ0, GZ1 = WIN_Z0 + 0.06, WIN_Z1 - 0.03
gy = GLASS_Y + 0.0005
ROT = (D(-90), 0, 0)  # bead +Z -> world +Y (outside)
n_small = int(A.get("beads", "70000"))
for _ in range(n_small):
    r = 0.0006 + (rnd.random() ** 3) * 0.0022
    pts.append(((rnd.uniform(GX0, GX1), gy, rnd.uniform(GZ0, GZ1)), ROT, (r, r, r * rnd.uniform(0.8, 1.2))))
for _ in range(int(A.get("drops", "5000"))):
    r = 0.0022 + rnd.random() ** 2 * 0.0045
    pts.append(((rnd.uniform(GX0, GX1), gy, rnd.uniform(GZ0, GZ1)), ROT, (r * rnd.uniform(0.85, 1.0), r * rnd.uniform(1.0, 1.35), r)))
# running drops: a fat head with a wavy trail of tiny beads above it
for _ in range(int(A.get("runs", "130"))):
    x = rnd.uniform(GX0, GX1)
    z = rnd.uniform(GZ0 + 0.05, GZ1 - 0.2)
    L = rnd.uniform(0.03, 0.28)
    r = rnd.uniform(0.0035, 0.0055)
    pts.append(((x, gy, z), ROT, (r * 0.9, r * 1.4, r * 1.1)))
    t, xx = 0.0, x
    while t < L:
        t += rnd.uniform(0.002, 0.007)
        xx += rnd.gauss(0, 0.0013)
        if rnd.random() < 0.12:
            t += rnd.uniform(0.01, 0.03)   # the trail breaks up where the drop paused
        rr = r * 0.35 * (1 - t / L) + 0.0004
        pts.append(((xx, gy, z + t), ROT, (rr * 0.7, rr * 1.6, rr * 0.8)))
RAIN = point_cloud_instances("RainDrops", pts, drop)
log("rain points", len(pts))

# ------------------------------------------------------------------ furniture
rug = box("Rug", (2.3, 1.6, 0.008), (-0.1, -1.25, 0.004), mat=M["rug"], bevel=0.003, rot=(0, 0, D(-8)))
CHAIR_POS = Vector((-0.55, -0.95, 0))
chair = model("mid_century_lounge_chair", CHAIR_POS, rot_deg=float(A.get("chair_rot", "28")))
place_on(chair, 0)
TABLE_POS = Vector((0.42, -0.62, 0))
table = model("side_table_01", TABLE_POS, rot_deg=-12)
place_on(table, 0)
_, tmx = bounds(table)
TOP = tmx.z
log("table top", TOP)


plant = model("potted_plant_01", (1.3, -0.32, 0), rot_deg=40)
place_on(plant, 0)

frame = model("fancy_picture_frame_01", (ROOM_X0 + 0.02, -1.9, 1.55), rot_deg=-90)


# ------------------------------------------------------------------ blanket: cloth-simulated, half slid off the chair
def desat(matname, sat=0.6, val=0.85):
    m = bpy.data.materials.get(matname)
    if not m: return
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    if not b or not b.inputs["Base Color"].is_linked: return
    src = b.inputs["Base Color"].links[0].from_socket
    hs = nt.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; hs.inputs["Value"].default_value = val
    nt.links.new(src, hs.inputs["Color"]); nt.links.new(hs.outputs[0], b.inputs["Base Color"])
desat("potted_plant_01_pot", 0.55, 0.7)

def make_blanket():
    chair_mesh = [o for o in chair.children_recursive if o.type == "MESH"][0]
    chair_mesh.modifiers.new("col", "COLLISION")
    chair_mesh.collision.thickness_outer = 0.006
    for nm in ("Floor", "Rug"):
        bpy.data.objects[nm].modifiers.new("col", "COLLISION")
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=64, y_subdivisions=52, size=1)
    bl = bpy.context.object; bl.name = "Blanket"
    bl.scale = (1.25, 1.0, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    # chair-local placement: over the seat's front-left corner, half of it beyond the edge
    loc_local = Vector((float(A.get("bx", "0.22")), float(A.get("by", "-0.30")), 0.95))
    bl.location = chair.matrix_world @ loc_local
    bl.rotation_euler = (D(8), D(-14), chair.rotation_euler.z + D(25))
    cm = bl.modifiers.new("cloth", "CLOTH")
    st = cm.settings
    st.quality = 7; st.mass = 0.35; st.air_damping = 1.5
    st.tension_stiffness = 8; st.compression_stiffness = 8; st.shear_stiffness = 4; st.bending_stiffness = 0.25
    cs = cm.collision_settings
    cs.distance_min = 0.006; cs.use_self_collision = True; cs.self_distance_min = 0.004; cs.collision_quality = 3
    cm.point_cache.frame_start = 1; cm.point_cache.frame_end = 80
    t0 = time.time()
    for f in range(1, int(A.get("simframes", "70")) + 1):
        sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(bl.evaluated_get(dg))
    old = bl.data; bl.modifiers.clear(); bl.data = me
    bl.matrix_world = bl.matrix_world  # keep transform
    sc.frame_set(1)
    log("blanket sim %.1fs" % (time.time() - t0))
    so = bl.modifiers.new("thick", "SOLIDIFY"); so.thickness = 0.007; so.offset = 0
    bl.modifiers.new("sub", "SUBSURF").levels = 1
    for p in bl.data.polygons: p.use_smooth = True
    bl.data.materials.append(pbr("Blanket", A.get("blanket_tex", "wool_boucle"), scale=3.2, tint=(1.0, 0.93, 0.85), bump=0.6, uv=True))
    for nm in ("Floor", "Rug"):
        bpy.data.objects[nm].modifiers.clear()
    chair_mesh.modifiers.clear()
    return bl
if not A.get("noblanket"):
    BLANKET = make_blanket()

# ------------------------------------------------------------------ table lamp (built here: ceramic base, linen drum shade)
LAMP = Vector((TABLE_POS.x + 0.12, TABLE_POS.y + 0.11, TOP))
M["glaze"] = simple("Glaze", (0.72, 0.66, 0.56), 0.22)
M["glaze"].node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.6
M["brass"] = simple("Brass", (0.75, 0.55, 0.30), 0.32, metal=1.0)
base_prof = [(0.0, 0.0), (0.055, 0.0), (0.062, 0.006), (0.075, 0.04), (0.088, 0.10), (0.085, 0.16),
             (0.07, 0.21), (0.045, 0.245), (0.022, 0.262), (0.016, 0.275), (0.0, 0.276)]
lb = lathe("LampBase", base_prof, mat=M["glaze"])
lb.location = LAMP
lb.modifiers.new("sub", "SUBSURF").levels = 2
lathe("LampFoot", [(0.0, 0.0), (0.058, 0.0), (0.059, 0.004), (0.0, 0.005)], mat=M["brass"]).location = LAMP - Vector((0, 0, 0.0))
stem = lathe("LampStem", [(0.006, 0.0), (0.006, 0.14), (0.0, 0.14)], mat=M["brass"])
stem.location = LAMP + Vector((0, 0, 0.27))
sock = lathe("Socket", [(0.0, 0.0), (0.017, 0.0), (0.018, 0.04), (0.0, 0.045)], mat=M["brass"])
sock.location = LAMP + Vector((0, 0, 0.36))
# linen shade: open drum, tapered, with real thickness
SH_Z0, SH_Z1 = 0.34, 0.56
shade = lathe("Shade", [(0.165, 0.0), (0.13, SH_Z1 - SH_Z0)], segs=96)
shade.location = LAMP + Vector((0, 0, SH_Z0))
m = bpy.data.materials.new("LinenShade"); m.use_nodes = True
nt = m.node_tree; b = nt.nodes["Principled BSDF"]
lin = ph_texture("rough_linen", "1k")
tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (5, 5, 5)
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
it = nt.nodes.new("ShaderNodeTexImage"); it.image = bpy.data.images.load(lin["diff"]); it.projection = "BOX"
nt.links.new(mp.outputs["Vector"], it.inputs["Vector"])
mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs["Factor"].default_value = 1
mix.inputs[7].default_value = (0.95, 0.86, 0.72, 1)
nt.links.new(it.outputs["Color"], mix.inputs[6])
nt.links.new(mix.outputs[2], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = 0.9
b.inputs["Subsurface Weight"].default_value = 0.0
tl = nt.nodes.new("ShaderNodeBsdfTranslucent")
nt.links.new(mix.outputs[2], tl.inputs["Color"])
ms = nt.nodes.new("ShaderNodeMixShader"); ms.inputs[0].default_value = 0.55
nt.links.new(b.outputs[0], ms.inputs[1]); nt.links.new(tl.outputs[0], ms.inputs[2])
nt.links.new(ms.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
shade.data.materials.append(m)
# spider ring + bulb
ring = lathe("ShadeRing", [(0.128, -0.003), (0.131, 0.0), (0.128, 0.003)], segs=64, mat=M["brass"])
ring.location = LAMP + Vector((0, 0, SH_Z1 - 0.003))
ring2 = lathe("ShadeRing2", [(0.163, -0.003), (0.1665, 0.0), (0.163, 0.003)], segs=64, mat=M["brass"])
ring2.location = LAMP + Vector((0, 0, SH_Z0 + 0.003))
bulb = lathe("Bulb", [(0.0, 0.0), (0.012, 0.0), (0.03, 0.04), (0.03, 0.06), (0.02, 0.085), (0.0, 0.09)],
             mat=simple("BulbGlow", (1, 1, 1), 0.3, emit=kelvin(2600), emit_strength=float(A.get("bulb", "30"))))
bulb.location = LAMP + Vector((0, 0, 0.40))
bulb.visible_shadow = False
LAMP_W = float(A.get("lamp", "120"))
lamp_light = light("LampKey", "POINT", LAMP + Vector((0, 0, 0.45)), LAMP_W, color=kelvin(2700), size=0.07)
# cord: from the lamp's back, over the table edge, down to the floor
cv = bpy.data.curves.new("Cord", "CURVE"); cv.dimensions = "3D"; cv.bevel_depth = 0.0022; cv.bevel_resolution = 3
sp = cv.splines.new("BEZIER")
cpts = [LAMP + Vector((0.0, 0.07, 0.01)), Vector((TABLE_POS.x + 0.2, TABLE_POS.y + 0.26, TOP + 0.004)),
        Vector((TABLE_POS.x + 0.25, TABLE_POS.y + 0.3, TOP * 0.5)), Vector((TABLE_POS.x + 0.5, TABLE_POS.y + 0.45, 0.003))]
sp.bezier_points.add(len(cpts) - 1)
for bp, p in zip(sp.bezier_points, cpts):
    bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
cord = bpy.data.objects.new("Cord", cv); sc.collection.objects.link(cord)
cv.materials.append(simple("CordFabric", (0.02, 0.018, 0.016), 0.7))

# ------------------------------------------------------------------ book, face down, open
BOOK = Vector((TABLE_POS.x - 0.12, TABLE_POS.y - 0.03, TOP))
bk_rot = D(-12 + 18)
M["cloth"] = pbr("BookCloth", "book_pattern", scale=6, tint=(0.35, 0.10, 0.08), bump=0.3)
pg = bpy.data.materials.new("Pages"); pg.use_nodes = True
pb = pg.node_tree.nodes["Principled BSDF"]; pb.inputs["Roughness"].default_value = 0.85
wv = pg.node_tree.nodes.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z"
wv.inputs["Scale"].default_value = 900; wv.inputs["Distortion"].default_value = 2
cr = pg.node_tree.nodes.new("ShaderNodeMapRange"); cr.inputs["To Min"].default_value = 0.70; cr.inputs["To Max"].default_value = 0.82
pg.node_tree.links.new(wv.outputs["Fac"], cr.inputs["Value"])
cc = pg.node_tree.nodes.new("ShaderNodeCombineColor")
for k, f in (("Red", 1.0), ("Green", 0.95), ("Blue", 0.82)):
    mm = pg.node_tree.nodes.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = f
    pg.node_tree.links.new(cr.outputs["Result"], mm.inputs[0]); pg.node_tree.links.new(mm.outputs[0], cc.inputs[k])
pg.node_tree.links.new(cc.outputs[0], pb.inputs["Base Color"])
book = bpy.data.objects.new("Book", None); sc.collection.objects.link(book)
BW, BH, BT, PT = 0.145, 0.215, 0.0025, 0.011
tilt = D(9)
for side in (-1, 1):
    half = bpy.data.objects.new("BookHalf", None); sc.collection.objects.link(half); half.parent = book
    half.rotation_euler = (0, side * tilt, 0)
    half.location = (0, 0, PT + BT + 0.004)
    c = box("Cover", (BW + 0.004, BH + 0.006, BT), (side * (BW / 2 + 0.002), 0, BT / 2), mat=M["cloth"], bevel=0.0009)
    c.parent = half
    p = box("PageBlock", (BW - 0.004, BH - 0.004, PT), (side * (BW / 2 - 0.001), 0, -PT / 2), mat=pg, bevel=0.0015)
    p.parent = half
spine = lathe("Spine", [(0.0, -BH / 2 - 0.003), (0.0075, -BH / 2 - 0.003), (0.0075, BH / 2 + 0.003), (0.0, BH / 2 + 0.003)], segs=24, mat=M["cloth"])
spine.parent = book; spine.rotation_euler = (D(90), 0, 0); spine.location = (0, 0, PT + 0.0035); spine.scale = (1, 0.6, 1)
book.location = BOOK
book.rotation_euler = (0, 0, bk_rot)
bpy.context.view_layer.update()
# put the lower cover edges exactly on the table top
mn, _ = bounds(book)
book.location.z += TOP - mn.z

# ------------------------------------------------------------------ whisky tumbler with a little left, condensation, water ring
GL = Vector((TABLE_POS.x + 0.06, TABLE_POS.y - 0.15, TOP))
M["glassT"] = bpy.data.materials.new("Tumbler"); M["glassT"].use_nodes = True
gb = M["glassT"].node_tree.nodes["Principled BSDF"]
gb.inputs["Transmission Weight"].default_value = 1; gb.inputs["Roughness"].default_value = 0.0; gb.inputs["IOR"].default_value = 1.5
gr = 0.041; gh = 0.088; wall = 0.0028; base = 0.014
TRAIL_A = D(200)
def frost_mask(nt):
    """1 on the cold, fogged outside of the glass below the liquid-chill line; 0 elsewhere."""
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sep.inputs[0])
    def m(op, a, b=None, v=None):
        n = N.new("ShaderNodeMath"); n.operation = op
        L.new(a, n.inputs[0]) if not isinstance(a, float) else n.inputs[0].__setattr__("default_value", a)
        if b is not None: L.new(b, n.inputs[1])
        if v is not None: n.inputs[1].default_value = v
        return n.outputs[0]
    r = m("SQRT", m("ADD", m("MULTIPLY", sep.outputs["X"], sep.outputs["X"]), m("MULTIPLY", sep.outputs["Y"], sep.outputs["Y"])))
    outer = m("GREATER_THAN", r, v=gr - 0.0009)
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 90; L.new(tc.outputs["Object"], nz.inputs["Vector"])
    zline = m("ADD", m("MULTIPLY", nz.outputs["Fac"], v=0.012), v=0.056)
    below = m("LESS_THAN", sep.outputs["Z"], zline)
    ang = m("ARCTAN2", sep.outputs["Y"], sep.outputs["X"])
    da = m("ABSOLUTE", m("ARCTAN2", m("SINE", m("SUBTRACT", ang, v=TRAIL_A)), m("COSINE", m("SUBTRACT", ang, v=TRAIL_A))))
    trail = m("MULTIPLY", m("LESS_THAN", m("MULTIPLY", da, v=gr), v=0.0024), m("LESS_THAN", sep.outputs["Z"], v=0.063))
    return m("MULTIPLY", m("MULTIPLY", outer, below), m("SUBTRACT", 1.0, trail)), tc
tnt = M["glassT"].node_tree
F, tcT = frost_mask(tnt)
fr_r = tnt.nodes.new("ShaderNodeMath"); fr_r.operation = "MULTIPLY"; fr_r.inputs[1].default_value = 0.035
tnt.links.new(F, fr_r.inputs[0]); tnt.links.new(fr_r.outputs[0], gb.inputs["Roughness"])
vor = tnt.nodes.new("ShaderNodeTexVoronoi"); vor.feature = "SMOOTH_F1"; vor.inputs["Scale"].default_value = 2600
tnt.links.new(tcT.outputs["Object"], vor.inputs["Vector"])
bmp = tnt.nodes.new("ShaderNodeBump"); bmp.inputs["Distance"].default_value = 0.0002
bs = tnt.nodes.new("ShaderNodeMath"); bs.operation = "MULTIPLY"; bs.inputs[1].default_value = 0.15
tnt.links.new(F, bs.inputs[0]); tnt.links.new(bs.outputs[0], bmp.inputs["Strength"])
tnt.links.new(vor.outputs["Distance"], bmp.inputs["Height"]); tnt.links.new(bmp.outputs["Normal"], gb.inputs["Normal"])
film = tnt.nodes.new("ShaderNodeBsdfDiffuse"); film.inputs["Color"].default_value = (0.8, 0.82, 0.85, 1)
ff = tnt.nodes.new("ShaderNodeMath"); ff.operation = "MULTIPLY"; ff.inputs[1].default_value = float(A.get("fogfilm", "0.04"))
tnt.links.new(F, ff.inputs[0])
fm = tnt.nodes.new("ShaderNodeMixShader"); tnt.links.new(ff.outputs[0], fm.inputs[0])
tnt.links.new(gb.outputs[0], fm.inputs[1]); tnt.links.new(film.outputs[0], fm.inputs[2])
tnt.links.new(fm.outputs[0], tnt.nodes["Material Output"].inputs["Surface"])
tum = lathe("Tumbler", [(0.0, 0.0), (gr - 0.003, 0.0), (gr, 0.003), (gr, gh - 0.001), (gr - wall / 2, gh), (gr - wall, gh - 0.001),
                        (gr - wall, base + 0.003), (gr - wall - 0.003, base), (0.0, base)], segs=96, mat=M["glassT"])
tum.location = GL
M["whisky"] = bpy.data.materials.new("Whisky"); M["whisky"].use_nodes = True
wn = M["whisky"].node_tree
wb = wn.nodes["Principled BSDF"]; wb.inputs["Transmission Weight"].default_value = 1; wb.inputs["Roughness"].default_value = 0.0
wb.inputs["IOR"].default_value = 1.36; wb.inputs["Base Color"].default_value = (1, 0.9, 0.75, 1)
va = wn.nodes.new("ShaderNodeVolumeAbsorption"); va.inputs["Color"].default_value = (0.85, 0.42, 0.10, 1); va.inputs["Density"].default_value = 22
wn.links.new(va.outputs[0], wn.nodes["Material Output"].inputs["Volume"])
liq_top = base + 0.024
liq = lathe("Whisky", [(0.0, base + 0.0002), (gr - wall - 0.003, base + 0.0002), (gr - wall - 0.0002, base + 0.003),
                       (gr - wall - 0.0002, liq_top), (0.0, liq_top)], segs=96, mat=M["whisky"])
liq.location = GL
M["ice"] = bpy.data.materials.new("Ice"); M["ice"].use_nodes = True
ib = M["ice"].node_tree.nodes["Principled BSDF"]
ib.inputs["Transmission Weight"].default_value = 1; ib.inputs["IOR"].default_value = 1.31; ib.inputs["Roughness"].default_value = 0.04
inz = M["ice"].node_tree.nodes.new("ShaderNodeTexNoise"); inz.inputs["Scale"].default_value = 140; inz.inputs["Detail"].default_value = 6
ibm = M["ice"].node_tree.nodes.new("ShaderNodeBump"); ibm.inputs["Strength"].default_value = 0.25; ibm.inputs["Distance"].default_value = 0.0006
M["ice"].node_tree.links.new(inz.outputs["Fac"], ibm.inputs["Height"]); M["ice"].node_tree.links.new(ibm.outputs["Normal"], ib.inputs["Normal"])
ice = box("Ice", (0.031, 0.031, 0.029), GL + Vector((0.002, -0.001, base + 0.0165)), mat=M["ice"], bevel=0.0055,
          rot=(D(4), D(-6), D(23)))
ice.modifiers["bevel"].segments = 5
ice.modifiers.new("sub", "SUBSURF").levels = 2
# condensation beads on the lower 2/3 of the outside wall
cpts = []
def _cond(n, rmin, rmax, power, zmax_frac):
    for _ in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        z = rnd.uniform(0.005, gh * zmax_frac)
        # leave a clear wiped path where the big drop ran down
        da = math.atan2(math.sin(a - TRAIL_A), math.cos(a - TRAIL_A))
        if abs(da) * gr < 0.0025 and z < 0.062:
            continue
        r = rmin + (rnd.random() ** power) * (rmax - rmin)
        p = GL + Vector((math.cos(a) * gr, math.sin(a) * gr, z))
        cpts.append((p, Euler((0, D(90), a)), (r, r * rnd.uniform(1.0, 1.2), r * 0.8)))
_cond(int(A.get("cond", "16000")), 0.00012, 0.00035, 2, 0.72)    # fine beads (mist is in the shader)
_cond(1800, 0.0003, 0.0011, 3, 0.70)                              # beads
_cond(90, 0.0010, 0.0019, 2, 0.6)                                  # merged drops
for t in range(26):
    a = TRAIL_A + rnd.gauss(0, 0.004)
    rr = 0.00025 + rnd.random() * 0.0002
    cpts.append((GL + Vector((math.cos(a) * gr, math.sin(a) * gr, 0.062 - t * 0.0019)), Euler((0, D(90), a)), (rr, rr, rr * 0.8)))
cpts.append((GL + Vector((math.cos(TRAIL_A) * gr, math.sin(TRAIL_A) * gr, 0.0105)), Euler((0, D(90), TRAIL_A)), (0.0021, 0.0017, 0.0015)))
COND = point_cloud_instances("Condensation", cpts, drop)
# water ring where the glass used to stand (slightly offset) + a fresh thin film under the glass now
def ring_decal(name, center, r_in, r_out, opacity):
    o = plane(name, (r_out * 2.4, r_out * 2.4), center + Vector((0, 0, 0.0003)))
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    out = nt.nodes["Material Output"]; pb = nt.nodes["Principled BSDF"]
    pb.inputs["Base Color"].default_value = (0.08, 0.05, 0.03, 1); pb.inputs["Roughness"].default_value = 0.12
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (-0.5, -0.5, 0)
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    nt.links.new(mp.outputs["Vector"], ln.inputs[0])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 25
    nt.links.new(tc.outputs["Generated"], nz.inputs["Vector"])
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"
    nt.links.new(nz.outputs["Fac"], add.inputs[0]); add.inputs[1].default_value = 0.03; add.inputs[2].default_value = -0.015
    add2 = nt.nodes.new("ShaderNodeMath"); add2.operation = "ADD"
    nt.links.new(ln.outputs["Value"], add2.inputs[0]); nt.links.new(add.outputs[0], add2.inputs[1])
    k = 1.2 / 2.4 / r_out  # generated coords span r_out*2.4
    lo, hi = r_in / (r_out * 2.4), r_out / (r_out * 2.4)
    band = nt.nodes.new("ShaderNodeMapRange"); band.interpolation_type = "SMOOTHSTEP"
    band.inputs["From Min"].default_value = lo; band.inputs["From Max"].default_value = hi
    nt.links.new(add2.outputs[0], band.inputs["Value"])
    # ring profile: 0 inside, peak near the outer edge, 0 outside
    fl = nt.nodes.new("ShaderNodeFloatCurve")
    c = fl.mapping.curves[0]
    c.points[0].location = (0, 0.15); c.points[1].location = (1, 0)
    c.points.new(0.85, 1.0)
    fl.mapping.update()
    nt.links.new(band.outputs["Result"], fl.inputs["Value"])
    op = nt.nodes.new("ShaderNodeMath"); op.operation = "MULTIPLY"; op.inputs[1].default_value = opacity
    nt.links.new(fl.outputs["Value"], op.inputs[0])
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(op.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(pb.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    o.data.materials.append(m)
    o.visible_shadow = False
    return o
for k in ("glassT", "whisky", "ice", "water"):
    shadow_pass(M[k], (0.95, 0.85, 0.65) if k == "whisky" else (0.93, 0.93, 0.93))
ring_decal("WaterRing", GL + Vector((-0.055, 0.03, TOP - GL.z)), 0.036, 0.043, 0.55)
ring_decal("WaterFilm", GL, 0.0, gr + 0.004, 0.35)

# ------------------------------------------------------------------ air
HZ = haze((ROOM_X1 - ROOM_X0, -ROOM_Y0 + 0.0, CEIL), ((ROOM_X0 + ROOM_X1) / 2, ROOM_Y0 / 2 - 0.02, CEIL / 2),
     density=float(A.get("haze", "0.014")), anisotropy=0.55)
if ENGINE == "workbench":
    HZ.hide_render = True
wl = light("CityGlow", "AREA", ((WIN_X0 + WIN_X1) / 2, GLASS_Y + 0.6, 1.5), float(A.get("cityglow", "150")),
           color=kelvin(9000), rot=(D(-90), 0, 0))
wl.data.shape = "RECTANGLE"; wl.data.size = WIN_X1 - WIN_X0; wl.data.size_y = 2.4
wl.visible_camera = False; wl.visible_glossy = False; wl.visible_transmission = False
# what the rain beads refract: the glow of the city sky (seen only through water)
dg_l = light("DropGlow", "AREA", ((WIN_X0 + WIN_X1) / 2, GLASS_Y + 1.5, 1.4), float(A.get("dropglow", "5")),
             color=(0.75, 0.82, 1.0), rot=(D(-90), 0, 0))
dg_l.data.shape = "RECTANGLE"; dg_l.data.size = 8; dg_l.data.size_y = 5
for k in ("visible_camera", "visible_diffuse", "visible_glossy", "visible_volume_scatter", "visible_shadow"):
    setattr(dg_l, k, False)
portal("WinPortal", (WIN_X1 - WIN_X0, WIN_Z1 - WIN_Z0), ((WIN_X0 + WIN_X1) / 2, GLASS_Y + 0.01, (WIN_Z0 + WIN_Z1) / 2),
       rot=(D(90), 0, 0))

stats()
if A.get("save"):
    save("nook_" + A["save"])

# ------------------------------------------------------------------ shots
if ENGINE != "workbench":
    film_post(glare=0.5, dispersion=0.006, vignette=0.3)

tag = A.get("tag", "r")
for s in SHOTS:
    if s == "mid":
        cp = Vector((-1.95, -3.85, 1.2))
        camera(cp, (0.05, -0.45, 0.82), lens=35, fstop=float(A.get("fstop", "1.8")), focus=(Vector(LAMP) - cp).length)
    elif s == "close":
        tgt = GL + Vector((0.0, 0.0, 0.045))
        back = (Vector((LAMP.x, LAMP.y, 0)) - Vector((GL.x, GL.y, 0))).normalized()   # lamp sits right behind the glass
        side = Vector((back.y, -back.x, 0))
        cam_p = tgt - back * 0.85 + side * 0.10 + Vector((0, 0, 0.10))
        camera(cam_p, tgt + side * 0.045 + Vector((0, 0, 0.012)), lens=85, fstop=2.0, focus=(tgt - cam_p).length)
        # weak reflection card (bounce off the room behind camera): shows only in glossy reflections
        kick = light("GlassKick", "AREA", tgt - back * 0.35 - side * 0.55 + Vector((0, 0, 0.12)), 3.0, color=kelvin(3200))
        aim(kick, tgt); kick.data.size = 0.08; kick.data.size_y = 0.5; kick.data.shape = "RECTANGLE"
        for k in ("visible_camera", "visible_diffuse", "visible_transmission", "visible_volume_scatter"):
            setattr(kick, k, False)
    elif s == "macro":
        tgt = GL + Vector((math.cos(D(212)) * gr, math.sin(D(212)) * gr, 0.035))
        cam_p = tgt + Vector((-0.17, -0.2, 0.03))
        camera(cam_p, tgt, lens=100, fstop=4.0, focus=(tgt - cam_p).length)
    elif s == "rain":
        tgt = Vector((0.2, GLASS_Y, 1.15))
        cam_p = tgt + Vector((-0.12, -0.42, -0.05))
        camera(cam_p, tgt, lens=100, fstop=5.6, focus=(tgt - cam_p).length)
    render("%s_%s" % (tag, s), res=RES, border=BORDER)
