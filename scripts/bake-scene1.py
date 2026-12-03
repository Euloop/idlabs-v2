"""Scene 1 (the office) for the Creative Director page: eight Google Flow clips (Omni 1.2 Flash, 4 s,
1280x720, 24 fps) made frame to frame from the storyboard (docs/research/2026-12-03-scene1-flow-prompts.md),
joined into one continuous camera move for the scroll (2026-12-03).

What it fixes:
- Ease-in/ease-out and stalls at the ends of each clip, and the uneven speed inside them: every clip is
  retimed to a constant speed of camera motion (optical flow), the multiplier smoothed across the joins.
- Duplicated frames (Flow's stutter in clip 1): dropped.
- The join from clip 1 (overcast) to clip 2 (sun): clip 1 graded to clip 2's look; clip 2 entered at the
  frame matching clip 1's end, through an aligned (homography) dissolve.
- The jump inside clip 7 (a skipped stretch of the push-in): an aligned dissolve.
- The jump inside clip 8 (from the glass door to the whiteboard): a dissolve under a zoom blur, as a push
  through the door.
- Motion blur on every frame: three sub-frames across a half-frame shutter, interpolated by optical flow.

Usage: python3 scripts/bake-scene1.py [--preview]
In: ref/cd4-scene1/flow/clip-1.mp4 … clip-8.mp4. Out: ref/cd4-scene1/flow/out/frames/NNNN.png (the master
frames), encoded afterwards (see the end of this file's run)."""

import os, sys, json
import numpy as np
import cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'ref/cd4-scene1/flow')
OUT = os.path.join(SRC, 'out')
W, H = 1280, 720

# Per clip: first source frame used, and the output length in frames (24 fps) of its move.
CLIPS = {
    1: dict(start=0, n=57),
    2: dict(start=33, n=42),   # entered where it matches clip 1's last frame
    3: dict(start=1, n=70),
    4: dict(start=1, n=26),
    5: dict(start=1, n=72),
    6: dict(start=1, n=98),
    7: dict(start=1, n=48),
    8: dict(start=1, n=52),
}
# Jumps and morphs inside a clip: from source frame a straight to frame b (the frames between dropped),
# how they are bridged, and the bridge's length in output frames.
#   clip 5, 63 → 69: through the lounge doorway Flow morphs the white wall into the wooden wave wall
#   clip 7, 55 → 56: a skipped stretch of the push-in
#   clip 8, 34 → 48: through the glass door; between, the men vanish and reappear as others
CUTS = {(5, 63): ('push', 7, 69, 0.4), (7, 55): ('alignpush', 10, 56, 0), (8, 34): ('push', 10, 48, 0.5)}
JOIN12 = ('align', 10)  # clip 1's last frame → clip 2's frame 33
END_HOLD = 10          # frames held on the last image, where the scroll comes to rest
SHUTTER = 0.5          # motion blur: share of a frame step the sub-frames span
SUBS = 3


def load(k):
    c = cv2.VideoCapture(os.path.join(SRC, f'clip-{k}.mp4'))
    out = []
    while True:
        ok, f = c.read()
        if not ok:
            break
        out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA) if f.shape[1] != W else f)
    return out


DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
DIS_FAST = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)


