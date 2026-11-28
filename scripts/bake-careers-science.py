# Bakes the scientific covers tried on /exp/role-covers (2026-11-28) to grey tone maps for DitherClip
# (0 ink .. 1 paper), wide (3:1) like the role pages' covers. The sources are public domain, from Wikimedia Commons:
#   The_Horse_in_Motion_high_res.jpg  Eadweard Muybridge, The Horse in Motion (1878)
#   Darwin_Tree_1837.png              Charles Darwin, Notebook B, p. 36 ("I think", 1837)
#   Cajal_cortex_drawings.png         Santiago Ramón y Cajal, drawings of the cortex (1899)
#   Da_Vinci_Vitruve_Luc_Viatour.jpg  Leonardo da Vinci, Vitruvian Man (c. 1490)
# (fetched from commons.wikimedia.org/wiki/Special:FilePath/<name>?width=1600)
#   python3 scripts/bake-careers-science.py <dir with the sources> public/assets/careers/covers
import sys, os, subprocess, cv2, numpy as np

FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')  # VP9 only, piped JPEGs
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W, H = 1800, 600

def grey(name):
    g = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_GRAYSCALE)
    return g.astype(np.float32) / 255

def stretch(g, lo, hi):
    return np.clip((g - lo) / (hi - lo), 0, 1)

def place(tone, h, cx=0.5, w=W, hh=H):
    """the tone map scaled to height h, centred at cx on a paper canvas"""
    s = h / tone.shape[0]
    t = cv2.resize(tone, (round(tone.shape[1] * s), round(h)), interpolation=cv2.INTER_AREA)
    c = np.ones((hh, w), np.float32)
    x0 = round(cx * w - t.shape[1] / 2); y0 = round((hh - t.shape[0]) / 2)
    xs, ys = max(0, -x0), max(0, -y0)
    xe, ye = min(t.shape[1], w - x0), min(t.shape[0], hh - y0)
    c[y0 + ys:y0 + ye, x0 + xs:x0 + xe] = t[ys:ye, xs:xe]
    return c

def fade_edges(t, px=40):
    """the crop's edges eased to paper, so no hard box shows"""
    h, w = t.shape
    ry = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / px, 0, 1)[:, None]
    rx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / px, 0, 1)[None, :]
    return 1 - (1 - t) * (ry * rx)

def save_png(name, t):
    cv2.imwrite(os.path.join(OUT, name), (np.clip(t, 0, 1) * 255).round().astype(np.uint8))

