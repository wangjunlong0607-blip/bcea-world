"""The bridge: a stone arch after the Zhaozhou Bridge in Hebei (605), ropes and lanterns over the gap that visitors close with planks, and a red covered bridge like those of Madison County, Iowa. Then the tables for two at its foot.
Metres in the city's own place: x east, y up, z south."""
from kit import *
Q = layout("SPAN"); TABLES = layout("TABLES"); TOWN = {}; Z = Q["z"]; X0, X1, X2, X3, X4 = (Q[k] for k in ("x0", "x1", "x2", "x3", "x4"))
def deck(x):      # the same line as spanHeight in layout.mjs
    if x <= X0: return 0
    if x < X1: t = (x - X0) / (X1 - X0); return Q["y"] * t + (Q["rise"] - Q["y"] / 2) * 4 * t * (1 - t)
    if x < X2: t = (x - X1) / (X2 - X1); return Q["y"] - Q["sag"] * 4 * t * (1 - t)
    return Q["y"]
# ---------- the stone arch ----------
C, W, S, crown, rise = (X0 + X1) / 2, 2.06, 5.7, 1.0, 2.3; R = (S * S + rise * rise) / (2 * rise); inn = lambda x: crown - R + math.sqrt(max(0, R * R - (x - C)**2)); ext = lambda x: crown - R + math.sqrt(max(0, (R + .32)**2 - (x - C)**2))
SMALL = [(C + s * u, y, r) for s in (-1, 1) for u, y, r in ((5.02, -.28, .43), (3.92, .28, .29))]
def low(x, side):
    for cx, cy, r in SMALL:
        if abs(x - cx) < r - 1e-9 or abs(abs(x - cx) - r) < 1e-9 and (cx - x) * side > 0: return cy + math.sqrt(max(0, r * r - (x - cx)**2)), True
    return (max(ext(x), -1.35) if abs(x - C) < S + .5 else -1.35), False
cuts = sorted({round(v, 5) for v in [X0 + 1.2 + i * (X1 + .5 - X0 - 1.2) / 90 for i in range(91)] + [c + s * r * k for c, _, r in SMALL for s in (-1, 1) for k in (1, .95, .8, .55, .25)] + [C - S - .5, C + S + .5]})
for a, b in zip(cuts, cuts[1:]):
    la, lb = low(a, 1)[0], low(b, -1)[0]; ya, yb = deck(a) - .06, deck(b) - .06
    quad(E_, "zhao", (a, la, Z + W), (b, lb, Z + W), (b, yb, Z + W), (a, ya, Z + W)); quad(E_, "zhao", (b, lb, Z - W), (a, la, Z - W), (a, ya, Z - W), (b, yb, Z - W))
for cx, cy, r in SMALL:   # through the shoulders
    p = [(cx + r * cos(pi * i / 14), cy + r * sin(pi * i / 14)) for i in range(15)]; p = [(p[0][0], ext(p[0][0]))] + p + [(p[-1][0], ext(p[-1][0]))]
    for (ax, ay), (bx, by) in zip(p, p[1:]): quad(E_, "zhao", (ax, ay, Z + W), (bx, by, Z + W), (bx, by, Z - W), (ax, ay, Z - W))
    for i in range(9): a = pi * (i + .5) / 9; [box(E_, "pale", .13, pi * r / 9 * .96, .1, cx + (r + .06) * cos(a), cy + (r + .06) * sin(a) - pi * r / 18, Z + s * (W + .01), rz=a, bev=.012) for s in (-1, 1)]
