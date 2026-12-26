"""Small tiling pictures for the Washington island, painted here. Each one covers 2 m unless noted. The Iowa pictures are made first; these come on top."""
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]; N = 512; Y, X = np.mgrid[0:N, 0:N]; save = lambda a, n: Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f"{OUT}/{n}.png")
def noise(fx, fy, oct, seed):
    r = np.random.default_rng(seed); out = np.zeros((N, N)); amp = 1
    for o in range(oct):
        for _ in range(6): a, b, p = r.integers(-fx * 2**o, fx * 2**o + 1), r.integers(-fy * 2**o, fy * 2**o + 1), r.random() * 6.28; out += amp * np.sin(2 * np.pi * (a * X / N + b * Y / N) + p)
        amp *= .55
    return (out - out.min()) / (out.max() - out.min())
mix = lambda a, b, k: np.array(a, float) + (np.array(b, float) - np.array(a, float)) * k[..., None]
def blocks(c0, c1, rows, cols, seam, seed, name, vein=0):
    r = np.random.default_rng(seed); j = Y * rows // N; off = (j % 2) * N // (2 * cols); i = ((X + off) % N) * cols // N; tone = r.uniform(.965, 1.02, (rows, cols))[j, i]; a = mix(c0, c1, noise(3, 3, 5, seed)) * tone[..., None]
    if vein: v = noise(2, 3, 5, seed + 1); a *= (1 - vein * np.exp(-((v - .5) / .02)**2))[..., None]
    ky, kx = (Y * rows / N) % 1, ((X + off) % N * cols / N) % 1; e = np.minimum(np.minimum(ky, 1 - ky) / rows, np.minimum(kx, 1 - kx) / cols) * N; a *= (1 - seam * np.exp(-(e / 1.4)**2))[..., None]; save(a, name)
