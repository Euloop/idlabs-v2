# Bakes the third round of role-card clips and stills tried on /exp/careers-clips-3 (2026-11-28) to grey tone maps
# for DitherClip (640x800, 0 ink .. 1 paper): clips as VP9 .webm, stills as .png.
#   python3 scripts/bake-careers-cards.py <sources dir> <out dir> [name] [--preview]
# --preview writes <name>-dots.png instead: three moments, dithered at the card's real size (160 dots across).
# Sources (the files in <sources dir>):
#   Mixkit (free under the Mixkit license), assets.mixkit.co/videos/<id>/<id>-720.mp4:
#     47301.mp4 35mm film rotating · 49326.mp4 a clapperboard entering the frame
#   Round two's stock (/exp/careers-clips-2), Mixkit: 22994 a crew on set · 23671 a studio light switched on ·
#     22973 a TV set · 13329 a shoot in smoky light · 4616 a man at a board of equations · 23537 a molecule in chalk ·
#     9437 a formula written · 9448 an equation worked
#   Mixkit, 2026-11-30: 50700 a calligrapher writing "Soul" with a dip pen
#   Pexels (free under the Pexels license), 2026-11-30: 32023790 "Elegant fountain pen writing close-up" (1920x1080)
#   The user's clips, as on /exp/role-covers (Pinterest; licence unknown, to clear before they go live):
#     hog-graph.mp4 a knowledge graph unfolding · hog-petri.mp4 cultures spreading in a petri dish
#   References the user supplied (2026-11-28; source and licence unknown, to clear before they go live):
#     ref-chair.png a director's chair · ref-cyc.png a studio, white cyc and softboxes · ref-tvs.png three CRTs
#     stacked · ref-lights.png lights on stands
#   Wikimedia Commons, by the files' own licences (credit them where used):
#     studio.jpg     "Photographic studio (Unsplash).jpg", CC0
#     physarum.webm  "Australian physarum polycephalum timelapse.webm", CC BY-SA 4.0
#     slime.webm     "Timelapse of Slime Mould.webm", CC BY 3.0
#     physson.webm   "Physarum Sonification (OpenCV - Timelapse ).webm", CC BY 3.0
#     mycel.webm     "Weird liquid structure highly magnified timelapse of mycelium growing.webm", CC BY 3.0
#     einstein21.jpg "Einstein 1921 by F Schmutzer - restoration.jpg", public domain
#     einstein47.jpg "Albert Einstein Head (cropped).jpg" (Orren Jack Turner, 1947), public domain
#     einstein-tongue.jpg "Albert Einstein sticks his tongue.jpg" (Arthur Sasse, 1951), public domain
#     einstein-sketch.png "Albert Einstein sketch 1931.png", public domain
#     darwin.jpg     "Charles Darwin by Julia Margaret Cameron, c. 1868.jpg", public domain
#     curie.jpg "Marie Curie c. 1920s.jpg" · woolf.jpg "George Charles Beresford - Virginia Woolf in 1902 -
#     Restoration.jpg" · kafka.jpg "Franz Kafka, 1923.jpg" ·
#     twain.jpg "Mark Twain by AF Bradley.jpg" · wilde.jpg "Oscar Wilde by Sarony 1882 01.jpg" ·
#     lovelace.jpg "Ada Lovelace (crop 3-4).jpg" · tesla.jpg "Nikola Tesla (1890).jpg"; all public domain
import sys, os, subprocess, cv2, numpy as np

FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')  # VP9 only, piped JPEGs
args = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC, OUT = args[0], args[1]
ONLY = args[2] if len(args) > 2 else None
PREVIEW = '--preview' in sys.argv
W, H = 640, 800

# ── tone functions: (r, g, b, l) floats 0..1 → tone, 0 ink .. 1 paper
def light(lo, hi, gamma=1.0):
    """a pale ground: the luminance stretched, the ground (hi and above) to paper"""
    return lambda r, g, b, l: np.power(np.clip((l - lo) / (hi - lo), 0, 1), gamma)