n = 48; arc = [C - S + 2 * S * i / n for i in range(n + 1)]
for a, b in zip(arc, arc[1:]): quad(E_, "zhao", (b, inn(b), Z + W), (a, inn(a), Z + W), (a, inn(a), Z - W), (b, inn(b), Z - W)); quad(E_, "zhao", (a, ext(a), Z + W), (b, ext(b), Z + W), (b, ext(b), Z - W), (a, ext(a), Z - W))
half = math.asin(S / R); m = 31        # the ring of wedge stones, standing a little proud
for i in range(m): t = -half + 2 * half * (i + .5) / m; [box(E_, "pale" if i % 2 else "zhao", 2 * half * (R + .16) / m - .015, .34, .12, C + (R + .175) * sin(t), crown - R + (R + .175) * cos(t) - .17, Z + s * (W + .02), rz=-t, bev=.015) for s in (-1, 1)]
for s in (-1, 1): quad(E_, "zhao", *[(X1 + .5, y, Z + z) for y, z in ((-1.35, W), (-1.35, -W), (deck(X1) - .06, -W), (deck(X1) - .06, W))][::1])
line = [X0 - .6 + i * (X1 + .5 - X0 + .6) / 60 for i in range(61)]
for a, b in zip(line, line[1:]): quad(E_, "slab", (a, deck(a) + .005, Z + W), (b, deck(b) + .005, Z + W), (b, deck(b) + .005, Z - W), (a, deck(a) + .005, Z - W), uv=[(a / 2, 1.03), (b / 2, 1.03), (b / 2, -1.03), (a / 2, -1.03)])
for s in (-1, 1): sweep(E_, "pale", [(x, deck(x) - .07, Z + s * (W + .05)) for x in line], [(-.1, -.09), (.1, -.09), (.1, .09), (-.1, .09)]); sweep(E_, "pale", [(x, deck(x) + .05, Z + s * (W - .13)) for x in line], [(-.13, -.06), (.13, -.06), (.13, .06), (-.13, .06)])
post = shape("post"); box(post, "pale", .2, .98, .2, 0, 0, 0, bev=.02); box(post, "pale", .25, .06, .25, 0, .94, 0, bev=.015); lathe(post, "pale", [(.07, 0), (.115, .05), (.12, .1), (.08, .15), (.095, .18), (.105, .25), (.07, .31), (0, .34)], 0, 1, 0, 12)
for y in (.22, .5, .78): box(post, "pale", .225, .035, .225, 0, y, 0, bev=.012)
K = 12; xs = [X0 - .3 + i * (X1 - .1 - X0 + .3) / K for i in range(K + 1)]
for s in (-1, 1):
    z = Z + s * (W - .13)
    for x in xs: put("post", x, deck(x) + .08, z)
    for a, b in zip(xs, xs[1:]):
        a, b = a + .1, b - .1; ya, yb = deck(a) + .16, deck(b) + .16; h = .56
        for q in (-1, 1): f = [(a, ya, z + q * .05), (b, yb, z + q * .05), (b, yb + h, z + q * .05), (a, ya + h, z + q * .05)]; u = [(0, 0), (1, 0), (1, 1), (0, 1)]; quad(E_, "carved", *(f if q > 0 else f[::-1]), uv=u if q > 0 else u[::-1])
        for lo, th, w in ((h, .1, .17), (-.06, .06, .15)): sweep(E_, "pale", [(a, ya + lo + th / 2, z), (b, yb + lo + th / 2, z)], [(-w / 2, -th / 2), (w / 2, -th / 2), (w / 2, th / 2), (-w / 2, th / 2)])
    # drum stones where the balustrade begins
    lathe(E_, "pale", [(.02, -.075), (.24, -.075), (.27, -.05), (.27, .05), (.24, .075), (.02, .075)], n=22, M=T(X0 - .62, .36, z) @ T(rx=pi / 2)); lathe(E_, "pale", [(.02, -.1), (.1, -.1), (.13, -.08), (.13, .08), (.1, .1), (.02, .1)], n=16, M=T(X0 - .62, .36, z) @ T(rx=pi / 2)); box(E_, "pale", .7, .16, .24, X0 - .66, .02, z, bev=.03)
