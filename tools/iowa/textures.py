"""Small tiling pictures for the Iowa island, all painted here: no outside images. Each one covers 2 m unless noted."""
import numpy as np, sys, os, math
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/iowa/tex"; os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(4)
def save(a, n): (a if isinstance(a, Image.Image) else Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))).save(f"{OUT}/{n}.png")
def noise(w, h, fx, fy, oct=5, seed=0):
    r = np.random.default_rng(seed); y, x = np.mgrid[0:h, 0:w]; out = np.zeros((h, w)); amp = 1
    for o in range(oct):
        for _ in range(6): a, b, p = r.integers(-fx * 2**o, fx * 2**o + 1), r.integers(-fy * 2**o, fy * 2**o + 1), r.random() * 6.28; out += amp * np.sin(2 * np.pi * (a * x / w + b * y / h) + p)
        amp *= .55
    return (out - out.min()) / (out.max() - out.min())
def mix(a, b, k): a, b = np.array(a, float), np.array(b, float); return a + (b - a) * k[..., None]
N = 512; Y, X = np.mgrid[0:N, 0:N]
# clapboard: ten boards, each with a shadow under its edge
k = (Y / N * 12) % 1; a = mix((248, 246, 240), (232, 229, 221), noise(N, N, 2, 30, 3, 1)); a *= (1 - .32 * np.exp(-((k - .02) / .055)**2) - .05 * k)[..., None]; save(a, "siding")
# bricks
def brick(cols, mortar, name, seed):
    r = np.random.default_rng(seed); im = Image.new("RGB", (N * 2, N * 2), mortar); d = ImageDraw.Draw(im); rows, w = 26, N * 2 / 9
    for j in range(rows):
        y = j * N * 2 / rows
        cs = [np.array(cols[r.integers(len(cols))]) + r.integers(-9, 10) for _ in range(9)]
        for i in range(-1, 10): x = (i + .5 * (j % 2)) * w; d.rounded_rectangle((x + 3, y + 3, x + w - 3, y + N * 2 / rows - 3), 3, fill=tuple(int(c) for c in cs[i % 9]))
    a = np.array(im.resize((N, N), Image.LANCZOS), float); save(a * (.93 + .12 * noise(N, N, 5, 5, 5, seed))[..., None], name)
brick([(158, 74, 56), (146, 66, 50), (168, 84, 62), (138, 62, 50)], (196, 180, 162), "brick", 2); brick([(206, 176, 132), (198, 166, 122), (214, 186, 144), (188, 158, 116)], (226, 212, 188), "tan", 3)
brick([(214, 178, 160), (202, 160, 142), (222, 194, 178), (190, 150, 134), (208, 184, 172)], (226, 214, 202), "rose", 31); brick([(146, 162, 178), (138, 154, 172), (152, 168, 182)], (128, 144, 160), "bluebrick", 32); brick([(232, 220, 192), (226, 212, 182), (236, 226, 202)], (212, 198, 168), "creambrick", 33)
# limestone blocks
r = np.random.default_rng(34); im = Image.new("RGB", (N, N), (176, 168, 150)); d = ImageDraw.Draw(im)
for j in range(5):
    for i in range(-1, 4): c = int(r.integers(-7, 8)); x = (i + .5 * (j % 2)) * N / 3; d.rectangle((x + 2, j * N / 5 + 2, x + N / 3 - 2, (j + 1) * N / 5 - 2), fill=(222 + c, 214 + c, 196 + c))
save(np.array(im, float) * (.95 + .08 * noise(N, N, 6, 6, 5, 34))[..., None], "stone")
# river-rock masonry for the two fire towers in the park
r = np.random.default_rng(35); im = Image.new("RGB", (N, N), (120, 112, 100)); d = ImageDraw.Draw(im); pts = r.uniform(0, N, (90, 2)); yy, xx = np.mgrid[0:N, 0:N]; D = np.stack([np.minimum(abs(xx - p_[0]), N - abs(xx - p_[0]))**2 + np.minimum(abs(yy - p_[1]), N - abs(yy - p_[1]))**2 for p_ in pts]); o = np.argsort(D, 0)[:2]; d0, d1 = np.sqrt(np.take_along_axis(D, o, 0)); tone = r.uniform(.78, 1.12, 90)[o[0]]; a = np.array((196, 178, 150), float) * tone[..., None]; a[(d1 - d0) < 5] = (122, 114, 102); save(a * (.92 + .14 * noise(N, N, 8, 8, 5, 35))[..., None], "rubble")
# a boy's wallpaper from the 1980s: footballs on a pale ground; and a poster of a planet, both our own drawings
im = Image.new("RGB", (N, N), (236, 228, 206)); d = ImageDraw.Draw(im)
for i in range(4):
    for j in range(4):
        q = Image.new("RGBA", (120, 120), (0, 0, 0, 0)); e = ImageDraw.Draw(q); lens = [(60 + 44 * t, 60 - 25 * (1 - t * t)) for t in np.linspace(-1, 1, 24)] + [(60 + 44 * t, 60 + 25 * (1 - t * t)) for t in np.linspace(1, -1, 24)]; e.polygon(lens, fill=(148, 82, 48, 255)); e.line((44, 60, 76, 60), fill=(246, 242, 230, 255), width=4); [e.line((x, 53, x, 67), fill=(246, 242, 230, 255), width=3) for x in (50, 57, 64, 71)]; q = q.rotate(28 if (i + j) % 2 else -28)
        y0 = j * 128 + 4 + 64 * (i % 2); im.paste(q, (i * 128 + 4, y0), q); y0 > N - 120 and im.paste(q, (i * 128 + 4, y0 - N), q)
