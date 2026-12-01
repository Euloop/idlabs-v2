# Bakes the user's photo of a small team meeting at a whiteboard, and their hand-coloured engraving of six men at
# a round table over coffee (both 2026-12-01), as covers for the role pages,
# tried on /exp/role-covers; as bake-careers-tw.py: a grey tone map (0 ink .. 1 paper), 1800x600, dithered by DitherClip.
#   python3 scripts/bake-careers-meeting.py <dir with meeting.png table.png tavern.png> public/assets/careers/covers
import sys, os, cv2, numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 1800, 600

def feather(t, fx=0.16, fy=0.16, bottom=None):
    """a wide, eased fade to paper at the edges, so the photo dissolves into the page rather than stopping in a box"""
    h, w = t.shape
    e = lambda x: x * x * (3 - 2 * x)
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

# small (545x303): upscaled, softened a little first so the dither doesn't pick up its blocks; the whiteboard
# lifted to paper, the wall a light grey; the sides (the men cut by the frame) faded out
g = cv2.GaussianBlur(cv2.imread(os.path.join(SRC, 'meeting.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255, (0, 0), 0.6)
g = np.clip((g - 0.04) / (0.8 - 0.04), 0, 1)
# whole, in the middle, all five men kept (only a narrow fade at the sides); and larger, as large as it goes
# with the standing man's head (~13% down the photo) still inside the wide cover's band (its middle ~66%)
save('meeting.png', place(feather(g, 0.05, 0.04, 0.12), H * 0.62))
save('meeting-wide.png', place(feather(g, 0.05, 0.03, 0.1), H * 0.84))
# rail to rail: the photo at the cover's full width, centred on the five faces (source rows ~40–185 of 303:
# the standing man’s hair to the seated men’s chins; a desktop cover shows ~120 of them, so his hair is trimmed)
s_ = W / g.shape[1]; full = cv2.resize(g, (W, round(g.shape[0] * s_)), interpolation=cv2.INTER_CUBIC)
cy = round(113 * s_); band = full[cy - H // 2:cy + H // 2]
save('meeting-full.png', feather(band, 0.03, 0.06))
# as wide as it goes and still makes sense: the cover shows ~370 of the canvas's 600 rows (a desktop cover ~4.5:1,
# its breathing zoom 1.06), and the picture needs source rows ~30–195 (the standing man's head to the seated
# men's shoulders) inside them: 2.3x, ~70% of the width, centred on row 112, the sides faded narrowly
s_ = 2.3; big = cv2.resize(feather(g, 0.04, 0.02, 0.02), (round(g.shape[1] * s_), round(g.shape[0] * s_)), interpolation=cv2.INTER_CUBIC)
c = np.ones((H, W), np.float32); x0 = (W - big.shape[1]) // 2; y0 = round(H / 2 - 112 * s_)
ys = max(0, -y0); ye = min(big.shape[0], H - y0)
c[y0 + ys:y0 + ye, x0:x0 + big.shape[1]] = big[ys:ye]
save('meeting-max.png', c)

# the engraving (1500x500, already 3:1): the colour dropped to grey and its hatching (a line every ~4px) smoothed
# away first, since the dither beats against it and turns it to noise; set so the heads (8–30% down) sit inside
# the wide cover's band, the sides faded. The second also flattens the wall: each pixel against a wide blur of its
# surround, so the dark wall goes to paper and what's drawn on it (the men, the jugs) stays
g0 = cv2.imread(os.path.join(SRC, 'table.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
g = cv2.bilateralFilter(cv2.GaussianBlur(g0, (0, 0), 2.2), 9, 0.08, 6)
# the cover (redone 2026-12-01, to look like the CD cover: figures drawn on a light ground, ~70% of the width, the sides
# faded). The soft grey before read as an even grain (nearly all of it mid tone). Now: the colour image flattened
# (edge-preserving smoothing: the forms and their edges kept, the hatching gone), more so where the detail is all
# horizontal lines (the wall's hatching: strong change down, little across); each flat form against a wide surround,
# so the wall's even dark lifts to paper and the figures stay by their edges; the fine detail (faces, cups) laid back
# on, but not over the hatching
c0 = cv2.imread(os.path.join(SRC, 'table.png'))
flat = lambda ss, sr: cv2.cvtColor(cv2.edgePreservingFilter(c0, flags=cv2.RECURS_FILTER, sigma_s=ss, sigma_r=sr), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
det = cv2.GaussianBlur(g0, (0, 0), 1.0); hp = det - cv2.GaussianBlur(det, (0, 0), 3)
ex = cv2.GaussianBlur(cv2.Sobel(det, cv2.CV_32F, 1, 0, ksize=3) ** 2, (0, 0), 6)
ey = cv2.GaussianBlur(cv2.Sobel(det, cv2.CV_32F, 0, 1, ksize=3) ** 2, (0, 0), 6)
hatch = np.clip((ey / (ex + 1e-4) - 1.8) / 2.0, 0, 1)
ff = flat(12, 0.25) * (1 - hatch) + flat(30, 0.45) * hatch
n = ff / np.maximum(cv2.GaussianBlur(ff, (0, 0), 35), 1e-3)
t = np.clip(np.power(np.clip((n - 0.35) / 0.85, 0, 1), 1.2) + 0.7 * hp * (1 - hatch), 0, 1)
# framed as meeting-max: 74% of the width, centred on source row 225, so the engraving runs past the cover's top rule (no paper strip above it) and its heads (~40–230) to the table's front show
e = lambda x: x * x * (3 - 2 * x); xs = np.arange(t.shape[1]) / (t.shape[1] - 1)
t = 1 - (1 - t) * e(np.clip(np.minimum(xs, 1 - xs) / 0.06, 0, 1))[None, :]
w = round(W * 0.74); s_ = w / t.shape[1]; big = cv2.resize(t, (w, round(t.shape[0] * s_)), interpolation=cv2.INTER_CUBIC)
c = np.ones((H, W), np.float32); x0 = (W - w) // 2; y0 = round(H / 2 - 225 * s_)
ys, ye = max(0, -y0), min(big.shape[0], H - y0); c[y0 + ys:y0 + ye, x0:x0 + w] = big[ys:ye]
save('table.png', c)
f = np.clip(g / np.maximum(cv2.GaussianBlur(g, (0, 0), 40), 1e-3), 0, 2)
save('table-light.png', place(feather(np.clip((f - 0.45) / 0.65, 0, 1), 0.06, 0.04, 0.1), H * 0.74))
# the user's painting (2026-12-01; 680x661): five men round a tavern table, one reading out from a newspaper. Framed as
# meeting-max: the band from the standing man's head to the hands and glasses on the table (source rows 100–375) filling the cover's
# visible ~370 of 600 rows, the sides faded. A dark painting (median 0.21): lifted so the wall is a light grey while the
# dark coats and hats still outline the group and the faces stay brighter than the wall
g = cv2.GaussianBlur(cv2.imread(os.path.join(SRC, 'tavern.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255, (0, 0), 0.6)[:, 20:]  # the dark figure at the left edge cut
t = np.power(np.clip((g - 0.05) / 0.65, 0, 1), 0.9)
e = lambda x: x * x * (3 - 2 * x); xs = np.arange(t.shape[1]) / (t.shape[1] - 1)
t = 1 - (1 - t) * e(np.clip(np.minimum(xs, 1 - xs) / 0.07, 0, 1))[None, :]
s_ = 370 / (375 - 100); big = cv2.resize(t, (round(t.shape[1] * s_), round(t.shape[0] * s_)), interpolation=cv2.INTER_CUBIC)
c = np.ones((H, W), np.float32); x0 = (W - big.shape[1]) // 2; y0 = round(H / 2 - 237 * s_)
ys, ye = max(0, -y0), min(big.shape[0], H - y0); c[y0 + ys:y0 + ye, x0:x0 + big.shape[1]] = big[ys:ye]
save('tavern.png', c)
print('ok')
