"""The assembly hall. Sizes that visitors bump into (walls, desks, stairs, dais) are the ones in public/js/layout.mjs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
W2, D2, TOP, CZ = 17, 15, 2.6, -10
rows = [8, 11.2, 14.4, 17.6, 20.8]
def F(x, z): return .65 if z < -8.2 and abs(x) < 7 else .3 + max(0, min(1, (math.hypot(x, z - CZ) - 7) / 18)) * 2.3
E_, I_, R_ = Part(), Part(), Part()      # outside, inside, roofs
INST = []                                # (shape, matrix): the same shape many times
LIB = {}
def put(k, x, y, z, ry=0, s=1, rx=0, rz=0): INST.append((k, T(x, y, z, ry, rx, rz, s)))
lerp = lambda a, b, k: a + (b - a) * k

# ============ shapes used many times ============
def shape(k):
    LIB[k] = Part(); return LIB[k]
p = shape("post"); box(p, "marble", .2, .92, .2, 0, 0, 0, bev=.03); box(p, "marble", .24, .05, .24, 0, .78, 0, bev=.012); lathe(p, "marble", [(.075, .92), (.1, .95), (.075, .985), (.125, 1.02), (.14, 1.1), (.125, 1.19), (.07, 1.26), (0, 1.29)], n=10, cap=False)
p = shape("panel"); box(p, "marble", 1.4, .1, .13, 0, .7, 0, bev=.03, seg=2); box(p, "marble", 1.4, .42, .07, 0, .1, 0, bev=.02); box(p, "marble", 1.4, .1, .16, 0, 0, 0, bev=.02)
for x in (-.42, 0, .42): lathe(p, "marble", [(.045, .5), (.075, .56), (.05, .62), (.08, .7)], x, 0, 0, n=8, cap=False)
for x in (-.42, .02, .46): box(p, "marble", .36, .26, .09, x - .02, .18, 0, bev=.025)
def arm(P, mat, L, h, d, M): c = h * .75; plate(P, mat, [(-L / 2 + c, 0), (L / 2 - c, 0), (L / 2 - c * .35, h * .3), (L / 2, h * .62), (L / 2, h), (-L / 2, h), (-L / 2, h * .62), (-L / 2 + c * .35, h * .3)], d, M, .0)
p = shape("dougong")                     # brackets that carry the eaves
lathe(p, "blue", [(.13, 0), (.19, .07), (.19, .15)], n=4, a0=pi / 4, a1=pi / 4 + 2 * pi)
for i, (L, y, m) in enumerate(((.72, .12, "green"), (1.02, .33, "blue"), (1.3, .54, "green"))):
    arm(p, m, L, .15, .11, T(0, y, i * .24)); arm(p, "blue" if m == "green" else "green", .62 + i * .5, .15, .11, T(0, y, .1 + i * .12, pi / 2)); box(p, "gold", L * .72, .018, .125, 0, y + .15, i * .24, bev=0)
    for s in (-1, 0, 1): lathe(p, "green" if m == "blue" else "blue", [(.055, y + .15), (.085, y + .19), (.085, y + .23)], s * (L / 2 - .08), 0, i * .24, n=4, a0=pi / 4, a1=pi / 4 + 2 * pi)
p = shape("rafter"); lathe(p, "green", [(.075, 0), (.075, 1.9)], n=8, M=T(0, 0, -1.9, 0, pi / 2), cap=False); lathe(p, "gold", [(0, 0), (.075, 0)], n=8, M=T(0, 0, 0, 0, pi / 2), cap=False)
p = shape("flyer"); box(p, "green", .11, .11, 1.1, 0, -.055, -.55, bev=0); box(p, "gold", .115, .115, .02, 0, -.0575, .005, bev=0)
p = shape("beast")                       # the little guards on the ridges
ball(p, "tile", .15, 0, .2, 0, (.8, 1.25, 1), 8); ball(p, "tile", .11, 0, .47, .06, n=8); lathe(p, "tile", [(.045, 0), (.02, .1), (0, .12)], .055, .53, .02, 6, cap=False); lathe(p, "tile", [(.045, 0), (.02, .1), (0, .12)], -.055, .53, .02, 6, cap=False); box(p, "tile", .07, .24, .07, .06, 0, .12, bev=0); box(p, "tile", .07, .24, .07, -.06, 0, .12, bev=0); plate(p, "tile", [(0, 0), (.16, .1), (.2, .34), (.08, .46), (.1, .26), (0, .16)], .07, T(0, .08, -.1, pi / 2), 0)
def soft(P, mat, w, h, d, M, k=.3, n=4):  # a cushion
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(w, h, d) * k, segments=2, profile=.6, affect='EDGES'); bm.verts.index_update(); P.add([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], mat, None, M); bm.free()
def seat(k, col):
    p = shape(k); soft(p, col, .56, .15, .54, T(0, .47, .02)); soft(p, col, .54, .62, .13, T(0, .86, -.25, 0, -.13)); soft(p, col, .36, .15, .1, T(0, 1.2, -.3, 0, -.13))
    for s in (-1, 1): soft(p, "i_ink", .07, .06, .4, T(s * .31, .68, .0)); box(p, "i_metal", .035, .24, .05, s * .31, .44, -.05, bev=0)
    box(p, "i_wood", .58, .66, .03, 0, .54, -.325, rx=-.13, bev=.01, turn=True); lathe(p, "i_metal", [(.24, 0), (.24, .025), (.05, .06), (.045, .4)], n=12, cap=False)
seat("seat", "i_blue"); seat("chair", "i_red")
p = shape("mic"); lathe(p, "i_ink", [(.05, 0), (.05, .018), (.012, .03)], n=10, cap=False); sweep(p, "i_ink", [(0, .02, 0), (0, .16, .0), (0, .25, .03), (0, .3, .08)], [(.007, .007), (-.007, .007), (-.007, -.007), (.007, -.007)], up=(1, 0, 0)); ball(p, "i_ink", .022, 0, .315, .1, (1, 1, 1.5), 8); lathe(p, "glow", [(.017, 0), (.017, .012)], 0, 0, 0, 8, M=T(0, .298, .072, 0, .9), cap=False)
p = shape("tablet"); box(p, "i_ink", .3, .012, .21, 0, .03, 0, rx=-.32, bev=.004); box(p, "screen", .27, .002, .18, 0, .043, 0, rx=-.32, bev=0); box(p, "i_paper", .19, .008, .26, .33, 0, .0, .1, bev=0)
p = shape("plate"); box(p, "i_wood", .66, .022, .09, 0, 0, 0, bev=.005); box(p, "i_wood", .66, .175, .026, 0, .005, 0, bev=.004)

# ============ outside: three marble terraces and the carved stairs ============
t = TOP / 3; foot = [(0, 0), (.24, 0), (.24, .13), (.2, .16), (.12, .2), (.07, .26), (.07, .52), (.12, .58), (.2, .63), (.24, .67), (.24, .8), (.16, t), (0, t)]
for i in range(3): sweep(E_, "marble", [(-19, i * t, 17.5), (-19, i * t, -17), (19, i * t, -17), (19, i * t, 17.5)], [(-a, b) for a, b in foot], closed=True, flip=True)
for w, d, x, z in ((38, 2.5, 0, 16.25), (38, 2, 0, -16), (2, 30, -18, 0), (2, 30, 18, 0)): box(E_, "marble", w, .12, d, x, TOP - .12, z, bev=0)
n = 14
for i in range(n):
    h = TOP * (1 - i / n)
    for s in (-1, 1): box(E_, "marble", 4.45, h, 7 / n + .03, s * 3.78, 0, 17.5 + (i + .5) * 7 / n, bev=.018)
a = math.atan2(TOP, 7); L = math.hypot(TOP, 7)
plate(E_, "marble", [(-3.5, 0), (3.45, 0), (3.45, .01), (-3.5, TOP - .02)], 3.3, T(0, 0, 21, -pi / 2), 0)
grid(E_, "slab", lambda u, v: (lerp(-1.5, 1.5, u), lerp(.05, TOP + .05, v), lerp(24.5, 17.5, v)), 1, 1)
for s in (-1, 1):
    box(E_, "marble", .3, .16, L, s * 1.62, TOP / 2 - .02, 21, rx=a, bev=.03); box(E_, "marble", .44, .3, L + .1, s * 6.1, TOP / 2 - .2, 21, rx=a, bev=.04); plate(E_, "marble", [(-3.5, 0), (3.5, 0), (3.5, .02), (-3.5, TOP)], .3, T(s * 6.1, 0, 21, -pi / 2), 0)
    for i in range(6): z = 17.75 + i * 1.28; put("post", s * 6.12, TOP * (1 - (z - 17.5) / 7) + .02, z)
    for i in range(5): z = 18.39 + i * 1.28; INST.append(("panel", T(s * 6.12, TOP * (1 - (z - 17.5) / 7) + .02, z) @ Matrix(((1, 0, 0, 0), (0, 1, -TOP / 7, 0), (0, 0, 1, 0), (0, 0, 0, 1))) @ T(ry=pi / 2, s=(1.08 / 1.4, 1, 1))))
def rail(x0, z0, x1, z1):
    L = math.dist((x0, z0), (x1, z1)); n = round(L / 1.6); r = math.atan2(-(z1 - z0), x1 - x0)
    for i in range(n + 1):
        k = i / n; put("post", lerp(x0, x1, k), TOP, lerp(z0, z1, k))
        if i < n: k = (i + .5) / n; put("panel", lerp(x0, x1, k), TOP, lerp(z0, z1, k), r, ((L / n - .2) / 1.4, 1, 1))
for s in (-1, 1): rail(s * 6.2, 17.32, s * 18.86, 17.32); rail(s * 18.86, 17.32, s * 18.86, -16.9)
rail(-18.86, -16.9, 18.86, -16.9)

# ============ outside: red columns, painted beams, lattice doors ============
XS = [3.6, 7.2, 11.2, 15.6]; COL = [(.42, 0), (.425, 1.6), (.41, 4), (.37, 7.05)]
def column(P, x, z, r=1, h=7.05, red="red", gold="gold", base="marble", y=TOP, n=22, a0=0, a1=2 * pi):
    lathe(P, base, [(.66 * r, 0), (.68 * r, .07), (.62 * r, .13), (.6 * r, .16), (.55 * r, .27), (.44 * r, .33)], x, y, z, n, a0, a1, cap=False); lathe(P, red, [(q * r, .3 + b * (h - .3) / 7.05) for q, b in COL], x, y, z, n, a0, a1, cap=False)
    for b, c in ((h - .55, .4), (h - .16, .4), (.36, .44)): lathe(P, gold, [(c * r, b), (c * r + .03, b + .03), (c * r + .03, b + .1), (c * r, b + .13)], x, y, z, n, a0, a1, cap=False)
for s in (-1, 1):
    for x in XS: column(E_, s * x, 16.5)
beamlen = 4.4
def beam(P, mat, w, h, d, x, y, z, ry=0): box(P, mat, w, h, d, x, y, z, ry, bev=.03, uv=(w / max(1, round(w / beamlen)), 0))
bays = [(-3.6, 3.6)] + [(s * a, s * b) for s in (-1, 1) for a, b in zip(XS, XS[1:])]
for a, b in bays:
    c, w = (a + b) / 2, abs(b - a); beam(E_, "beam", w - .5, .62, .42, c, 9.42, 16.5); beam(E_, "beam", w - .5, .34, .34, c, 8.9, 16.5); box(E_, "red", w - .6, .2, .16, c, 9.23, 16.5, bev=0)
    for s in (-1, 1): plate(E_, "green", [(0, 0), (0, -.5), (.12, -.46), (.2, -.32), (.42, -.26), (.5, -.12), (.86, 0)], .1, T(c - s * (w / 2 - .36), 8.9, 16.5) @ Matrix.Diagonal((s, 1, 1, 1)), .015); 
beam(E_, "beam", 33.4, .5, .6, 0, 10.05, 16.5); box(E_, "gold", 33.6, .06, .66, 0, 10.02, 16.5, bev=0); box(E_, "gold", 33.6, .06, .66, 0, 10.55, 16.5, bev=0); box(E_, "red", 34, .1, 1.7, 0, 10.62, 15.8, bev=0)
def leaves(P, lat, frame, x0, x1, y, h, z, face=1, n=None, gold=None, sill=True):
    n = n or max(1, round((x1 - x0) / 1.02)); w = (x1 - x0) / n
    for i in range(n): x = x0 + (i + .5) * w; box(P, lat, w - .07, h, .07, x, y, z, bev=.012, uv="fit")
    for i in range(n + 1): box(P, frame, .09, h + .1, .13, x0 + i * w, y - .05, z, bev=.02)
    box(P, frame, x1 - x0 + .1, .12, .16, (x0 + x1) / 2, y + h - .02, z, bev=.02)
def transom(P, lat, frame, x0, x1, y, h, z):   # the same lattice, only its upper part
    n = max(1, round((x1 - x0) / 1.7)); w = (x1 - x0) / n
    for i in range(n):
        a, b = x0 + i * w + .05, x0 + (i + 1) * w - .05
        for q in (1, -1): P.add([(a, y, z + q * .04), (b, y, z + q * .04), (b, y + h, z + q * .04), (a, y + h, z + q * .04)], [[0, 1, 2, 3] if q > 0 else [3, 2, 1, 0]], lat, [[(.1, .42), (.9, .42), (.9, .42 + .55 * h / 1.9), (.1, .42 + .55 * h / 1.9)]] if q > 0 else [[(.1, .42 + .55 * h / 1.9), (.9, .42 + .55 * h / 1.9), (.9, .42), (.1, .42)]])
        box(P, frame, .1, h, .13, x0 + i * w, y, z, bev=.02)
    box(P, frame, .1, h, .13, x1, y, z, bev=.02); box(P, frame, x1 - x0 + .1, .14, .2, (x0 + x1) / 2, y - .1, z, bev=.03); box(P, frame, x1 - x0 + .1, .14, .2, (x0 + x1) / 2, y + h - .04, z, bev=.03)
for s in (-1, 1):
    for a, b in zip([3.1] + XS[1:], XS[1:] + [17]):
        x0, x1 = sorted((s * (a + (.2 if a > 3.2 else .1)), s * (b - .2))); leaves(E_, "lattice", "red", x0, x1, TOP + .32, 4.9, D2); box(E_, "marble", x1 - x0 + .5, .3, .5, (x0 + x1) / 2, TOP, D2, bev=.04); transom(E_, "lattice", "red", x0, x1, 7.98, 1.15, D2)
        if a > 3.2: column(E_, s * a, D2 + .02, .72, 7.5, n=16)
    column(E_, s * 3.12, D2 + .02, .6, 7.5, n=16); column(E_, s * 17, D2 + .02, .8, 7.5, n=18)
    for k in (0, 1): box(E_, "lattice", 1.12, 4.9, .07, s * (3.22 + k * .1), TOP + .1, D2 + .72 + k * .02, pi / 2 + s * (.03 + k * .07), bev=.012, uv="fit")
transom(E_, "lattice", "red", -2.9, 2.9, 7.98, 1.15, D2); box(E_, "gold", 6, .1, .3, 0, 7.72, D2, bev=.02)
beam(E_, "beam", 34, .75, .36, 0, 9.3, D2); box(E_, "red", 34, .7, .3, 0, 10.02, D2, bev=0)
# side and back walls: palace red on a grey brick foot, high windows
for s in (-1, 1):
    box(E_, "red", .3, 7.3, 30, s * 17.02, TOP + .7, 0, bev=0); box(E_, "brick", .4, .8, 30.6, s * 17.15, TOP, 0, bev=.03); beam(E_, "beam", 30, .75, .4, s * 17.05, 9.9, 0, pi / 2); beam(E_, "beam", 30, .5, .5, s * 17.05, 10.65, 0, pi / 2)
    for z in (-14.8, -8.9, -3, 3, 8.9): column(E_, s * 17.18, z, .75, 7.3, n=16)
    for z in (-11.85, -5.95, 0, 5.95, 11.95):
        P2 = Part(); transom(P2, "lattice", "gold", -1.9, 1.9, 7.2, 1.9, 0); E_.add(P2.v, P2.f, "lattice", P2.uv, T(s * 17.2, 0, z, s * pi / 2)); E_.m[-len(P2.m):] = P2.m
box(E_, "red", 34, 7.3, .3, 0, TOP + .7, -15.02, bev=0); box(E_, "brick", 34.6, .8, .4, 0, TOP, -15.18, bev=.03); beam(E_, "beam", 34, .75, .4, 0, 9.9, -15.05); beam(E_, "beam", 34, .5, .5, 0, 10.65, -15.05)
for x in (-15.6, -11.2, -7.2, -3.6, 3.6, 7.2, 11.2, 15.6): column(E_, x, -15.18, .75, 7.3, n=16)
for i in range(22): put("dougong", -16.4 + i * 32.8 / 21, 10.7, 16.62)
for s in (-1, 1):
    for i in range(19): put("dougong", s * 17.25, 11.15, -14.6 + i * 29.2 / 18, s * pi / 2)
for i in range(22): put("dougong", -16.4 + i * 32.8 / 21, 11.15, -15.25, pi)
# behind the brackets, so that no daylight shows between wall and eaves
box(E_, "red", 34.2, 1.5, .12, 0, 10.6, 16.42, bev=0); box(E_, "red", 34.4, 1.6, .12, 0, 11.1, -15.12, bev=0); [box(E_, "red", .12, 1.7, 31, s * 17.12, 11.1, .6, bev=0) for s in (-1, 1)]; [box(E_, "red", 24.2, 1.2, .12, 0, 16.6, s * 10.05, bev=0) for s in (-1, 1)]; [box(E_, "red", .12, 1.2, 20.2, s * 12.05, 16.6, 0, bev=0) for s in (-1, 1)]
# the upper storey
U = 14.0
for w, d, x, z, ry in ((24, .3, 0, 10, 0), (24, .3, 0, -10, 0), (20, .3, -12, 0, pi / 2), (20, .3, 12, 0, pi / 2)):
    box(E_, "red", w, 2.1, d, x, U, z, ry, bev=0); beam(E_, "beam", w + .2, .55, .5, x, 16, z, ry); box(E_, "gold", w + .3, .06, .56, x, 16.55, z, ry, bev=0); m = round(w / 2); nx, nz = (sin(ry) * (1 if x > 0 else -1), 0) if ry else (0, 1 if z > 0 else -1); r = math.atan2(nx, nz)
    P2 = Part(); [transom(P2, "lattice", "gold", -w / 2 + (i + .12) * w / m, -w / 2 + (i + .88) * w / m, .72, 1.1, 0) for i in range(m)]; E_.add(P2.v, P2.f, "lattice", P2.uv, T(x + nx * .19, U, z + nz * .19, r)); E_.m[-len(P2.m):] = P2.m
    for i in range(m + 1): q = -w / 2 + i * w / m; column(E_, x + cos(r) * q + nx * .16, z - sin(r) * q + nz * .16, .4, 2, y=U + .02, n=10)
    k = round(w / 1.55); [put("dougong", x + cos(r) * (-w / 2 + (i + .5) * w / k) + nx * .25, 16.62, z - sin(r) * (-w / 2 + (i + .5) * w / k) + nz * .25, r) for i in range(k)]

# ============ the two roofs ============
def roof(W, D, y0, Wt, Dt, H, lift, out, sp=.5, beasts=5):
    for side in range(4):
        A, At, B, Bt = (W, Wt, D, Dt) if side % 2 == 0 else (D, Dt, W, Wt); r = side * pi / 2; S, K = sin(r), cos(r)
        def pos(x, u, dy=0):
            h = lerp(A, At, u); s = min(1, abs(x) / max(h, 1e-6)); c = s**6 * (1 - u)**2; X = x + math.copysign(out * c, x); Z = lerp(B, Bt, u) + out * c; Y = y0 + H * (.52 * u + .48 * u * u) + lift * c + dy; return Vector((X * K + Z * S, Y, -X * S + Z * K))
        grid(R_, "tile", lambda a, v: pos((a * 2 - 1) * lerp(A, At, v), v, .02), 36, 9, lambda a, v: (a * 8, v * 4), colfn=lambda a, v: .66)
        grid(R_, "under", lambda a, v: pos((a * 2 - 1) * lerp(A, At, v * .62), v * .62, -.24), 24, 3, lambda a, v: (a * 8, v * 4), flip=True)
        grid(R_, "tile", lambda a, v: pos((a * 2 - 1) * A, 0, lerp(-.24, .02, v)), 36, 1)
        n = int(2 * A / sp); sp2 = 2 * A / n; q = .145
        for i in range(n + 1):
            x = -A + i * sp2; e = min(1, (A - abs(x)) / (A - At)) if A > At else 1; 
            if abs(x) > A - .12: continue
            m = max(2, round(8 * e)); vs, cs = [], []
            for j in range(m + 1):
                u = e * j / m; o, t = pos(x, u), (pos(x, min(1, u + .03)) - pos(x, max(0, u - .03))).normalized(); side_ = Vector((K, 0, -S)); nn = side_.cross(t); nn = nn if nn.y > 0 else -nn
                for a in range(5): th = pi * a / 4; vs.append(o + side_ * q * cos(th) + nn * (q * 1.05 * sin(th) + .015)); cs.append(.74 if a in (0, 4) else 1.0)
            fs = [[j * 5 + a, j * 5 + a + 1, j * 5 + a + 6, j * 5 + a + 5] for j in range(m) for a in range(4)]; fw = Vector((S, 0, K)); c = len(vs); vs += [pos(x, 0) + fw * .03 + Vector((0, .02, 0)) + side_ * .165 * cos(k * pi / 4) + Vector((0, .165 * sin(k * pi / 4), 0)) for k in range(8)]; cs += [1.12] * 8; fs.append([c + k for k in range(8)])
            d = pos(x + sp2 / 2, 0) + fw * .02 if i < n else None
            if d and abs(x + sp2 / 2) < A - .1: c = len(vs); vs += [d - side_ * .13 + Vector((0, .02, 0)), d + Vector((0, -.2, 0)), d + side_ * .13 + Vector((0, .02, 0))]; cs += [.95] * 3; fs.append([c, c + 1, c + 2])
            R_.add(vs, fs, "tile", None, None, cs)
        # two layers of rafters under the edge
        n = int(2 * A / .46)
        for i in range(n + 1):
            x = -A + .15 + i * (2 * A - .3) / n; o = pos(x, 0); u = pos(x * .985, .12); g = math.atan2(u.y - o.y, 1.0 * (B - Bt) * .12); lean = .55 * max(0, (abs(x) / A - .8) / .2) * math.copysign(1, x)
            put("flyer", *(o + Vector((0, -.27, 0)) - Vector((S, 0, K)) * .1), r + lean * .7, rx=g * .75); put("rafter", *(o + Vector((0, -.42, 0)) - Vector((S, 0, K)) * .8), r + lean * .7, rx=g)
        # the hip ridge and its guards
        hip = [pos(lerp(A, At, u), u, .1) for u in (0, .03, .08, .16, .3, .45, .6, .8, 1)]; sec = [(-.17, -.1), (.17, -.1), (.17, .16), (.21, .2), (.21, .27), (.12, .36), (-.12, .36), (-.21, .27), (-.21, .2), (-.17, .16)]; sweep(R_, "tile", hip, sec, uscale=1, flip=False)
        dr = (hip[2] - hip[0]); ang = math.atan2(-dr.x, -dr.z)
        for i in range(beasts): u = .035 + i * .035 * 9 / (B - Bt + 1); o = pos(lerp(A, At, u), u, .44); put("beast", *o, ang, 1.05 if i else 1.3)
        o = pos(lerp(A, At, .3), .3, .4); put("beast", *o, ang, 2.1)
        o = hip[0] + Vector((0, .1, 0)); lathe(R_, "tile", [(0, -.1), (.2, -.06), (.24, .1), (.12, .3), (0, .36)], *o, n=8, cap=False)
roof(21, 19, 11.45, 12.3, 10.3, 3.3, 1.55, .75); roof(15.4, 13.4, 17.35, 6.6, .02, 6.3, 1.75, .8, beasts=7)
sweep(R_, "tile", [(-12.25, 14.75, 10.25), (12.25, 14.75, 10.25), (12.25, 14.75, -10.25), (-12.25, 14.75, -10.25)], [(-.22, -.3), (.22, -.3), (.22, .1), (.27, .16), (.2, .3), (-.2, .3), (-.27, .16), (-.22, .1)], closed=True)
yr = 17.35 + 6.3; sweep(R_, "tile", [(-6.9, yr, 0), (6.9, yr, 0)], [(-.3, -.35), (.3, -.35), (.3, -.1), (.22, 0), (.22, .5), (.32, .58), (.32, .68), (.16, .86), (-.16, .86), (-.32, .68), (-.32, .58), (-.22, .5), (-.22, 0), (-.3, -.1)])
for s in (-1, 1):   # the curling dragon-fish at both ends of the main ridge
    plate(R_, "tile", [(-.75, -.4), (.75, -.4), (.95, .5), (1.0, 1.3), (.8, 2.0), (.35, 2.5), (-.2, 2.6), (-.62, 2.35), (-.72, 1.95), (-.5, 1.68), (-.2, 1.75), (-.12, 2.0), (.1, 2.05), (.3, 1.75), (.25, 1.35), (-.1, 1.05), (-.65, .9), (-.95, .5), (-.6, .3), (-1.0, .1)], .55, T(s * 7.1, yr, 0) @ Matrix.Diagonal((s, 1, 1, 1)), .1); ball(R_, "gold", .11, s * 6.75, yr + .62, .29, n=8); ball(R_, "gold", .11, s * 6.75, yr + .62, -.29, n=8)

# ============ inside: floor, dais, walls ============
grid(I_, "i_carpet", lambda u, v: (lerp(-16.85, 16.85, u), (lambda x, z: .3 if z < -8.2 and abs(x) < 7.2 else F(x, z))(lerp(-16.85, 16.85, u), lerp(-14.85, 15.2, v)), lerp(-14.85, 15.2, v)), 60, 56, lambda u, v: (u * 11, v * 10), flip=True)
for x, r in ((0, 0),):
    box(I_, "i_wood", 14, .62, 6.6, 0, .03, -11.55, bev=.05, seg=2); box(I_, "i_gold", 14.04, .05, .05, 0, .57, -8.24, bev=0); box(I_, "glow", 13.6, .03, .02, 0, .36, -8.235, bev=0); box(I_, "i_navy", 14.5, .1, 6.9, 0, .28, -11.45, bev=.02)
# side walls: a wave of wooden ribs that draws the arches of a bridge
for s in (-1, 1):
    box(I_, "i_cream", .1, 10.8, 30, s * 16.82, 0, 0, bev=0); n = 72
    for i in range(n):
        z = -14.7 + i * 29.4 / (n - 1); y0 = F(16.6, z) - .05; w = .085; m = 14; vs = []
        for j in range(m + 1):
            y = lerp(y0, 5.75, j / m); Y = 2.2 + 3.1 * abs(cos((z + 14.7) / 29.4 * 3 * pi)); d = .12 + .3 * math.exp(-((y - Y) / .75)**2) + .05 * (y > 5.6); X = s * (16.77 - d); vs += [(s * 16.77, y, z - w), (X, y, z - w), (X, y, z + w), (s * 16.77, y, z + w)]
        fs = [[j * 4 + a, j * 4 + a + 1, j * 4 + a + 5, j * 4 + a + 4][::1 if s > 0 else -1] for j in range(m) for a in range(3)]; I_.add(vs, fs, "i_wood", [[(vs[k][1] / 2.4 + i * .37, (vs[k][2] + vs[k][0]) / 2.4) for k in f] for f in fs])
    box(I_, "i_gold", .34, .09, 29.6, s * 16.65, 5.76, 0, bev=.02); box(I_, "glow", .04, .03, 29.4, s * 16.72, 5.87, 0, bev=0); box(I_, "i_gold", .16, .12, 29.6, s * 16.72, 10.2, 0, bev=.03)
    for z in (-3, 3.5):   # interpreters' booths
        x = s * 16.2; box(I_, "i_navy", 1.3, 1, 5, x, 6.1, z, bev=.05, seg=2); box(I_, "i_navy", 1.4, .22, 5.2, x, 8.6, z, bev=.05, seg=2); box(I_, "i_gold", 1.34, .05, 5.04, x, 7.08, z, bev=0); box(I_, "glass", .04, 1.5, 4.8, x - s * .6, 7.1, z, bev=0); box(I_, "i_ink", .06, 1.5, 4.9, x + s * .55, 7.1, z, bev=0); box(I_, "glow", .5, .03, 4.4, x, 8.56, z, bev=0)
        for q in (-2.45, -.8, .8, 2.45): box(I_, "i_gold", .07, 1.5, .07, x - s * .6, 7.1, z + q, bev=0)
    for i, c in enumerate(("i_redcloth", "i_goldcloth", "i_tealcloth", "i_purple")):   # four hanging cloths
        z = 7.6 + i * 1.7; grid(I_, c, lambda u, v: (s * (16.45 + .05 * sin(u * 15 + i) * (1 - v * .5)), lerp(6.15, 9.0, v) - (.25 * (1 - abs(u * 2 - 1)) if v == 0 else 0), z + lerp(-.6, .6, u)), 14, 6, flip=s < 0); sweep(I_, "i_gold", [(s * 16.42, 9.02, z - .75), (s * 16.42, 9.02, z + .75)], [(.035 * cos(a), .035 * sin(a)) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.24)])
# the stage wall: a sunrise of golden lines behind the emblem
box(I_, "i_cream", 34, 10.8, .1, 0, 0, -14.85, bev=0); box(I_, "i_teal", 15.2, 9.75, .12, 0, .6, -14.76, bev=0); cy = 6.9; n = 84
for i in range(n):
    a = (i + .5) / n * 2 * pi; dx, dy = sin(a), cos(a); r1 = min(7.45 / max(1e-6, abs(dx)), ((10.2 - cy) if dy > 0 else (cy - .75)) / max(1e-6, abs(dy))); r0 = 2.75 if i % 2 else 3.05
    if r1 > r0 + .2: L = r1 - r0; box(I_, "i_gold", .055, L, .16 if i % 2 else .1, dx * (r0 + L / 2), cy + dy * (r0 + L / 2) - L / 2, -14.62, 0, 0, -a, bev=0)
for r in (2.42, 2.72): lathe(I_, "i_gold", [(r, -.02), (r + .11, 0), (r + .11, .16), (r, .2)], n=56, M=T(0, cy, -14.7, 0, pi / 2), cap=False)
lathe(I_, "glow", [(2.5, .0), (2.66, .0)], n=56, M=T(0, cy, -14.66, 0, pi / 2), cap=False)
sweep(I_, "i_gold", [(-7.7, .6, -14.7), (-7.7, 10.32, -14.7), (7.7, 10.32, -14.7), (7.7, .6, -14.7)], [(-.16, -.05), (.2, -.05), (.2, .3), (.08, .36), (0, .3), (-.08, .36), (-.16, .3)], up=(0, 0, 1)); box(I_, "glow", 14.6, .04, .05, 0, .72, -14.35, bev=0); box(I_, "i_gold", 14.9, .16, .06, 0, .64, -14.28, bev=.01)
for s in (-1, 1):
    box(I_, "i_ink", 5.8, 3.5, .16, s * 11.4, 4.65, -14.62, bev=.05, seg=2); box(I_, "i_gold", 5.96, .07, .2, s * 11.4, 4.56, -14.62, bev=.02); n = 21
    for i in range(n): box(I_, "i_wood", .12, 3.6, .16, s * (8.3 + i * 8.3 / (n - 1)), .55, -14.72, bev=.015, turn=True)
    box(I_, "i_gold", 8.6, .07, .22, s * 12.4, 4.18, -14.72, bev=.02)
# lectern and the two tables of the chairs
plate(I_, "i_wood", [(-.62, 0), (.62, 0), (.52, .5), (.6, 1.14), (-.6, 1.14), (-.52, .5)], .62, T(0, .65, -9.3), .04); box(I_, "i_wood", 1.42, .09, .92, 0, 1.79, -9.3, rx=.0, bev=.03, seg=2); box(I_, "i_gold", 1.3, .035, .72, 0, 1.75, -9.3, bev=0); box(I_, "i_ink", 1.36, .06, .78, 0, .65, -9.3, bev=.015)
for x in (-.5, .5): box(I_, "i_gold", .035, 1.06, .03, x, .69, -8.98, bev=0)
for s in (-1, 1): put("mic", s * .16, 1.88, -9.1, pi)
for s in (-1, 1):
    box(I_, "i_wood", 3.7, .09, 1.0, s * 4.6, 1.41, -12.6, bev=.03, seg=2); box(I_, "i_navy", 3.5, .76, .1, s * 4.6, .65, -12.2, bev=.03); box(I_, "i_gold", 3.5, .035, .12, s * 4.6, 1.32, -12.2, bev=0); [box(I_, "i_navy", .1, .76, .8, s * 4.6 + q, .65, -12.6, bev=.02) for q in (-1.7, 1.7)]
    for k in (-.9, .9): put("chair", s * 4.6 + k, .65, -13.55); put("mic", s * 4.6 + k, 1.5, -12.45, pi); put("tablet", s * 4.6 + k, 1.5, -12.7, pi)
# front wall, seen from inside: the same lattice doors
for s in (-1, 1):
    box(I_, "i_red", 14, 2.7, .1, s * 10.05, 8.0 + 1.2, 14.78, bev=0); box(I_, "i_red", 14, .36, .12, s * 10.05, 7.66, 14.8, bev=.02); box(I_, "i_red", 14, .36, .14, s * 10.05, TOP - .06, 14.8, bev=.02); box(I_, "i_red", .3, 8, .3, s * 3.2, TOP, 14.8, bev=.04)
    for x in XS[1:]: box(I_, "i_red", .5, 8, .3, s * x, TOP, 14.74, bev=.06, seg=2)
box(I_, "i_red", 6.2, 1.9, .1, 0, 9.0, 14.78, bev=0); box(I_, "i_gold", 33.4, .07, .1, 0, 9.24, 14.7, bev=0)
# ============ inside: ceiling and dome ============
R0, DZ, CY = 9.0, -1.0, 10.72; cell = 1.7
for i in range(20):
    for j in range(18):
        x, z = -17 + (i + .5) * cell, -15.3 + (j + .5) * cell
        if math.hypot(max(0, abs(x) - cell / 2), max(0, abs(z - DZ) - cell / 2)) < R0 + .02: continue
        a, b = cell / 2, CY + .1; I_.add([(x - a, b, z - a), (x + a, b, z - a), (x + a, b, z + a), (x - a, b, z + a)], [[0, 1, 2, 3]], "i_coffer", [[(0, 0), (1, 0), (1, 1), (0, 1)]])
        for dx, dz, w, d in ((a, 0, .16, cell), (0, a, cell, .16)): box(I_, "i_red", w, .2, d, x + dx, CY - .1, z + dz, bev=0)
        for dx, dz, w, d in ((a, 0, .06, cell), (0, a, cell, .06)): box(I_, "i_gold", w, .03, d, x + dx, CY - .125, z + dz, bev=0)
lathe(I_, "i_gold", [(R0 + 2.4, CY + .05), (R0 + 2.4, CY - .28), (R0 + 2.2, CY - .4), (R0 + .2, CY - .4), (R0, CY - .3), (R0, CY + .1)], 0, 0, DZ, 72, cap=False, inside=True)
for i in range(48): a = i / 48 * 2 * pi; lathe(I_, "glow", [(0, 0), (.13, 0)], sin(a) * (R0 + 1.2), CY - .41, DZ + cos(a) * (R0 + 1.2), 10, inside=False, cap=False, M=None)
tiers = [(R0, CY), (8.75, 11.5), (7.7, 12.1), (7.5, 12.9), (6.4, 13.5), (6.2, 14.2), (4.9, 14.75), (4.7, 15.3), (3.2, 15.75), (3.0, 16.1)]
for k, m in enumerate(("i_cream", "i_navy", "i_cream", "i_navy", "i_cream", "i_navy", "i_cream", "i_navy", "i_gold")): lathe(I_, m, [tiers[k], tiers[k + 1]], 0, 0, DZ, 72, inside=True, cap=False, pieces=12)
for r, y in ((8.75, 11.5), (7.5, 12.9), (6.2, 14.2), (4.7, 15.3)):
    lathe(I_, "i_gold", [(r + .12, y - .14), (r - .12, y - .14), (r - .2, y), (r - .12, y + .1), (r + .1, y + .1)], 0, 0, DZ, 72, cap=False, inside=True); lathe(I_, "glow", [(r - .1, y + .12), (r + .06, y + .12)], 0, 0, DZ, 72, inside=True, cap=False)
for i in range(32):
    a = i / 32 * 2 * pi; S, K = sin(a), cos(a); sweep(I_, "i_gold", [(S * (r - .05), y, DZ + K * (r - .05)) for r, y in tiers[1:]], [(-.06, -.02), (.06, -.02), (.06, .1), (-.06, .1)], caps=False)
    for (ra, ya), (rb, yb) in ((tiers[1], tiers[2]), (tiers[3], tiers[4]), (tiers[5], tiers[6])): a2 = a + pi / 32; r, y = (ra + rb) / 2, (ya + yb) / 2; ball(I_, "i_gold", .15, sin(a2) * r, y - .02, DZ + cos(a2) * r, (1, .5, 1), 8)
lathe(I_, "sky", [(0, 0), (3.0, 0)], 0, 16.05, DZ, 48, cap=False)
for i in range(8): a = i / 8 * pi; box(I_, "i_gold", 6.0, .1, .08, 0, 15.93, DZ, a, bev=0)
lathe(I_, "i_gold", [(.9, 15.86), (1.05, 15.86), (1.05, 16.02), (.9, 16.02)], 0, 0, DZ, 32, cap=False); lathe(I_, "i_gold", [(1.9, 15.88), (2.0, 15.88), (2.0, 16.02), (1.9, 16.02)], 0, 0, DZ, 40, cap=False)
# ============ inside: curved desks and their seats ============
PLATES = []
for r in rows:
    a0 = 1.4 / r; a1 = min(1.2, math.asin(min(1, 14.3 / r)), math.acos(max(-1, -1.5 / r))); y = F(0, CZ + r)
    for s in (-1, 1):
        n = max(10, round((a1 - a0) * r / .8)); path = lambda q: [((r + q) * sin(s * lerp(a0, a1, i / n)), y, CZ + (r + q) * cos(s * lerp(a0, a1, i / n))) for i in range(n + 1)]; fl = s < 0
        sec = lambda pts: [(-s * a, b) for a, b in pts][::1]
        for m, pts in (("i_wood", [(-.42, .77), (.4, .77), (.43, .79), (.43, .81), (.4, .83), (-.42, .83), (-.45, .81), (-.45, .79)]), ("i_navy", [(-.37, .06), (-.31, .06), (-.27, .77), (-.33, .77)]), ("i_gold", [(-.41, .6), (-.3, .6), (-.3, .64), (-.41, .64)]), ("i_gold", [(-.4, .04), (-.3, .04), (-.3, .08), (-.4, .08)]), ("glow", [(-.375, .56), (-.35, .56), (-.35, .575), (-.375, .575)])): sweep(I_, m, path(0), sec(pts), uscale=2.2, flip=s > 0)
        for a in (a0, a1): S, K = sin(s * a), cos(s * a); box(I_, "i_wood", .82, .82, .06, r * S, y, CZ + r * K, s * a + pi / 2, bev=.02, turn=True)
        m = int((a1 - a0) * r / 1.25)
        for i in range(m):
            a = s * lerp(a0, a1, (i + .5) / m); S, K = sin(a), cos(a); at = lambda q: ((r + q) * S, CZ + (r + q) * K); x, z = at(.95); put("seat", x, F(x, z), z, a + pi); x, z = at(-.08); put("mic", x + K * .26, y + .83, z - S * .26, a); x, z = at(.12); put("tablet", x, y + .83, z, a + 0)
            if r < 18: x, z = at(-.27); put("plate", x, y + .83, z, a)

def split(P, keep):
    A, B = Part(), Part()
    for f, uv, m in zip(P.f, P.uv, P.m):
        Q = A if keep(m) else B
        if not hasattr(Q, "map"): Q.map = {}
        q = []
        for k in f:
            if k not in Q.map: Q.map[k] = len(Q.v); Q.v.append(P.v[k]); Q.c.append(P.c[k])
            q.append(Q.map[k])
        Q.f.append(q); Q.uv.append(uv); Q.m.append(m)
    return A, B
I_, G_ = split(I_, lambda m: m not in ("i_gold", "glow", "glass", "sky"))