# ---------- ropes over the gap ----------
sag = lambda x, top, low_: low_ + (top - low_) * (2 * (x - (X1 + X2) / 2) / (X2 - X1 + 1))**2; A, B = X1 - .1, X2 - .1
for s in (-1, 1):
    z = Z + s * 1.82
    # the near pair of masts is red lacquer with gilt caps, the far pair painted timber
    cyl(E_, "lacquer", .13, 4.1, A, deck(A), z, n=16); cyl(E_, "pale", .22, .3, A, deck(A) - .02, z, r2=.17, n=16); lathe(E_, "brass", [(.15, 0), (.17, .05), (.14, .1), (.09, .18), (.1, .24), (0, .34)], A, deck(A) + 4.08, z, 14); [cyl(E_, "brass", .14, .06, A, deck(A) + y, z, n=16) for y in (.42, 3.7)]
    box(E_, "white", .2, 4.1, .2, B, Q["y"], z, bev=.02); box(E_, "redboard", .26, .9, .26, B, Q["y"], z, bev=.02); box(E_, "redboard", .3, .1, .3, B, Q["y"] + 4.08, z, bev=.02); lathe(E_, "redboard", [(.2, 0), (0, .22)], B, Q["y"] + 4.18, z, 4, a0=pi / 4, a1=2 * pi + pi / 4)
    path = [(A + (B - A) * i / 50, sag(A + (B - A) * i / 50, 4.3, .88), z) for i in range(51)]; sweep(E_, "rope", path, [(.042 * cos(i * pi / 3), .042 * sin(i * pi / 3)) for i in range(6)], caps=False)
    rail = [(x, deck(x) + 1.0, z) for x, _, _ in path]; sweep(E_, "rope", rail, [(.026 * cos(i * pi / 2.5), .026 * sin(i * pi / 2.5)) for i in range(5)], caps=False); foot = [(x, deck(x) - .09, Z + s * 1.45) for x, _, _ in path]; sweep(E_, "rope", foot, [(.045 * cos(i * pi / 3), .045 * sin(i * pi / 3)) for i in range(6)], caps=False)
    foot = [(x, deck(x) - .09, Z + s * .5) for x, _, _ in path]; sweep(E_, "rope", foot, [(.035 * cos(i * pi / 2.5), .035 * sin(i * pi / 2.5)) for i in range(5)], caps=False)
    for i in range(1, 50): x = X1 + i; top = max(sag(x, 4.3, .88), deck(x) + 1.0); bar(E_, "rope", (x, deck(x) - .08, Z + s * 1.47), (x, top, z), .014, 4)
    high = [(x, sag(x, 5.0, 2.55), z + s * .02) for x, _, _ in path]; sweep(E_, "line", high, [(.012 * cos(i * pi / 1.5), .012 * sin(i * pi / 1.5)) for i in range(3)], caps=False)
    for i in range(1, 10): x = X1 + i * 5; put("lantern" if s < 0 else "barnlamp", x, sag(x, 5.0, 2.55), z + s * .02, ry=i * .7)