def neg(lo, hi):
    """light on dark (a fluorescent cell, a lit hypha), inverted"""
    return lambda r, g, b, l: 1 - np.clip((l - lo) / (hi - lo), 0, 1)

def yellow(t0, tw, k=.9):
    """a yellow organism (the slime mould) on a grey or blue ground: how much yellower than blue it is, as ink"""
    def f(r, g, b, l):
        y = np.clip((((r + g) / 2 - b) - t0) / tw, 0, 1)
        return 1 - k * y
    return f

def veins(t0, tw, k=4, sigma=5, base=.3):
    """a slime mould's veins: where it is yellower than just around it, as ink, over a light wash of the whole body"""
    def f(r, g, b, l):
        y = np.clip((((r + g) / 2 - b) - t0) / tw, 0, 1)
        v = np.clip(k * (y - cv2.GaussianBlur(y, (0, 0), sigma)), 0, 1)
        return 1 - np.clip(v + base * y, 0, 1)
    return f

def lift(f, to=.55, sigma=18):
    """large solid masses of ink lifted towards a mid grey, so they dither to a grain; thin lines kept"""
    def g(r, gg, b, l):
        t = f(r, gg, b, l)
        mass = np.clip((cv2.GaussianBlur(1 - t, (0, 0), sigma) - .4) / .3, 0, 1)
        return np.maximum(t, mass * to)
    return g

def flat(f, sigma=60):
    """uneven light (a microscope's vignette, a lamp's falloff) evened out first: the luminance over its local brightest"""
    def g(r, gg, b, l):
        m = cv2.dilate(cv2.GaussianBlur(l, (0, 0), sigma), np.ones((31, 31), np.uint8))
        return f(r, gg, b, np.clip(l / (m + 1e-3), 0, 1))
    return g

def detail(k=5, sigma=6, base=None, mix=.35):
    """what is darker than its surroundings as ink: a lit set read as a light line drawing; with `base`, a little
    of the plain tone under it"""
    def f(r, g, b, l):
        d = 1 - np.clip(k * (cv2.GaussianBlur(l, (0, 0), sigma) - l), 0, 1)
        return d if base is None else np.minimum(d, 1 - mix * (1 - base(r, g, b, l)))
    return f

def metal(f, at=.57, lo=.55, hi=.95, k=.75, gamma=1.0):
    """bright metal (a nib lit against a duller page) given its own shading: inside what is brighter than `at`, the
    luminance re-stretched lo..hi to a tone, `k` of it as ink, laid under f; elsewhere f as it was"""
    def g(r, gg, b, l):
        t = f(r, gg, b, l)
        m = np.clip((cv2.GaussianBlur(l, (0, 0), 2) - at) / .04, 0, 1)
        sh = 1 - k * (1 - np.power(np.clip((l - lo) / (hi - lo), 0, 1), gamma))
        return np.minimum(t, 1 - m * (1 - sh))
    return g

def vignette(f, amt=.6):
    """the edges of the frame eased to paper, so a still sits on the card like the flower did"""
    def g(r, gg, b, l):
        t = f(r, gg, b, l)
        h, w = t.shape
        y, x = np.mgrid[0:h, 0:w]
        d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
        e = np.clip((d - .75) / .45, 0, 1) * amt
        return t + (1 - t) * e
    return g

