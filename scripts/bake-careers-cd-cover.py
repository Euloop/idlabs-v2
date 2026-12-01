# Bakes the Creative Director page's cover (2026-12-01): the team meeting at a whiteboard (as bake-careers-meeting.py),
# from the cover's top rule to its bottom one. The plate is 6:1, wider than any cover (phones ~2:1, laptops ~5:1), so the
# cover-fit only ever crops its white sides and the photo always fills the height; only the sides fade.
#   python3 scripts/bake-careers-cd-cover.py <dir with meeting.png> public/assets/careers/covers
import sys, os, cv2, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 3600, 600
g = cv2.imread(os.path.join(SRC, 'meeting.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
g = np.clip((cv2.GaussianBlur(g, (0, 0), 0.6) - 0.04) / 0.76, 0, 1)
g = g[round(g.shape[0] * 0.02):round(g.shape[0] * 0.92)]  # down to the table: below it the papers would leave the bottom blank
t = cv2.resize(g, (round(g.shape[1] * H / g.shape[0]), H), interpolation=cv2.INTER_CUBIC)
x = np.arange(t.shape[1]) / (t.shape[1] - 1)
r = np.clip(np.minimum(x, 1 - x) / 0.06, 0, 1); r = r * r * (3 - 2 * r)
c = np.ones((H, W), np.float32); x0 = (W - t.shape[1]) // 2
c[:, x0:x0 + t.shape[1]] = 1 - (1 - t) * r[None, :]
cv2.imwrite(os.path.join(OUT, 'cd-meeting.png'), (np.clip(c, 0, 1) * 255).round().astype(np.uint8))