blocks((244, 240, 230), (228, 223, 212), 4, 2, .2, 60, "marble", .05); blocks((250, 247, 240), (240, 236, 226), 1, 1, 0, 61, "marble1", .03); blocks((232, 224, 208), (214, 205, 188), 4, 2, .2, 62, "marble2", .05); blocks((160, 78, 62), (142, 64, 52), 6, 3, .28, 63, "redstone")
blocks((246, 241, 230), (232, 226, 212), 2, 1, .12, 64, "i_marbw", .07); blocks((216, 200, 170), (200, 182, 150), 4, 2, .14, 65, "i_sand")
# floors: grey and white marble squares; encaustic tiles; coffers for ceilings (one coffer each)
q = ((X * 2 // N) + (Y * 2 // N)) % 2; a = np.where(q[..., None] == 1, mix((238, 233, 222), (222, 215, 202), noise(3, 3, 5, 66)), mix((176, 170, 160), (150, 145, 138), noise(4, 4, 5, 67))); e = np.minimum(np.minimum((X * 2 / N) % 1, 1 - (X * 2 / N) % 1), np.minimum((Y * 2 / N) % 1, 1 - (Y * 2 / N) % 1)); a = a * (1 - .2 * (e < .006))[..., None]; save(a, "i_marb")
im = Image.new("RGB", (N, N), (206, 178, 132)); d = ImageDraw.Draw(im); s = N // 4
for i in range(4):
    for j in range(4): x, y = i * s, j * s; c = [(126, 48, 38), (44, 62, 96)][(i + j) % 2]; d.polygon([(x + s / 2, y + 8), (x + s - 8, y + s / 2), (x + s / 2, y + s - 8), (x + 8, y + s / 2)], fill=c); d.ellipse((x + s * .34, y + s * .34, x + s * .66, y + s * .66), fill=(222, 198, 150)); d.ellipse((x + s * .42, y + s * .42, x + s * .58, y + s * .58), fill=c); [d.ellipse((x + a - 12, y + b - 12, x + a + 12, y + b + 12), fill=(60, 92, 78)) for a in (0, s) for b in (0, s)]
im.save(f"{OUT}/i_minton.png")
def coffer(outer, step, inner, rose, name):
    im = Image.new("RGB", (N, N), outer); d = ImageDraw.Draw(im)
    for k, c in enumerate((step, tuple(int(v * .86) for v in step), inner)): m = 46 + k * 34; d.rectangle((m, m, N - m, N - m), fill=c)
    c = N / 2; [d.ellipse((c + np.sin(a) * 52 - 30, c + np.cos(a) * 52 - 30, c + np.sin(a) * 52 + 30, c + np.cos(a) * 52 + 30), fill=rose) for a in np.arange(8) * np.pi / 4]; d.ellipse((c - 34, c - 34, c + 34, c + 34), fill=tuple(int(v * .8) for v in rose)); im.filter(ImageFilter.GaussianBlur(.8)).save(f"{OUT}/{name}.png")
coffer((240, 233, 215), (208, 194, 164), (178, 162, 130), (226, 186, 104), "i_coffer"); coffer((236, 226, 202), (170, 62, 52), (52, 78, 120), (226, 184, 96), "i_coffer2")
# glazed roof tiles, plywood
k = (X * 8 / N) % 1; l = (Y * 4 / N) % 1; a = mix((214, 152, 44), (236, 184, 78), np.sin(np.pi * k)) * (1 - .28 * np.exp(-(l / .1)**2))[..., None]; save(a, "chtile"); a = mix((206, 170, 122), (184, 146, 98), noise(1, 14, 4, 70)); save(a, "ply")
a = np.array(Image.open(f"{OUT}/brick.png").convert("RGB"), float); save(a * .82 + 38, "i_brick2")
# ---- the Capitol: columns of river pebbles (breccia), red marble, blue silk, a carpet with stars, painted relief ----
def cells(n, seed, k=1):      # distance to the nearest and second nearest of n points, and which one it is; tiles
    r = np.random.default_rng(seed); p = r.random((n, 2)) * N; d1 = np.full((N, N), 1e9); d2 = d1.copy(); w = np.zeros((N, N), int)
    for i, (a, b) in enumerate(p):
        dx = np.abs(X - a); dx = np.minimum(dx, N - dx); dy = np.abs(Y - b); dy = np.minimum(dy, N - dy); d = np.hypot(dx * k, dy); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); w = np.where(m, i, w); d1 = np.where(m, d, d1)
    return d1, d2, w
PEB = np.array([(150, 140, 128), (112, 104, 100), (186, 172, 150), (140, 98, 84), (92, 96, 100), (204, 192, 172), (120, 112, 96), (160, 118, 100)], float); d1, d2, w = cells(210, 80, 1.3); r_ = np.random.default_rng(81); a = PEB[r_.integers(0, 8, 210)][w] * (.9 + .2 * noise(5, 5, 4, 82))[..., None]; g_ = np.clip((d2 - d1) / 9, 0, 1)[..., None]; save(a * g_ + np.array((74, 66, 62)) * (1 - g_), "i_breccia")
v = noise(2, 4, 6, 83); u = noise(3, 2, 6, 84); a = mix((112, 34, 32), (150, 58, 48), noise(3, 3, 5, 85)); a = a + (np.array((226, 206, 190)) - a) * (.75 * np.exp(-((v - .52) / .012)**2) + .5 * np.exp(-((u - .46) / .016)**2))[..., None]; save(a, "i_levanto")
def motif(bg, fg, fn, name, soft=.6): im = Image.new("RGB", (N, N), bg); fn(ImageDraw.Draw(im), fg); im.filter(ImageFilter.GaussianBlur(soft)).save(f"{OUT}/{name}.png")
star = lambda d, x, y, s, c: d.polygon([(x + np.sin(i * np.pi / 5) * s * (1 if i % 2 == 0 else .42), y - np.cos(i * np.pi / 5) * s * (1 if i % 2 == 0 else .42)) for i in range(10)], fill=c)
def silk(d, c):
    s = N // 4
    for i in range(-1, 5):
        for j in range(-1, 9):
            x, y = i * s + (j % 2) * s / 2 + s / 2, j * s / 2 + s / 4; [d.ellipse((x + np.sin(a) * 19 - 11, y + np.cos(a) * 19 - 11, x + np.sin(a) * 19 + 11, y + np.cos(a) * 19 + 11), fill=c) for a in np.arange(6) * np.pi / 3]; d.ellipse((x - 10, y - 10, x + 10, y + 10), fill=(214, 190, 128)); d.arc((x - 46, y - 46, x + 46, y + 46), 20, 160, fill=c, width=4); d.arc((x - 46, y - 46, x + 46, y + 46), 200, 340, fill=c, width=4)
motif((44, 62, 112), (150, 142, 116), silk, "i_damask")
def carpet(d, c):
    s = N // 4
    for i in range(5):
        for j in range(5): star(d, i * s, j * s, 13, c); star(d, i * s + s / 2, j * s + s / 2, 6, (120, 140, 190))
motif((34, 52, 108), (202, 172, 92), carpet, "i_stars"); motif((122, 44, 42), (196, 164, 96), carpet, "i_stars2")
q = ((X * 2 // N) + (Y * 2 // N)) % 2; a = np.where(q[..., None] == 1, mix((236, 232, 224), (218, 212, 204), noise(3, 3, 5, 86)), mix((52, 52, 56), (84, 82, 84), noise(4, 4, 6, 87))); save(a, "i_bw")
coffer((226, 196, 178), (212, 172, 152), (190, 144, 128), (226, 186, 96), "i_coffer3")
# people painted in greys so that they look carved: light from the left, shade to the right
def carved(seed, W_, n, name, h=.72):
    r = np.random.default_rng(seed); H_ = 256; im = Image.new("L", (W_, H_), 0); d = ImageDraw.Draw(im); dep = np.zeros((H_, W_), float)
    for i in range(n):
        x = (i + .5 + r.uniform(-.3, .3)) * W_ / n; s = H_ * h * r.uniform(.84, 1.0); b = H_ * .95; im = Image.new("L", (W_, H_), 0); d = ImageDraw.Draw(im); t = r.integers(0, 6)
        for o in (-W_, 0, W_):
            X_ = x + o
            if t == 4 and i % 3 == 0: d.ellipse((X_ - s * .36, b - s * .68, X_ + s * .3, b - s * .36), fill=255); d.polygon([(X_ + s * .1, b - s * .62), (X_ + s * .34, b - s * .96), (X_ + s * .44, b - s * .9), (X_ + s * .3, b - s * .46)], fill=255); d.ellipse((X_ + s * .3, b - s * .98, X_ + s * .56, b - s * .84), fill=255); [d.line((X_ + k * s, b - s * .44, X_ + k * s + r.uniform(-.06, .06) * s, b), fill=255, width=int(s * .07)) for k in (-.34, -.22, .1, .22)]      # a horse
            else:
                l = r.uniform(-.1, .1) * s; d.polygon([(X_ - s * .15, b), (X_ + s * .17, b), (X_ + s * .12 + l, b - s * .8), (X_ - s * .1 + l, b - s * .8)], fill=255); d.ellipse((X_ + l - s * .075, b - s, X_ + l + s * .075, b - s * .8), fill=255)
                e = r.uniform(-.4, .4) * s; d.line((X_ + l, b - s * .74, X_ + l + e, b - s * r.uniform(.45, .95)), fill=255, width=int(s * .07)); t == 1 and d.line((X_ + e, b, X_ + e, b - s * 1.05), fill=255, width=4)
        a = np.array(im.filter(ImageFilter.GaussianBlur(3)), float) / 255; dep = dep * (1 - a) + a * r.uniform(.65, 1)
    dep += .05 * np.array([[1.0] * W_ if y > H_ * .94 else [0.0] * W_ for y in range(H_)]); gx = np.roll(dep, -3, 1) - np.roll(dep, 3, 1); gy = np.roll(dep, -3, 0) - np.roll(dep, 3, 0); a = .7 + .16 * dep + .55 * gx + .35 * gy; a = np.clip(a, .18, 1)[..., None] * np.array((214, 204, 188)); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f"{OUT}/{name}.png")
carved(90, 2048, 34, "i_frieze"); carved(91, 256, 3, "i_relief", .8); carved(92, 1024, 13, "relief", .8)
# ---- the city: pale limestone in courses, rough grey granite, red roof tiles, bronze lattice ----
blocks((224, 212, 186), (206, 194, 168), 5, 2, .22, 93, "ashlar", .02); blocks((198, 194, 186), (166, 163, 157), 6, 3, .34, 94, "granite"); blocks((196, 190, 178), (180, 174, 164), 2, 1, .3, 95, "precast")
k = (X * 9 / N) % 1; l = (Y * 5 / N) % 1; tone = np.random.default_rng(96).uniform(.86, 1.08, (5, 9))[np.minimum(4, Y * 5 // N), np.minimum(8, X * 9 // N)]; a = mix((142, 66, 44), (204, 112, 78), np.sin(np.pi * k)) * (tone * (1 - .35 * np.exp(-(l / .09)**2)))[..., None]; save(a, "redtile")
def lattice(d, c):      # panels of cast metal with small holes, as on the museum's three crowns
    s = N // 12
    for i in range(12):
        for j in range(12): x, y = i * s + s / 2, j * s + s / 2; [d.pieslice((x - s * .46, y - s * .46, x + s * .46, y + s * .46), q * 90 + 16, q * 90 + 74, fill=c) for q in range(4)]; d.ellipse((x - s * .13, y - s * .13, x + s * .13, y + s * .13), fill=(150, 104, 64))
motif((150, 104, 64), (112, 76, 48), lattice, "corona", 1.0)
