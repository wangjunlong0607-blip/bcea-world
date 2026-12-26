"""Small tiling pictures for the bridge, painted here: no outside images. They come on top of the Iowa pictures."""
import numpy as np, sys, os, math
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]; N = 512; Y, X = np.mgrid[0:N, 0:N]; save = lambda a, n: Image.fromarray(np.clip(np.asarray(a, float), 0, 255).astype(np.uint8)).save(f"{OUT}/{n}.png")
def noise(fx, fy, oct, seed):
    r = np.random.default_rng(seed); out = np.zeros((N, N)); amp = 1
    for o in range(oct):
        for _ in range(6): a, b, p = r.integers(-fx * 2**o, fx * 2**o + 1), r.integers(-fy * 2**o, fy * 2**o + 1), r.random() * 6.28; out += amp * np.sin(2 * np.pi * (a * X / N + b * Y / N) + p)
        amp *= .55
    return (out - out.min()) / (out.max() - out.min())
mix = lambda a, b, k: np.array(a, float) + (np.array(b, float) - np.array(a, float)) * k[..., None]
# grey-blue sandstone in courses, as on the old bridge at Zhaoxian
r = np.random.default_rng(3); im = Image.new("RGB", (N, N), (142, 136, 124)); d = ImageDraw.Draw(im)
for j in range(6):
    for i in range(-1, 4): c = int(r.integers(-10, 10)); x = (i + .5 * (j % 2)) * N / 3; d.rectangle((x + 3, j * N / 6 + 3, x + N / 3 - 3, (j + 1) * N / 6 - 3), fill=(196 + c, 190 + c, 175 + c))
save(np.asarray(im, float) * (.88 + .2 * noise(6, 6, 5, 4))[..., None], "zhao")
# worn paving: long slabs across the way
r = np.random.default_rng(5); im = Image.new("RGB", (N, N), (150, 143, 130)); d = ImageDraw.Draw(im)
for i in range(4):
    for j in range(-1, 3): c = int(r.integers(-9, 10)); y = (j + .5 * (i % 2)) * N / 2; d.rounded_rectangle((i * N / 4 + 3, y + 3, (i + 1) * N / 4 - 3, y + N / 2 - 3), 6, fill=(206 + c, 199 + c, 184 + c))
save(np.asarray(im, float) * (.88 + .19 * noise(5, 5, 5, 6))[..., None], "slab")
# a carved panel: clouds and waves, lit from above. Drawn as heights, then shaded
H = Image.new("L", (1024, 512), 60); d = ImageDraw.Draw(H); d.rectangle((26, 26, 998, 486), fill=20)
def curl(x, y, R, s=1, turns=1.9, w=22, h=230):
    pts = [(x + s * R * (1 - t * .86) * math.cos(t * turns * 6.283), y - R * (1 - t * .86) * math.sin(t * turns * 6.283)) for t in np.linspace(0, 1, 90)]
    for (a, b), t in zip(pts, np.linspace(0, 1, 90)): q = w * (1 - t * .55); d.ellipse((a - q, b - q, a + q, b + q), fill=h)
