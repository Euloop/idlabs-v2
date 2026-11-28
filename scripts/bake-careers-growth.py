# Draws the Head of Growth clips tried on /exp/careers-growth (2026-11-28): no footage, growth drawn from one to many,
# straight to grey tone maps for DitherClip (640x800, 0 ink .. 1 paper), as bake-careers-roles.py.
#   python3 scripts/bake-careers-growth.py <out dir> [name]
# hog-network: one node; each new node links to an existing one, chosen by how many links it has (preferential
#   attachment, the way audiences grow), laid out by a spring relaxation; the view pulls back as it grows.
# hog-branch: one seed; branches grow towards scattered attractors (space colonisation), a root system / mycelium.
# hog-cells: one cell divides, 1 → 2 → 4 … 128, the cells pushing each other apart.
# hog-curve: a plot of an exponential climb on a grid, the axes rescaling as it outgrows them (×10 each time).
# Each ends held, then fades to paper, so the loop restarts from one.
import sys, os, math, subprocess, cv2, numpy as np

FF = os.path.expanduser('~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')
OUT = sys.argv[1]
ONLY = sys.argv[2] if len(sys.argv) > 2 else None
W, H, FPS, SS = 640, 800, 30, 2  # drawn at 2x, then reduced: smooth edges
INK = 40  # the darkest grey drawn (0..255)

def canvas():
    return np.full((H * SS, W * SS), 255, np.uint8)

def pt(x, y):
    return (int(round(x * SS * 16)), int(round(y * SS * 16)))  # 4 bits of subpixel

def line(im, a, b, w, g=INK):
    cv2.line(im, pt(*a), pt(*b), g, max(1, int(round(w * SS))), cv2.LINE_AA, 4)

def disc(im, c, r, g=INK):
    cv2.circle(im, pt(*c), max(1, int(round(r * SS * 16))), g, -1, cv2.LINE_AA, 4)

def ring(im, c, r, w, g=INK):
    cv2.circle(im, pt(*c), max(1, int(round(r * SS * 16))), g, max(1, int(round(w * SS))), cv2.LINE_AA, 4)

def done(im):
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)

def ease(t):
    t = min(1, max(0, t)); return t * t * (3 - 2 * t)

def tail(frames, hold=1.2, fade=0.6):
    """hold the last frame, then fade it to paper"""
    last = frames[-1]
    frames += [last] * int(hold * FPS)
    for i in range(int(fade * FPS)):
        a = (i + 1) / (fade * FPS)
        frames.append((last.astype(np.float32) * (1 - a) + 255 * a).astype(np.uint8))
    frames += [np.full_like(last, 255)] * 6
    return frames

# ── a network growing by preferential attachment
def network(seed=7, n=110, secs=8.0):
    rng = np.random.default_rng(seed)
    pos = np.zeros((1, 2)); deg = [0]; edges = []; born = [0.0]
    total = int(secs * FPS); frames = []
    # birth times: slow at first, then faster (the count grows ~ exponentially)
    times = [secs * (math.log(1 + k * 0.12) / math.log(1 + n * 0.12)) for k in range(n)]
    k = 1
    for f in range(total):
        t = f / FPS
        while k < n and times[k] <= t:
            p = np.array(deg, float) + 1; p /= p.sum()
            j = int(rng.choice(len(deg), p=p))
            ang = rng.uniform(0, 2 * math.pi)
            pos = np.vstack([pos, pos[j] + 0.6 * np.array([math.cos(ang), math.sin(ang)])])
            deg[j] += 1; deg.append(1); edges.append((j, k)); born.append(t); k += 1
        # spring relaxation: links pull to length 1, all nodes repel
        for _ in range(3):
            d = pos[:, None, :] - pos[None, :, :]
            r2 = (d ** 2).sum(-1) + 1e-3
            force = (d / r2[..., None] * 0.22).sum(1)
            for a, b in edges:
                v = pos[b] - pos[a]; L = np.linalg.norm(v) + 1e-6
                s = (L - 1.0) * 0.12 * v / L
                force[a] += s; force[b] -= s
            force -= pos * 0.004
            pos += np.clip(force, -0.3, 0.3)
        # the view: fit the nodes, eased so it pulls back smoothly
        ext = max(1.6, np.abs(pos - pos.mean(0)).max() * 1.15)
        scale = (W * 0.45) / ext
        if f == 0: view = scale
        view += (scale - view) * 0.08
        c = pos.mean(0)
        P = lambda q: (W / 2 + (q[0] - c[0]) * view, H / 2 + (q[1] - c[1]) * view)
        im = canvas()
        for a, b in edges:
            g = ease((t - born[b]) / 0.35)
            A = P(pos[a]); B = P(pos[b]); B = (A[0] + (B[0] - A[0]) * g, A[1] + (B[1] - A[1]) * g)
            line(im, A, B, 2.2, 120)
        for i in range(len(deg)):
            g = ease((t - born[i] - 0.2) / 0.3) if i else 1
            r = (5 + 2.4 * math.sqrt(deg[i])) * g
            if r > 0.5: disc(im, P(pos[i]), r)
        frames.append(done(im))
    return tail(frames)

