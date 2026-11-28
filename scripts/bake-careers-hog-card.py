# Bakes the Head of Growth card clip (2026-11-29) for /careers' RoleCards: the network-mapping clip (the.poet.engineer,
# hog-network.gif, 270x480), inverted to ink on paper as the cover (bake-careers-hog.py) but finer: the lines not
# thickened, the faint ones left grey (a sparser dither); on the small card's 3:4, the whole frame in the middle.
#   python3 scripts/bake-careers-hog-card.py <hog-network.gif> public/assets/careers/clips/cards/hog-network-fine.webm
# With `fill`, a clip that fills the card instead (cropped to 3:4 about its middle), e.g. the plexus (2026-11-29; Pinterest
# pin 1121396375956896407, fine white lines and points on black, 720x1080), its levels as two more arguments:
#   python3 scripts/bake-careers-hog-card.py <plexus.mp4> public/assets/careers/clips/cards/hog-plexus.webm fill 0.04 0.5
import sys, os, subprocess, cv2, numpy as np

FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')  # VP9 only, piped JPEGs
SRC, OUT = sys.argv[1], sys.argv[2]
FILL = len(sys.argv) > 3 and sys.argv[3] == 'fill'
CW, CH = 540, 720
LO, HI = (float(sys.argv[4]), float(sys.argv[5])) if FILL else (0.2, 0.75)  # the source's grey: below LO paper (the network's haze and glows), above HI full ink

v = cv2.VideoCapture(SRC); fps = v.get(cv2.CAP_PROP_FPS) or 25; fs = []
while True:
    ok, im = v.read()
    if not ok: break
    fs.append(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255)

def fade_edges(t, px):
    h, w = t.shape
    ry = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / px, 0, 1)[:, None]
    rx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / px, 0, 1)[None, :]
    return 1 - (1 - t) * (ry * rx)

def card(f):
    if FILL:  # crop to 3:4 about the middle, then to the card
        h, w = f.shape; ch = min(h, round(w * CH / CW)); cw = round(ch * CW / CH); y, x = (h - ch) // 2, (w - cw) // 2
        f = cv2.resize(f[y:y + ch, x:x + cw], (CW, CH), interpolation=cv2.INTER_AREA)
        return fade_edges(1 - np.clip((f - LO) / (HI - LO), 0, 1), 20)
    s = CH / f.shape[0]
    f = cv2.resize(f, (round(f.shape[1] * s), CH), interpolation=cv2.INTER_LINEAR)  # linear: no ringing, no thickening
    t = fade_edges(1 - np.clip((f - LO) / (HI - LO), 0, 1), 20)
    c = np.ones((CH, CW), np.float32); x0 = (CW - t.shape[1]) // 2
    c[:, x0:x0 + t.shape[1]] = t
    return c

mj = OUT + '.mjpeg'
with open(mj, 'wb') as fh:
    for f in fs:
        g = (np.clip(card(f), 0, 1) * 255).round().astype(np.uint8)
        fh.write(cv2.imencode('.jpg', cv2.cvtColor(g, cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(round(fps, 3)), '-c:v', 'mjpeg', '-i', mj,
                '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', '-an', OUT], check=True)
os.remove(mj)
