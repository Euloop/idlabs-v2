# Bakes the stills of two /careers role cards (2026-12-01): one frame of the card's clip, already a tone map, cropped
# about its middle by the zoom the card showed it at. Frame and zoom are matched to a screenshot of the page.
#   python3 scripts/bake-careers-stills.py
import cv2
D = 'public/assets/careers/clips/cards/'
for src, out, frame, zoom in (('cd-crew', 'cd-crew-still', 100, 1.2), ('hog-graph-fine', 'hog-graph-still', 38, 1.06)):
    v = cv2.VideoCapture(f'{D}{src}.webm')
    for _ in range(frame + 1): ok, im = v.read(); assert ok  # read in order: seeking a webm is not frame-exact
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); h, w = g.shape
    ch, cw = round(h / zoom), round(w / zoom); y, x = (h - ch) // 2, (w - cw) // 2
    cv2.imwrite(f'{D}{out}.png', g[y:y + ch, x:x + cw])

# Thinker-Writer: its page's cover (vitruvian-tw.png, 3:1), the circle and figure whole on the card's 4:5 with a margin
# for the small card's 3:4 crop; at about the small card's size, as the dither samples without mipmaps and drops thin lines
import numpy as np
g = cv2.imread('public/assets/careers/covers/vitruvian-tw.png', 0)
g = g[:, 600:1200]  # the drawing, in the cover's middle
W, H, SIDE = 320, 400, 290
g = cv2.erode(g, np.ones((2, 2), np.uint8))  # the lines a little heavier, to hold at this size
t = cv2.resize(g, (SIDE, SIDE), interpolation=cv2.INTER_AREA)
# only the circle and the square kept: the handwriting and specks around them are noise at this size
yy, xx = np.mgrid[0:SIDE, 0:SIDE]
keep = (np.hypot(xx - 144, yy - 138) < 144) | ((xx > 23) & (xx < 265) & (yy > 43) & (yy < 279))
t = np.where(keep, t, 255).astype(np.uint8)
c = np.full((H, W), 255, np.uint8)
c[(H - SIDE) // 2:(H + SIDE) // 2, (W - SIDE) // 2:(W + SIDE) // 2] = t
cv2.imwrite(D + 'tw-vitruvian.png', c)