# ── space colonisation: branches growing from one seed towards scattered attractors
def branch(seed=3, secs=8.0):
    rng = np.random.default_rng(seed)
    # attractors in a disc around the seed (below the centre: it grows up and out)
    m = 900; a = rng.uniform(0, 2 * math.pi, m); r = math.sqrt(1) * np.sqrt(rng.uniform(0, 1, m)) * 290
    att = np.stack([W / 2 + r * np.cos(a), H / 2 + r * np.sin(a) * 1.2], 1)
    nodes = [np.array([W / 2, H / 2])]; parent = [-1]; born = [0]
    step, kill, infl = 9.0, 14.0, 70.0
    alive = np.ones(m, bool); it = 0
    while alive.any() and it < 400:
        it += 1
        N = np.array(nodes); A = att[alive]
        d = np.linalg.norm(A[:, None] - N[None], axis=2)
        near = d.argmin(1); dn = d.min(1)
        grow = {}
        for ai, (ni, dd) in enumerate(zip(near, dn)):
            if dd < infl:
                v = (A[ai] - N[ni]) / (dd + 1e-6); grow.setdefault(ni, []).append(v)
        if not grow: break
        for ni, vs in grow.items():
            v = np.mean(vs, 0); v /= np.linalg.norm(v) + 1e-6
            q = N[ni] + v * step
            if np.linalg.norm(N - q, axis=1).min() < 2: continue  # a tip caught between two attractors: no repeats
            nodes.append(q); parent.append(ni); born.append(len(nodes) - 1)
        N = np.array(nodes)
        idx = np.where(alive)[0]
        dd = np.linalg.norm(att[idx][:, None] - N[None], axis=2).min(1)
        alive[idx[dd < kill]] = False
    total = int(secs * FPS); frames = []
    for f in range(total):
        now = (len(nodes) - 1) * (f / (total - 1)) ** 1.6  # the nodes shown, in the order they grew
        show = list(range(int(now) + 1))
        cnt = np.zeros(len(nodes))
        for i in reversed(show):
            cnt[i] += 1
            if i: cnt[parent[i]] += cnt[i]
        im = canvas()
        for i in show[1:]:
            w = 1.4 + 0.55 * math.sqrt(cnt[i])
            line(im, nodes[parent[i]], nodes[i], min(w, 14), INK)
        disc(im, nodes[0], 9)
        for i in show[1:]:
            if cnt[i] == 1 and now - born[i] < len(nodes) * 0.04: disc(im, nodes[i], 3.2)  # the growing tips
        frames.append(done(im))
    return tail(frames)