save(im, "i_ball")
im = Image.new("RGB", (360, 512), (22, 26, 58)); d = ImageDraw.Draw(im); r = np.random.default_rng(36); [d.ellipse((x, y, x + s_, y + s_), fill=(240, 236, 214)) for x, y, s_ in zip(r.integers(0, 360, 90), r.integers(0, 512, 90), r.integers(1, 4, 90))]; d.ellipse((60, 250, 300, 490), fill=(214, 134, 78)); d.arc((60, 250, 300, 490), 20, 160, fill=(168, 92, 58), width=18); d.ellipse((6, 344, 354, 392), outline=(238, 210, 150), width=9); d.pieslice((60, 250, 300, 490), 180, 360, fill=(214, 134, 78)); d.polygon([(250, 60), (286, 130), (274, 196), (226, 196), (214, 130)], fill=(236, 232, 222)); d.polygon([(214, 150), (190, 206), (226, 196)], fill=(190, 60, 48)); d.polygon([(286, 150), (310, 206), (274, 196)], fill=(190, 60, 48)); d.ellipse((236, 112, 264, 140), fill=(80, 130, 170)); d.polygon([(232, 200), (268, 200), (250, 246)], fill=(246, 190, 80)); save(im, "i_space")
# shingles
r = np.random.default_rng(6); im = Image.new("RGB", (N, N), (62, 62, 66)); d = ImageDraw.Draw(im)
for j in range(12):
    cs = [int(r.integers(82, 112)) for _ in range(10)]
    for i in range(-1, 11): x = (i + .5 * (j % 2)) * N / 10; c = cs[i % 10]; d.rectangle((x + 1, j * N / 12 + 3, x + N / 10 - 2, (j + 1) * N / 12), fill=(c, c + 1, c + 5))
