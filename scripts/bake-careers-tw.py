# Bakes the Thinker-Writer covers from the user's images (2026-11-28) for /exp/role-covers, as
# bake-careers-cd.py: grey tone maps (0 ink .. 1 paper), 1800x600, dithered by DitherClip.
#   python3 scripts/bake-careers-tw.py <dir with masters.png boardroom.png collage.png> public/assets/careers/covers
import sys, os, cv2, numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 1800, 600

def grey(n):
    return cv2.imread(os.path.join(SRC, n), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255

def stretch(g, lo, hi):
    return np.clip((g - lo) / (hi - lo), 0, 1)

def fade_edges(t, px=30):
    h, w = t.shape
    ry = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / px, 0, 1)[:, None]
    rx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / px, 0, 1)[None, :]
    return 1 - (1 - t) * (ry * rx)

def feather(t, fx=0.16, fy=0.16, bottom=None):
    """a wide, eased fade to paper at the edges (a fraction of the width / height), so a picture whose
    ground runs off its edges dissolves into the page rather than stopping in a box"""
    h, w = t.shape
    e = lambda x: x * x * (3 - 2 * x)  # smoothstep
    x = np.arange(w) / (w - 1); y = np.arange(h) / (h - 1)
    rx = e(np.clip(np.minimum(x, 1 - x) / fx, 0, 1))[None, :]
    fb = fy if bottom is None else bottom
    ry = e(np.clip(np.minimum(y / fy, (1 - y) / fb), 0, 1))[:, None]
    return 1 - (1 - t) * (rx * ry)

def place(t, h, cx=0.5):
    s = h / t.shape[0]
    t = cv2.resize(t, (round(t.shape[1] * s), round(h)), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    c = np.ones((H, W), np.float32)
    x0 = round(cx * W - t.shape[1] / 2); y0 = round((H - t.shape[0]) / 2)
    xs, ys = max(0, -x0), max(0, -y0); xe, ye = min(t.shape[1], W - x0), min(t.shape[0], H - y0)
    c[y0 + ys:y0 + ye, x0 + xs:x0 + xe] = t[ys:ye, xs:xe]
    return c

def save(n, t):
    cv2.imwrite(os.path.join(OUT, n), (np.clip(t, 0, 1) * 255).round().astype(np.uint8))

# the old masters around a laptop: the white sky above them cut, the table kept
g = grey('masters.png'); h, w = g.shape
save('tw-masters.png', place(fade_edges(stretch(g[int(h * 0.14):, :], 0.04, 0.9)), H * 0.58))  # 0.58: a wide cover (to ~4.5:1, and breathing) trims its top and bottom

# Socrates in the boardroom (small: upscaled, softened a little first so the dither doesn't pick up its blocks);
# the grey floor lifted to paper, the men cut by the picture's sides faded out
g = cv2.GaussianBlur(grey('boardroom.png'), (0, 0), 0.6)
save('tw-boardroom.png', place(feather(stretch(g, 0.05, 0.6), 0.14, 0.02, 0.3), H * 0.58))

# the collage of thinkers: dark, so lifted; the white margins and frame line (left, right) and the Lens button
# (bottom right) cut; its edges dissolved, as it fills its rectangle
g = grey('collage.png')[2:440, 17:-7]
g = np.power(stretch(g, 0.0, 0.55), 0.8)
save('tw-collage.png', place(feather(g, 0.2, 0.12), H))
# the cat's selfie with Einstein and the Solvay physicists (the caption above it cut): whole, in the middle; and
# nearly the width, a band through the scientists' heads and the cat's eyes
g = grey('cat.png')[100:, :]
g = stretch(g, 0.04, 0.92)
save('tw-cat.png', place(fade_edges(g, 24), H * 0.66))
# (a band of 450 source rows, the heads at ~75–115 and the cat's face at ~220–340, so both stay in the middle
# two thirds a wide cover keeps; the photo's sides faded into the paper beyond them)
band = g[0:450, :]  # centred on rows ~75–340 (the heads to the cat's mouth): a wide cover shows only its middle ~60%
save('tw-cat-wide.png', place(fade_edges(band, 60), H))
print('ok')
