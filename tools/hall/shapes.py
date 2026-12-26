"""Shape helpers. Everything is in the building's own metres: x to the right, y up, z to the front. Blender's axes are set at the very end."""
import math, bmesh, bpy, numpy as np
from mathutils import Matrix, Vector
sin, cos, pi = math.sin, math.cos, math.pi
class Part:
    """One mesh in the making: points, faces with uv, a material for each face."""
    def __init__(self): self.v, self.f, self.uv, self.m, self.c = [], [], [], [], []
    def add(self, vs, fs, mat, uvs=None, M=None, col=None, scale=2):
        b = len(self.v); vs = [Vector(p) for p in vs]; 
        for i, f in enumerate(fs):
            if uvs: u = uvs[i]
            else:
                n = (vs[f[1]] - vs[f[0]]).cross(vs[f[2]] - vs[f[0]]); a = max(range(3), key=lambda k: abs(n[k])); u = [((p.z, p.y), (p.x, p.z), (p.x, p.y))[a] for p in (vs[k] for k in f)]; u = [(q[0] / scale, q[1] / scale) for q in u]
            k0, k1 = (16 * math.floor(min(q[i] for q in u) / 16 + .5) for i in (0, 1)); u = [(q[0] - k0, q[1] - k1) for q in u] if k0 or k1 else u   # keep the numbers small
            self.f.append([b + k for k in f]); self.uv.append(u); self.m.append(mat)
        self.v += [M @ p for p in vs] if M else vs; self.c += [col if col is not None else 1.0] * len(vs) if not isinstance(col, list) else col; return self