P = shape("lantern"); bar(P, "line", (0, 0, 0), (0, -.12, 0), .008, 4); cyl(P, "brass", .1, .035, 0, -.155, 0, n=14); lathe(P, "lantern", [(.09, -.5), (.17, -.46), (.225, -.38), (.24, -.32), (.225, -.26), (.17, -.19), (.09, -.15)], n=16, cap=False); cyl(P, "brass", .1, .035, 0, -.53, 0, n=14); cyl(P, "brass", .02, .24, 0, -.77, 0, r2=.012, n=6)
P = shape("barnlamp"); bar(P, "line", (0, 0, 0), (0, -.1, 0), .008, 4); lathe(P, "ink", [(.2, -.24), (.19, -.22), (.07, -.13), (.05, -.08), (0, -.07)], n=16); lathe(P, "ink", [(.18, -.235), (.06, -.15)], n=16, inside=True, cap=False); lathe(P, "lampglass2", [(0, -.46), (.06, -.45), (.085, -.38), (.07, -.27), (.05, -.23)], n=12, cap=False); [bar(P, "ink", (.1 * cos(a), -.23, .1 * sin(a)), (.1 * cos(a), -.44, .1 * sin(a)), .006, 4) for a in (0, pi / 2, pi, 3 * pi / 2)]; lathe(P, "ink", [(.1, -.44), (.1, -.425)], n=14, cap=False)
# ---------- the covered bridge ----------
Y, M0, L = Q["y"], (X2 + X3) / 2, X3 - X2; HW, H = 2.12, 3.15; e = .3
for s in (-1, 1):       # boards outside, boards inside, three small windows on each side and an open strip under the eaves
    holes = [(u - .42, u + .42, Y + 1.15, Y + 2.05, "door") for u in (-4.2, 0, 4.2)]; wall(E_, I_, -L / 2, L / 2, Y - .5, Y + 2.62, "redboard", "i_board", holes, t=.16, M=T(M0, 0, Z + s * HW, 0 if s > 0 else pi), trim="white")
    box(E_, "timber", L, .16, .2, M0, Y + H - .12, Z + s * HW, bev=.015); box(E_, "white", L + .1, .1, .2, M0, Y + 2.6, Z + s * HW, bev=.01); [box(E_, "timber", .13, .5, .13, M0 - L / 2 + .1 + i * (L - .2) / 10, Y + 2.62, Z + s * HW, bev=.01) for i in range(11)]
    z = Z + s * (HW - .16)   # the lattice that carries it: planks crossing both ways, pinned where they meet
    for i in range(-3, 15):
        for q, k in ((1, 0), (-1, .055)):
            x0 = X2 + .3 + i * 1.02 + (0 if q > 0 else 2.6); x1 = x0 + q * 2.6; ya, yb = Y + .02, Y + 2.95; a, b = x0, x1
            lo, hi = X2 + .12, X3 - .12
            def cutat(px, py, qx, qy, lim): t = (lim - px) / (qx - px); return lim, py + (qy - py) * t
            p, r_ = (a, ya), (b, yb)
            if min(a, b) >= hi or max(a, b) <= lo: continue
            for lim, out in ((lo, lambda v: v < lo), (hi, lambda v: v > hi)):
                if out(p[0]): p = cutat(*p, *r_, lim)
                if out(r_[0]): r_ = cutat(*r_, *p, lim)
            d = math.dist(p, r_)
            if d > .4: box(I_, "i_beam", d, .17, .05, (p[0] + r_[0]) / 2, (p[1] + r_[1]) / 2 - .085, z - s * k, rz=math.atan2(r_[1] - p[1], r_[0] - p[0]), bev=0)
    for y in (.02, 1.45, 2.88): box(I_, "i_beam", L - .2, .2, .07, M0, Y + y, z - s * .1, bev=0)
quad(I_, "i_floor", (X2, Y + .012, Z + HW), (X3, Y + .012, Z + HW), (X3, Y + .012, Z - HW), (X2, Y + .012, Z - HW), uv=[(0, 0), (0, 7), (2.1, 7), (2.1, 0)]); box(E_, "timber", L, .22, 2 * HW, M0, Y - .24, Z, bev=.02); [box(E_, "timber", L + .2, .34, .26, M0, Y - .55, Z + z, bev=.02) for z in (-1.7, 0, 1.7)]
rise = 1.35; w = L + .1; slope(E_, "shingle", "white", w, 2 * HW + .1, Y + H, rise, over=.42, th=.09, M=T(M0, 0, Z))
for x in (X2 + .7 + i * 1.8 for i in range(8)):       # rafters and ties
    box(I_, "i_beam", .12, .16, 2 * HW, x, Y + H - .06, Z, bev=0)
    for s in (-1, 1): bar(I_, "i_beam", (x, Y + H, Z + s * HW), (x, Y + H + rise - .08, Z), .06, 4); x < X3 - 1.2 and bar(I_, "i_beam", (x, Y + H, Z + s * .9), (x + .9, Y + H, Z - s * 1.4), .035, 4)