def save_webm(name, frames, fps):
    mj = os.path.join(OUT, name + '.mjpeg')
    with open(mj, 'wb') as fh:
        for f in frames:
            bgr = cv2.cvtColor((np.clip(f, 0, 1) * 255).round().astype(np.uint8), cv2.COLOR_GRAY2BGR)
            fh.write(cv2.imencode('.jpg', bgr, [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', mj,
                    '-c:v', 'libvpx-vp9', '-b:v', '900k', '-pix_fmt', 'yuv420p', '-an', os.path.join(OUT, name)], check=True)
    os.remove(mj)

# ── Muybridge: the plate's cells (found from its black borders), frames 1–11 the gallop's cycle
horse = grey('The_Horse_in_Motion_high_res.jpg')
XS = [(45, 488), (504, 948), (963, 1409), (1423, 1872)]
YS = [(49, 333), (347, 636), (648, 937)]
cells = [stretch(horse[y0 + 6:y1 - 6, x0 + 6:x1 - 6], 0.22, 0.62) for (y0, y1) in YS for (x0, x1) in XS][:11]
cells = [fade_edges(c, 24) for c in cells]
# one horse, mid-cover, galloping in place (the plate's measuring lines with it)
save_webm('muybridge.webm', [place(c, 0.92 * H) for c in cells] * 6, 10)
# a strip of three, each a third of the stride on: the plate as a running film
def strip(i):
    c = np.ones((H, W), np.float32)
    for k, cx in enumerate((1 / 6, 3 / 6, 5 / 6)):
        c = np.minimum(c, place(cells[(i + 4 * k) % 11], 0.62 * H, cx))
    return c
save_webm('muybridge-strip.webm', [strip(i) for i in range(11)] * 6, 10)

# ── Darwin: the tree and "I think" (the page's lower text left out); the paper and the bleed-through to white
darwin = grey('Darwin_Tree_1837.png')
d = darwin[60:1260, 150:1390]
save_png('darwin.png', place(fade_edges(stretch(d, 0.28, 0.55), 30), 0.96 * H, 0.5))

# ── Cajal: the three columns, their middle band (the layers of cells), side by side as they are
cajal = grey('Cajal_cortex_drawings.png')
cj = cajal[150:470, :]
save_png('cajal.png', place(fade_edges(stretch(cj, 0.12, 0.98), 20), H * 1.02, 0.5))

# ── Leonardo: the figure in its circle and square
vit = cv2.imread(os.path.join(SRC, 'Da_Vinci_Vitruve_Luc_Viatour.jpg'))[:, :, 0].astype(np.float32) / 255  # the blue channel: the sepia ink at its darkest
h, w = vit.shape
v = vit[int(h * 0.11):int(h * 0.76), int(w * 0.05):int(w * 0.95)]
v = cv2.medianBlur((v * 255).astype(np.uint8), 3).astype(np.float32) / 255
v = v / np.maximum(cv2.GaussianBlur(v, (0, 0), 25), 1e-3)  # the stained paper flattened: ink against its own surround
save_png('vitruvian.png', place(fade_edges(stretch(v, 0.55, 0.9), 30), 0.98 * H, 0.5))
# the Thinker-Writer cover (2026-11-29): the same plate, the groin under a soft patch of paper and its grain (the drawing's x 50%, y 47%)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
patch = np.clip(1.6 - np.sqrt(((xx / w - 0.5) / 0.05) ** 2 + ((yy / h - 0.469) / 0.036) ** 2), 0, 1)  # full inside, feathered out
patch = patch[int(h * 0.11):int(h * 0.76), int(w * 0.05):int(w * 0.95)]
# the patch filled with grain like the paper's at the sides (~4.5% of it specks), made at the cover's own size so the
# specks aren't averaged away: small soft specks, seeded so a re-bake matches
tv = place(fade_edges(stretch(v, 0.55, 0.9), 30), 0.98 * H, 0.5)
pm = 1 - place(1 - patch, 0.98 * H, 0.5)
rng = np.random.default_rng(7)
n = cv2.GaussianBlur(rng.random(tv.shape).astype(np.float32), (0, 0), 0.8)
specks = np.clip((n - np.quantile(n, 0.955)) / 0.015, 0, 1)
grain = 1 - specks * rng.uniform(0.7, 1, tv.shape).astype(np.float32)
save_png('vitruvian-tw.png', tv * (1 - pm) + grain * pm)
print('ok')

# ── thinkers (2026-11-28; public-domain photographs, from Commons, in <src>/people): one each, and all side by side.
#   Einstein_1921_by_F_Schmutzer_-_restoration.jpg, Charles_Darwin_by_Julia_Margaret_Cameron_2.jpg (1868),
#   Tesla_circa_1890.jpeg (Napoleon Sarony), Marie_Curie_c._1920s.jpg, Nietzsche187a.jpg (1875),
#   Sigmund_Freud,_by_Max_Halberstadt_(cropped).jpg (1921), Alan_Turing_Aged_16.jpg (1928)
P = os.path.join(SRC, 'people')
# name: (file, the face's centre as fractions of the photo)
PEOPLE = {
    'turing': ('Alan_Turing_Aged_16.jpg', (0.45, 0.36)),
    'darwin-portrait': ('Charles_Darwin_by_Julia_Margaret_Cameron_2.jpg', (0.42, 0.30)),
    'einstein': ('Einstein_1921_by_F_Schmutzer_-_restoration.jpg', (0.56, 0.32)),
    'curie': ('Marie_Curie_c._1920s.jpg', (0.46, 0.33)),
    'nietzsche': ('Nietzsche187a.jpg', (0.48, 0.32)),
    'freud': ('Sigmund_Freud,_by_Max_Halberstadt_(cropped).jpg', (0.50, 0.20)),
    'tesla': ('Tesla_circa_1890.jpeg', (0.45, 0.30)),
}

def photo(f):
    g = cv2.imread(os.path.join(P, f), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    lo, hi = np.percentile(g, 1), np.percentile(g, 99.5)
    return stretch(g, lo, hi)

def tile(g, face, aspect, span):
    """a crop `aspect` wide per unit high, `span` of the photo's height, its face a little above the middle"""
    h, w = g.shape
    ch = min(h, int(h * span)); cw = min(w, int(ch * aspect))
    y0 = int(np.clip(face[1] * h - ch * 0.36, 0, h - ch)); x0 = int(np.clip(face[0] * w - cw / 2, 0, w - cw))
    return g[y0:y0 + ch, x0:x0 + cw]

# singles: the photo whole, at the cover's height, in the middle (the cover's ground as wide as it needs)
for name in ('einstein', 'tesla', 'darwin-portrait', 'curie'):
    f, face = PEOPLE[name]
    g = photo(f)
    save_png(f'{name}.png', place(fade_edges(tile(g, face, 0.9, 0.62), 30), H, 0.5))

# all seven side by side, each a narrow head-and-shoulders crop, edge to edge, as a contact sheet
order = ['darwin-portrait', 'tesla', 'curie', 'einstein', 'nietzsche', 'freud', 'turing']
SPAN = {'darwin-portrait': 0.7, 'tesla': 0.75, 'curie': 0.72, 'einstein': 0.5, 'nietzsche': 0.95, 'freud': 0.5, 'turing': 0.8}  # each face near one size
tiles = [cv2.resize(tile(photo(PEOPLE[n][0]), PEOPLE[n][1], (W / 7) / H, SPAN[n]), (W // 7, H), interpolation=cv2.INTER_AREA) for n in order]
sheet = np.hstack(tiles)
for k in range(1, 7): sheet[:, k * (W // 7) - 2:k * (W // 7) + 2] = 1  # a paper gap between them
save_png('thinkers.png', place(sheet, H, 0.5))

# ── more portraits (2026-11-28, Commons, in <src>/more): Ada Lovelace (Chalon, c. 1840), Dostoevsky (1879),
#   Tolstoy (1908), Twain (A. F. Bradley, 1907), Wilde (Sarony, 1882), Socrates (the Louvre's bust)
M = os.path.join(SRC, 'more')
MORE = {
    'lovelace': ('Ada_Lovelace_Chalon_portrait.jpg', (0.40, 0.40)),
    'dostoevsky': ('Dostoevsky_1879.jpg', (0.50, 0.30)),
    'tolstoy': ('Leo_Tolstoy_1908_Portrait_(3x4_cropped).jpg', (0.47, 0.16)),
    'twain': ('Mark_Twain_by_AF_Bradley.jpg', (0.50, 0.34)),
    'wilde': ('Oscar_Wilde_portrait_by_Napoleon_Sarony_-_albumen.jpg', (0.53, 0.26)),
    'socrates': ('Socrates_Louvre.jpg', (0.48, 0.40)),
}
mphoto = lambda n: photo(os.path.join('..', 'more', MORE[n][0]))
for name, span in (('socrates', 0.8), ('twain', 0.75), ('wilde', 0.95)):
    save_png(f'{name}.png', place(fade_edges(tile(mphoto(name), MORE[name][1], 0.9 if name != 'wilde' else 0.62, span), 30), H, 0.5))

def strip_of(names, spans, faces):
    n = len(names); tw = W // n
    ts = [cv2.resize(tile(g, f, tw / H, s), (tw, H), interpolation=cv2.INTER_AREA) for g, f, s in zip(names, faces, spans)]
    sh = np.hstack(ts)
    for k in range(1, n): sh[:, k * tw - 2:k * tw + 2] = 1
    return place(sh, H, 0.5)

# the writers and the first thinkers: Socrates, Lovelace, Dostoevsky, Tolstoy, Twain, Wilde, Nietzsche
w7 = ['socrates', 'lovelace', 'dostoevsky', 'tolstoy', 'twain', 'wilde']
save_png('writers.png', strip_of([mphoto(n) for n in w7] + [photo(PEOPLE['nietzsche'][0])],
                                 [0.7, 0.75, 0.8, 0.35, 0.75, 0.5, 0.95], [MORE[n][1] for n in w7] + [PEOPLE['nietzsche'][1]]))
# all thirteen in two rows (a contact sheet)
allp = [(photo(PEOPLE[n][0]), PEOPLE[n][1], s) for n, s in zip(order, [0.7, 0.75, 0.72, 0.5, 0.95, 0.5, 0.8])] + \
       [(mphoto(n), MORE[n][1], s) for n, s in zip(w7, [0.7, 0.75, 0.8, 0.35, 0.75, 0.5])]
tw, th = W // 7, H // 2
grid = np.ones((H, W), np.float32)
for i, (g, f, s) in enumerate(allp[:14]):
    t = cv2.resize(tile(g, f, tw / th, s), (tw - 4, th - 4), interpolation=cv2.INTER_AREA)
    r, c = divmod(i, 7); grid[r * th + 2:r * th + th - 2, c * tw + 2:c * tw + tw - 2] = t
save_png('thinkers-grid.png', grid)

# ── clips: the user's (Pinterest, in <src>/../pins) and the Lumières' train (Commons, public domain)
CW, CH = 1500, 500
PINS = os.path.join(SRC, '..', 'pins')

def frames(path, a=0, b=None, step=1):
    v = cv2.VideoCapture(path); out = []; i = 0
    while True:
        ok, im = v.read()
        if not ok or (b is not None and i >= b): break
        if i >= a and (i - a) % step == 0: out.append(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255)
        i += 1
    return out

inv = lambda g, lo, hi: 1 - stretch(g, lo, hi)  # light lines on black → ink on paper

# a knowledge graph unfolding (white on black, square): whole, in the middle; and filling the width
g = frames(os.path.join(PINS, 'hog-graph.mp4'))
save_webm('graph.webm', [place(inv(f, 0.04, 0.55), CH, 0.5, CW, CH) for f in g], 30)
save_webm('graph-wide.webm', [place(inv(f, 0.04, 0.55), CW, 0.5, CW, CH) for f in g], 30)

# cultures spreading in a petri dish (vertical; the dish cropped square): one, and three a third apart
p = [inv(f[280:1000, :], 0.06, 0.8) for f in frames(os.path.join(PINS, 'hog-petri.mp4'))]
save_webm('petri.webm', [place(f, CH * 0.98, 0.5, CW, CH) for f in p] * 3, 30)
def petri3(i):
    c = np.ones((CH, CW), np.float32)
    for k, cx in enumerate((1 / 6, 3 / 6, 5 / 6)): c = np.minimum(c, place(p[(i + k * len(p) // 3) % len(p)], CH * 0.9, cx, CW, CH))
    return c
save_webm('petri-3.webm', [petri3(i) for i in range(len(p))] * 3, 30)

# formulas on a blackboard (16:9): a 3:1 band from the middle, inverted
b = frames(os.path.join(PINS, 'tw-physics.mp4'))
save_webm('formulas.webm', [place(inv(f[72:282, :], 0.06, 0.7), CH * 1.0, 0.5, CW, CH) for f in b], 25)

# the Lumières' train arriving at La Ciotat (1895): the frame whole, in the middle, its first 20 s
t = frames(os.path.join(M, 'train.webm'), 0, 600)
save_webm('train.webm', [place(fade_edges(stretch(f, 0.08, 0.85), 20), CH, 0.5, CW, CH) for f in t], 30)
print('ok more')