def gray(f, w=None):
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    return cv2.resize(g, (w, w * H // W), interpolation=cv2.INTER_AREA) if w else g


def flow_mag(a, b):
    fl = DIS_FAST.calc(gray(a, 480), gray(b, 480), None)
    return float(np.mean(np.linalg.norm(fl, axis=2))) * (W / 480)


# --- colour: clip 1 to clip 2's grade (LAB mean/std transfer, measured on the frames that meet) ---
def lab_stats(f):
    l = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32).reshape(-1, 3)
    return l.mean(0), l.std(0)


def lab_transfer(f, src, dst, amount=1.0):
    (ms, ss), (md, sd) = src, dst
    l = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32)
    t = (l - ms) / np.maximum(ss, 1e-3) * sd + md
    l = l + (t - l) * amount
    return cv2.cvtColor(np.clip(l, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


# --- interpolation between neighbouring frames by optical flow (Super SloMo's intermediate flows) ---
GY, GX = np.mgrid[0:H, 0:W].astype(np.float32)


class Pair:
    def __init__(self, a, b):
        self.a, self.b = a, b
        ga, gb = gray(a), gray(b)
        self.f01 = DIS.calc(ga, gb, None)
        self.f10 = DIS.calc(gb, ga, None)

    def at(self, t):
        if t <= 1e-4:
            return self.a.astype(np.float32)
        if t >= 1 - 1e-4:
            return self.b.astype(np.float32)
        ft0 = -(1 - t) * t * self.f01 + t * t * self.f10
        ft1 = (1 - t) * (1 - t) * self.f01 - t * (1 - t) * self.f10
        wa = cv2.remap(self.a, GX + ft0[..., 0], GY + ft0[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(self.b, GX + ft1[..., 0], GY + ft1[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return (1 - t) * wa.astype(np.float32) + t * wb.astype(np.float32)


# --- bridges for the jumps ---
def homography(a, b):
    orb = cv2.ORB_create(5000)
    ga, gb = cv2.equalizeHist(gray(a)), cv2.equalizeHist(gray(b))
    ka, da = orb.detectAndCompute(ga, None)
    kb, db = orb.detectAndCompute(gb, None)
    m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
    pa = np.float32([ka[x.queryIdx].pt for x in m])
    pb = np.float32([kb[x.trainIdx].pt for x in m])
    Hm, mask = cv2.findHomography(pa, pb, cv2.RANSAC, 3)
    return Hm / Hm[2, 2], int(mask.sum())


def smooth(t):
    return t * t * (3 - 2 * t)


class Align:
    """a and b show the same place from nearby: move a toward b's framing (and b from a's) while dissolving."""

    def __init__(self, a, b, blur=0.0):
        self.a, self.b, self.blur = a, b, blur
        self.H, self.inl = homography(a, b)
        self.Hi = np.linalg.inv(self.H)

    def at(self, t):
        I = np.eye(3)
        Ht = I + (self.H - I) * t            # a's framing → b's, partway
        Ht /= Ht[2, 2]
        Hb = Ht @ self.Hi                     # b brought back to the partway framing
        wa = cv2.warpPerspective(self.a, Ht, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.warpPerspective(self.b, Hb, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        s = smooth(t)
        out = (1 - s) * wa.astype(np.float32) + s * wb.astype(np.float32)
        if self.blur:
            out = zoom_blur(out, 1.0, 1 + self.blur * np.sin(np.pi * t))
        return out


def zoom(f, s):
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s)
    return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def zoom_blur(f, s0, s1, n=7):
    if abs(s1 - s0) < 1e-4:
        return zoom(f, s0).astype(np.float32) if abs(s0 - 1) > 1e-4 else f.astype(np.float32)
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(n):
        acc += zoom(f, s0 + (s1 - s0) * i / (n - 1)).astype(np.float32)
    return acc / n


class Push:
    """a and b don't share a view (through a door): keep pushing into a, cross quickly into b (which is
    itself still arriving, scaled up from a little smaller), a light zoom blur peaking at the crossing."""

    def __init__(self, a, b, cross=0.3, blur=0.04):
        self.a, self.b, self.cross, self.blur = a, b, cross, blur

    def at(self, t):
        c0 = 0.5 - self.cross / 2
        s = smooth(min(1.0, max(0.0, (t - c0) / self.cross)))
        za = 1 + 0.20 * t
        zb = 0.92 + 0.08 * t
        bl = self.blur * np.sin(np.pi * t)
        fa = zoom_blur(self.a, za, za * (1 + bl)) if s < 1 else None
        fb = zoom_blur(self.b, zb, zb * (1 + bl)) if s > 0 else None
        if fa is None:
            return fb
        if fb is None:
            return fa
        return (1 - s) * fa + s * fb


def main(preview=False):
    os.makedirs(os.path.join(OUT, 'frames'), exist_ok=True)
    clips = {k: load(k) for k in CLIPS}

    # grade clip 1 to clip 2 (measured where they meet), full strength throughout
    src = lab_stats(clips[1][-1]); dst = lab_stats(clips[2][CLIPS[2]['start']])
    clips[1] = [lab_transfer(f, src, dst) for f in clips[1]]

    # nodes: the source frames in order; edges between them, with a kind and a length
    nodes, edges = [], []   # edges[i] joins nodes[i] → nodes[i+1]: dict(kind, d, clip)
    for k in CLIPS:
        fr = clips[k]
        idx = list(range(CLIPS[k]['start'], len(fr)))
        # drop duplicated frames (a near-zero step between two moving ones)
        d = [flow_mag(fr[i], fr[j]) for i, j in zip(idx, idx[1:])]
        skip = set()
        for (kc, a), (_, _, b, _) in CUTS.items():
            if kc == k:
                skip |= set(range(a + 1, b))
        keep = [idx[0]]
        for e, j in enumerate(idx[1:]):
            if j in skip:
                continue
            local = np.median(d[max(0, e - 3):e + 4])
            if d[e] < 0.25 * local and local > 0.6 and j != idx[-1]:
                continue
            keep.append(j)
        if k > 1:
            kind = 'align' if k == 2 else 'flow'
            edges.append(dict(kind=kind, clip=k, join=True))
        for e, j in enumerate(keep):
            nodes.append((k, j))
            if e + 1 < len(keep):
                nxt = keep[e + 1]
                cut = CUTS.get((k, j))
                if cut and cut[2] != nxt:
                    raise SystemExit(f'cut {k},{j} → {cut[2]} but next kept frame is {nxt}')
                edges.append(dict(kind=cut[0] if cut else 'flow', clip=k, join=False))
        print(f'clip {k}: {len(keep)} of {len(idx)} frames kept', flush=True)

    # lengths: flow distance per edge
    for i, e in enumerate(edges):
        (ka, ia), (kb, ib) = nodes[i], nodes[i + 1]
        e['d'] = flow_mag(clips[ka][ia], clips[kb][ib]) if e['kind'] == 'flow' else 0.0

    # perceived length: each clip's flow spread over its n output frames; jumps get fixed lengths
    w = np.zeros(len(edges))
    for k in CLIPS:
        ids = [i for i, e in enumerate(edges) if e['clip'] == k and e['kind'] == 'flow']
        tot = sum(edges[i]['d'] for i in ids if not edges[i].get('join'))
        for i in ids:   # the step into a clip from the last one counts at the new clip's rate
            w[i] = CLIPS[k]['n'] / max(tot, 1e-6)
    # the multiplier smoothed across the joins so the speed doesn't step
    flowi = [i for i, e in enumerate(edges) if e['kind'] == 'flow' and w[i] > 0]
    ws = np.array([w[i] for i in flowi])
    lw = np.log(ws)
    k_ = np.exp(-0.5 * (np.arange(-40, 41) / 14.0) ** 2); k_ /= k_.sum()
    lw = np.convolve(np.pad(lw, 40, mode='edge'), k_, mode='valid')
    for i, v in zip(flowi, np.exp(lw)):
        w[i] = v
    length = np.zeros(len(edges))
    for i, e in enumerate(edges):
        if e['kind'] == 'flow':
            length[i] = e['d'] * w[i]
        elif e.get('join'):
            length[i] = JOIN12[1]
        else:
            length[i] = CUTS[(e['clip'], nodes[i][1])][1]
    cum = np.concatenate([[0], np.cumsum(length)])
    total = cum[-1]
    nout = int(round(total))
    print(f'{len(nodes)} source frames, {nout} output frames + {END_HOLD} held', flush=True)
    json.dump(dict(lengths=length.tolist(), kinds=[e['kind'] for e in edges], nodes=nodes), open(os.path.join(OUT, 'timing.json'), 'w'))

    cache = {}

    def bridge(i):
        if i in cache:
            return cache[i]
        if len(cache) > 2:
            cache.clear()
        (ka, ia), (kb, ib) = nodes[i], nodes[i + 1]
        a, b = clips[ka][ia], clips[kb][ib]
        kind = edges[i]['kind']
        obj = (Pair(a, b) if kind == 'flow' else Align(a, b) if kind == 'align'
               else Align(a, b, blur=0.02) if kind == 'alignpush'
               else Push(a, b, cross=CUTS[(ka, ia)][3]))
        if kind in ('align', 'alignpush'):
            print(f'  align {nodes[i]}→{nodes[i+1]}: {obj.inl} inliers', flush=True)
        cache[i] = obj
        return obj

    def sample(x):
        x = min(max(x, 0), total - 1e-6)
        i = int(np.searchsorted(cum, x, side='right') - 1)
        i = min(i, len(edges) - 1)
        t = (x - cum[i]) / max(length[i], 1e-9)
        return bridge(i).at(float(t))

    step = total / max(nout - 1, 1)
    n = 0
    for j in range(nout):
        x = j * step
        acc = np.zeros((H, W, 3), np.float32)
        for s in range(SUBS):
            off = (s / (SUBS - 1) - 0.5) * SHUTTER * step if SUBS > 1 else 0
            acc += sample(x + off)
        img = np.clip(acc / SUBS + 0.5, 0, 255).astype(np.uint8)
        cv2.imwrite(os.path.join(OUT, 'frames', f'{n:04d}.png'), img)
        n += 1
        if preview and j > 40:
            break
        if j % 25 == 0:
            print(f'frame {j}/{nout}', flush=True)
    last = img
    for _ in range(END_HOLD):
        cv2.imwrite(os.path.join(OUT, 'frames', f'{n:04d}.png'), last)
        n += 1
    print(f'wrote {n} frames', flush=True)


if __name__ == '__main__':
    main('--preview' in sys.argv)
