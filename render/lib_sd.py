"""StoryDate render helpers for Blender jobs run by the Colab render worker.

A job is a plain bpy script, run as:
    PYTHONPATH=<dir of lib_sd.py> blender -b --python-use-system-env --factory-startup \
        -P job.py -- --out OUT --assets ASSETS --work WORK [--quick]
(--python-use-system-env is required, or Blender ignores PYTHONPATH.)
--quick renders 320x180 with 8 samples: a smoke test for code, not for looks.

EEVEE in background mode needs an EGL driver (on NVIDIA: libEGL from the driver,
plus `apt-get install -y libegl1`). Without it Blender exits hard with
"Couldn't open libEGL.so.1", so render EEVEE in its own Blender process.

Assets come from Poly Haven (CC0) and are cached under --assets.
"""
import bpy, os, sys, json, math, time, urllib.request
from mathutils import Vector

UA = {"User-Agent": "storydate-render/1.0"}
T0 = time.time()


# ---------------------------------------------------------------- args / log
def args():
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    d = {"out": "/tmp/sd_out", "assets": "/tmp/sd_assets", "work": "/tmp/sd_work", "quick": False}
    i = 0
    while i < len(a):
        k = a[i].lstrip("-")
        if k == "quick":
            d["quick"] = True; i += 1; continue
        if i + 1 < len(a):
            d[k] = a[i + 1]
        i += 2
    for k in ("out", "assets", "work"):
        os.makedirs(d[k], exist_ok=True)
    return d


A = args()
QUICK = A["quick"]  # local smoke test: tiny resolution, few samples


def log(*m):
    line = "[%6.1fs] " % (time.time() - T0) + " ".join(str(x) for x in m)
    print(line, flush=True)
    with open(os.path.join(A["out"], "job_log.txt"), "a") as f:
        f.write(line + "\n")


