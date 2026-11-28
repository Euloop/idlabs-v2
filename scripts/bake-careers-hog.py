# Bakes two more Head of Growth covers (2026-11-28) for /exp/role-covers from the user's Pinterest clips, as
# bake-careers-science.py's clips: grey tone maps (0 ink .. 1 paper), 1500x500 VP9, dithered by DitherClip.
#   hog-network.gif  network mapping (the.poet.engineer, via Are.na): white on black, portrait — inverted, in the middle
#   hog-chart.mp4    a stock chart drawing itself on a pale grid — the grid's ground lifted to paper, a 3:1 band
#   python3 scripts/bake-careers-hog.py <dir with the two> public/assets/careers/covers
import sys, os, subprocess, cv2, numpy as np

FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')  # VP9 only, piped JPEGs
SRC, OUT = sys.argv[1], sys.argv[2]
CW, CH = 1500, 500

def stretch(g, lo, hi):
    return np.clip((g - lo) / (hi - lo), 0, 1)

def frames(path):
    v = cv2.VideoCapture(path); out = []
    while True:
        ok, im = v.read()
        if not ok: break
        out.append(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255)
    return out, v.get(cv2.CAP_PROP_FPS) or 25

def fade_edges(t, px=30):
    h, w = t.shape
    ry = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / px, 0, 1)[:, None]
    rx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / px, 0, 1)[None, :]
    return 1 - (1 - t) * (ry * rx)

def place(t, h, cx=0.5):
    s = h / t.shape[0]
    t = cv2.resize(t, (round(t.shape[1] * s), round(h)), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    c = np.ones((CH, CW), np.float32)
    x0 = round(cx * CW - t.shape[1] / 2); y0 = round((CH - t.shape[0]) / 2)
    xs, ys = max(0, -x0), max(0, -y0); xe, ye = min(t.shape[1], CW - x0), min(t.shape[0], CH - y0)
    c[y0 + ys:y0 + ye, x0 + xs:x0 + xe] = t[ys:ye, xs:xe]
    return c

def save_webm(name, fs, fps):
    mj = os.path.join(OUT, name + '.mjpeg')
    with open(mj, 'wb') as fh:
        for f in fs:
            bgr = cv2.cvtColor((np.clip(f, 0, 1) * 255).round().astype(np.uint8), cv2.COLOR_GRAY2BGR)
            fh.write(cv2.imencode('.jpg', bgr, [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(round(fps, 3)), '-c:v', 'mjpeg', '-i', mj,
                    '-c:v', 'libvpx-vp9', '-b:v', '900k', '-pix_fmt', 'yuv420p', '-an', os.path.join(OUT, name)], check=True)
    os.remove(mj)

# the network: light lines and labels on black → ink on paper; the faint lines thickened a touch and pushed dark;
# the whole frame, the cover's height, in the middle
fs, fps = frames(os.path.join(SRC, 'hog-network.gif'))
k = np.ones((2, 2), np.uint8)
net = [fade_edges(1 - stretch(cv2.dilate(f, k), 0.02, 0.22), 20) for f in fs]
save_webm('network.webm', [place(f, CH * 1.0) for f in net], fps)
# three side by side, each a third of the clip on (it cuts fast: one panel is rarely empty with the others)
def net3(i):
    c = np.ones((CH, CW), np.float32)
    for j, cx in enumerate((0.2, 0.5, 0.8)): c = np.minimum(c, place(net[(i + j * len(net) // 3) % len(net)], CH, cx))
    return c
save_webm('network-3.webm', [net3(i) for i in range(len(net))], fps)

# the chart: read in its red channel (the blue lines darkest there); the pale grid and its vignette to paper, the
# vignette flattened over a wide radius so the thick lines stay solid; a 3:1 band through the middle
v = cv2.VideoCapture(os.path.join(SRC, 'hog-chart.mp4')); fps = v.get(cv2.CAP_PROP_FPS) or 25; fs = []
while True:
    ok, im = v.read()
    if not ok: break
    fs.append(im[:, :, 2].astype(np.float32) / 255)
h = fs[0].shape[0]; bh = fs[0].shape[1] // 3; y0 = (h - bh) // 2
def chart(f):
    g = f[y0:y0 + bh, :]
    g = g / np.maximum(cv2.GaussianBlur(g, (0, 0), 90), 1e-3)
    return place(stretch(g, 0.66, 0.86), CH)  # the lines (mid-grey) pushed to ink, the grid to paper
save_webm('chart.webm', [chart(f) for f in fs], fps)
print('ok')
