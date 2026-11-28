# Bakes the role clips tried on /exp/careers-roles (2026-11-28): stock footage from Mixkit (free under the Mixkit
# license, the 720p files at assets.mixkit.co/videos/<id>/<id>-720.mp4) to grey tone maps for DitherClip, as
# bake-careers-clips.mjs: cropped 4:5 (640x800), the ground keyed to paper, 0 ink .. 1 paper.
#   python3 scripts/bake-careers-roles.py <dir with <id>.mp4> <out dir> [name]
import sys, os, subprocess, cv2, numpy as np

# the encoder: Playwright's ffmpeg (VP9 only, reading piped JPEGs), as there is no system ffmpeg
FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 640, 800

def light(lo, hi):
    """a pale ground: the luminance stretched so the ground (at hi and above) goes to paper"""
    return lambda r, g, b, l: np.clip((l - lo) / (hi - lo), 0, 1)

def dark(k0, kw, a=0.08, k=0.75):
    """a light subject on a dark ground: the ground keyed to paper, the subject drawn by its shade"""
    def f(r, g, b, l):
        m = np.clip((l - k0) / kw, 0, 1)
        return 1 - m * (a + k * np.power(np.clip(1 - l, 0, 1), 1.2))
    return f

def blue(t0, tw, a=0.1, k=0.85):
    """a blue ground (sky, a backdrop): keyed by how much bluer than red it is; the subject by its shade"""
    def f(r, g, b, l):
        m = np.clip((t0 - (b - r)) / tw, 0, 1)
        return 1 - m * (a + k * np.clip(1 - l, 0, 1))
    return f

def sky_smoke(t0, tw, lo, hi):
    """a launch: the blue sky keyed to paper and the bright smoke stretched to paper, so the vehicle (its orange
    tank, its shadowed side) carries the ink"""
    def f(r, g, b, l):
        sky = np.clip(((b - r) - t0) / tw, 0, 1)
        return np.maximum(np.clip((l - lo) / (hi - lo), 0, 1), sky)
    return f

def clear_sky(lo, hi):
    """a launch against a clear sky: the sky (bluer than red, and not bright) keyed to paper; the vehicle and its
    plume by their shade"""
    def f(r, g, b, l):
        sky = np.clip(((b - r) - 0.02) / 0.05, 0, 1) * np.clip((0.62 - l) / 0.08, 0, 1)
        return np.maximum(np.clip((l - lo) / (hi - lo), 0, 1), sky)
    return f

def detail(k, sigma=18):
    """only what is darker than its surroundings is ink (a smooth sky, a bright plume go to paper): for a launch,
    where the sky lit by the flames cannot be keyed by its colour"""
    def f(r, g, b, l):
        return 1 - np.clip(k * (cv2.GaussianBlur(l, (0, 0), sigma) - l), 0, 1)
    return f

def board(lo, hi, k=5, sigma=6):
    """chalk on a dark board with someone before it: the chalk as ink (sparks) and whatever is darker than its
    surroundings (a figure's edge) as ink too (detail)"""
    def f(r, g, b, l):
        return np.minimum(1 - np.clip((l - lo) / (hi - lo), 0, 1), 1 - np.clip(k * (cv2.GaussianBlur(l, (0, 0), sigma) - l), 0, 1))
    return f

def lift(f, to=.6, sigma=22):
    """large solid masses of ink (a white sleeve, inverted) lifted towards a mid grey, thin lines (the chalk) kept"""
    def g(r, gg, b, l):
        t = f(r, gg, b, l)
        mass = np.clip((cv2.GaussianBlur(1 - t, (0, 0), sigma) - .35) / .3, 0, 1)
        return np.maximum(t, mass * to)
    return g

def sparks(lo, hi):
    """light on a black sky (fireworks), inverted: the sparks as ink, the sky paper"""
    return lambda r, g, b, l: 1 - np.clip((l - lo) / (hi - lo), 0, 1)

def green_mat(lo, hi):
    """a pale sheet on a green cutting mat: the mat (green over red) keyed to paper, the rest as light()"""
    def f(r, g, b, l):
        mat = np.clip(((g - r) - 0.08) / 0.08, 0, 1)
        return np.maximum(np.clip((l - lo) / (hi - lo), 0, 1), mat)
    return f

