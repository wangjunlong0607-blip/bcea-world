"""python3 tools/isle/make.py iowa|dc look [numbers]|all     needs: pip install bpy numpy opencv-python-headless pillow pyoidn
look: a few pictures from Blender. all: works out the light inside the rooms, then writes public/models/<name>.json, <name>-light.webp and <name>-ao.webp.
Each island has its own folder in tools: model.py (the shapes), textures.py, light.py (lamps in the rooms, and where the pictures are taken from)."""
import sys, os, time, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); NAME = sys.argv.pop(1); SRC = os.path.join(HERE, "..", NAME); sys.path[:0] = [HERE, SRC]
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); from model import *
import numpy as np, cv2
MODE = sys.argv[1] if len(sys.argv) > 1 else "look"; WORK = os.environ.get("WORK", "/tmp/" + NAME); TEX = WORK + "/tex"; OUT = os.path.join(HERE, "../../public/models"); os.makedirs(WORK, exist_ok=True)
if not os.path.exists(TEX + "/done"): [subprocess.run([sys.executable, f"{HERE}/../{n}/textures.py", TEX], check=True) for n in dict.fromkeys(("iowa", NAME))]; open(TEX + "/done", "w").close()
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055)**2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
PIC = {"rose", "bluebrick", "creambrick", "stone", "rubble", "i_ball", "i_space", "siding", "brick", "tan", "shingle", "barn", "metal", "wood", "conc", "quilt", "stripe", "hay", "i_floor", "i_gym", "i_check", "i_tin", "i_block", "i_quilt", "i_map", "i_vct", "i_drop"}
# name: colour, roughness, metal
LOOK = {**{n: ("#ffffff", .75, 0) for n in PIC}, "metal": ("#ffffff", .45, .35), "white": ("#f6f3ea", .6, 0), "cream": ("#efe3c6", .65, 0), "butter": ("#ecd394", .7, 0), "sage": ("#a9b999", .7, 0), "red": ("#a62f28", .5, 0), "green": ("#2f5a45", .5, 0), "navy": ("#2a3566", .5, 0), "teal": ("#2f7f86", .4, 0), "blue": ("#4a72a8", .3, .1), "copper": ("#6d9f8b", .6, 0), "gold": ("#e0a840", .3, .75), "chrome": ("#d5dade", .2, .8), "steel": ("#8f999e", .45, .5), "ink": ("#22252b", .6, 0), "bus": ("#eeb021", .45, 0), "tan2": ("#b79a6c", .6, 0), "waterblue": ("#b9d2de", .45, .1), "canvas": ("#3f6b57", .8, 0), "pane": ("#54677a", .12, .2), "shopglass": ("#6b7680", .1, .15), "stained": ("#6d5aa0", .3, 0), "face": ("#fdf6e2", .6, 0), "lampglass": ("#fff6dd", .2, 0), "floodlight": ("#eef3f7", .2, 0), "glowball": ("#fff0cf", .5, 0), "leafy": ("#5d8a3c", .9, 0), "leaf": ("#ffffff", 1, 0), "plant": ("#ffffff", 1, 0), "bark": ("#6e5843", 1, 0), "water": ("#5b8ea0", .1, 0), "glass": ("#bfe0e6", .05, 0), "glow": ("#ffe2ad", 1, 0), "sky": ("#fdf7ea", 1, 0),
  "i_wood": ("#a87749", .5, 0), "i_dark": ("#54402f", .5, 0), "i_white": ("#f1ece0", .7, 0), "i_sage": ("#b9c4a6", .85, 0), "i_mint": ("#b5d3c4", .7, 0), "i_butter": ("#ecd9a6", .85, 0), "i_red": ("#b23230", .45, 0), "i_navy": ("#2f3f74", .8, 0), "i_blue": ("#3f69a6", .5, 0), "i_yellow": ("#ecbf3e", .6, 0), "i_paper": ("#f8f4ea", .9, 0), "i_ink": ("#23262c", .5, 0), "i_steel": ("#b4bbbf", .4, .4), "i_chrome": ("#d7dcdf", .25, .7), "i_gold": ("#dba53e", .35, .7), "i_brick": ("#9a5440", .9, 0), "i_leafy": ("#5f8f45", .9, 0), "i_cream": ("#ebe5d6", .85, 0), "i_carpet": ("#b99a78", .95, 0), "i_tile": ("#c9bda8", .5, 0), "i_brown": ("#8a5a3a", .9, 0), "i_rust": ("#a86848", .9, 0), "lime": ("#e9e2d0", .7, 0), "road": ("#77726c", .9, 0), "pearl": ("#f1ece6", .22, .15), "shell": ("#7d7480", .4, .1), "rind": ("#3f7a3a", .5, 0), "melon": ("#e0504a", .5, 0), "boulder": ("#a8917c", .95, 0), "rock": ("#a39b8e", .95, 0), "i_gold2": ("#cf9a54", .95, 0)}
