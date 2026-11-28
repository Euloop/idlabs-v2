# Bakes the Thinker-Writer full-width collage (2026-11-28) for /exp/role-covers from the user's reference (a tall
# collage of thinkers on Pinterest, pin 882916701958934931, its original 1080x1920): each figure cut from it as a
# tile, and the tiles laid again across a wide strip in the same manner — overlapping cut rectangles of different
# sizes, a few large figures across both rows, edge to edge, no paper showing.
#   python3 scripts/bake-careers-collage.py <the pin's original .jpg> public/assets/careers/covers [seed]
import sys, os, cv2, numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 2400, 600  # 4:1: a wide cover (to ~4.5:1) trims little

# the figures in the reference: x0, y0, x1, y1 (its pixels), by eye
TILES = {
    'tesla': (0, 0, 330, 560), 'wilde': (200, 0, 500, 330), 'napoleon': (495, 0, 870, 300), 'camus': (840, 0, 1080, 260),
    'kafka-young': (460, 270, 830, 800), 'nietzsche': (800, 250, 1080, 770), 'sankara': (0, 550, 220, 950),
    'buddha': (220, 480, 500, 930), 'leonardo': (500, 820, 670, 1010), 'plath': (650, 820, 860, 1040),
    'bust': (840, 790, 1080, 1130), 'schopenhauer': (0, 960, 330, 1280), 'curie': (340, 960, 580, 1290),
    'thales': (510, 1000, 770, 1290), 'lamarr': (760, 1100, 1080, 1460), 'beethoven': (0, 1290, 240, 1560),
    'einstein': (200, 1400, 440, 1700), 'aristotle': (420, 1340, 720, 1640), 'jesus': (0, 1550, 330, 1920),
    'athena': (330, 1640, 600, 1920), 'dostoevsky': (590, 1660, 880, 1920), 'kafka': (850, 1460, 1080, 1920),
}
# the large ones, across both rows
BIG = ['tesla', 'nietzsche', 'lamarr', 'kafka-young', 'buddha']

ref = cv2.imread(SRC, cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
tiles = {k: ref[y0:y1, x0:x1] for k, (x0, y0, x1, y1) in TILES.items()}

rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 5)
canvas = np.full((H, W), 0.2, np.float32)  # the reference's dark ground, for any seam left open

def paste(t, x, y):
    h, w = t.shape
    xs, ys = max(0, -x), max(0, -y); xe, ye = min(w, W - x), min(h, H - y)
    if xe > xs and ye > ys: canvas[y + ys:y + ye, x + xs:x + xe] = t[ys:ye, xs:xe]

def scaled(k, h):
    t = tiles[k]; return cv2.resize(t, (max(1, round(t.shape[1] * h / t.shape[0])), round(h)), interpolation=cv2.INTER_AREA if h < t.shape[0] else cv2.INTER_CUBIC)

small = [k for k in TILES if k not in BIG]
rng.shuffle(small)
bigs = list(BIG); rng.shuffle(bigs)

# columns across the width: a large figure the full height, or two or three smaller ones stacked; each column
# overlapping the last a little, its tiles jogged off the grid, as the reference's cut-and-pasted pieces
PATTERN = [1, 3, 2, 3, 1, 2, 3, 2, 1, 3, 2]
x, si, bi, ci = int(-rng.uniform(10, 40)), 0, 0, 0
placed = []
while x < W:
    n = PATTERN[ci % len(PATTERN)]; ci += 1
    if n == 1:
        k = bigs[bi % len(bigs)]; bi += 1
        t = scaled(k, H * rng.uniform(1.0, 1.08))
        placed.append((t, x, int((H - t.shape[0]) * rng.uniform(0, 1))))
        cw = t.shape[1]
    else:
        cw = 0; y = int(-rng.uniform(0, 0.05) * H)
        for j in range(n):
            k = small[si % len(small)]; si += 1
            t = scaled(k, H / n * rng.uniform(1.04, 1.14))
            placed.append((t, x + int(rng.uniform(-14, 14)), y))
            y += int(t.shape[0] * rng.uniform(0.9, 0.97)); cw = max(cw, t.shape[1])
    x += int(cw * rng.uniform(0.86, 0.95))
# underneath: two packed rows of the figures again (in another order), so no seam shows the bare ground
under = list(TILES); rng.shuffle(under)
ui = 0
for y0 in (0, H // 2):
    x = int(-rng.uniform(0, 80))
    while x < W:
        t = scaled(under[ui % len(under)], H * 0.56); ui += 1
        paste(t, x, y0 - int(H * 0.03)); x += int(t.shape[1] * 0.9)
# laid in a shuffled order, so which piece lies over which varies, as in a pasted collage
for idx in rng.permutation(len(placed)):
    t, px, py = placed[idx]; paste(t, px, py)

out = np.power(np.clip(canvas, 0, 1), 0.85)  # a little lighter overall
cv2.imwrite(os.path.join(OUT, 'tw-collage-wide.png'), (out * 255).round().astype(np.uint8))
print('ok')