# ---------------------------------------------------------------- downloads
def _get(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(url.replace(" ", "%20"), headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest + ".part", "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)
    os.replace(dest + ".part", dest)
    return dest


def ph_info(asset):
    p = os.path.join(A["assets"], "_info", asset + ".json")
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        req = urllib.request.Request("https://api.polyhaven.com/files/" + asset, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as r:
            open(p, "wb").write(r.read())
    return json.load(open(p))


def _pick(entry, res, fmts):
    for r in (res, "2k", "1k", "4k"):
        if r in entry:
            for f in fmts:
                if f in entry[r]:
                    return entry[r][f]
    return None


def ph_texture(asset, res="2k"):
    """Returns {'diff','rough','nor','disp','arm'} local paths (missing maps omitted)."""
    if QUICK:
        res = "1k"
    info = ph_info(asset)
    want = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl", "disp": "Displacement", "arm": "arm"}
    out = {}
    if "Diffuse" not in info:           # some fabrics ship colour variants instead
        for alt in ("col1", "Color", "diff_png"):
            if alt in info:
                want["diff"] = alt
                break
        else:
            log("WARNING: texture", asset, "has no colour map; keys:", list(info))
    for k, key in want.items():
        if key not in info:
            continue
        e = _pick(info[key], res, ["jpg", "png"])
        if e:
            out[k] = _get(e["url"], os.path.join(A["assets"], "tex", asset, os.path.basename(e["url"])))
    return out


def ph_hdri(asset, res="2k"):
    if QUICK:
        res = "1k"
    e = _pick(ph_info(asset)["hdri"], res, ["hdr", "exr"])
    return _get(e["url"], os.path.join(A["assets"], "hdri", os.path.basename(e["url"])))


def ph_model_blend(asset, res="2k"):
    if QUICK:
        res = "1k"
    e = _pick(ph_info(asset)["blend"], res, ["blend"])
    root = os.path.join(A["assets"], "models", asset, res)
    for rel, inc in (e.get("include") or {}).items():
        _get(inc["url"], os.path.join(root, rel))
    return _get(e["url"], os.path.join(root, os.path.basename(e["url"])))


# ---------------------------------------------------------------- scene basics
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    if not sc.world:
        sc.world = bpy.data.worlds.new("World")
    return sc


def gpu():
    """Enable OptiX (or CUDA) on every GPU. Returns the backend used or 'CPU'."""
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == backend]
            if devs:
                for d in prefs.devices:
                    d.use = d.type == backend
                bpy.context.scene.cycles.device = "GPU"
                log("GPU backend", backend, [d.name for d in devs])
                return backend
        except Exception as e:
            log("gpu", backend, "failed", e)
    log("no GPU found, using CPU")
    return "CPU"


def cycles(max_samples=128, min_samples=24, threshold=0.01, bounces=8, denoise=True):
    """Defaults follow a proven photoreal starting point: adaptive 24..128, noise 0.01, 8 bounces."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    backend = gpu()
    c.use_adaptive_sampling = True
    c.samples = 8 if QUICK else max_samples
    c.adaptive_min_samples = 4 if QUICK else min_samples
    c.adaptive_threshold = threshold
    c.max_bounces = bounces
    c.diffuse_bounces = 4
    c.glossy_bounces = 4
    c.transmission_bounces = 8
    c.volume_bounces = 1
    c.transparent_max_bounces = 16
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.blur_glossy = 1.0
    c.use_denoising = denoise
    if denoise:
        c.denoiser = "OPTIX" if backend == "OPTIX" else "OPENIMAGEDENOISE"
        c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    sc.render.use_motion_blur = False
    return backend


def eevee():
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    e = sc.eevee
    e.taa_render_samples = 8 if QUICK else 128
    for k, v in (("use_raytracing", True), ("use_shadows", True), ("use_volumetric_shadows", True),
                 ("volumetric_tile_size", "4"), ("use_gtao", True), ("ray_tracing_method", "SCREEN")):
        try:
            setattr(e, k, v)
        except Exception:
            pass
    try:
        e.ray_tracing_options.resolution_scale = "1"
        e.ray_tracing_options.use_denoise = True
    except Exception:
        pass


def look(name="AgX - Base Contrast", exposure=0.0, gamma=1.0):
    vs = bpy.context.scene.view_settings
    vs.view_transform = "AgX"
    try:
        vs.look = name
    except Exception:
        vs.look = "None"
    vs.exposure = exposure
    vs.gamma = gamma


def world_hdri(asset, strength=1.0, rot_deg=0.0, res="2k", bg_strength=None):
    """HDRI lights the scene; bg_strength (if given) changes only what the camera sees."""
    w = bpy.context.scene.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value[2] = math.radians(rot_deg)
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(ph_hdri(asset, res))
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    if bg_strength is None:
        nt.links.new(bg.outputs[0], out.inputs["Surface"])
    else:
        bg2 = nt.nodes.new("ShaderNodeBackground")
        bg2.inputs["Strength"].default_value = bg_strength
        nt.links.new(env.outputs["Color"], bg2.inputs["Color"])
        # "seen by the eye": camera rays, plus rays that only went through glass/water
        # (Transparent BSDF keeps the camera flag; refraction turns it into a transmission ray).
        lp = nt.nodes.new("ShaderNodeLightPath")
        nodiff = nt.nodes.new("ShaderNodeMath"); nodiff.operation = "LESS_THAN"
        nodiff.inputs[1].default_value = 0.5
        nt.links.new(lp.outputs["Diffuse Depth"], nodiff.inputs[0])
        tr = nt.nodes.new("ShaderNodeMath"); tr.operation = "MULTIPLY"
        nt.links.new(lp.outputs["Is Transmission Ray"], tr.inputs[0])
        nt.links.new(nodiff.outputs[0], tr.inputs[1])
        eye = nt.nodes.new("ShaderNodeMath"); eye.operation = "MAXIMUM"
        nt.links.new(lp.outputs["Is Camera Ray"], eye.inputs[0])
        nt.links.new(tr.outputs[0], eye.inputs[1])
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(eye.outputs[0], mix.inputs[0])
        nt.links.new(bg.outputs[0], mix.inputs[1])
        nt.links.new(bg2.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])


# ---------------------------------------------------------------- materials
def pbr(name, asset, scale=1.0, res="2k", bump=0.3, tint=None, rough_add=0.0, rot_deg=0.0, uv=False):
    """Poly Haven PBR material. Uses box-projected object coords unless uv=True."""
    maps = ph_texture(asset, res)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    mp.inputs["Rotation"].default_value[2] = math.radians(rot_deg)
    nt.links.new(tc.outputs["UV" if uv else "Object"], mp.inputs["Vector"])

    def img(path, color):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = bpy.data.images.load(path)
        n.image.colorspace_settings.name = "sRGB" if color else "Non-Color"
        if not uv:
            n.projection = "BOX"
            n.projection_blend = 0.2
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        return n

    if "diff" in maps:
        d = img(maps["diff"], True)
        col = d.outputs["Color"]
        if tint:
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[7].default_value = (*tint, 1)
            nt.links.new(col, mix.inputs[6])
            col = mix.outputs[2]
        nt.links.new(col, bsdf.inputs["Base Color"])
    if "rough" in maps:
        r = img(maps["rough"], False)
        if rough_add:
            ma = nt.nodes.new("ShaderNodeMath")
            ma.operation = "ADD"
            ma.use_clamp = True
            ma.inputs[1].default_value = rough_add
            nt.links.new(r.outputs["Color"], ma.inputs[0])
            nt.links.new(ma.outputs[0], bsdf.inputs["Roughness"])
        else:
            nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    if "nor" in maps:
        n = img(maps["nor"], False)
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nrm = nm.outputs["Normal"]
        if "disp" in maps and bump > 0:
            dsp = img(maps["disp"], False)
            b = nt.nodes.new("ShaderNodeBump")
            b.inputs["Strength"].default_value = bump
            b.inputs["Distance"].default_value = 0.02
            nt.links.new(dsp.outputs["Color"], b.inputs["Height"])
            nt.links.new(nrm, b.inputs["Normal"])
            nrm = b.outputs["Normal"]
        nt.links.new(nrm, bsdf.inputs["Normal"])
    return m


def simple(name, color, rough=0.5, metal=0.0, emit=None, emit_strength=0.0, transmission=0.0, ior=1.45):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = transmission
    b.inputs["IOR"].default_value = ior
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    return m


def rainy_glass(name="RainGlass", drops_scale=38.0, streak=0.35):
    """Clear window glass with water droplets and a few streaks (normal only, fast)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.9, 0.95, 1.0, 1)
    b.inputs["Roughness"].default_value = 0.03
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["IOR"].default_value = 1.5
    tc = nt.nodes.new("ShaderNodeTexCoord")
    # droplets
    v = nt.nodes.new("ShaderNodeTexVoronoi")
    v.feature = "SMOOTH_F1" if hasattr(v, "feature") else v.feature
    v.inputs["Scale"].default_value = drops_scale
    v.inputs["Randomness"].default_value = 1.0
    nt.links.new(tc.outputs["Object"], v.inputs["Vector"])
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeMapRange")
    cr.inputs["From Min"].default_value = 0.0
    cr.inputs["From Max"].default_value = 0.18
    cr.inputs["To Min"].default_value = 1.0
    cr.inputs["To Max"].default_value = 0.0
    nt.links.new(v.outputs["Distance"], cr.inputs["Value"])
    mask = nt.nodes.new("ShaderNodeMath")
    mask.operation = "GREATER_THAN"
    mask.inputs[1].default_value = 0.45
    nt.links.new(noise.outputs["Fac"], mask.inputs[0])
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    nt.links.new(cr.outputs["Result"], mul.inputs[0])
    nt.links.new(mask.outputs[0], mul.inputs[1])
    # streaks: noise stretched vertically
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (60.0, 60.0, 1.5)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    sw = nt.nodes.new("ShaderNodeTexWave")
    sw.wave_type = "BANDS"
    sw.bands_direction = "X"
    sw.inputs["Scale"].default_value = 1.0
    sw.inputs["Distortion"].default_value = 6.0
    nt.links.new(mp.outputs["Vector"], sw.inputs["Vector"])
    sm = nt.nodes.new("ShaderNodeMath")
    sm.operation = "MULTIPLY"
    sm.inputs[1].default_value = streak
    nt.links.new(sw.outputs["Fac"], sm.inputs[0])
    add = nt.nodes.new("ShaderNodeMath")
    add.operation = "MAXIMUM"
    nt.links.new(mul.outputs[0], add.inputs[0])
    nt.links.new(sm.outputs[0], add.inputs[1])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.6
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(add.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


# ---------------------------------------------------------------- geometry
def box(name, size, loc, mat=None, bevel=0.004, rot=(0, 0, 0)):
    """Box with a real bevel so edges catch a thin highlight."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 3
        m.limit_method = "ANGLE"
        m.harden_normals = True
        try:
            o.data.use_auto_smooth = True
        except Exception:
            pass
        bpy.ops.object.shade_smooth()
        try:
            bpy.ops.object.shade_auto_smooth()
        except Exception:
            pass
    if mat:
        o.data.materials.append(mat)
    return o


def plane(name, size, loc, rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        o.data.materials.append(mat)
    return o


def model(asset, loc=(0, 0, 0), rot_deg=0.0, scale=1.0, res="2k"):
    """Append a Poly Haven model; returns an empty that carries all its objects."""
    path = ph_model_blend(asset, res)
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.objects = list(src.objects)
    root = bpy.data.objects.new(asset, None)
    bpy.context.scene.collection.objects.link(root)
    for o in dst.objects:
        if o is None:
            continue
        bpy.context.scene.collection.objects.link(o)
        if o.parent is None:
            o.parent = root
    root.location = loc
    root.rotation_euler[2] = math.radians(rot_deg)
    root.scale = (scale, scale, scale)
    bpy.context.view_layer.update()
    log("model", asset, "objects", len([o for o in dst.objects if o]))
    return root


def bounds(root):
    """World-space bounding box (min, max) of an object and its children."""
    pts = []
    for o in [root] + list(root.children_recursive):
        if o.type == "MESH":
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    if not pts:
        return Vector(root.location), Vector(root.location)
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def place_on(root, surface_z):
    """Move a model so its lowest point sits on surface_z."""
    mn, _ = bounds(root)
    root.location.z += surface_z - mn.z
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- lights / camera
def kelvin(k):
    """Approximate RGB for a colour temperature (1000-12000K)."""
    t = k / 100.0
    r = 255 if t <= 66 else 329.698727446 * ((t - 60) ** -0.1332047592)
    g = 99.4708025861 * math.log(t) - 161.1195681661 if t <= 66 else 288.1221695283 * ((t - 60) ** -0.0755148492)
    b = 255 if t >= 66 else (0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307)
    c = [max(0, min(255, x)) / 255.0 for x in (r, g, b)]
    return tuple(x ** 2.2 for x in c)


def light(name, kind, loc, energy, color=(1, 1, 1), size=0.1, rot=(0, 0, 0), spot_deg=None, blend=0.3):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    if kind in ("POINT", "SPOT"):
        d.shadow_soft_size = size
    if kind == "AREA":
        d.size = size
    if kind == "SPOT" and spot_deg:
        d.spot_size = math.radians(spot_deg)
        d.spot_blend = blend
    o = bpy.data.objects.new(name, d)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.scene.collection.objects.link(o)
    return o


def aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=35, fstop=None, focus=None, sensor=36):
    d = bpy.data.cameras.new("Cam")
    d.lens = lens
    d.sensor_width = sensor
    d.clip_start = 0.05
    o = bpy.data.objects.new("Cam", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    if fstop:
        d.dof.use_dof = True
        d.dof.aperture_fstop = fstop
        d.dof.aperture_blades = 7
        d.dof.focus_distance = focus if focus else (Vector(target) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


def haze(size, center, density=0.015, color=(1, 1, 1), anisotropy=0.4):
    """Room-filling volume so light beams and lamp glow read in the air."""
    o = box("Haze", size, center, bevel=0)
    m = bpy.data.materials.new("HazeVol")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    pv = nt.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Density"].default_value = density
    pv.inputs["Color"].default_value = (*color, 1)
    pv.inputs["Anisotropy"].default_value = anisotropy
    nt.links.new(pv.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    o.data.materials.append(m)
    o.visible_shadow = False
    return o


# ---------------------------------------------------------------- compositor / output
def film_post(glare=0.6, dispersion=0.012, vignette=0.35):
    """Bloom-like glow, slight chromatic dispersion and a soft vignette."""
    sc = bpy.context.scene
    sc.use_nodes = True
    nt = sc.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    cur = rl.outputs["Image"]
    if glare:
        g = nt.nodes.new("CompositorNodeGlare")
        g.glare_type = "FOG_GLOW"
        g.quality = "HIGH"
        g.threshold = 1.0
        g.size = 8
        try:
            g.mix = -1 + glare
        except Exception:
            pass
        nt.links.new(cur, g.inputs["Image"])
        cur = g.outputs["Image"]
    if dispersion:
        ld = nt.nodes.new("CompositorNodeLensdist")
        ld.inputs["Dispersion"].default_value = dispersion
        ld.use_fit = True
        nt.links.new(cur, ld.inputs["Image"])
        cur = ld.outputs["Image"]
    if vignette:
        # A mask node with nothing plugged in has no resolution, so derive one from the image.
        zero = nt.nodes.new("CompositorNodeMath"); zero.operation = "MULTIPLY"
        zero.inputs[1].default_value = 0.0
        nt.links.new(rl.outputs["Image"], zero.inputs[0])
        em = nt.nodes.new("CompositorNodeEllipseMask")
        em.width = 1.0
        em.height = 0.95
        nt.links.new(zero.outputs[0], em.inputs["Mask"])
        bl = nt.nodes.new("CompositorNodeBlur")
        bl.filter_type = "GAUSS"
        bl.use_relative = True
        bl.factor_x = bl.factor_y = 30.0   # percent of frame size: same look at any resolution
        nt.links.new(em.outputs["Mask"], bl.inputs["Image"])
        mr = nt.nodes.new("CompositorNodeMapRange")
        mr.inputs["To Min"].default_value = 1 - vignette
        mr.inputs["To Max"].default_value = 1.0
        nt.links.new(bl.outputs["Image"], mr.inputs["Value"])
        mul = nt.nodes.new("CompositorNodeMixRGB")
        mul.blend_type = "MULTIPLY"
        nt.links.new(cur, mul.inputs[1])
        nt.links.new(mr.outputs["Value"], mul.inputs[2])
        cur = mul.outputs["Image"]
    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(cur, comp.inputs["Image"])


def render(name, res=(1920, 1080), pct=100, border=None):
    """Render the active camera to OUT/name.png. border=(xmin,xmax,ymin,ymax) renders only a crop."""
    sc = bpy.context.scene
    if QUICK:
        res, pct = (320, 180), 100
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = pct
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_depth = "8"
    sc.render.use_border = bool(border)
    sc.render.use_crop_to_border = bool(border)
    if border:
        sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = border
    path = os.path.join(A["out"], name + ".png")
    sc.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    log("rendered", name, sc.render.engine, "%.1fs" % (time.time() - t))
    return path


def stats():
    """Quick scene health numbers, written to the log."""
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    tris = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in meshes:
        try:
            me = o.evaluated_get(dg).to_mesh()
            tris += sum(len(p.vertices) - 2 for p in me.polygons)
            o.evaluated_get(dg).to_mesh_clear()
        except Exception:
            pass
    log("objects", len(bpy.context.scene.objects), "meshes", len(meshes), "tris", tris,
        "unique mesh data", len({o.data.name for o in meshes}), "images", len(bpy.data.images))


def save(name):
    p = os.path.join(A["work"], name + ".blend")
    bpy.ops.wm.save_as_mainfile(filepath=p, compress=True)
    log("saved", p)
    return p


# ================================================================ v2 additions (reading-nook test)
import bmesh, random


def thin_glass(name="WindowGlass", rough=0.0, smudge=0.06):
    """Single-plane window pane that behaves like thin glass.

    Fresnel(1.52) mixes a reflection over a straight-through Transparent BSDF, so the view
    is not bent, the world stays a 'camera ray' (bg_strength works), and light from outside
    reaches the room even with caustics off. Shadow rays pass straight through.
    """
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = (0.92, 0.95, 0.95, 1)
    gl = nt.nodes.new("ShaderNodeBsdfGlossy")
    gl.distribution = "GGX"
    # faint smudges: roughness varies a little across the pane
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.45
    mr.inputs["From Max"].default_value = 0.75
    mr.inputs["To Min"].default_value = rough
    mr.inputs["To Max"].default_value = rough + smudge
    nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], gl.inputs["Roughness"])
    fr = nt.nodes.new("ShaderNodeFresnel")
    fr.inputs["IOR"].default_value = 1.52
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fr.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(gl.outputs[0], mix.inputs[2])
    lp = nt.nodes.new("ShaderNodeLightPath")
    tr2 = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix2 = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix2.inputs[0])
    nt.links.new(mix.outputs[0], mix2.inputs[1])
    nt.links.new(tr2.outputs[0], mix2.inputs[2])
    nt.links.new(mix2.outputs[0], out.inputs["Surface"])
    return m


def water_mat(name="Water", tint=(1, 1, 1)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*tint, 1)
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["IOR"].default_value = 1.333
    return m


def mesh_from_pydata(name, verts, faces=(), edges=(), mat=None, link=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(list(verts), list(edges), list(faces))
    me.update()
    o = bpy.data.objects.new(name, me)
    if link:
        bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.append(mat)
    return o


def drop_mesh(name="DropShape", segs=24, rings=8, flat=0.42, mat=None):
    """Unit water bead: a dome of radius 1 sitting on z=0 with height `flat`.
    Its flat side faces -Z, so instance it with +Z pointing away from the surface."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings * 2, radius=1.0)
    for v in bm.verts:
        v.co.z = max(v.co.z, 0.0) * flat
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.append(mat)
    o.hide_render = True
    o.hide_viewport = True
    return o


def point_cloud_instances(name, pts, instance_obj):
    """pts: list of (location, euler_rotation, scale_vector). Builds one vertex per point and
    instances `instance_obj` on each with Geometry Nodes, so thousands of drops cost one mesh."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([p[0] for p in pts], [], [])
    a_r = me.attributes.new("rot", "FLOAT_VECTOR", "POINT")
    a_s = me.attributes.new("scl", "FLOAT_VECTOR", "POINT")
    flat_r, flat_s = [], []
    for p in pts:
        flat_r += list(p[1]); flat_s += list(p[2])
    a_r.data.foreach_set("vector", flat_r)
    a_s.data.foreach_set("vector", flat_s)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    ng = bpy.data.node_groups.new(name + "_GN", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    n = ng.nodes
    gi = n.new("NodeGroupInput"); go = n.new("NodeGroupOutput")
    m2p = n.new("GeometryNodeMeshToPoints")
    oi = n.new("GeometryNodeObjectInfo"); oi.inputs["Object"].default_value = instance_obj
    iop = n.new("GeometryNodeInstanceOnPoints")
    ar = n.new("GeometryNodeInputNamedAttribute"); ar.data_type = "FLOAT_VECTOR"; ar.inputs["Name"].default_value = "rot"
    as_ = n.new("GeometryNodeInputNamedAttribute"); as_.data_type = "FLOAT_VECTOR"; as_.inputs["Name"].default_value = "scl"
    L = ng.links
    L.new(gi.outputs[0], m2p.inputs["Mesh"])
    L.new(m2p.outputs[0], iop.inputs["Points"])
    L.new(oi.outputs["Geometry"], iop.inputs["Instance"])
    L.new(ar.outputs["Attribute"], iop.inputs["Rotation"])
    L.new(as_.outputs["Attribute"], iop.inputs["Scale"])
    L.new(iop.outputs[0], go.inputs[0])
    mod = o.modifiers.new("inst", "NODES")
    mod.node_group = ng
    return o


def lathe(name, profile, segs=64, mat=None, smooth=True, cap_bottom=False):
    """Revolve a list of (radius, z) points around Z. Returns a mesh object."""
    verts, faces = [], []
    n = len(profile)
    for i in range(segs):
        a = 2 * math.pi * i / segs
        ca, sa = math.cos(a), math.sin(a)
        for r, z in profile:
            verts.append((r * ca, r * sa, z))
    for i in range(segs):
        j = (i + 1) % segs
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    if cap_bottom:
        verts.append((0, 0, profile[0][1]))
        c = len(verts) - 1
        for i in range(segs):
            j = (i + 1) % segs
            faces.append((j * n, i * n, c))
    o = mesh_from_pydata(name, verts, faces, mat=mat)
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    return o


def portal(name, size, loc, rot):
    """Area-light portal over a window: Cycles samples the sky through it (less noise)."""
    o = light(name, "AREA", loc, 1.0, rot=rot)
    o.data.shape = "RECTANGLE"
    o.data.size, o.data.size_y = size
    o.data.cycles.is_portal = True
    return o


def shadow_pass(mat, color=(0.92, 0.92, 0.92)):
    """With caustics off, Cycles treats glass/water as opaque to shadow rays: everything seen
    through or under a glass sits in a black shadow. Let shadow rays through, slightly tinted."""
    nt = mat.node_tree
    out = nt.nodes["Material Output"]
    if not out.inputs["Surface"].is_linked:
        return mat
    src = out.inputs["Surface"].links[0].from_socket
    lp = nt.nodes.new("ShaderNodeLightPath")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (*color, 1)
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mx.inputs[0])
    nt.links.new(src, mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return mat