# name: the out file; src: the source; cx, cy: the crop's centre; fit: the crop's share of the frame's height
# (fit < 1 zooms in); t: the stretch of a clip kept; pp: forward then back; speed: frames skipped
JOBS = [
    # every one now as the covers are (photo=True: the levels stretched, the edges faded; inv for light on dark)
    # Creative Director
    dict(name='cd-chair', src='ref-chair.png', cx=.5, cy=.58, fit=.8, photo=True),
    dict(name='cd-cyc', src='ref-cyc.png', cx=.5, cy=.5, fit=.62, photo=True),
    dict(name='cd-tvs', src='ref-tvs.png', cx=.48, cy=.5, fit=1, photo=True),
    dict(name='cd-lights', src='ref-lights.png', cx=.8, cy=.5, fit=1, photo=True),
    dict(name='cd-studio', src='studio.jpg', cx=.5, cy=.6, fit=.85, photo=True),
    dict(name='cd-clapper', src='49326.mp4', cx=.42, cy=.5, fit=1, t=(.1, .9), pp=True, photo=True),
    dict(name='cd-crew', src='22994.mp4', cx=.5, cy=.5, fit=1, t=(.15, .85), pp=False, photo=True),
    dict(name='cd-light', src='23671.mp4', cx=.55, cy=.5, fit=1, t=(0, 1), pp=False, photo=True),
    dict(name='cd-tvset', src='22973.mp4', cx=.5, cy=.5, fit=1, t=(0, .8), pp=False, photo=True),
    dict(name='cd-shoot', src='13329.mp4', cx=.5, cy=.5, fit=1, t=(0, 1), pp=False, photo=True),
    # Head of Growth (the moulds and hyphae light on a darker ground: inverted, the organism as ink)
    dict(name='hog-graph', src='hog-graph.mp4', cx=.5, cy=.5, fit=1, t=(0, 1), pp=False, photo=True, inv=True, lv=(.03, .4), thick=7),
    # the /careers card (2026-11-29): finer, the lines thickened less and the levels pushed so they hold as one-dot strokes
    dict(name='hog-graph-fine', src='hog-graph.mp4', cx=.5, cy=.5, fit=1, t=(0, 1), pp=False, photo=True, inv=True, lv=(.03, .25), thick=3),
    dict(name='hog-petri', src='hog-petri.mp4', cx=.5, cy=.5, fit=.5625, t=(0, 1), pp=True, photo=True, inv=True, lv=(.06, .8)),
    dict(name='hog-physarum', src='physarum.webm', cx=.5, cy=.5, fit=.55, t=(.2, 1), pp=False, photo=True, inv=True),
    dict(name='hog-slime', src='slime.webm', cx=.5, cy=.4, fit=.6, t=(0, .35), pp=False, speed=2, photo=True, inv=True),
    dict(name='hog-lobes', src='physson.webm', cx=.5, cy=.5, fit=1, t=(0, .8), pp=False, photo=True),
    dict(name='hog-hyphae', src='mycel.webm', cx=.5, cy=.5, fit=1, t=(0, 1), pp=True, photo=True, inv=True),
    # Thinker-Writer
    # the pen alone (2026-11-30): Mixkit 50700, a dip pen writing "Soul", cropped in tight on the nib (the camera follows
    # it, so it holds left of the crop's centre, about x .44, y .67), from after the dip to the word's end; it loops, never runs back
    dict(name='tw-nib', src='50700.mp4', cx=.47, cy=.66, fit=.4, t=(.4, .9), pp=False, photo=True),
    # a fountain pen's nib writing "ipsum" in macro (2026-11-30, Pexels 32023790): close in (fit .55), the crop following
    # the nib (pan), which crosses from x .47 to .80 while it writes (the first 60%; it lifts and leaves after), held at
    # the crop's centre so the word trails out to its left; drawn as a light line drawing (what is darker than around it)
    # over some of the plain tone, so the ink line reads dark and the black backdrop only as a pale grain; the nib's
    # metal shaded on its own (metal: brighter than the page, it was left blank), its lit edge kept light
    dict(name='tw-fpen', src='32023790.mp4', cx=.5, cy=.63, fit=.55, t=(0, .6), pp=False,
         f=metal(detail(k=8, sigma=8, base=light(.15, .55, .8), mix=.3), k=.7, gamma=1.6),
         pan=[(0, .47), (.14, .50), (.26, .60), (.38, .66), (.5, .72), (.62, .80)]),
    dict(name='tw-board', src='4616.mp4', cx=.5, cy=.5, fit=1, t=(0, 1), pp=True, photo=True, inv=True, lv=(.3, .75)),
    dict(name='tw-chem', src='23537.mp4', cx=.45, cy=.5, fit=1, t=(0, 1), pp=False, photo=True, inv=True, lv=(.25, .8)),
    dict(name='tw-formula', src='9437.mp4', cx=.42, cy=.5, fit=1, t=(0, .4), pp=False, photo=True, inv=True, lv=(.2, .8)),
    dict(name='tw-equation', src='9448.mp4', cx=.3, cy=.5, fit=1, t=(.08, .45), pp=False, photo=True, inv=True, lv=(.35, .85)),
    dict(name='tw-einstein', src='einstein47.jpg', cx=.5, cy=.4, fit=.8, photo=True),
    dict(name='tw-einstein-sketch', src='einstein-sketch.png', cx=.5, cy=.45, fit=1, photo=True),
    dict(name='tw-curie', src='curie.jpg', cx=.5, cy=.4, fit=.8, photo=True),
    dict(name='tw-woolf', src='woolf.jpg', cx=.5, cy=.42, fit=.85, photo=True),
    dict(name='tw-kafka', src='kafka.jpg', cx=.5, cy=.42, fit=.85, photo=True),
    dict(name='tw-darwin', src='darwin.jpg', cx=.45, cy=.38, fit=.8, photo=True),
    dict(name='tw-twain', src='twain.jpg', cx=.5, cy=.4, fit=.85, photo=True),
    dict(name='tw-wilde', src='wilde.jpg', cx=.5, cy=.38, fit=.85, photo=True),
    dict(name='tw-lovelace', src='lovelace.jpg', cx=.5, cy=.42, fit=.85, photo=True),
    dict(name='tw-tesla', src='tesla.jpg', cx=.5, cy=.4, fit=.85, photo=True),
]