# ── cells dividing, 1 → 128
def cells(seed=5, gens=6, secs=8.0):
    rng = np.random.default_rng(seed)
    pos = np.array([[0.0, 0.0]]); rad = [1.0]; r0 = 1.0
    total = int(secs * FPS); frames = []
    tg = secs * 0.9 / gens  # a generation's time
    split = 0
    pair = {}  # child → (sibling, split time): drawn pinched together for a moment
    for f in range(total):
        t = f / FPS
        while split < gens and t >= (split + 0.3) * tg:
            new = []
            for i, p in enumerate(pos):
                ang = rng.uniform(0, math.pi)
                d = np.array([math.cos(ang), math.sin(ang)]) * 0.25
                new.append(p + d); new.append(p - d)
            pos = np.array(new); split += 1
            pair = {i: (i ^ 1, t) for i in range(len(pos))}
        n = len(pos)
        rc = r0 * 0.86 ** split  # each smaller, but less than half the area: the colony grows
        for _ in range(6):
            d = pos[:, None] - pos[None]; L = np.linalg.norm(d, axis=2) + 1e-6
            over = np.clip(2 * rc - L, 0, None); np.fill_diagonal(over, 0)
            pos += ((d / L[..., None]) * over[..., None] * 0.25).sum(1)
            pos -= pos * 0.01
        ext = max(5.0, np.abs(pos).max() + rc) * 1.08
        s = (W * 0.46) / ext
        if f == 0: view = s
        view += (s - view) * 0.1
        im = canvas()
        for i, p in enumerate(pos):
            C = (W / 2 + p[0] * view, H / 2 + p[1] * view); R = rc * view * 0.96
            disc(im, C, R, 205)  # a pale fill: dithers to a light grain
            ring(im, C, R, max(1.6, R * 0.07))
            disc(im, C, R * 0.26, 120)  # the nucleus
        frames.append(done(im))
    return tail(frames)

# ── an exponential climb, the axes rescaling ×10 as it outgrows them
def curve(secs=8.0):
    total = int(secs * FPS); frames = []
    L, R, T, B = 90, 590, 150, 690  # the plot area
    k = math.log(850) / (secs * 0.85)  # three decades in the run, ending high on the last axis
    ymax = 1.0
    for f in range(total):
        t = f / FPS
        tt = min(t, secs * 0.85)
        y = lambda s: math.exp(k * s) - 1 + 0.02 * s
        cur = y(tt)
        target = 10 ** math.ceil(math.log10(max(cur / 0.86, 1)))
        ymax += (target - ymax) * 0.12
        im = canvas()
        # grid: 5 rows, 6 columns, pale
        for i in range(6):
            yy = B - (B - T) * i / 5; line(im, (L, yy), (R, yy), 1.2, 215)
        for i in range(7):
            xx = L + (R - L) * i / 6; line(im, (xx, T), (xx, B), 1.2, 215)
        line(im, (L, B), (R, B), 2.4); line(im, (L, T), (L, B), 2.4)
        # the tick labels: the top's magnitude as ink bars on the axis (a figure, not text: text dithers to mush)
        mag = int(round(math.log10(max(ymax, 1))))
        for i in range(mag + 1):
            line(im, (L - 30, T + 10 + i * 12), (L - 12, T + 10 + i * 12), 3.2)
        # the curve, drawn up to now
        xs = np.linspace(0, tt, 220)
        pts = [(L + (R - L) * (s / (secs * 0.85)), B - (B - T) * min(1.2, y(s) / ymax)) for s in xs]
        for a, b in zip(pts, pts[1:]): line(im, a, b, 5.0)
        disc(im, pts[-1], 11)
        ring(im, pts[-1], 22 + 6 * math.sin(t * 6), 2.0, 140)
        frames.append(done(im))
    return tail(frames)

JOBS = dict(**{'hog-network': network, 'hog-branch': branch, 'hog-cells': cells, 'hog-curve': curve})

os.makedirs(OUT, exist_ok=True)
for name, fn in JOBS.items():
    if ONLY and name != ONLY: continue
    frames = fn()
    mj = os.path.join(OUT, name + '.mjpg')
    with open(mj, 'wb') as fh:
        for fr in frames: fh.write(cv2.imencode('.jpg', cv2.merge([fr, fr, fr]), [cv2.IMWRITE_JPEG_QUALITY, 95])[1].tobytes())
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', mj,
                    '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', '-an', os.path.join(OUT, name + '.webm')], check=True)
    os.remove(mj)
    k = len(frames)
    cv2.imwrite(os.path.join(OUT, name + '-check.jpg'),
                cv2.resize(np.hstack([frames[k // 8], frames[k // 3], frames[k // 2], frames[int(k * .8)]]), (1280, 400)))
    print(name, k, 'frames', round(k / FPS, 1), 's')