for s in (-1, 1): quad(I_, "i_board", *((( X2, Y + H - .02, Z + s * (HW + .1)), (X2, Y + H + rise - .06, Z), (X3, Y + H + rise - .06, Z), (X3, Y + H - .02, Z + s * (HW + .1))) if s > 0 else ((X3, Y + H - .02, Z + s * (HW + .1)), (X3, Y + H + rise - .06, Z), (X2, Y + H + rise - .06, Z), (X2, Y + H - .02, Z + s * (HW + .1)))))
for x, s in ((X2 - .06, -1), (X3 + .06, 1)):        # the two ends: a portal with clipped corners, white trim
    g = Part(); o = HW + .14; hw, hh, cl = 1.72, 2.95, .55
    outer = [(-o, -.5), (-hw, -.5), (-hw, hh - cl), (-hw + cl, hh), (hw - cl, hh), (hw, hh - cl), (hw, -.5), (o, -.5), (o, H), (0, H + rise + .02), (-o, H)]
    for q in ([0, 1, 2, 10], [2, 3, 9, 10], [3, 4, 9], [4, 5, 8, 9], [5, 6, 7, 8]): plate(g, "redboard", [outer[i] for i in q], .1, bev=0)
    trim = [(-hw, 0), (-hw, hh - cl), (-hw + cl, hh), (hw - cl, hh), (hw, hh - cl), (hw, 0)]
    for (ax, ay), (bx, by) in zip(trim, trim[1:]): d = math.dist((ax, ay), (bx, by)); box(g, "white", d + .1, .15, .16, (ax + bx) / 2, (ay + by) / 2 - .075, 0, rz=math.atan2(by - ay, bx - ax), bev=.01)
    for ax, ay in trim[1:-1]: lathe(g, "white", [(0, -.08), (.075, -.08), (.075, .08), (0, .08)], n=12, M=T(ax, ay, 0) @ T(rx=pi / 2))
    merge(E_, g, T(x, Y, Z, s * pi / 2))
for x, k in ((X2 + 1.1, 1), (X3 - 1.1, -1)): box(E_, "zhao", 2, 1.5, 4.5, x, Y - 2.02, Z, bev=.04)   # its two stone feet
box(E_, "timber", .5, .08, 3.4, X3 + .2, Y - .09, Z, bev=.01); box(E_, "timber", .5, .08, 3.4, X2 - .28, Y - .08, Z, bev=.01)
# ---------- the far shore: a gravel path, a white fence, a bench that looks back, a mailbox ----------
quad(E_, "gravel", (X3, Y + .02, Z + 1.3), (X4 - .4, Y + .02, Z + 1.3), (X4 - .4, Y + .02, Z - 1.3), (X3, Y + .02, Z - 1.3)); fan = [(X4 - .4 + 1.9 * cos(a), Y + .02, Z + 1.9 * sin(a)) for a in [i * pi / 9 - pi / 2 for i in range(10)]]; E_.add([(X4 - .4, Y + .02, Z)] + fan, [[0, i + 1, i] for i in range(1, 10)], "gravel")
P = shape("picket"); box(P, "white", .09, .78, .025, 0, .06, 0, bev=0); plate(P, "white", [(-.045, .84), (.045, .84), (0, .92)], .025, bev=0)
pts = [(X4 - 5 + 6.4 * cos(a), Z + 6.0 * sin(a)) for a in [i * pi / 24 - pi / 2 * .96 for i in range(24)]]
for (ax, az), (bx, bz) in zip(pts, pts[1:]):
    ry = math.atan2(-(bz - az), bx - ax); d = math.dist((ax, az), (bx, bz)); box(E_, "white", .1, 1.0, .1, ax, Y, az, ry, bev=.01)
    for y in (.28, .66): box(E_, "white", d, .07, .03, (ax + bx) / 2, Y + y, (az + bz) / 2, ry, bev=0)
    for i in range(1, 6): put("picket", ax + (bx - ax) * i / 6, Y, az + (bz - az) * i / 6, ry)