STILL = ('.jpg', '.jpeg', '.png', '.webp')

def crop(fr, j):
    vh, vw = fr.shape[:2]
    sh = min(j['fit'] * vh, vw * H / W); sw = sh * W / H
    sx = int(min(vw - sw, max(0, j['cx'] * vw - sw / 2))); sy = int(max(0, min(vh - sh, j['cy'] * vh - sh / 2)))
    fr = fr[sy:sy + int(sh), sx:sx + int(sw)]
    return cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255

def at(j, u):
    """the job as at u (0..1 through the source): with `pan`, [(u, cx), …], the crop's centre follows those keys, so a
    moving subject (a nib writing across the page) stays in frame"""
    if 'pan' not in j: return j
    us, xs = zip(*j['pan'])
    return dict(j, cx=float(np.interp(u, us, xs)))

def cutout(fr, inset=(.08, .04, .08, 0)):
    """the figure cut from its ground (GrabCut from a rectangle), the ground to paper"""
    h, w = fr.shape[:2]
    rect = (int(w * inset[0]), int(h * inset[1]), int(w * (1 - inset[0] - inset[2])), int(h * (1 - inset[1] - inset[3])) - 1)
    mask = np.zeros((h, w), np.uint8); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut((fr * 255).astype(np.uint8), mask, rect, bg, fg, 6, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 1) | (mask == 3), 1.0, 0.0).astype(np.float32)
    return cv2.GaussianBlur(m, (0, 0), 2.5)

def fade_edges(t, px=30):
    """the crop's edges eased to paper, so no hard box shows (as bake-careers-science.py)"""
    h, w = t.shape
    ry = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / px, 0, 1)[:, None]
    rx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / px, 0, 1)[None, :]
    return 1 - (1 - t) * (ry * rx)

def levels(fr, j):
    """the frame's luminance, its 1st and 99.5th percentiles as black and white (j['lv'], fixed per clip)"""
    l = cv2.cvtColor(crop(fr, j), cv2.COLOR_BGR2GRAY)  # crop() gives 0..1 already
    return np.percentile(l, 1), np.percentile(l, 99.5)