save(np.array(im, float) * (.9 + .16 * noise(N, N, 20, 20, 3, 7))[..., None], "shingle")
# barn boards, standing
k = (X / N * 9) % 1; tone = np.random.default_rng(8).uniform(.86, 1.06, 9)[(X * 9 // N) % 9]; a = mix((158, 50, 40), (128, 38, 32), noise(N, N, 24, 1, 4, 8)) * tone[..., None]; a *= (1 - .5 * np.exp(-((k - .01) / .03)**2))[..., None]; save(a, "barn")
# corrugated metal (standing ribs)
k = .5 + .5 * np.sin(X / N * 2 * np.pi * 14); a = mix((176, 184, 188), (222, 227, 228), k) * (.95 + .08 * noise(N, N, 3, 2, 4, 9))[..., None]; save(a, "metal")
# planks: porch, bridge deck, benches
def planks(c0, c1, n, name, seed, seam=.55, W=N):
    y, x = np.mgrid[0:N, 0:W]; t = np.random.default_rng(seed).uniform(.86, 1.08, n)[(y * n // N) % n]; g = noise(W, N, 1, 40, 4, seed); a = mix(c0, c1, g) * t[..., None]; k = (y / N * n) % 1; a *= (1 - seam * np.exp(-((k - .015) / .028)**2))[..., None]; return a
save(planks((168, 128, 92), (132, 96, 66), 12, "wood", 11), "wood"); save(planks((206, 170, 128), (178, 140, 98), 16, "i_floor", 12, .3), "i_floor"); save(planks((232, 190, 134), (218, 172, 114), 30, "i_gym", 13, .16), "i_gym")
# diner floor
q = ((X * 4 // N) + (Y * 4 // N)) % 2; a = np.where(q[..., None] == 1, (236, 230, 216), (44, 48, 54)).astype(float) * (.95 + .08 * noise(N, N, 5, 5, 4, 14))[..., None]; save(a, "i_check")
# pressed tin ceiling
im = Image.new("RGB", (N, N), (240, 236, 224)); d = ImageDraw.Draw(im); s = N // 4
for i in range(4):
    for j in range(4):
        x, y = i * s, j * s; d.rectangle((x + 5, y + 5, x + s - 5, y + s - 5), outline=(212, 206, 190), width=3); d.ellipse((x + 26, y + 26, x + s - 26, y + s - 26), outline=(206, 199, 182), width=3); d.ellipse((x + 48, y + 48, x + s - 48, y + s - 48), fill=(225, 219, 203))
save(im, "i_tin")
# concrete, cinder block, plaster
save(mix((206, 202, 192), (182, 178, 168), noise(N, N, 4, 4, 6, 15)), "conc")
a = mix((238, 236, 226), (228, 225, 214), noise(N, N, 6, 6, 4, 16)); ky = (Y / N * 10) % 1; kx = (X / N * 5 + .5 * ((Y * 10 // N) % 2)) % 1; a *= (1 - .16 * np.exp(-(np.minimum(ky, 1 - ky) / .035)**2) - .12 * np.exp(-(np.minimum(kx, 1 - kx) / .016)**2))[..., None]; save(a, "i_block")
# a quilt: eight-pointed stars (one picture = one quilt block)
C = [(176, 44, 40), (238, 196, 96), (44, 62, 128), (246, 240, 226), (62, 128, 120)]
def star(W, a, b, bg):
    im = Image.new("RGB", (W, W), bg); d = ImageDraw.Draw(im); c = W / 2
    for i in range(8):
        t = i * math.pi / 4; p = lambda r, o: (c + math.sin(t + o) * r, c - math.cos(t + o) * r); d.polygon([(c, c), p(W * .27, math.pi / 8), p(W * .47, 0), p(W * .27, -math.pi / 8)], fill=a if i % 2 else b)
    return im
im = Image.new("RGB", (N, N), C[3])
for i in range(2):
    for j in range(2): im.paste(star(N // 2 - 16, C[(i + j) % 2 * 2], C[1 if (i + j) % 2 else 4], C[3]), (i * N // 2 + 8, j * N // 2 + 8))
d = ImageDraw.Draw(im); [d.rectangle((k * N // 2 - 8, 0, k * N // 2 + 8, N), fill=C[2]) or d.rectangle((0, k * N // 2 - 8, N, k * N // 2 + 8), fill=C[2]) for k in (0, 1, 2)]; save(im, "i_quilt"); q = star(N, C[0], C[1], C[3]); d = ImageDraw.Draw(q); d.rectangle((0, 0, N - 1, N - 1), outline=C[2], width=34); save(q, "quilt")
# awning stripes, hay
save(np.where((((X * 8 // N) % 2)[..., None]) == 1, (246, 242, 232), (178, 48, 42)), "stripe"); save(mix((226, 190, 104), (176, 134, 60), noise(N, N, 6, 60, 4, 21)), "hay")
# wheat-coloured county map with a grid, like the ones in every county office
im = Image.new("RGB", (768, 512), (240, 230, 204)); d = ImageDraw.Draw(im); r = np.random.default_rng(3)
for i in range(12):
    for j in range(9): d.rectangle((44 + i * 57, 28 + j * 51, 44 + i * 57 + 55, 28 + j * 51 + 49), fill=[(214, 220, 178), (226, 214, 170), (206, 214, 190), (232, 222, 186)][r.integers(4)], outline=(150, 134, 100), width=2)
d.line([(40, 60), (70, 150), (52, 260), (92, 400), (130, 486)], fill=(108, 152, 176), width=9, joint="curve"); d.line([(726, 28), (700, 140), (738, 250), (706, 380), (650, 486)], fill=(108, 152, 176), width=9, joint="curve"); save(im, "i_map")
print(sorted(os.listdir(OUT)))

# speckled floor tiles as in schools and kitchens, 30 cm each; ceiling panels of 60 cm in a white grid
r = np.random.default_rng(51); a = np.zeros((N, N, 3)) + np.array((222, 216, 202)); q = r.uniform(.965, 1.02, (7, 7)); a *= q[(Y * 7 // N) % 7, (X * 7 // N) % 7][..., None]; sp = r.random((N, N)); sp = np.array(Image.fromarray((sp * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), float); a[sp > 168] = (196, 188, 172); a[sp < 84] = (238, 234, 224); k = np.minimum((X * 7 / N) % 1, (Y * 7 / N) % 1); a *= (1 - .13 * (k < .02))[..., None]; save(a, "i_vct")
a = np.zeros((N, N, 3)) + np.array((240, 239, 232)); sp = np.array(Image.fromarray((r.random((N, N)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), float); a[sp < 96] = (214, 212, 204); k = np.minimum(np.minimum((X * 3 / N) % 1, 1 - (X * 3 / N) % 1), np.minimum((Y * 3 / N) % 1, 1 - (Y * 3 / N) % 1)); a[k < .022] = (250, 250, 246); a[(k >= .022) & (k < .032)] = (200, 198, 190); save(a, "i_drop")