# id: the Mixkit clip; cx, cy: the crop's centre (0..1); fit: the crop's share of the frame's height;
# t: the stretch kept (0..1); pp: played forward then back (for motion that should not jump at the loop)
JOBS = [
    # Creative Director
    dict(name='cd-clapper', id='5941', cx=.5, cy=.5, fit=1.45, t=(.3, .68), pp=True, f=light(.25, .82)),
    dict(name='cd-envelope', id='13779', cx=.5, cy=.5, fit=1, t=(0, 1), pp=False, f=blue(.18, .12)),
    dict(name='cd-projector', id='28421', cx=.5, cy=.5, fit=1.6, pad=0, t=(0, 1), pp=False, f=dark(.28, .08, a=.3, k=.7)),
    dict(name='cd-storyboard', id='36721', cx=.55, cy=.5, fit=1, t=(0, 1), pp=True, f=light(.3, .85)),
    # Head of Growth
    dict(name='hog-fireworks', id='45739', cx=.4, cy=.5, fit=1, t=(0, .72), pp=False, f=sparks(.1, .6)),
    dict(name='hog-sprouts', id='17751', cx=.55, cy=.45, fit=.9, t=(0, 1), pp=False, f=dark(.2, .1, a=.15, k=.8)),
    dict(name='hog-stage', id='36820', cx=.62, cy=.5, fit=1, t=(0, 1), pp=True, f=dark(.1, .1)),
    dict(name='hog-megaphone', id='45700', cx=.45, cy=.5, fit=1, t=(0, 1), pp=True, f=light(.2, .8)),
    # Thinker-Writer
    dict(name='tw-ink', id='8377', cx=.6, cy=.5, fit=1, t=(.04, .5), pp=False, f=light(.15, .85)),
    dict(name='tw-piano', id='44147', cx=.35, cy=.5, fit=1, t=(0, 1), pp=False, f=blue(.2, .15, a=.15, k=.85)),
    dict(name='tw-pen', id='50704', cx=.62, cy=.55, fit=.85, t=(0, 1), pp=False, f=green_mat(.35, .62)),
    dict(name='tw-typewriter', id='10396', cx=.5, cy=.5, fit=1, t=(0, 1), pp=False, f=light(.15, .75)),
    # the second round (/exp/careers-roles-2, 2026-11-28): the set where a shoot happens, and the thinker at the board
    dict(name='cd-crew', id='22994', cx=.5, cy=.5, fit=1.25, pad=0, t=(.15, .85), pp=False, f=detail(5, 6)),
    dict(name='cd-light', id='23671', cx=.52, cy=.5, fit=1.35, pad=0, t=(0, 1), pp=False, f=detail(5, 6)),
    dict(name='cd-shoot', id='13329', cx=.5, cy=.5, fit=1.2, pad=0, t=(0, 1), pp=False, f=detail(5, 6)),
    dict(name='cd-tvset', id='22973', cx=.5, cy=.5, fit=1.35, pad=0, t=(0, .8), pp=False, f=detail(5, 6)),
    dict(name='tw-board', id='4616', cx=.5, cy=.5, fit=1, t=(0, 1), pp=True, f=board(.3, .75)),
    dict(name='tw-chem', id='23537', cx=.45, cy=.5, fit=1, t=(0, 1), pp=False, f=lift(sparks(.2, .8))),
    dict(name='tw-formula', id='9437', cx=.42, cy=.5, fit=1.1, pad=0, t=(0, .4), pp=False, f=lift(sparks(.25, .8))),
    dict(name='tw-equation', id='9448', cx=.3, cy=.5, fit=1, t=(.08, .45), pp=False, f=lift(sparks(.4, .85))),
]

os.makedirs(OUT, exist_ok=True)
for j in JOBS:
    if ONLY and j['name'] != ONLY: continue
    c = cv2.VideoCapture(os.path.join(SRC, j['id'] + '.mp4'))
    n, fps = int(c.get(cv2.CAP_PROP_FRAME_COUNT)), c.get(cv2.CAP_PROP_FPS) or 25
    vw, vh = int(c.get(3)), int(c.get(4))
    sh = min(j['fit'] * vh, vw * H / W); sw = sh * W / H  # fit > 1: wider than the frame allows, padded below
    sx = int(min(vw - sw, max(0, j['cx'] * vw - sw / 2))); sy = int(max(0, min(vh - sh, j['cy'] * vh - sh / 2)))
    sw, sh = int(sw), int(sh)
    step = 2 if fps > 40 else 1
    frames = []
    for i in range(n):
        if not c.grab(): break
        if i % step or i < n * j['t'][0] or i > n * j['t'][1]: continue
        ok, fr = c.retrieve()
        if sh > vh:  # letterboxed: the frame padded top and bottom with its ground's colour, `pad` (repeating its edge rows streaked the hands)
            p0 = (sh - vh) // 2; v = j.get('pad', 255); fr = cv2.copyMakeBorder(fr, p0, sh - vh - p0, 0, 0, cv2.BORDER_CONSTANT, value=(v, v, v))
        fr = cv2.resize(fr[max(0, sy):max(0, sy) + sh, sx:sx + sw], (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        b, g, r = fr[..., 0], fr[..., 1], fr[..., 2]
        t = j['f'](r, g, b, 0.299 * r + 0.587 * g + 0.114 * b)
        gg = (np.clip(t, 0, 1) * 255).round().astype(np.uint8)
        frames.append(cv2.merge([gg, gg, gg]))
    seq = frames + frames[-2:0:-1] if j['pp'] else frames
    rate = fps / step
    mj = os.path.join(OUT, j['name'] + '.mjpg')  # the frames as one JPEG stream (this ffmpeg reads files only)
    with open(mj, 'wb') as fh:
        for f in seq: fh.write(cv2.imencode('.jpg', f, [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(rate), '-c:v', 'mjpeg', '-i', mj,
                    '-c:v', 'libvpx-vp9', '-b:v', '900k', '-pix_fmt', 'yuv420p', '-an', os.path.join(OUT, j['name'] + '.webm')], check=True)
    os.remove(mj)
    k = len(frames)
    cv2.imwrite(os.path.join(OUT, j['name'] + '-check.jpg'),
                cv2.resize(np.hstack([frames[0], frames[k // 3], frames[2 * k // 3], frames[-1]]), (1280, 400)))
    print(j['name'], len(seq), 'frames', round(len(seq) / rate, 1), 's')