def tone(fr, j):
    if j.get('photo'):
        # the covers' treatment (/exp/role-covers): the photograph as it is, its levels stretched, the edges faded;
        # inverted for light on dark (a cell, chalk); the shader's tone does the rest
        l = cv2.cvtColor(crop(fr, j), cv2.COLOR_BGR2GRAY)  # crop() gives 0..1 already
        if j.get('thick'):  # fine light lines thickened, so they hold at the card's ~160 dots across
            l = cv2.GaussianBlur(cv2.dilate(l, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (j['thick'], j['thick']))), (0, 0), 1)
        lo, hi = j.get('lv') or levels(fr, j)
        t = np.clip((l - lo) / max(hi - lo, 1e-3), 0, 1)
        if j.get('inv'): t = 1 - t
        t = fade_edges(t)
        return (t * 255).round().astype(np.uint8)
    fr = crop(fr, j)
    if j.get('cut'):
        m = cutout(fr)
        b, g, r = fr[..., 0], fr[..., 1], fr[..., 2]
        t = j['f'](r, g, b, 0.299 * r + 0.587 * g + 0.114 * b)
        t = 1 - (1 - t) * m
        return (np.clip(t, 0, 1) * 255).round().astype(np.uint8)
    b, g, r = fr[..., 0], fr[..., 1], fr[..., 2]
    t = j['f'](r, g, b, 0.299 * r + 0.587 * g + 0.114 * b)
    return (np.clip(t, 0, 1) * 255).round().astype(np.uint8)

BAYER = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
                  [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]) / 64

def dots(t):
    """as DitherClip draws it on the small card: ~160 dots across"""
    s = np.power(cv2.resize(t, (160, 200), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, .55)  # the page's tone [0, .55]
    B = np.tile(BAYER, (25, 20))
    d = np.where(1 - s > B + .02, 92, 255).astype(np.uint8)  # its ink, .36
    return cv2.resize(d, (320, 400), interpolation=cv2.INTER_NEAREST)

os.makedirs(OUT, exist_ok=True)
for j in JOBS:
    if ONLY and j['name'] != ONLY: continue
    path = os.path.join(SRC, j['src'])
    if j['src'].lower().endswith(STILL):
        t = tone(cv2.imread(path), j)
        if PREVIEW: cv2.imwrite(os.path.join(OUT, j['name'] + '-dots.png'), dots(t)); print(j['name'], 'preview'); continue
        cv2.imwrite(os.path.join(OUT, j['name'] + '.png'), t, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        print(j['name'], 'still'); continue
    c = cv2.VideoCapture(path)
    n, fps = int(c.get(cv2.CAP_PROP_FRAME_COUNT)), c.get(cv2.CAP_PROP_FPS) or 25
    step = j.get('speed', 2 if fps > 40 else 1)
    if j.get('photo') and 'lv' not in j:
        um = (j['t'][0] + j['t'][1]) / 2
        c.set(cv2.CAP_PROP_POS_FRAMES, int(n * um)); ok, mid = c.read()
        j['lv'] = levels(mid, at(j, um)); c.set(cv2.CAP_PROP_POS_FRAMES, 0)
    if PREVIEW:
        ims = []
        for k in (.15, .5, .85):
            u = j['t'][0] + (j['t'][1] - j['t'][0]) * k
            c.set(cv2.CAP_PROP_POS_FRAMES, int(n * u)); ok, fr = c.read()
            ims.append(dots(tone(fr, at(j, u))))
        cv2.imwrite(os.path.join(OUT, j['name'] + '-dots.png'), np.hstack(ims)); print(j['name'], 'preview'); continue
    frames = []
    for i in range(n):
        if not c.grab(): break
        if i % step or i < n * j['t'][0] or i > n * j['t'][1]: continue
        ok, fr = c.retrieve()
        gg = tone(fr, at(j, i / n))
        frames.append(cv2.merge([gg, gg, gg]))
    seq = frames + frames[-2:0:-1] if j['pp'] else frames
    rate = min(30, fps / (1 if 'speed' in j else step))
    mj = os.path.join(OUT, j['name'] + '.mjpg')
    with open(mj, 'wb') as fh:
        for f in seq: fh.write(cv2.imencode('.jpg', f, [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(rate), '-c:v', 'mjpeg', '-i', mj,
                    '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', '-an', os.path.join(OUT, j['name'] + '.webm')], check=True)
    os.remove(mj)
    print(j['name'], len(seq), 'frames', round(len(seq) / rate, 1), 's')
