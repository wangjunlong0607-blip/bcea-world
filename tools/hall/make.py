"""python3 tools/hall/make.py look|bake|all     needs: pip install bpy numpy opencv-python-headless pillow
look: a few pictures from Blender. bake: works out the light inside. all: bake, then writes public/models/hall.json (a packed glb), hall-light.webp and hall-ao.webp"""
import sys, os, time, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); from model import *
import numpy as np
MODE = sys.argv[1] if len(sys.argv) > 1 else "look"; WORK = os.environ.get("WORK", "/tmp/hall"); TEX = WORK + "/tex"; OUT = os.path.join(HERE, "../../public/models"); os.makedirs(WORK, exist_ok=True)
if not os.path.exists(TEX + "/wood.png"): subprocess.run([sys.executable, HERE + "/textures.py", TEX], check=True)
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055)**2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
# name: colour, picture, roughness, metal
LOOK = {"marble": ("#f3efe6", "marble", .55, 0), "slab": ("#ffffff", "slab", .6, 0), "red": ("#93261f", None, .38, 0), "gold": ("#e0a840", None, .3, .75), "beam": ("#ffffff", "beam", .5, 0), "green": ("#1f7a63", None, .5, 0), "blue": ("#234a9c", None, .5, 0), "lattice": ("#ffffff", "lattice", .5, 0), "tile": ("#f2ad2e", None, .34, 0), "under": ("#7e2a22", None, .7, 0), "brick": ("#8b9094", None, .85, 0),
  "i_wood": ("#e2d6cc", "wood", .5, 0), "i_carpet": ("#ffffff", "carpet", .95, 0), "i_cream": ("#eadfc9", None, .8, 0), "i_navy": ("#2c3a7c", None, .55, 0), "i_teal": ("#1d6358", None, .7, 0), "i_gold": ("#e0a840", None, .32, .8), "i_coffer": ("#ffffff", "coffer", .6, 0), "i_red": ("#8a2a22", None, .5, 0), "i_ink": ("#1c2028", None, .45, 0), "i_metal": ("#9aa2a8", None, .3, .9), "i_blue": ("#2c5aa0", None, .6, 0), "i_paper": ("#f6f2ea", None, .9, 0), "i_redcloth": ("#b3302a", None, .85, 0), "i_goldcloth": ("#d9a441", None, .85, 0), "i_tealcloth": ("#2f7f86", None, .85, 0), "i_purple": ("#6a5796", None, .85, 0), "screen": ("#274b7a", None, .2, 0), "glass": ("#bfe0e6", None, .05, 0), "glow": ("#ffe2ad", None, 1, 0), "sky": ("#fff1d6", None, 1, 0)}