def bench(x, z, ry):
    g = Part(); [box(g, "timber", 1.7, .035, .11, 0, .43, -.16 + i * .13, bev=.008) for i in range(4)]; [box(g, "timber", 1.7, .1, .03, 0, .58 + i * .14, -.25 - i * .03, rx=-.2, bev=.008) for i in range(3)]; [(box(g, "ink", .05, .43, .05, sx * .72, 0, q, bev=0), box(g, "ink", .05, .9, .05, sx * .72, 0, -.26, rx=-.08, bev=0)) for sx in (-1, 1) for q in (.2,)]; merge(E_, g, T(x, Y, z, ry))
bench(X4 - 3.2, Z - 3.3, -pi / 2 * .75); bench(X4 - 3.2, Z + 3.3, -pi / 2 * 1.25)
box(E_, "timber", .1, 1.05, .1, X3 + 1.9, Y, Z + 2.2, bev=.01); lathe(E_, "steel", [(.13, 0), (.13, .5)], n=14, a0=-pi / 2, a1=pi / 2, M=T(X3 + 1.9, Y + 1.2, Z + 1.95) @ T(rx=pi / 2) @ T(ry=pi)); box(E_, "steel", .26, .14, .5, X3 + 1.9, Y + 1.06, Z + 2.2, bev=.01); box(E_, "red", .02, .2, .06, X3 + 2.05, Y + 1.2, Z + 2.3, bev=0)
# ---------- tables for two ----------
P = shape("table"); n = 40; r = .56; P.add([(r * sin(2 * pi * i / n), .76, r * cos(2 * pi * i / n)) for i in range(n)], [list(range(n))], "tabletop", [[(.5 + .5 * sin(2 * pi * i / n), .5 - .5 * cos(2 * pi * i / n)) for i in range(n)]]); lathe(P, "brass", [(r - .02, .71), (r + .008, .72), (r + .008, .755), (r, .76)], n=n, cap=False); lathe(P, "timber", [(.24, 0), (.24, .04), (.09, .09), (.065, .2), (.085, .4), (.06, .6), (.2, .7), (r - .02, .71)], n=24)
P = shape("drum"); lathe(P, "porcelain", [(.14, 0), (.17, .03), (.215, .14), (.225, .23), (.215, .32), (.17, .43), (.15, .455)], n=28, ucount=2); lathe(P, "porcelain", [(.15, .455), (.0, .465)], n=28)
P = shape("diner"); cyl(P, "chrome", .17, .025, 0, 0, 0, r2=.15, n=22); cyl(P, "chrome", .035, .36, 0, .02, 0, n=12); lathe(P, "chrome", [(.17, .355), (.185, .365), (.185, .4), (.17, .41)], n=26); lathe(P, "vinyl", [(.178, .405), (.185, .425), (.17, .455), (.1, .468), (0, .47)], n=26)
P = shape("arm"); cyl(P, "ink", .09, .08, 0, 0, 0, r2=.05, n=12); cyl(P, "ink", .032, 2.5, 0, .05, 0, n=10); sweep(P, "ink", [(0, 2.5, 0), (.05, 2.68, 0), (.2, 2.8, 0), (.42, 2.8, 0), (.58, 2.72, 0)], [(.022 * cos(i * pi / 3), .022 * sin(i * pi / 3)) for i in range(6)])
for i, t in enumerate(TABLES):
    x, z = t["x"], t["z"]; a, b = t["seat"]["A"], t["seat"]["B"]; put("table", x, 0, z); put("drum", a["x"], 0, a["z"]); put("diner", b["x"], 0, b["z"], .3); s = 1 if i % 2 else -1; put("arm", x + s * 1.35, 0, z, 0 if s < 0 else pi); put("lantern" if i % 2 else "barnlamp", x + s * .77, 2.72, z)
