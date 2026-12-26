"""Small tiling pictures for the assembly hall, all painted here: no outside images."""
import numpy as np, sys, os, math
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/hall/tex"; os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(4)
S = 3   # paint large, then shrink
def save(im, n): im.save(f"{OUT}/{n}.png")
def noise(w, h, fx, fy, oct=5, seed=0):   # tiling noise
    r = np.random.default_rng(seed); y, x = np.mgrid[0:h, 0:w]; out = np.zeros((h, w)); amp = 1
    for o in range(oct):
        for _ in range(6): a, b, p = r.integers(-fx * 2**o, fx * 2**o + 1), r.integers(-fy * 2**o, fy * 2**o + 1), r.random() * 6.28; out += amp * np.sin(2 * np.pi * (a * x / w + b * y / h) + p)
        amp *= .55
    return (out - out.min()) / (out.max() - out.min())
def mix(a, b, k): a, b = np.array(a, float), np.array(b, float); return a + (b - a) * k[..., None]
def arr(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
# wood: long soft grain along u
n = noise(512, 512, 1, 9, 5, 1); fine = noise(512, 512, 1, 60, 3, 2); k = np.clip(.5 + .5 * np.sin(n * 26), 0, 1) * .45 + fine * .4
save(arr(mix((138, 92, 58), (196, 146, 100), k)), "wood")
# carpet: deep blue with a fine cloud lattice woven in
w = 512; im = Image.new("RGB", (w * S // 3 * 3, w * S // 3 * 3)); base = mix((30, 42, 84), (40, 55, 102), noise(1536, 1536, 40, 40, 3, 5)); im = arr(base); d = ImageDraw.Draw(im, "RGBA")
for cx in range(0, 1537, 512):
    for cy in range(0, 1537, 512):
        for ox, oy in ((0, 0), (256, 256)):
            for r in (150, 118): d.ellipse((cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r), outline=(214, 170, 92, 105), width=7)
            for a in range(8): t = a * math.pi / 4; d.ellipse((cx + ox + math.sin(t) * 66 - 26, cy + oy + math.cos(t) * 66 - 26, cx + ox + math.sin(t) * 66 + 26, cy + oy + math.cos(t) * 66 + 26), outline=(214, 170, 92, 90), width=6)
save(im.resize((512, 512), Image.LANCZOS), "carpet")
# marble slabs
n = noise(512, 512, 3, 3, 6, 7); v = np.exp(-np.abs(np.sin(n * 9)) * 9); a = mix((236, 232, 222), (205, 199, 190), v * .55); a[:3] *= .8; a[:, :3] *= .8; a[256:258, :] *= .86; save(arr(a), "marble")
# painted beam: blue and green panels, gold lines, clouds
W, H = 1536, 384; im = Image.new("RGB", (W, H), (24, 92, 84)); d = ImageDraw.Draw(im); gold = (238, 190, 92); blue = (30, 62, 142); green = (28, 112, 92); red = (176, 44, 36)
def poly(p, f): d.polygon(p, fill=f); d.line(p + [p[0]], fill=gold, width=9, joint="curve")
def cloud(x, y, k, c=gold):
    for i, (dx, dy, r) in enumerate(((0, 0, 30), (38, 6, 24), (-38, 6, 24), (72, 18, 16), (-72, 18, 16))): d.arc((x + dx * k - r * k, y + dy * k - r * k, x + dx * k + r * k, y + dy * k + r * k), 150, 420, fill=c, width=int(7 * k))
d.rectangle((0, 0, W, H), fill=blue); m = H // 2
for x, f in ((0, green), (W, green)): poly([(x - 210, 18), (x + 210, 18), (x + 290, m), (x + 210, H - 18), (x - 210, H - 18), (x - 290, m)], f)
poly([(330, 30), (W - 330, 30), (W - 262, m), (W - 330, H - 30), (330, H - 30), (262, m)], red); poly([(372, 58), (W - 372, 58), (W - 318, m), (W - 372, H - 58), (372, H - 58), (318, m)], blue)
for x in (520, 768, 1016): cloud(x, m - 8, 1.05)
for x in (0, W):
    for r in (118, 86, 50): d.ellipse((x - r, m - r, x + r, m + r), outline=gold, width=9)
    for a in range(12): t = a * math.pi / 6; d.ellipse((x + math.sin(t) * 84 - 22, m + math.cos(t) * 84 - 22, x + math.sin(t) * 84 + 22, m + math.cos(t) * 84 + 22), fill=(236, 226, 196) if a % 2 else red, outline=gold, width=4)
d.rectangle((0, 0, W, 12), fill=gold); d.rectangle((0, H - 12, W, H), fill=gold); save(im.resize((1024, 256), Image.LANCZOS), "beam")
# lattice door leaf: diamond flowers above, a carved panel below. a: opaque wood and gold, clear paper
W, H = 480, 1440; im = Image.new("RGB", (W, H), (150, 34, 28)); al = Image.new("L", (W, H), 255); d = ImageDraw.Draw(im); q = ImageDraw.Draw(al); x0, x1, y0, y1 = 44, W - 44, 60, 900
d.rectangle((x0, y0, x1, y1), fill=(255, 222, 160)); q.rectangle((x0, y0, x1, y1), fill=70); st = (x1 - x0) / 4
def ln(p, w=11): d.line(p, fill=(196, 128, 48), width=w); q.line(p, fill=255, width=w); d.line(p, fill=(232, 178, 84), width=w // 3)
for i in range(-22, 30):
    for s in (1, -1): X = x0 + i * st; ln([(X, y0), (X + s * (y1 - y0) / 1.732, y1)])
for i in range(1, 4): ln([(x0 + i * st, y0), (x0 + i * st, y1)])
step = st * 1.732 / 2; j = 0; y = y0
while y < y1:
    for i in range(-1, 6):
        X = x0 + (i + .5 * (j % 2)) * st
        if x0 - 2 < X < x1 + 2: d.ellipse((X - 17, y - 17, X + 17, y + 17), fill=(240, 188, 92), outline=(168, 96, 34), width=3); q.ellipse((X - 17, y - 17, X + 17, y + 17), fill=255)
    y += step; j += 1
for r, c in (((0, 0, W, y0), 1), ((0, y1, W, H), 1), ((0, 0, x0, H), 1), ((x1, 0, W, H), 1)): d.rectangle(r, fill=(158, 36, 30)); q.rectangle(r, fill=255)
for r in ((x0 - 6, y0 - 6, x1 + 6, y1 + 6), (x0 - 6, 960, x1 + 6, 1050), (x0 - 6, 1100, x1 + 6, H - 60)): d.rectangle(r, outline=(238, 188, 88), width=9)
cx, cy = W // 2, 1240
for a in range(8): t = a * math.pi / 4; d.ellipse((cx + math.sin(t) * 62 - 36, cy + math.cos(t) * 62 - 36, cx + math.sin(t) * 62 + 36, cy + math.cos(t) * 62 + 36), outline=(238, 188, 88), width=8)
d.ellipse((cx - 118, cy - 118, cx + 118, cy + 118), outline=(238, 188, 88), width=8); d.arc((90, 985, 200, 1030), 180, 360, fill=(238, 188, 88), width=8); d.arc((W - 200, 985, W - 90, 1030), 180, 360, fill=(238, 188, 88), width=8); d.line((200, 1008, W - 200, 1008), fill=(238, 188, 88), width=8)
im.putalpha(al); save(im.resize((320, 960), Image.LANCZOS), "lattice")
# ceiling coffer: gold ring on jade
W = 768; im = Image.new("RGB", (W, W), (160, 40, 34)); d = ImageDraw.Draw(im); d.rectangle((40, 40, W - 40, W - 40), fill=(28, 104, 90), outline=gold, width=14); d.rectangle((86, 86, W - 86, W - 86), outline=gold, width=6); c = W // 2
for r, f in ((270, blue), (226, (30, 78, 150))): d.ellipse((c - r, c - r, c + r, c + r), fill=f, outline=gold, width=13)
for a in range(8): t = a * math.pi / 4; x, y = c + math.sin(t) * 118, c + math.cos(t) * 118; d.ellipse((x - 58, y - 58, x + 58, y + 58), outline=gold, width=11)
d.ellipse((c - 52, c - 52, c + 52, c + 52), fill=red, outline=gold, width=11)
for x in (120, W - 120):
    for y in (120, W - 120): d.ellipse((x - 30, y - 30, x + 30, y + 30), outline=gold, width=9)
save(im.resize((384, 384), Image.LANCZOS), "coffer")
# the carved slab in the stairs: clouds over waves, as height
W, H = 512, 1280; h = np.zeros((H, W)); y, x = np.mgrid[0:H, 0:W].astype(float); r2 = np.random.default_rng(9)
for i in range(34):
    cx, cy, R, s = r2.uniform(50, W - 50), 60 + i * 27 + r2.uniform(-14, 14), r2.uniform(44, 74), r2.choice((-1, 1)); dx, dy = (x - cx) * s, y - cy; r = np.hypot(dx, dy); t = np.arctan2(dy, dx); g = (.5 + .5 * np.cos(r / 7.2 - t)) * np.clip((R - r) / 12, 0, 1) + np.clip((R - r) / 12, 0, 1) * .5; h = np.maximum(h, g)
for j in range(9):
    cy = H - 40 - j * 34
    for i in range(-1, 9): cx = i * 72 + (j % 2) * 36; r = np.hypot(x - cx, y - cy); h = np.where((r < 44) & (y < cy + 4), .45 + .35 * np.cos(r / 4.1) * (r < 42), h)
b = np.minimum.reduce([x, W - x, y, H - y]); h = np.where(b < 22, 1.1, np.where(b < 34, 0, h)); hi = np.array(Image.fromarray((h * 200).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), float) / 200
gy, gx = np.gradient(hi); nx, ny = -gx * 7, gy * 7; l = np.sqrt(nx**2 + ny**2 + 1); save(arr(np.dstack([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255])), "slab_n"); save(arr(mix((186, 180, 168), (240, 237, 228), np.clip(hi, 0, 1))), "slab")
print(sorted(os.listdir(OUT)))