MATS = {}
def material(n):
    c, pic, rough, metal = LOOK[n]; m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); b.inputs["Base Color"].default_value = (*lin(c), 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; m.use_backface_culling = n != "lattice"
    if pic:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{TEX}/{pic}.png", check_existing=True); nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
        if pic == "lattice" and MODE != "glb": nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
        if pic == "slab": q = nt.nodes.new("ShaderNodeTexImage"); q.image = bpy.data.images.load(f"{TEX}/slab_n.png"); q.image.colorspace_settings.name = 'Non-Color'; k = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(q.outputs["Color"], k.inputs["Color"]); nt.links.new(k.outputs["Normal"], b.inputs["Normal"])
    if n == "tile": v = nt.nodes.new("ShaderNodeVertexColor"); v.layer_name = "Col"; x = nt.nodes.new("ShaderNodeMix"); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = (*lin(c), 1); nt.links.new(v.outputs["Color"], x.inputs[7]); nt.links.new(x.outputs[2], b.inputs["Base Color"])
    glow = {"glow": 3.2, "sky": 5, "screen": 1.2}.get(n)
    if glow: b.inputs["Emission Color"].default_value = (*lin(c), 1); b.inputs["Emission Strength"].default_value = glow
    return m
for n in LOOK: MATS[n] = material(n)
t0 = time.time(); S = bpy.context.scene; ob = {n: build(n, p, MATS) for n, p in (("ext", E_), ("roof", R_), ("int", I_), ("trim", G_))}; lib = {k: build("lib_" + k, p, MATS) for k, p in LIB.items()}; many = []
for k, M in INST: o = bpy.data.objects.new("x_" + k, lib[k].data); o.matrix_world = FLIP @ M @ FLIP.inverted(); S.collection.objects.link(o); many.append(o)
for o in lib.values(): S.collection.objects.unlink(o)
print("built", round(time.time() - t0, 1), {n: tris(o) for n, o in ob.items()}, "instances", len(many), flush=True)
# ---------- light: the same low sun as in the park, and lamps inside ----------
def B(x, y, z): return Vector((x, -z, y))
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", 'SUN')); sun.data.energy = 5.5; sun.data.angle = .02; sun.data.color = (1, .72, .45); sun.rotation_euler = (-B(-42, 33, 48)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(sun)
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes["Background"] if "Background" in W.node_tree.nodes else W.node_tree.nodes.new("ShaderNodeBackground"); bg.inputs[0].default_value = (.62, .66, .95, 1); bg.inputs[1].default_value = .9
def lamp(kind, e, at, to, size=1, col=(1, .84, .62), spot=.9):
    l = bpy.data.lights.new("l", kind); l.energy = e; l.color = col; o = bpy.data.objects.new("l", l); o.location = B(*at); o.rotation_euler = (B(*to) - B(*at)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': l.size = size
    if kind == 'SPOT': l.spot_size = spot; l.spot_blend = .6; l.shadow_soft_size = .3
    S.collection.objects.link(o); o.visible_camera = False
lamp('AREA', 3600, (0, 15.6, -1), (0, 0, -1), 5.5)
for i in range(12): a = i / 12 * 2 * pi; lamp('SPOT', 620, (sin(a) * 9.7, 10.2, -1 + cos(a) * 9.7), (sin(a) * 9.7, 0, -1 + cos(a) * 9.7), spot=1.25)
for x in (-13.5, 13.5): [lamp('SPOT', 800, (x, 10.4, z), (x * 1.02, 0, z), spot=1.5) for z in (-11, -4, 3, 10)]
for x in (-4.6, 0, 4.6): lamp('SPOT', 380, (x, 10.3, -7.2), (x, .6, -11), spot=.8, col=(1, .9, .76))
lamp('AREA', 420, (0, .95, -13.9), (0, 8, -14.8), 3)
for x in (-9, 0, 9): lamp('SPOT', 900, (x, 10.4, 11.5), (x, 5, 14.7), spot=1.6)
lamp('AREA', 210, (0, 10.2, -1), (0, 16, -1), 14)
for s in (-1, 1):
    for z in range(-12, 15, 4): lamp('SPOT', 700, (s * 14.4, 6.4, z), (s * 15.2, 11, z), spot=2.6); lamp('SPOT', 560, (s * 13.6, 9.9, z), (s * 16.8, 3.2, z), spot=1.5)
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.view_settings.view_transform = 'AgX'
if MODE == "look":
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera = cam; cam.data.angle = .95; S.render.resolution_x, S.render.resolution_y = 960, 540; S.cycles.samples = int(os.environ.get("N", 24)); S.render.image_settings.file_format = 'JPEG'
    for i, (p, q) in enumerate((((4, 8.5, 46), (0, 9.5, 15)), ((9, 5.5, 25), (-3, 9.5, 14)), ((0, 5, 13.5), (0, 5.5, -10)), ((-13, 5.5, 4), (6, 4.6, -11)), ((0, 2.6, -10.4), (0, 5.4, 10)), ((3, 2.2, 1.5), (-1, 12, -2)))):
        if len(sys.argv) > 2 and str(i) not in sys.argv[2]: continue
        cam.location = B(*p); cam.rotation_euler = (B(*q) - B(*p)).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f"{WORK}/look{i}.jpg"; t = time.time(); bpy.ops.render.render(write_still=True); print(i, round(time.time() - t, 1), flush=True)

# ---------- baking ----------
import cv2
def bury(names):   # throw away faces that nobody can ever see: backs of boxes, insides of walls
    from mathutils.bvhtree import BVHTree
    V, Fs = [], []
    for n in names: me = ob[n].data; b = len(V); V += [v.co.copy() for v in me.vertices]; Fs += [[b + k for k in p.vertices] for p in me.polygons]
    tree = BVHTree.FromPolygons(V, Fs); rng = np.random.default_rng(1); dirs = [Vector(q) for q in rng.normal(size=(40, 3))]; [d.normalize() for d in dirs]
    for n in names:
        me = ob[n].data; bm = bmesh.new(); bm.from_mesh(me); gone = []
        for f in bm.faces:
            c = f.calc_center_median(); pts = [c] + [c.lerp(v.co, .85) for v in f.verts[:8]]; seen = False
            if f.calc_area() > 3: e = f.verts; pts += [e[0].co.lerp(e[1].co, a).lerp(e[-1].co.lerp(e[-2].co, a), b) for a in (.1, .3, .5, .7, .9) for b in (.15, .5, .85)] if len(e) > 3 else []
            for p in pts:
                for d in dirs:
                    q = d if d.dot(f.normal) > 0 else -d
                    if q.dot(f.normal) < .15: continue
                    hit, nn, _, dist = tree.ray_cast(p + f.normal * .004, q)
                    if dist is None or dist > .45 and nn.dot(q) < 0: seen = True; break
                if seen: break
            if not seen: gone.append(f)
        k = len(bm.faces); bmesh.ops.delete(bm, geom=gone, context='FACES'); bm.to_mesh(me); bm.free(); print(n, k, "faces, hidden:", len(gone), flush=True)
def atlas(o, name, margin):
    uv = o.data.uv_layers.new(name=name); o.data.uv_layers.active = uv; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=margin, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    uv = o.data.uv_layers[name]; a = np.empty(len(uv.data) * 2, 'f'); uv.data.foreach_get("uv", a); a = a.reshape(-1, 2); n = np.array([p.loop_total for p in o.data.polygons]); st = np.array([p.loop_start for p in o.data.polygons]); area = sum(abs(sum(a[q + i][0] * a[q + (i + 1) % k][1] - a[q + (i + 1) % k][0] * a[q + i][1] for i in range(k))) / 2 for q, k in zip(st, n)); print(name, "atlas filled", round(float(area), 2), flush=True)
def bake(o, name, size, samples, kind, **kw):
    im = bpy.data.images.new(name, size, size, float_buffer=True, alpha=True); im.generated_color = (0, 0, 0, 0); hold = []
    for s in o.material_slots:
        nt = s.material.node_tree; t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = o.data.uv_layers.active.name; nt.links.new(u.outputs[0], t.inputs[0]); nt.nodes.active = t; t.select = True; hold.append((nt, t, u))
    # pictures must go on using the first uv layer
    o.data.uv_layers["UVMap"].active_render = True; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = samples; S.render.bake.margin = 0; t0 = time.time(); bpy.ops.object.bake(type=kind, margin=0, use_clear=True, **kw)
    a = np.empty(size * size * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(size, size, 4)[::-1].copy(); print(name, "baked", round(time.time() - t0), "s", flush=True)
    for nt, t, u in hold: nt.nodes.remove(t); nt.nodes.remove(u)
    return a
def fill(a, mask, n):   # grow the edges, so that no black seeps in
    a, m = a.copy(), mask.astype('f')
    for _ in range(n):
        w = cv2.blur(m, (3, 3)); q = cv2.blur(a * m[..., None], (3, 3)); g = (m < .5) & (w > 1e-4); a[g] = (q / np.maximum(w, 1e-6)[..., None])[g]; m[g] = 1
    return a
def calm(a, mask):   # Intel's denoiser has a mode made for light baked into pictures: pip install pyoidn
    import pyoidn; tool = os.path.join(os.path.dirname(pyoidn.__file__), "oidn/bin/oidnDenoise"); os.chmod(tool, 0o755); f = fill(a, mask, 12).astype('<f4'); h, w, _ = f.shape
    with open(WORK + "/in.pfm", "wb") as o: o.write(f"PF\n{w} {h}\n-1.0\n".encode()); o.write(f[::-1].tobytes())
    subprocess.run([tool, "-f", "RTLightmap", "--hdr", WORK + "/in.pfm", "-o", WORK + "/out.pfm"], check=True, stdout=subprocess.DEVNULL, env={**os.environ, "LD_LIBRARY_PATH": os.path.join(os.path.dirname(pyoidn.__file__), "oidn/lib")}); q = open(WORK + "/out.pfm", "rb"); [q.readline() for _ in range(3)]; return np.frombuffer(q.read(), '<f4').reshape(h, w, 3)[::-1].copy()
if MODE in ("bake", "all"):
    SZ, N = int(os.environ.get("SIZE", 2048)), int(os.environ.get("N", 48))
    bury(["int", "ext", "roof"]); atlas(ob["int"], "light", .0006); atlas(ob["ext"], "light", .0008)
    a = bake(ob["int"], "L", SZ, N, 'DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); np.save(WORK + "/light.npy", a.astype('f2'))
    W.light_settings.distance = 3.5; b = bake(ob["ext"], "A", 1024, 40, 'AO'); np.save(WORK + "/ao.npy", b.astype('f2')); bpy.ops.wm.save_as_mainfile(filepath=WORK + "/hall.blend", compress=False)
SC = 4.0; os.makedirs(OUT, exist_ok=True); from PIL import Image as PI
def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a**(1 / 2.4) - .055)
if MODE == "all":
    a, m = a[..., :3], a[..., 3] > .5; a = fill(calm(a, m), m, 8); PI.fromarray((srgb(a / SC) * 255 + .5).astype(np.uint8)).save(OUT + "/hall-light.webp", quality=86, method=6)
    q, mq = b[..., :1], b[..., 3] > .5; q = fill(np.repeat(q, 3, 2), mq, 6); PI.fromarray((np.clip(q[..., 0], 0, 1) * 255).astype(np.uint8)).convert("RGB").save(OUT + "/hall-ao.webp", quality=80, method=6)
    # how bright it is where each seat stands
    me = ob["int"].data; uv = me.uv_layers["light"].data; soft_ = cv2.blur(a, (SZ // 90, SZ // 90)); names = [x.name for x in me.materials]; floor = []
    for p in me.polygons:
        if names[p.material_index] == "i_carpet" and p.normal.z > .6: c = p.center; u = np.mean([uv[i].uv[:] for i in p.loop_indices], 0); floor.append((c.x, -c.y, u[0], u[1]))
    floor = np.array(floor)
    def bright(x, z): k = floor[np.argmin((floor[:, 0] - x)**2 + (floor[:, 1] - z)**2)]; c = soft_[min(SZ - 1, int((1 - k[3]) * SZ)), min(SZ - 1, int(k[2] * SZ))]; return [round(float(v), 3) for v in c]
    for o, (k, M) in zip(many, INST):
        if k in ("seat", "chair", "tablet", "plate", "mic"): o["c"] = bright(M.translation.x, M.translation.z) if k != "chair" else [1.1, .95, .8]
    # soft shade inside the folds of each seat, kept at its corners
    W.light_settings.distance = .5
    for k in ("seat", "chair", "plate", "tablet", "mic"):
        o = lib[k]; S.collection.objects.link(o); o.location = (200, 0, 0); mesh = o.data; at = mesh.color_attributes.new("Col", 'FLOAT_COLOR', 'POINT') if "Col" not in mesh.color_attributes else mesh.color_attributes["Col"]; mesh.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = 48; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); n = len(mesh.vertices); c = np.empty(n * 4, 'f'); at.data.foreach_get("color", c); c = c.reshape(-1, 4); nn = np.empty(n * 3, 'f'); mesh.vertices.foreach_get("normal", nn); up = nn.reshape(-1, 3)[:, 2]; c[:, :3] = np.clip(c[:, :1] * (.62 + .38 * up[:, None]), 0, 1); c[:, 3] = 1; at.data.foreach_set("color", c.ravel()); S.collection.objects.unlink(o)
    # plain materials for the file: name, colour, picture
    for n, m in MATS.items():
        nt = m.node_tree; bs = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); [nt.links.remove(l) for i in ("Alpha", "Normal") for l in list(bs.inputs[i].links)]; bs.inputs["Emission Strength"].default_value = 0
        if n == "tile": [nt.links.remove(l) for l in list(bs.inputs["Base Color"].links)]
    bpy.ops.object.select_all(action='DESELECT')
    for n, o in ob.items(): o.name = n; o.select_set(True)
    for o in many: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=WORK + "/raw.glb", use_selection=True, export_apply=False, export_extras=True, export_image_format='AUTO', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_tangents=False, export_animations=False, export_yup=True)
    print("raw", os.path.getsize(WORK + "/raw.glb") // 1024, "KB"); subprocess.run(["node", HERE + "/shrink.mjs", WORK + "/raw.glb", OUT + "/hall.json"], check=True)