for x, y, R, s in ((250, 200, 104, 1), (774, 200, 104, -1), (430, 160, 74, -1), (594, 160, 74, 1), (512, 262, 92, 1), (120, 300, 62, -1), (904, 300, 62, 1)): curl(x, y, R, s)
for k in range(9): x = 90 + k * 106; [d.arc((x - q, 392 - q, x + q, 392 + q + 40), 190, 350, fill=210 - i * 20, width=13) for i, q in enumerate((66, 44, 22))]
h = np.asarray(H.filter(ImageFilter.GaussianBlur(5)), float); gy, gx = np.gradient(h); lit = 1 + np.clip((gy * 1.0 + gx * .45) * .055, -.5, .42); q = Image.fromarray((np.clip(lit * (.74 + .26 * h / 230), 0, 1.35) / 1.35 * 255).astype(np.uint8)).resize((N, N), Image.LANCZOS)
save(mix((186, 180, 165), (206, 200, 186), noise(5, 5, 5, 8)) * (np.asarray(q, float) / 255 * 1.3)[..., None], "carved")
# blue on white porcelain: vines and flowers, for the stools
im = Image.new("RGB", (N * 2, N * 2), (246, 247, 243)); d = ImageDraw.Draw(im); B0, B1 = (38, 66, 142), (92, 122, 186); W = N * 2
for y in (0, W - 60): d.rectangle((0, y, W, y + 60), fill=B0); [d.ellipse((x * 64 + 14, y + 14, x * 64 + 46, y + 46), fill=(246, 247, 243)) for x in range(16)]
for k in range(4):
    cx, cy = (k + .5) * W / 4, W / 2 + (70 if k % 2 else -70)
    for i in range(10): a = i * 6.283 / 10; x, y = cx + math.cos(a) * 72, cy + math.sin(a) * 72; d.ellipse((x - 34, y - 34, x + 34, y + 34), fill=B1, outline=B0, width=6)
    d.ellipse((cx - 40, cy - 40, cx + 40, cy + 40), fill=(246, 247, 243), outline=B0, width=8)
    pts = [(cx + W / 4 * (t - .5), W / 2 + 300 * math.sin(t * 6.283 + k * 3.1416)) for t in np.linspace(0, 1, 60)]; d.line(pts, fill=B0, width=10)
    for t in range(4, 60, 7): x, y = pts[t]; s = 1 if t % 2 else -1; d.polygon([(x, y), (x + 34, y + s * 26), (x + 62, y + s * 6), (x + 30, y - s * 8)], fill=B1)
save(np.asarray(im.resize((N, N), Image.LANCZOS), float), "porcelain")
# the top of a table: one half like that porcelain, the other a red gingham cloth; a rope down the middle
im = Image.new("RGB", (N * 2, N * 2), (246, 247, 243)); d = ImageDraw.Draw(im); C = W / 2
for i in range(3): q = C - 26 - i * 90; d.arc((C - q, C - q, C + q, C + q), 180, 360, fill=B0 if i % 2 == 0 else B1, width=12)
for i in range(11): a = math.pi + (i + .5) * math.pi / 11; x, y = C + math.cos(a) * 385, C + math.sin(a) * 385; [d.ellipse((x + math.cos(b) * 20 - 14, y + math.sin(b) * 20 - 14, x + math.cos(b) * 20 + 14, y + math.sin(b) * 20 + 14), fill=B1) for b in np.arange(0, 6.2, 1.05)]; d.ellipse((x - 10, y - 10, x + 10, y + 10), fill=B0)
for i in range(7): a = math.pi + (i + .5) * math.pi / 7; x, y = C + math.cos(a) * 170, C + math.sin(a) * 170; d.ellipse((x - 26, y - 26, x + 26, y + 26), outline=B0, width=9)
a = np.asarray(im, float).copy(); yy, xx = np.mgrid[0:W, 0:W]; g = ((xx // 40) % 2).astype(float) + ((yy // 40) % 2); red = np.array((190, 40, 46.)); wht = np.array((250, 246, 238.)); half = yy > C; a[half] = (wht + (red - wht) * (g / 2)[..., None])[half]
band = np.abs(yy - C) < 15; tw = .72 + .28 * np.abs(np.sin((xx + (yy - C) * 1.6) / 9)); a[band] = (np.array((206, 164, 96.)) * tw[..., None])[band]
save(np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((N, N), Image.LANCZOS), float), "tabletop")
# old red boards for the covered bridge, standing upright
k = (X / N * 8) % 1; tone = np.random.default_rng(8).uniform(.86, 1.07, 8)[(X * 8 // N) % 8]; a = mix((166, 52, 42), (128, 40, 34), noise(20, 1, 4, 9)) * tone[..., None]; a *= (1 - .55 * np.exp(-((k - .5 / 8) / .022)**2))[..., None]; save(a, "redboard")
# plain inside boards, weathered
a = mix((176, 136, 98), (138, 102, 70), noise(22, 1, 4, 10)) * np.random.default_rng(12).uniform(.86, 1.06, 8)[(X * 8 // N) % 8][..., None]; a *= (1 - .5 * np.exp(-((k - .5 / 8) / .024)**2))[..., None]; save(a, "i_board")