def T(x=0, y=0, z=0, ry=0, rx=0, rz=0, s=1): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ (Matrix.Diagonal((*s, 1)) if isinstance(s, (tuple, list)) else Matrix.Scale(s, 4))
_cache = {}
def boxgeo(w, h, d, bev, seg):
    k = (round(w, 3), round(h, 3), round(d, 3), bev, seg)
    if k not in _cache:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); b = min(bev, w * .45, h * .45, d * .45)
        if b > 0: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=seg, profile=.5, affect='EDGES')
        bm.verts.ensure_lookup_table(); _cache[k] = ([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()
    return _cache[k]
def box(P, mat, w, h, d, x, y, z, ry=0, rx=0, rz=0, bev=.02, seg=1, uv=None, col=None, turn=False):
    """y is the bottom. uv="fit" puts one whole picture on the front and back."""
    vs, fs = boxgeo(w, h, d, bev, seg); u = None
    if uv == "fit": u = [[(vs[k].x / w + .5, vs[k].y / h + .5) for k in f] for f in fs]
    elif isinstance(uv, tuple): u = [[(vs[k].x / uv[0] + .5, vs[k].y / h + .5) if abs(vs[f[0]].z - vs[f[1]].z) < 1e-5 and abs(vs[f[1]].z - vs[f[2]].z) < 1e-5 else ((vs[k].z if d > w else vs[k].x) / uv[0] + .5, vs[k].y / h + .5) for k in f] for f in fs]
    elif turn: u = [[(vs[k].y / 2, (vs[k].x + vs[k].z) / 2) for k in f] for f in fs]
    P.add(vs, fs, mat, u, T(x, y + h / 2, z, ry, rx, rz), col)
def lathe(P, mat, prof, x=0, y=0, z=0, n=20, a0=0, a1=2 * pi, M=None, inside=False, cap=True, ucount=1, col=None, pieces=1):
    if pieces > 1:
        for i in range(pieces): lathe(P, mat, prof, x, y + .0008 * (i % 2), z, max(1, n // pieces), a0 + (a1 - a0) * i / pieces, a0 + (a1 - a0) * (i + 1) / pieces, M, inside, False, ucount / pieces, col)
        return
    full = abs(a1 - a0 - 2 * pi) < 1e-6; N = n if full else n + 1; vs, fs, us = [], [], []; L = [0]
    for i in range(1, len(prof)): L.append(L[-1] + math.dist(prof[i], prof[i - 1]))
    for r, h in prof:
        for i in range(N): a = a0 + (a1 - a0) * i / n; vs.append((x + sin(a) * r, y + h, z + cos(a) * r))
    for j in range(len(prof) - 1):
        for i in range(n):
            a, b = j * N + i, j * N + (i + 1) % N; c, d = a + N, b + N; q = [a, b, d, c]; u = [(i / n * ucount, L[j]), ((i + 1) / n * ucount, L[j]), ((i + 1) / n * ucount, L[j + 1]), (i / n * ucount, L[j + 1])]
            if prof[j][0] < 1e-6: q, u = [q[0], q[2], q[3]], [u[0], u[2], u[3]]
            elif prof[j + 1][0] < 1e-6: q, u = q[:3], u[:3]
            if inside: q.reverse(); u.reverse()
            fs.append(q); us.append(u)
    if cap and full:
        for j, rev in ((0, True), (len(prof) - 1, False)):
            if prof[j][0] > 1e-6: q = [j * N + i for i in range(N)]; fs.append(q[::-1] if rev != inside else q); us.append([(vs[k][0] / 2, vs[k][2] / 2) for k in fs[-1]])
    P.add(vs, fs, mat, us, M, col)
def sweep(P, mat, path, sec, closed=False, up=(0, 1, 0), caps=True, uscale=2, col=None, flip=False):
    """Pull a section [(side, up)] along a path. side points to the right of the walking direction."""
    path = [Vector(p) for p in path]; n, m = len(path), len(sec); up = Vector(up); vs = []; run = [0]
    for i in range(n):
        a = path[i - 1] if i or closed else path[0]; b = path[(i + 1) % n] if i < n - 1 or closed else path[-1]; d0, d1 = path[i] - a, b - path[i]; d0 = d0.normalized() if d0.length > 1e-9 else d1.normalized(); d1 = d1.normalized() if d1.length > 1e-9 else d0; t = (d0 + d1).normalized(); s = t.cross(up).normalized(); u = s.cross(t).normalized(); k = 1 / max(.35, t.dot(d0))
        if i: run.append(run[-1] + (path[i] - path[i - 1]).length)
        vs += [path[i] + s * q[0] * k + u * q[1] for q in sec]
    L = [0]; 
    for j in range(m): L.append(L[-1] + math.dist(sec[j], sec[(j + 1) % m]))
    fs, us = [], []; run.append(run[-1] + (path[0] - path[-1]).length)
    for i in range(n if closed else n - 1):
        for j in range(m):
            a, b, c, d = i * m + j, i * m + (j + 1) % m, ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j; q, w = [a, b, c, d], [(run[i] / uscale, L[j] / uscale), (run[i] / uscale, L[j + 1] / uscale), (run[i + 1] / uscale, L[j + 1] / uscale), (run[i + 1] / uscale, L[j] / uscale)]
            if flip: q.reverse(); w.reverse()
            fs.append(q); us.append(w)
    if caps and not closed:
        for q in (list(range(m))[::-1], [(n - 1) * m + j for j in range(m)]):
            if flip: q = q[::-1]
            fs.append(q); us.append([(sec[k % m][0] / uscale, sec[k % m][1] / uscale) for k in q])
    # turn the faces outwards: a closed body must hold a positive volume
    vol = 0
    for f in fs:
        for k in range(1, len(f) - 1): vol += vs[f[0]].dot(vs[f[k]].cross(vs[f[k + 1]]))
    if (caps or closed) and vol < 0: fs = [f[::-1] for f in fs]; us = [u[::-1] for u in us]
    if closed and n <= 8:
        for i in range(n): k = [j for f in fs[i * m:(i + 1) * m] for j in f]; w = sorted(set(k)); q = {b: a for a, b in enumerate(w)}; P.add([vs[j] + Vector((0, .0008 * (i % 2), 0)) for j in w], [[q[j] for j in f] for f in fs[i * m:(i + 1) * m]], mat, us[i * m:(i + 1) * m], None, col)
        return
    P.add(vs, fs, mat, us, None, col)
def grid(P, mat, fn, nu, nv, uvfn=None, flip=False, colfn=None):
    vs, col = [], []
    for j in range(nv + 1):
        for i in range(nu + 1): vs.append(fn(i / nu, j / nv)); col.append(colfn(i / nu, j / nv) if colfn else 1.0)
    fs, us = [], []; uvfn = uvfn or (lambda u, v: (u, v))
    for j in range(nv):
        for i in range(nu):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; q = q[::-1] if flip else q; fs.append([b * (nu + 1) + a for a, b in q]); us.append([uvfn(a / nu, b / nv) for a, b in q])
    P.add(vs, fs, mat, us, None, col)
def plate(P, mat, pts, depth, M=None, bev=.02, col=None):
    """A flat outline (x, y), counter-clockwise, given thickness along z and softened edges."""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, -depth / 2)) for x, y in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bev: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > .6 and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bev, segments=1, affect='EDGES')
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); P.add([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], mat, None, M, col); bm.free()
def ball(P, mat, r, x, y, z, s=(1, 1, 1), n=10, col=None, M=None): lathe(P, mat, [(r * sin(pi * i / (n // 2 + 1)), -r * cos(pi * i / (n // 2 + 1))) for i in range(n // 2 + 2)], n=n, M=(M or Matrix()) @ T(x, y, z, s=s), cap=False, col=col)
FLIP = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # to Blender's axes
def build(name, P, mats, angle=38):
    me = bpy.data.meshes.new(name); me.from_pydata([FLIP @ Vector(p) for p in P.v], [], P.f); used = sorted(set(P.m)); [me.materials.append(mats[m]) for m in used]; ix = {m: i for i, m in enumerate(used)}
    me.polygons.foreach_set("material_index", [ix[m] for m in P.m]); uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", [c for f in P.uv for q in f for c in q])
    if any(c != 1.0 for c in P.c) or 'tile' in P.m: a = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT'); a.data.foreach_set("color", [q for c in P.c for q in ((c, c, c, 1) if not isinstance(c, tuple) else (*c, 1))])
    me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle)); m = o.modifiers.new("n", 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 80; bpy.ops.object.modifier_apply(modifier="n"); return o
def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
