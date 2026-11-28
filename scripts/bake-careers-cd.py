# Bakes the Creative Director covers from the user's images (2026-11-28) for /exp/role-covers, as
# bake-careers-science.py: grey tone maps (0 ink .. 1 paper), 1800x600, dithered by DitherClip.
#   python3 scripts/bake-careers-cd.py <dir with lights.png reader.png director.png studio.png> public/assets/careers/covers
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

# the lighting kit on a grey wall: the wall to paper, the stands and shades kept
g = grey('lights.png')
save('cd-lights.png', place(fade_edges(stretch(g, 0.12, 0.78)), H))
# the reader behind a red book: the beige ground to paper; the red reads as a mid grey
g = grey('reader.png')
save('cd-reader.png', place(stretch(g, 0.08, 0.82), H))
# the director's chair: the figure, the chair and the monitor; the floor below cut
g = grey('director.png'); h, w = g.shape
save('cd-director.png', place(fade_edges(stretch(g[int(h * 0.2):int(h * 0.86), :], 0.06, 0.92)), H))
# the white studio: the lighting rig, the backdrop and the stands; the floor's reflection cut
g = grey('studio.png'); h, w = g.shape
save('cd-studio.png', place(fade_edges(stretch(g[int(h * 0.12):int(h * 0.7), :], 0.05, 0.9)), H))
print('ok')
