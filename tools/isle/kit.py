"""What both islands are built from: walls with openings, roofs, windows, furniture, cars. Metres: x east, y up, z south."""
import sys, os, json, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../hall"))
from shapes import *
layout = lambda k: json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import * as L from {json.dumps(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/js/layout.mjs')))}; console.log(JSON.stringify(L.{k}))"], check=True, capture_output=True, text=True).stdout)
E_, I_ = Part(), Part()                  # outside, inside
INST, LIB = [], {}                       # the same shape many times
def shape(k): LIB[k] = Part(); return LIB[k]
def put(k, x, y, z, ry=0, s=1, rx=0, rz=0, M=None): INST.append((k, (M or Matrix()) @ T(x, y, z, ry, rx, rz, s)))
lerp = lambda a, b, k: a + (b - a) * k
def merge(dst, src, M=None):
    b = len(dst.v); dst.v += [M @ p for p in src.v] if M else src.v; dst.f += [[b + k for k in f] for f in src.f]; dst.uv += src.uv; dst.m += src.m; dst.c += src.c
def quad(P, mat, a, b, c, d, uv=None, scale=2): P.add([a, b, c, d], [[0, 1, 2, 3]], mat, [uv] if uv else None, scale=scale)
def cyl(P, mat, r, h, x, y, z, r2=None, n=14, cap=True, M=None): lathe(P, mat, [(r, 0), (r if r2 is None else r2, h)], x, y, z, n, M=M, cap=cap)
def bar(P, mat, a, b, r=.03, n=6):       # a rod from a to b
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Y', 'Z').to_matrix().to_4x4(); lathe(P, mat, [(r, 0), (r, d.length)], n=n, M=Matrix.Translation(a) @ q)

# ============ walls with real openings ============
def wall(E, I, x0, x1, y0, y1, out, inn, holes=(), t=.26, M=None, trim="white", glassy="glass", sash=True):
    """Along x, facing +z. holes: (x0, x1, y0, y1, kind) with kind window, shop or door."""
    A, B = Part(), Part(); xs = sorted({x0, x1, *[q for h in holes for q in h[:2]]})
    ys = sorted({y0, y1, *[min(y1, max(y0, q)) for h in holes for q in h[2:4]]})      # one grid for the whole wall, so that its light is worked out in one piece
    for a, b in zip(xs, xs[1:]):
        for y, lo in zip(ys, ys[1:]):
            if any(h[0] < (a + b) / 2 < h[1] and h[2] < (y + lo) / 2 < h[3] for h in holes): continue
            if out: quad(A, out, (a, y, t / 2), (b, y, t / 2), (b, lo, t / 2), (a, lo, t / 2))
            if inn: quad(B, inn, (b, y, -t / 2), (a, y, -t / 2), (a, lo, -t / 2), (b, lo, -t / 2))
    for a, b, lo, hi, kind in holes:
        k = t / 2; quad(A, trim, (a, lo, k), (a, lo, -k), (a, hi, -k), (a, hi, k)); quad(A, trim, (b, lo, -k), (b, lo, k), (b, hi, k), (b, hi, -k)); quad(A, trim, (a, hi, -k), (b, hi, -k), (b, hi, k), (a, hi, k)); lo > y0 + .02 and quad(A, trim, (a, lo, k), (b, lo, k), (b, lo, -k), (a, lo, -k)); w, h = b - a, hi - lo   # these four face into the opening
        for s, P in ((1, A), (-1, A)):
            z = s * (k + .02); box(P, trim, .11, h + .1, .05, a - .05, lo, z, bev=.008); box(P, trim, .11, h + .1, .05, b + .05, lo, z, bev=.008); box(P, trim, w + .32, .14, .06, (a + b) / 2, hi, z, bev=.008)
            if kind != "door": box(P, trim, w + .3, .07, .13, (a + b) / 2, lo - .06, z + s * .03, bev=.01)
        if kind == "door": continue
        n = max(1, round(w / (2.2 if kind == "shop" else 1.05))); quad(A, glassy, (a, lo, 0), (b, lo, 0), (b, hi, 0), (a, hi, 0))
        for i in range(n + 1): box(A, trim, .06, h, .07, lerp(a, b, i / n) + (.03 if i == 0 else -.03 if i == n else 0), lo, 0, bev=0)
        box(A, trim, w, .06, .07, (a + b) / 2, lo, 0, bev=0); box(A, trim, w, .06, .07, (a + b) / 2, hi - .06, 0, bev=0)
        if kind == "window" and sash: box(A, trim, w, .055, .08, (a + b) / 2, lo + h * .5, 0, bev=0)
        if kind == "shop": box(A, trim, w, .05, .07, (a + b) / 2, lo + h * .76, 0, bev=0)
    E and merge(E, A, M); I and merge(I, B, M)
def room(b, out, inn, floor, ceil, H, holes, base=None, t=.26, top=None):
    """Four walls, floor and ceiling. holes: front, back, left, right; numbers run left to right as seen from outside."""
    w, d, y, E, I = b["w"], b["d"], b["y"], b["E"], b["I"]; top = top or y + H + .25
    for (L, M), hs in zip(((w, T(0, 0, d / 2)), (w, T(0, 0, -d / 2, pi)), (d, T(-w / 2, 0, 0, -pi / 2)), (d, T(w / 2, 0, 0, pi / 2))), holes): wall(E, I, -L / 2 - t / 2, L / 2 + t / 2, y, top, out, None, hs, t, M); wall(None, I, -L / 2 + t / 2, L / 2 - t / 2, y, y + H, None, inn, [(*h[:4], "door") for h in hs], t, M)
    if base: box(E, base, w + .5, y + .02, d + .5, 0, -.02, 0, bev=.02)
    a, c = w / 2 - t / 2, d / 2 - t / 2; quad(I, floor, (-a, y + .012, c), (a, y + .012, c), (a, y + .012, -c), (-a, y + .012, -c)); quad(I, ceil, (-a, y + H, -c), (a, y + H, -c), (a, y + H, c), (-a, y + H, c))
    box(I, "i_white", 2 * a, .14, .03, 0, y, .015 - c, bev=0); [box(I, "i_white", .03, .14, 2 * c, s * (a - .015), y, 0, bev=0) for s in (-1, 1)]
    for q0, q1 in ((-a, b["door"] / -2 - .1), (b["door"] / 2 + .1, a)): box(I, "i_white", q1 - q0, .14, .03, (q0 + q1) / 2, y, c - .015, bev=0)
def slope(P, mat, trim, w, d, y, rise, over=.5, th=.14, M=None, gable=None, gx=None):
    """A gabled roof. The ridge runs along x; w is the length, d the depth of the house."""
    Q = Part(); W = w / 2 + over; D = d / 2 + over; k = rise / (d / 2); lo = y - over * k
    for s in (1, -1):
        a, b, c, e = (-W, lo + th, s * D), (W, lo + th, s * D), (W, y + rise + th, 0), (-W, y + rise + th, 0); q = [a, b, c, e]; L = math.hypot(D, rise + over * k); u = [(-W / 2, 0), (W / 2, 0), (W / 2, L / 2), (-W / 2, L / 2)]
        if s < 0: q, u = q[::-1], u[::-1]
        Q.add(q, [[0, 1, 2, 3]], mat, [u]); q2 = [(p[0], p[1] - th, p[2]) for p in q][::-1]; Q.add(q2, [[0, 1, 2, 3]], trim); quad(Q, trim, *((( -W, lo, s * D), (W, lo, s * D), (W, lo + th, s * D), (-W, lo + th, s * D)) if s > 0 else ((W, lo, s * D), (-W, lo, s * D), (-W, lo + th, s * D), (W, lo + th, s * D))))
        for x in (-W, W):
            f = [(x, lo, s * D), (x, lo + th, s * D), (x, y + rise + th, 0), (x, y + rise, 0)]; Q.add(f if (x > 0) == (s < 0) else f[::-1], [[0, 1, 2, 3]], trim)
    if gable:
        for x in (-w / 2, w / 2): f = [(x, y - .02, d / 2), (x, y - .02, -d / 2), (x, y + rise - .02, 0)]; Q.add(f if x > 0 else f[::-1], [[0, 1, 2]], gable)
    merge(P, Q, M)
def panes(P, x, y, z, w, h, ry=0, trim="white", shutter=None, lit="pane", M=None, cols=2):
    """A window on a wall you cannot enter: dark glass that glows at night."""
    M = (M or Matrix()) @ T(x, y, z, ry); Q = Part(); box(Q, trim, w + .22, h + .22, .07, 0, -.11, 0, bev=.012); box(Q, lit, w, h, .03, 0, 0, .035, bev=0); box(Q, trim, w, .05, .04, 0, h / 2, .045, bev=0)
    for i in range(1, cols): box(Q, trim, .045, h, .04, -w / 2 + i * w / cols, 0, .045, bev=0)
    box(Q, trim, w + .34, .07, .16, 0, -.17, .04, bev=.012)
    if shutter: [box(Q, shutter, .36, h + .06, .05, s * (w / 2 + .3), -.03, .03, bev=.01) for s in (-1, 1)]
    merge(P, Q, M)
def there(b, k, x, y, z, ry=0, s=1): put(k, x, y, z, ry, s, M=b["M"])

def blade(P, mat, base, a, L, w, lift, droop, col):
    d = Vector((sin(a), 0, cos(a))); s = Vector((cos(a), 0, -sin(a))) * w / 2; b = Vector(base); m = b + d * L * .5 + Vector((0, lift, 0)); e = b + d * L + Vector((0, lift - droop, 0)); c0, c1 = [tuple(q * k for q in col) for k in (.72, 1.1)]; P.add([b - s * .5, b + s * .5, m + s, m - s, e], [[0, 1, 2, 3], [3, 2, 4]], mat, None, None, [c0, c0, c1, c1, c1])
# ============ small things ============
p = shape("chair"); box(p, "i_steel", .42, .03, .4, 0, .44, 0, bev=.01); box(p, "i_steel", .42, .22, .025, 0, .68, -.2, bev=.01)
for x in (-.19, .19): bar(p, "i_steel", (x, 0, .2), (x, .92, -.21), .014, 5); bar(p, "i_steel", (x, 0, -.2), (x, .45, .16), .014, 5)
p = shape("stool"); lathe(p, "i_red", [(0, .7), (.2, .71), (.2, .77), (.17, .8), (0, .8)], n=16, cap=False); lathe(p, "i_chrome", [(.205, .7), (.205, .75)], n=16, cap=False); lathe(p, "i_chrome", [(.2, 0), (.2, .03), (.05, .07), (.045, .7)], n=12, cap=False)
p = shape("woodchair"); box(p, "i_wood", .44, .045, .42, 0, .44, 0, bev=.012); [bar(p, "i_wood", (x, 0, z), (x * .92, .45, z * .92), .021, 6) for x in (-.18, .18) for z in (-.17, .17)]; [bar(p, "i_wood", (x, .46, -.18), (x, .94, -.25), .016 if abs(x) < .15 else .022, 6) for x in (-.18, -.06, .06, .18)]; box(p, "i_wood", .44, .09, .03, 0, .9, -.25, bev=.01)
p = shape("desk"); box(p, "i_wood", .62, .03, .46, 0, .7, .1, bev=.01); box(p, "i_blue", .42, .03, .4, 0, .43, -.32, bev=.012); box(p, "i_blue", .42, .34, .03, 0, .58, -.52, bev=.012); [bar(p, "i_steel", (x, 0, z), (x, .7 if z > 0 else .44, z), .014, 5) for x in (-.2, .2) for z in (.28, -.46)]; [bar(p, "i_steel", (x, .42, -.46), (x, .7, .28), .012, 5) for x in (-.2, .2)]; box(p, "i_paper", .2, .01, .27, .08, .73, .1, .2, bev=0)
p = shape("booth"); box(p, "i_wood", 1.75, .42, .62, 0, 0, 0, bev=.02); box(p, "i_red", 1.75, .14, .6, 0, .42, .02, bev=.05, seg=2); box(p, "i_red", 1.75, .62, .15, 0, .54, -.26, rx=-.07, bev=.05, seg=2); box(p, "i_chrome", 1.77, .03, .17, 0, 1.15, -.31, bev=0)
p = shape("shade"); lathe(p, "i_red", [(.24, 0), (.22, .03), (.07, .2), (.04, .24), (0, .25)], n=16, cap=False); lathe(p, "i_paper", [(.235, 0), (.06, .19)], n=16, cap=False, inside=True); lathe(p, "glow", [(0, .02), (.06, .05), (.05, .11), (0, .13)], n=8, cap=False); bar(p, "i_ink", (0, .22, 0), (0, 1, 0), .01, 4)
p = shape("mug"); lathe(p, "i_white", [(.0, .005), (.035, 0), (.04, .02), (.04, .09), (.034, .09), (.032, .02)], n=10, cap=False)
p = shape("post"); box(p, "wood", .11, 1.25, .11, 0, 0, 0, bev=.015)
p = shape("picket"); [plate(p, "white", [(-.045, 0), (.045, 0), (.045, .82), (0, .9), (-.045, .82)], .02, T(-.9 + i * .2, .06, 0), 0) for i in range(10)]; [box(p, "white", 2, .07, .035, 0, y, -.03, bev=0) for y in (.25, .65)]; box(p, "white", .1, 1.02, .1, -1, 0, -.02, bev=.012)
p = shape("pole"); lathe(p, "wood", [(.16, 0), (.11, 8.6)], n=8); box(p, "wood", 2.2, .12, .1, 0, 7.7, .1, bev=0); [lathe(p, "conc", [(.03, 0), (.055, .05), (.03, .14)], x, 7.82, .1, 6) for x in (-1, -.5, .5, 1)]
p = shape("lamp"); lathe(p, "ink", [(.17, 0), (.17, .16), (.09, .3), (.06, .5), (.05, 3.1), (.09, 3.18)], n=10); lathe(p, "glowball", [(0, 3.16), (.13, 3.2), (.2, 3.38), (.17, 3.56), (0, 3.66)], n=12, cap=False); lathe(p, "ink", [(.18, 3.56), (.06, 3.72), (0, 3.86)], n=10, cap=False); bar(p, "ink", (0, 2.75, 0), (.62, 2.75, 0), .018, 5); bar(p, "ink", (0, 1.75, 0), (.62, 1.75, 0), .018, 5)
p = shape("bench"); [box(p, "wood", 1.7, .035, .1, 0, .43, -.15 + i * .13, bev=.008) for i in range(4)]; [box(p, "wood", 1.7, .1, .03, 0, .56 + i * .14, -.24 - i * .03, rx=-.2, bev=.008) for i in range(3)]; [box(p, "ink", .06, .43, .46, x, 0, .02, bev=.01) for x in (-.7, .7)]
p = shape("mailbox"); box(p, "wood", .1, 1.05, .1, 0, 0, 0, bev=0); lathe(p, "metal", [(.11, -.24), (.11, .24)], n=12, M=T(0, 1.17, 0, 0, pi / 2)); box(p, "red", .02, .16, .05, .13, 1.18, .08, bev=0)
p = shape("bale"); lathe(p, "hay", [(0, -.72), (.6, -.72), (.72, -.6), (.72, .6), (.6, .72), (0, .72)], n=22, M=T(0, .7, 0, 0, 0, pi / 2), cap=False, ucount=4)
p = shape("tie"); box(p, "wood", 2.5, .16, .22, 0, 0, 0, bev=0)
p = shape("planter"); lathe(p, "wood", [(.34, 0), (.42, .42), (.36, .42), (.34, .34), (0, .34)], n=14, cap=False); [ball(p, "red" if i % 2 else "cream", .11, sin(i * 2.4) * .2, .5 + .05 * (i % 3), cos(i * 2.4) * .2, n=6) for i in range(9)]; [ball(p, "leafy", .16, sin(i * 1.6) * .22, .4, cos(i * 1.6) * .22, n=6) for i in range(4)]
p = shape("locker"); box(p, "i_blue", .43, 1.86, .4, 0, .06, 0, bev=.012); [box(p, "i_ink", .22, .012, .005, 0, y, .202, bev=0) for y in (1.6, 1.65, 1.7, .4, .45)]; box(p, "i_steel", .025, .12, .03, .14, .98, .21, bev=0)
p = shape("bleacher"); [(box(p, "metal", 5.5, .05, .28, 0, .38 + i * .36, .9 - i * .55, bev=0), box(p, "metal", 5.5, .04, .26, 0, .1 + i * .36, 1.2 - i * .55, bev=0)) for i in range(5)]; [bar(p, "steel", (x, 0, .9 - i * .55), (x, .38 + i * .36, .9 - i * .55), .03, 5) for x in (-2.5, -.8, .8, 2.5) for i in range(5)]; [bar(p, "steel", (x, .3, 1.1), (x, 1.9, -1.4), .03, 5) for x in (-2.5, 2.5)]; [bar(p, "steel", (-2.7, y, -1.55), (2.7, y, -1.55), .025, 5) for y in (2.2, 2.7)]; [bar(p, "steel", (x, 0, -1.55), (x, 2.7, -1.55), .03, 5) for x in (-2.7, 0, 2.7)]
p = shape("tower"); lathe(p, "steel", [(.3, 0), (.18, 14)], n=8); [box(p, "steel", 3.2, .1, .1, 0, 13 + i * .8, 0, bev=0) for i in (0, 1)]; [(box(p, "ink", .5, .5, .2, x, 12.85 + i * .8, .1, rx=.35, bev=0), box(p, "floodlight", .42, .42, .02, x, 12.86 + i * .8, .22, rx=.35, bev=0)) for x in (-1.2, -.4, .4, 1.2) for i in (0, 1)]

# ============ cars ============
def wheel(P, x, y, z, r=.38, w=.26, hub="steel"): lathe(P, "ink", [(r * .55, -w / 2), (r * .96, -w / 2), (r, -w * .3), (r, w * .3), (r * .96, w / 2), (r * .55, w / 2)], n=18, M=T(x, y, z, 0, 0, pi / 2), cap=False); lathe(P, hub, [(0, -w * .42), (r * .58, -w * .42), (r * .58, w * .42), (0, w * .42)], n=12, M=T(x, y, z, 0, 0, pi / 2), cap=False)
def body(P, mat, side, w, y=0, bev=.07): plate(P, mat, side, w, T(0, y, 0, -pi / 2), bev)      # side view: (towards the front, up)
def pickup(k, col):
    p = shape(k); body(p, col, [(-2.55, .42), (2.5, .42), (2.55, .78), (2.42, 1.02), (1.2, 1.1), (.55, 1.72), (-.55, 1.76), (-.72, 1.08), (-2.55, 1.05)], 1.86); body(p, "pane", [(-.42, 1.16), (1.02, 1.16), (.5, 1.64), (-.42, 1.66)], 1.9, 0, .01); box(p, "ink", 1.5, .02, 1.6, 0, 1.06, -1.65, bev=0); [box(p, col, .1, .22, 1.8, s * .87, 1.02, -1.62, bev=.02) for s in (-1, 1)]; box(p, col, 1.8, .22, .1, 0, 1.02, -2.48, bev=.02)
    plate(p, "pane", [(-.76, 0), (.76, 0), (.7, .62), (-.7, .62)], .02, T(0, 1.14, 1.13, 0, -.82), 0); box(p, "chrome", 1.9, .2, .14, 0, .42, 2.56, bev=.03); box(p, "chrome", 1.9, .2, .12, 0, .42, -2.6, bev=.03); box(p, "ink", 1.1, .24, .04, 0, .7, 2.52, bev=0); [box(p, "lampglass", .3, .2, .05, s * .72, .72, 2.52, bev=.01) for s in (-1, 1)]; [box(p, "red", .12, .28, .04, s * .85, .7, -2.56, bev=0) for s in (-1, 1)]
    [wheel(p, s * .8, .38, z) for s in (-1, 1) for z in (1.55, -1.6)]
pickup("pickup", "teal"); pickup("pickup2", "cream")
p = shape("sedan"); body(p, "blue", [(-2.2, .36), (2.2, .36), (2.25, .66), (2.05, .86), (1.05, .95), (.35, 1.4), (-1, 1.42), (-1.65, .98), (-2.22, .9)], 1.74); body(p, "pane", [(-1.4, .98), (.85, .98), (.3, 1.34), (-.95, 1.36)], 1.78, 0, .01); plate(p, "pane", [(-.72, 0), (.72, 0), (.64, .6), (-.64, .6)], .02, T(0, .96, .98, 0, -1.0), 0); [box(p, "chrome", 1.76, .14, .1, 0, .38, z, bev=.02) for z in (2.24, -2.24)]; [box(p, "lampglass", .3, .14, .04, s * .62, .64, 2.22, bev=0) for s in (-1, 1)]; [wheel(p, s * .76, .33, z, .33, .22) for s in (-1, 1) for z in (1.35, -1.35)]
p = shape("bus"); body(p, "bus", [(-4.6, .55), (4.55, .55), (4.6, 1.25), (3.45, 1.45), (3.3, 2.85), (3, 3), (-4.4, 3), (-4.6, 2.85)], 2.36); [box(p, "ink", 2.39, .07, 7.9, 0, y, -.6, bev=0) for y in (.95, 1.5)]; [box(p, "pane", 2.4, .68, .72, 0, 1.85, -3.9 + i * .86, bev=0) for i in range(8)]; plate(p, "pane", [(-1.05, 0), (1.05, 0), (1.05, .95), (-1.05, .95)], .02, T(0, 1.6, 3.42, 0, -.1), 0); box(p, "chrome", 2.4, .22, .12, 0, .5, 4.6, bev=.02); box(p, "ink", 1.4, .45, .04, 0, .8, 4.6, bev=0); [box(p, "lampglass", .3, .24, .04, s * .9, .85, 4.6, bev=0) for s in (-1, 1)]; [box(p, "red", .2, .16, .06, s * .95, 2.72, 3.34, bev=0) for s in (-1, 1)]; [wheel(p, s * 1.02, .5, z, .5, .3) for s in (-1, 1) for z in (3.1, -2.7)]
p = shape("tractor"); body(p, "red", [(-.35, .95), (1.95, .95), (2, 1.6), (1.8, 1.72), (-.35, 1.78)], .86); box(p, "ink", .7, .5, .04, 0, 1.08, 2, bev=0); [box(p, "lampglass", .16, .14, .04, s * .3, 1.52, 2, bev=0) for s in (-1, 1)]; box(p, "red", 1.36, .7, 1.5, 0, .85, -1, bev=.05); box(p, "pane", 1.24, 1, 1.3, 0, 1.55, -1, bev=.02); box(p, "cream", 1.5, .12, 1.65, 0, 2.55, -1, bev=.04); [box(p, "ink", .06, 1.05, .06, s * .64, 1.53, z, bev=0) for s in (-1, 1) for z in (-.34, -1.66)]; bar(p, "ink", (.28, 1.7, 1.1), (.28, 2.5, 1.1), .045, 8); [wheel(p, s * 1.02, .85, -1.15, .85, .46, "cream") for s in (-1, 1)]; [wheel(p, s * .74, .48, 1.4, .48, .26, "cream") for s in (-1, 1)]; [plate(p, "red", [(-1, 0), (1, 0), (.7, .3), (-.7, .3)], .5, T(s * 1.02, 1.72, -1.15, pi / 2), .04) for s in (-1, 1)]
p = shape("hopper"); plate(p, "tan2", [(-1.5, 1.35), (1.5, 1.35), (1.6, 1.8), (1.6, 3.9), (1.1, 4.25), (-1.1, 4.25), (-1.6, 3.9), (-1.6, 1.8)], 13, T(0, 0, 0, pi / 2), .03); [box(p, "tan2", .1, 2.3, 3.26, -6 + i * 1.5, 1.7, 0, bev=0) for i in range(9)]; [plate(p, "tan2", [(-1.4, 1.4), (1.4, 1.4), (.35, .55), (-.35, .55)][::-1], 2.4, T(x, 0, 0), .0) for x in (-4, 0, 4)]; box(p, "ink", 13.6, .22, .5, 0, 1.05, 0, bev=0); [lathe(p, "ink", [(.42, -.07), (.42, .07)], n=14, M=T(x, .6, z, 0, pi / 2)) for x in (-5.6, -4.1, 4.1, 5.6) for z in (-.76, .76)]

def hip(P, m, w, d, w2, d2, y, h): a, b, c, e = w / 2, d / 2, w2 / 2, d2 / 2; [quad(P, m, *q) for q in (((-a, y, b), (a, y, b), (c, y + h, e), (-c, y + h, e)), ((a, y, -b), (-a, y, -b), (-c, y + h, -e), (c, y + h, -e)), ((a, y, b), (a, y, -b), (c, y + h, -e), (c, y + h, e)), ((-a, y, -b), (-a, y, b), (-c, y + h, e), (-c, y + h, -e)), ((-c, y + h, e), (c, y + h, e), (c, y + h, -e), (-c, y + h, -e)))]
def place(b): b["E"], b["I"], b["M"] = Part(), Part(), T(b["x"], 0, b["z"], b["rot"] * pi / 2)
def corner(P, mat, x0, x1, y, z0, z1, up=True, scale=2): a = [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)]; quad(P, mat, *(a if up else a[::-1]), scale=scale)      # a flat piece of floor or ceiling
SHOW = {}                                 # colours of the two faces of an inner wall: id, number -> (+z or -x side, other side)
def inner(b, k, w, H, a="i_cream", c=None, t=.14, trim="i_white", skirt="i_white"):
    """An inner wall as listed in PLAN in layout.mjs. a: the side facing +z (or -x), c: the other."""
    x0, z0, x1, z1, *o = w; o = o[0] if o else {}; Y, I, along = b["y"], b["I"], z0 == z1; s0, s1 = (x0, x1) if along else (z0, z1); M = T(0, 0, z0) if along else T(x0, 0, 0, -pi / 2)
    hs = [(p, q, Y, Y + 2.2, "door") for p, q in o.get("open", [])] + [(p, q, Y + lo, Y + hi, "door") for p, q, lo, hi in o.get("pass", [])] + [(p, q, Y + lo, Y + hi, "shop") for p, q, lo, hi in o.get("glass", [])]
    s0, s1 = s0 - t / 2 + .003, s1 + t / 2 - .003; wall(I, I, s0, s1, Y, Y + H, a, c or a, hs, t, M, trim=trim, sash=False); P = Part(); k = t / 2; quad(P, a, (s0, Y, -k), (s0, Y, k), (s0, Y + H, k), (s0, Y + H, -k)); quad(P, a, (s1, Y, k), (s1, Y, -k), (s1, Y + H, -k), (s1, Y + H, k)); merge(I, P, M)
    if skirt:
        cuts = [s0] + [v for p, q in sorted(o.get("open", [])) for v in (p - .1, q + .1)] + [s1]
        for p, q in zip(cuts[::2], cuts[1::2]): P = Part(); [box(P, skirt, q - p, .12, .025, (p + q) / 2, Y, e * (t / 2 + .012), bev=0) for e in (-1, 1)]; merge(I, P, M)
def leaf(P, x, y, z, ry, mat, w=.92, h=2.08, trim="i_white", knob="i_steel", glass=0, panels=True, wide=1):
    """A closed door on a wall, seen from +z after turning. wide: 2 for a pair."""
    Q = Part(); W = w * wide; [box(Q, trim, .1, h + .1, .07, s * (W / 2 + .05), 0, .02, bev=.008) for s in (-1, 1)]; box(Q, trim, W + .3, .12, .08, 0, h, .02, bev=.008)
    for i in range(wide):
        c = (i - (wide - 1) / 2) * w; box(Q, mat, w - .02, h, .05, c, .005, .01, bev=.006); s = 1 if i == 0 and wide == 2 else -1
        if glass: box(Q, "i_ink", w * glass + .06, .76, .012, c, 1.12, .034, bev=0); box(Q, "i_pane", w * glass, .7, .012, c, 1.15, .038, bev=0)
        elif panels: [box(Q, mat, w * .33, hh, .02, c + a * w * .21, yy, .035, bev=.012) for a in (-1, 1) for yy, hh in ((.2, .72), (1.12, .74))]
        if knob: box(Q, knob, .05, .16, .02, c + s * (w / 2 - .1), .93, .04, bev=0); bar(Q, knob, (c + s * (w / 2 - .1), 1, .07), (c + s * (w / 2 - .22), 1, .07), .011, 6)
    merge(P, Q, T(x, y, z, ry))

# ============ things for the rooms ============
p = shape("toilet"); lathe(p, "i_paper", [(.13, 0), (.11, .06), (.1, .2), (.19, .36), (.2, .4), (.19, .42), (0, .425)], 0, 0, .08, 16, M=T(0, 0, 0, s=(1, 1, 1.25)), cap=False); box(p, "i_paper", .4, .4, .18, 0, .4, -.24, bev=.03); box(p, "i_paper", .43, .04, .21, 0, .8, -.24, bev=.012); box(p, "i_chrome", .05, .02, .03, -.13, .72, -.14, bev=0)
p = shape("officechair"); box(p, "i_navy", .48, .08, .46, 0, .45, 0, bev=.03, seg=2); box(p, "i_navy", .44, .5, .07, 0, .58, -.24, rx=-.1, bev=.03, seg=2); lathe(p, "i_ink", [(.03, .1), (.03, .45)], n=8); [bar(p, "i_ink", (0, .1, 0), (sin(k * 2 * pi / 5) * .28, .05, cos(k * 2 * pi / 5) * .28), .02, 5) for k in range(5)]
p = shape("labstool"); lathe(p, "i_wood", [(0, .62), (.16, .62), (.16, .65), (0, .65)], n=14, cap=False); [bar(p, "i_steel", (a * .15, 0, c * .15), (a * .1, .62, c * .1), .013, 5) for a in (-1, 1) for c in (-1, 1)]; [bar(p, "i_steel", (a * .13, .22, -.13), (a * .13, .22, .13), .009, 4) for a in (-1, 1)]
p = shape("lunch"); box(p, "i_cream", 2.9, .045, .74, 0, .72, 0, bev=.01); box(p, "i_ink", 2.92, .025, .76, 0, .73, 0, bev=0); [(lathe(p, ("i_blue", "i_red")[i % 2], [(0, .42), (.155, .42), (.165, .45), (0, .455)], -1.1 + i * .735, 0, c * .56, 12, cap=False), bar(p, "i_steel", (-1.1 + i * .735, .42, c * .56), (-1.1 + i * .735, .2, c * .2), .016, 5)) for i in range(4) for c in (-1, 1)]; [bar(p, "i_steel", (a, .02, c * .3), (a, .7, -c * .1), .02, 5) for a in (-1.2, 0, 1.2) for c in (-1, 1)]; [box(p, "i_steel", 2.5, .03, .03, 0, .19, c * .2, bev=0) for c in (-1, 1)]
p = shape("computer"); box(p, "i_ink", .5, .31, .03, 0, .14, 0, bev=.008); box(p, "i_pane", .47, .28, .005, 0, .155, .017, bev=0); box(p, "i_ink", .05, .15, .03, 0, 0, -.01, bev=0); box(p, "i_ink", .2, .012, .15, 0, 0, 0, bev=0); box(p, "i_ink", .42, .018, .13, 0, 0, .26, bev=.004)
p = shape("monitor2"); box(p, "i_ink", .05, .3, .05, 0, 0, 0, bev=0)
def books(P, M, w, rows, seed, h=.36, d=.2, y0=.1):     # rows of books on shelves; the shelf faces +z
    r_ = np.random.default_rng(seed); Q = Part(); H = y0 + rows * h
    for s_ in (-1, 1): box(Q, "i_wood", .04, H + .03, d + .1, s_ * (w / 2 - .02), 0, 0, bev=0)
    box(Q, "i_wood", w, H + .03, .02, 0, 0, -d / 2 - .04, bev=0); [box(Q, "i_wood", w, .03, d + .1, 0, y0 + k * h - .03, 0, bev=0) for k in range(rows + 1)]
    for k in range(rows):
        x = -w / 2 + .06
        while x < w / 2 - .12:
            t_ = r_.uniform(.1, .26)
            if r_.random() < .86: hh = r_.uniform(.62, .84) * h; box(Q, ("i_red", "i_navy", "i_yellow", "i_blue", "i_paper", "i_brown", "i_mint")[r_.integers(7)], t_ - .008, hh, d - .03, x + t_ / 2, y0 + k * h, .0, bev=0)
            x += t_
    merge(P, Q, M)
def frame(P, M, w, h, m="i_dark"): Q = Part(); box(Q, m, w, h, .05, 0, -h / 2, 0, bev=.012); merge(P, Q, M)
def tray(P, x, y, z, w, d, m="i_steel"): box(P, "i_ink", w, .02, d, x, y, z, bev=0); box(P, m, w - .06, .03, d - .06, x, y + .01, z, bev=.008)
def strip(P, x, y, z, w=1.2, d=.3): box(P, "i_white", w + .06, .03, d + .06, x, y - .02, z, bev=0); box(P, "sky", w, .02, d, x, y - .035, z, bev=0)

# ============ a shop front ============
def shop(x, z, w, d, h, brick, trim, awn, side, arch=True, floors=2, front="shopglass", cornice="white", oriel=None):
    """side 1: faces east. z is the middle of the front."""
    Q = Part(); box(Q, brick, w - .02, h, d, 0, 0, -d / 2, bev=0); box(Q, cornice, w, .3, .5, 0, h - .42, .06, bev=.05); box(Q, cornice, w + .08, .12, .66, 0, h - .14, .06, bev=.02); [box(Q, cornice, .14, .3, .3, -w / 2 + .5 + i * (w - 1) / 8, h - .7, .1, bev=.02) for i in range(9)]
    box(Q, "metal", w - .5, .06, d - .5, 0, h - .02, -d / 2, bev=0); [box(Q, brick, .24, .5, d, s * (w / 2 - .13), h, -d / 2, bev=0) for s in (-1, 1)]; box(Q, brick, w - .02, .5, .24, 0, h, -d + .13, bev=0); box(Q, "metal", 1.3, .9, 1.3, w * .2, h, -d * .6, bev=.03); box(Q, "brick", .7, 1.3, .7, -w * .3, h, -d * .75, bev=0)
    box(Q, trim, w - .1, .5, .2, 0, 3.05, .04, bev=.02); box(Q, trim, w - .1, .5, .14, 0, 0, .04, bev=.02); [box(Q, trim, .34, 3.1, .2, s * (w / 2 - .22), 0, .05, bev=.02) for s in (-1, 1)]
    dw = 1.15; box(Q, front, w - 1, 2.5, .06, 0, .5, .03, bev=0); [box(Q, trim, .1, 2.6, .14, x_, .45, .06, bev=0) for x_ in (-w / 2 + .5, -dw / 2 - .35, -.62, .62, dw / 2 + .35, w / 2 - .5)]; box(Q, trim, w - 1, .08, .12, 0, 2.35, .06, bev=0); box(Q, trim, dw, 2.3, .1, 0, 0, .1, bev=.01); box(Q, front, dw - .34, 1.6, .03, 0, .5, .155, bev=0); ball(Q, "gold", .035, .42, 1.05, .19, n=6)
    n = 3 if w < 9.5 else 4
    for i in range(n):
        X = -w / 2 + (i + .5) * w / n
        for yy in (4.25, 6.95)[:floors - 1]:
            if oriel and i == n // 2: continue
            panes(Q, X, yy, .03, 1.05, 1.65, trim=trim)
            if arch: lathe(Q, cornice, [(.62, 0), (.76, 0), (.76, .1), (.62, .1)], n=10, a0=pi / 2, a1=3 * pi / 2, M=T(X, yy + 1.73, .02, 0, pi / 2) @ T(s=(1, 1, .45)), cap=False); box(Q, cornice, .2, .3, .14, X, yy + 1.98, .09, bev=.02)
    if oriel:      # a bay window hung on the front, as on several houses in Second Street
        plate(Q, oriel, [(-1.1, 0), (1.1, 0), (.72, .8), (-.72, .8)], 2.3, T(0, 5.15, .02, 0, pi / 2), 0); [box(Q, "pane", w_, 1.35, .03, x_, 4.5, z_, r_, bev=0) for w_, x_, z_, r_ in ((1.2, 0, .84, 0), (.62, -.93, .43, -1.13), (.62, .93, .43, 1.13))]; box(Q, oriel, 2.5, .2, 1, 0, 6.25, .4, bev=.03); box(Q, oriel, 2.3, .2, .95, 0, 3.92, .38, bev=.03)
    if awn: P2 = Part(); n_ = 1; P2.add([(-w / 2 + .3, 3.05, .1), (w / 2 - .3, 3.05, .1), (w / 2 - .3, 2.55, 1.35), (-w / 2 + .3, 2.55, 1.35)], [[3, 2, 1, 0], [0, 1, 2, 3]], awn, [[(-(w - .6) / 4, 0), ((w - .6) / 4, 0), ((w - .6) / 4, .6), (-(w - .6) / 4, .6)], [(-(w - .6) / 4, .6), ((w - .6) / 4, .6), ((w - .6) / 4, 0), (-(w - .6) / 4, 0)]]); P2.add([(-w / 2 + .3, 2.55, 1.35), (w / 2 - .3, 2.55, 1.35), (w / 2 - .3, 2.3, 1.36), (-w / 2 + .3, 2.3, 1.36)], [[3, 2, 1, 0], [0, 1, 2, 3]], awn, [[(-(w - .6) / 4, 0), ((w - .6) / 4, 0), ((w - .6) / 4, .2), (-(w - .6) / 4, .2)], [(-(w - .6) / 4, .2), ((w - .6) / 4, .2), ((w - .6) / 4, 0), (-(w - .6) / 4, 0)]]); merge(Q, P2)
    merge(E_, Q, T(x, 0, z, side * pi / 2))

# ============ what stands in every American street ============
p = shape("stop"); bar(p, "metal", (0, 0, -.03), (0, 2.75, -.03), .03, 6); plate(p, "red", [(.38 * cos(pi / 8 + k * pi / 4) / cos(pi / 8), 2.3 + .38 * sin(pi / 8 + k * pi / 4) / cos(pi / 8)) for k in range(8)], .02, None, 0)
p = shape("streetname"); bar(p, "metal", (0, 2.7, -.03), (0, 3.02, -.03), .022, 6); box(p, "green", 1.25, .24, .02, 0, 2.78, 0, bev=0); box(p, "green", .02, .24, 1.35, 0, 3.03, 0, bev=0)
p = shape("limit"); bar(p, "metal", (0, 0, -.03), (0, 2.7, -.03), .03, 6); box(p, "white", .6, .76, .02, 0, 1.9, 0, bev=0)
p = shape("crossbuck"); box(p, "white", .12, 3.5, .12, 0, 0, -.1, bev=0); [box(p, "white", 1.5, .24, .03, 0, 2.88, .0 + .03 * (s > 0), rz=s * .72, bev=0) for s in (-1, 1)]; box(p, "ink", .9, .14, .1, 0, 2.05, -.02, bev=0); [lathe(p, "ink", [(.2, 0), (.2, .03)], n=16, M=T(s * .36, 2.12, .03, 0, pi / 2)) for s in (-1, 1)]; [lathe(p, "red", [(.11, 0), (.11, .05), (0, .06)], n=12, M=T(s * .36, 2.12, .05, 0, pi / 2)) for s in (-1, 1)]
p = shape("hydrant"); lathe(p, "white", [(.17, 0), (.17, .06), (.11, .08), (.11, .5), (.15, .52), (.15, .58)], n=12, cap=False); lathe(p, "blue", [(.15, .58), (.13, .68), (.05, .76), (.04, .82), (0, .82)], n=12, cap=False); [lathe(p, "blue", [(.055, 0), (.055, .09), (.04, .1), (0, .1)], n=8, M=T(s * .1, .42, 0, 0, 0, -s * pi / 2)) for s in (-1, 1)]; lathe(p, "blue", [(.075, 0), (.075, .08), (0, .09)], n=10, M=T(0, .38, .1, 0, pi / 2))
p = shape("meter"); bar(p, "metal", (0, 0, 0), (0, 1.1, 0), .025, 6); lathe(p, "steel", [(.06, 1.08), (.09, 1.16), (.09, 1.3), (.07, 1.38), (0, 1.41)], n=12, cap=False); box(p, "pane", .1, .07, .02, 0, 1.24, .085, bev=0)
p = shape("bin"); lathe(p, "ink", [(.26, 0), (.3, .85), (.32, .87), (.32, .93), (.2, 1.02), (.2, 1.06), (.12, 1.08)], n=14, cap=False); [bar(p, "steel", (sin(a) * .285, .06, cos(a) * .285), (sin(a) * .31, .84, cos(a) * .31), .012, 4) for a in [k * pi / 7 for k in range(14)]]
p = shape("postbox"); box(p, "navy", .56, .95, .52, 0, .16, 0, bev=.02); lathe(p, "navy", [(.26, -.28), (.26, .28)], n=20, a0=pi / 2, a1=3 * pi / 2, M=T(0, 1.11, 0, pi / 2, pi / 2)); [box(p, "navy", .06, .2, .06, a * .24, 0, c * .21, bev=0) for a in (-1, 1) for c in (-1, 1)]; box(p, "steel", .4, .04, .03, 0, 1.16, .255, bev=0); box(p, "white", .36, .24, .01, 0, .62, .263, bev=0)
p = shape("news"); box(p, "red", .46, .62, .4, 0, .42, 0, bev=.02); box(p, "pane", .36, .34, .01, 0, .62, .203, bev=0); [box(p, "ink", .04, .42, .04, a * .19, 0, c * .16, bev=0) for a in (-1, 1) for c in (-1, 1)]; box(p, "steel", .1, .14, .06, .12, 1.04, 0, bev=0)
p = shape("bike")
for z in (-.52, .52): lathe(p, "ink", [(.31, -.018), (.34, -.018), (.34, .018), (.31, .018), (.31, -.018)], n=22, M=T(0, .34, z, 0, 0, pi / 2), cap=False); [bar(p, "steel", (0, .34, z), (0, .34 + .31 * cos(a), z + .31 * sin(a)), .004, 3) for a in [k * pi / 5 for k in range(10)]]
[bar(p, "teal", a, c, .017, 5) for a, c in (((0, .34, -.52), (0, .8, -.2)), ((0, .34, -.52), (0, .33, -.08)), ((0, .33, -.08), (0, .8, -.2)), ((0, .33, -.08), (0, .78, .36)), ((0, .74, -.18), (0, .82, .34)), ((0, .34, .52), (0, .95, .32)))]; box(p, "ink", .12, .05, .26, 0, .86, -.22, bev=.015); bar(p, "ink", (-.26, .97, .3), (.26, .97, .3), .015, 5)
p = shape("rack"); [sweep(p, "metal", [(0, 0, z), (0, .72, z), (0, .84, z + .12), (0, .84, z + .32), (0, .72, z + .44), (0, 0, z + .44)], [(.022, .022), (-.022, .022), (-.022, -.022), (.022, -.022)], up=(1, 0, 0)) for z in (-.9, -.2, .5)]
p = shape("cover"); lathe(p, "steel", [(.36, 0), (.36, .012), (0, .013)], n=20, cap=False); [lathe(p, "ink", [(r_, .014), (r_ + .03, .0145), (r_ + .06, .014)], n=20, cap=False) for r_ in (.1, .22)]
p = shape("wayside"); [box(p, "ink", .07, .85, .07, s * .42, 0, 0, bev=.01) for s in (-1, 1)]; box(p, "ink", 1.16, .84, .05, 0, .72, .06, rx=-.75, bev=.015)
p = shape("finger"); lathe(p, "ink", [(.12, 0), (.12, .08), (.055, .14), (.05, 3.1), (.09, 3.14), (.05, 3.26), (0, 3.3)], n=10, cap=False)

# ============ things the page scatters: one of each ============
STOCK = {}
def stock(k): STOCK[k] = Part(); return STOCK[k]
p = stock("grass"); [blade(p, "plant", (sin(i) * .05, 0, cos(i) * .05), i * 1.9, .13, .03, .3 + .08 * (i % 3), -.06, (.5, .56, .25)) for i in range(6)]
def clump(P, x, y, z, s, base, seed, squash=.8):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); r = np.random.default_rng(seed); f = r.uniform(2, 4, 6); q = r.uniform(0, 6, 3); vs, cs = [], []
    for v in bm.verts: c = v.co; k = 1 + .13 * sin(c.x * f[0] + q[0]) * cos(c.y * f[1] + q[1]) + .1 * sin(c.z * f[2] * 1.7 + c.x * f[3] + q[2]); vs.append((x + c.x * s * k, y + c.z * s * k * squash, z + c.y * s * k)); h = (c.z + 1) / 2; t = .55 + .6 * h; cs.append(tuple(min(1.6, a * t + (.10 * max(0, h - .55), .07 * max(0, h - .55), 0)[i]) for i, a in enumerate(base)))
    P.add(vs, [[v.index for v in f_.verts] for f_ in bm.faces], "leaf", None, None, cs); bm.free()
def tree(k, h, spread, n, base, seed, tall=1):
    p = stock(k); r = np.random.default_rng(seed); lathe(p, "bark", [(.42, 0), (.3, .25), (.24, h * .4), (.12, h * .72)], n=8, cap=False)
    for i in range(4): a = i * 1.7 + r.uniform(0, .6); bar(p, "bark", (0, h * (.34 + i * .05), 0), (sin(a) * spread * .55, h * (.56 + i * .06), cos(a) * spread * .55), .07, 5)
    for i in range(n): a = i * 2.4; u = (i + .5) / n; R = spread * math.sqrt(max(0, 1 - (u * 1.7 - .62)**2)) * r.uniform(.62, .85); clump(p, sin(a) * R, h * (.45 + .5 * u * tall), cos(a) * R, spread * r.uniform(.36, .5), base, seed * 50 + i)