LOOK["i_pane"] = ("#39424b", .2, .1); LOOK["i_mirror"] = ("#bccaca", .1, .2)
import light; LOOK.update({k: v for k, v in getattr(light, "LOOK", {}).items()}); PIC |= getattr(light, "PIC", set())
MATS = {}
def material(n):
    c, rough, metal = LOOK[n]; m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); b.inputs["Base Color"].default_value = (*lin(c), 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; m.use_backface_culling = True
    if n in PIC: t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{TEX}/{n}.png", check_existing=True); nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if n in ("leaf", "plant"): v = nt.nodes.new("ShaderNodeVertexColor"); v.layer_name = "Col"; nt.links.new(v.outputs["Color"], b.inputs["Base Color"])
    if n == "glass": t = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(t.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
    glow = {"glow": 7, "sky": 4}.get(n)
    if glow: b.inputs["Emission Color"].default_value = (*lin(c), 1); b.inputs["Emission Strength"].default_value = glow
    return m
t0 = time.time(); used = {m for P in [E_, I_, *LIB.values(), *STOCK.values()] for m in P.m}; missing = used - set(LOOK); assert not missing, missing
for n in used: MATS[n] = material(n)
S = bpy.context.scene; ob = {"ext": build("ext", E_, MATS), "int": build("int", I_, MATS)}; lib = {k: build("lib_" + k, p, MATS) for k, p in LIB.items()}; many = []; store = {k: build("stock_" + k, p, MATS, 60 if k in ("oak", "maple", "cottonwood") else 38) for k, p in STOCK.items()}
for k, M in INST: o = bpy.data.objects.new("x_" + k, lib[k].data); o.matrix_world = FLIP @ M @ FLIP.inverted(); S.collection.objects.link(o); many.append(o)
for o in [*lib.values(), *store.values()]: S.collection.objects.unlink(o)
print("built", round(time.time() - t0, 1), {n: tris(o) for n, o in ob.items()}, "instances", len(many), {k: tris(o) for k, o in store.items()}, flush=True)
def B(x, y, z): return Vector((x, -z, y))
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", 'SUN')); sun.data.energy = 5.5; sun.data.angle = .02; sun.data.color = (1, .72, .45); sun.rotation_euler = (-B(*getattr(light, "SUN", (-42, 33, 48)))).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(sun)
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; bg = next((q for q in W.node_tree.nodes if q.type == 'BACKGROUND'), None) or W.node_tree.nodes.new("ShaderNodeBackground"); bg.inputs[0].default_value = (.66, .70, .92, 1); bg.inputs[1].default_value = 1.1
bpy.ops.mesh.primitive_plane_add(size=420, location=(0, 0, -.03)); land = bpy.context.object; g = bpy.data.materials.new("land"); g.use_nodes = True; next(q for q in g.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs["Base Color"].default_value = (.20, .26, .08, 1); land.data.materials.append(g)
def lamp(b, e, x, y, z, size=1.2, sizey=None, col=(1, .84, .62), down=True):   # in the room's own metres
    l = bpy.data.lights.new("l", 'AREA'); l.energy = e; l.color = col; l.size = size
    if sizey: l.shape = 'RECTANGLE'; l.size_y = sizey
    o = bpy.data.objects.new("l", l); p = b["M"] @ Vector((x, y, z)); o.location = B(*p); o.rotation_euler = (0 if down else pi, 0, b["rot"] * pi / 2); S.collection.objects.link(o); o.visible_camera = False
light.lamps(lamp, TOWN)
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 8; S.view_settings.view_transform = 'AgX'
VIEWS = light.VIEWS
if MODE == "look":
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera = cam; cam.data.angle = 1.15; cam.data.clip_end = 900; S.render.resolution_x, S.render.resolution_y = 800, 450; S.cycles.samples = int(os.environ.get("N", 12)); S.render.image_settings.file_format = 'JPEG'
    for i, (p, q) in enumerate(VIEWS):
        if len(sys.argv) > 2 and str(i) not in sys.argv[2].split(","): continue
        cam.location = B(*p); cam.rotation_euler = (B(*q) - B(*p)).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f"{WORK}/look{i}.jpg"; t = time.time(); bpy.ops.render.render(write_still=True); print(i, round(time.time() - t, 1), flush=True)
# ---------- baking (the same steps as for the assembly hall) ----------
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
def even(a, mask):   # what the denoiser leaves behind: large pale stains and a tint. Smooths them where nothing really changes, keeps the edges of shadows
    f = np.maximum(a, 1e-4).astype('f4'); lum = f @ np.array((.2126, .7152, .0722), 'f4'); g = np.log2(lum); wide = fill(np.repeat(g[..., None], 3, 2), mask, 14)[..., 0].astype('f4')
    for _ in range(2): wide = cv2.bilateralFilter(wide, 23, .28, 8)
    tint = f / lum[..., None]; t2 = cv2.GaussianBlur(fill(tint, mask, 14).astype('f4'), (0, 0), 6); tint = 1 + (t2 - 1) * .55; out = np.exp2(wide)[..., None] * tint; return np.where(mask[..., None], out, a)
SC = 4.0; os.makedirs(OUT, exist_ok=True); from PIL import Image as PI
def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a**(1 / 2.4) - .055)
def shade(o, dist, samples=40):   # soft shade kept at the corners of a shape
    mesh = o.data; W.light_settings.distance = dist; at = mesh.color_attributes.new("Col", 'FLOAT_COLOR', 'POINT') if "Col" not in mesh.color_attributes else mesh.color_attributes["Col"]; mesh.color_attributes.active_color = at; o.location = (600, 0, 0); S.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = samples; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); n = len(mesh.vertices); c = np.empty(n * 4, 'f'); at.data.foreach_get("color", c); c = c.reshape(-1, 4); nn = np.empty(n * 3, 'f'); mesh.vertices.foreach_get("normal", nn); up = nn.reshape(-1, 3)[:, 2]; c[:, :3] = np.clip(np.maximum(c[:, :1], .5) * (.66 + .34 * up[:, None]), 0, 1); c[:, 3] = 1; at.data.foreach_set("color", c.ravel()); S.collection.objects.unlink(o); o.location = (0, 0, 0)
if MODE == "all":
    # KEEP=1: only the outside has changed, take the light of last time
    SZ, N = int(os.environ.get("SIZE", 2048)), int(os.environ.get("N", 40)); atlas(ob["int"], "light", 1.6 / SZ); atlas(ob["ext"], "light", .0003)
    a = np.load(WORK + "/light.npy").astype('f4') if os.environ.get("KEEP") else bake(ob["int"], "L", SZ, N, 'DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); np.save(WORK + "/light.npy", a.astype('f2')); W.light_settings.distance = 3; b = bake(ob["ext"], "A", 2048, 24, 'AO'); np.save(WORK + "/ao.npy", b.astype('f2'))
    a, m = a[..., :3], a[..., 3] > .5; a = fill(even(calm(a, m), m), m, 8); PI.fromarray((srgb(a / SC) * 255 + .5).astype(np.uint8)).save(OUT + f"/{NAME}-light.webp", quality=86, method=6)
    q, mq = b[..., :1], b[..., 3] > .5; q = fill(calm(np.repeat(q, 3, 2), mq), mq, 6); PI.fromarray((np.clip(q[..., 0], 0, 1) * 255).astype(np.uint8)).convert("RGB").save(OUT + f"/{NAME}-ao.webp", quality=72, method=6)
    # how bright it is where each loose thing stands: taken from the floor under it
    me = ob["int"].data; uv = me.uv_layers["light"].data; soft_ = cv2.blur(a, (SZ // 90, SZ // 90)); names = [x.name for x in me.materials]; floors = []
    for p in me.polygons:
        if names[p.material_index] in ("i_floor", "i_check", "i_gym", "i_carpet", "i_tile", "i_vct", "i_marble", "i_lawn") and p.normal.z > .9 and p.area > 6: P0 = [me.vertices[k].co for k in p.vertices]; U0 = [np.array(uv[k].uv[:]) for k in p.loop_indices]; q = np.array([soft_[min(SZ - 1, max(0, int((1 - u[1]) * SZ))), min(SZ - 1, max(0, int(u[0] * SZ)))] for u in (U0[0] + (U0[1] - U0[0]) * i / 20 + (U0[3] - U0[0]) * j / 20 for i in range(1, 20) for j in range(1, 20))]); floors.append((P0, U0, np.percentile(q, 60, 0)))
    def bright(x, z):
        for P0, U0, usual in floors:
            o, e, f = P0[0], P0[1] - P0[0], P0[3] - P0[0]; d = Vector((x, -z, 0)) - Vector((o.x, o.y, 0)); s, t = d.dot(e) / e.length_squared, d.dot(f) / f.length_squared
            if -.02 < s < 1.02 and -.02 < t < 1.02: c = U0[0] + (U0[1] - U0[0]) * s + (U0[3] - U0[0]) * t; v = soft_[min(SZ - 1, max(0, int((1 - c[1]) * SZ))), min(SZ - 1, max(0, int(c[0] * SZ)))]; v = np.maximum(v, usual * .75); return [round(float(k) * .8 + .16, 3) for k in v]   # a rug on the floor must not make a chair dark
        return [1, .9, .75]
    INNER = {k for k, p in LIB.items() if any(m.startswith("i_") for m in p.m)}
    for o, (k, M) in zip(many, INST):
        if k in INNER: o["c"] = bright(M.translation.x, M.translation.z)
    for k in INNER: shade(lib[k], .5)
    for n, m in MATS.items(): bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs["Emission Strength"].default_value = 0; [m.node_tree.links.remove(l) for l in list(bs.inputs["Base Color"].links) if n in ("leaf", "plant")]; o_ = next(q for q in m.node_tree.nodes if q.type == 'OUTPUT_MATERIAL'); m.node_tree.links.new(bs.outputs[0], o_.inputs[0])
    S.collection.objects.unlink(land); [S.collection.objects.link(o) for o in store.values()]; bpy.ops.object.select_all(action='DESELECT')
    for n, o in ob.items(): o.name = n
    for o in [*ob.values(), *many, *store.values()]: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=WORK + "/raw.glb", use_selection=True, export_apply=False, export_extras=True, export_image_format='AUTO', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_tangents=False, export_animations=False, export_yup=True)
    print("raw", os.path.getsize(WORK + "/raw.glb") // 1024, "KB"); subprocess.run(["node", HERE + "/../hall/shrink.mjs", WORK + "/raw.glb", OUT + f"/{NAME}.json"], check=True)
