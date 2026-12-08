'use client';

import { useEffect, useRef } from 'react';
import { level } from './hiss';

/* The old TV over /exp/cd-3 (cd-5). One fixed layer, never taking the pointer:
   - the screen: the whole window, no bezel or rounded corners (the user wants it full screen,
     2026-12-03), bulging: the picture bent through a barrel map (barrel(), .tv-bulge), no shading;
   - the tube: scanlines, a slow roll bar, and grain (a canvas of noise at a third of the window's
     pixels, redrawn every other frame, multiplied in); no flicker (the user didn't like it, 2026-12-03);
   - the tape: the tracking band crawling along the screen's foot, colour speckles in it, as the
     reference's;
   - at load, the light of the set switching on (the point and the streak, drawn by flare(), moved by cd5.css .tv-on); the
     picture itself coming up out of the streak is Cd5Page's.
   No OSD (PLAY, VCR TAPE, VOLUME …): the user took it off, 2026-12-03.
   Reduced motion: the screen and the scanlines standing still; no grain, roll or switching on. The
   fringe on the page's type is cd5.css's (html[data-tv]). */

/* The light of the set switching on, drawn once at load (2026-12-03: CSS gradients looked fake to the
   user — an even hairline, a small crisp dot). As a lens records a point of light: every part falls
   off exponentially from the centre, and the sum goes through a film-like curve (1 - e^-x), so the
   hot middle blows out softly instead of clipping. At half the window's pixels (it is all glow).
   - 'star': the point, a blown-out core and a wide soft bloom round it;
   - 'streak': the anamorphic streak, thickest and hottest at the centre, thinning and dying away
     toward the sides, in a soft haze; and the faint diamond of light round it, as the reference. */
function flare(c: HTMLCanvasElement, kind: 'star' | 'streak') {
  const W = (c.width = Math.ceil(window.innerWidth / 2));
  const H = (c.height = Math.ceil(window.innerHeight / 2));
  const k = Math.min(W / 720, 1.4); // the flare's size with the window (720: half of a 1440 screen)
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const cx = W / 2, cy = H / 2;
  /* symmetric both ways: one quarter worked out and mirrored into the other three, and what depends on
     the column alone worked out once a column (2026-12-08: the two flares took ~350ms at load) */
  const QW = Math.ceil(W / 2), QH = Math.ceil(H / 2);
  const cols = Array.from({ length: QW }, (_, x) => {
    const dx = Math.abs(x + 0.5 - cx), u = dx / (W * 0.5); // u: 0 at the centre … 1 at the window's side
    return {
      dx,
      t: (0.7 + 2.6 * Math.exp(-u * 7)) * k, // the core's half-thickness, in px
      a: 2.2 * Math.exp(-u * 3.4),
      b: 0.5 * Math.exp(-u * 2.6),
      c: (5 + 16 * Math.exp(-u * 5)) * k,
      e: Math.exp(-2.4 * (dx / (W * 0.42))),
    };
  });
  for (let y = 0; y < QH; y++) {
    const dy = Math.abs(y + 0.5 - cy);
    const ey = Math.exp(-2.4 * (dy / (H * 0.3)));
    for (let x = 0; x < QW; x++) {
      const col = cols[x];
      let warm = 0, cool = 0; // light near white, and the cooler light further out
      if (kind === 'star') {
        const r = Math.hypot(col.dx, dy) / k;
        warm = 4 * Math.exp(-((r / 3.2) ** 2)) + 0.9 * Math.exp(-r / 7);
        cool = 0.35 / (1 + (r / 22) ** 2) ** 1.4;
      } else {
        warm = col.a * Math.exp(-((dy / col.t) ** 2));
        cool = col.b * Math.exp(-dy / col.c) + 0.17 * col.e * ey;
      }
      // the film curve per channel; the cool light a touch blue
      const R = 255 * (1 - Math.exp(-(warm + cool * 0.86)));
      const G = 255 * (1 - Math.exp(-(warm + cool * 0.93)));
      const B = 255 * (1 - Math.exp(-(warm + cool * 1.08)));
      const y2 = H - 1 - y, x2 = W - 1 - x;
      for (const i of [(y * W + x) * 4, (y * W + x2) * 4, (y2 * W + x) * 4, (y2 * W + x2) * 4]) {
        d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

/* The bulge (2026-12-03: the user wants the picture actually bulging, not shaded): a real barrel
   distortion of everything under the set, as a tube's convex glass gives. A fixed layer the window's
   size over the page samples what is behind it (backdrop-filter) through an SVG displacement map, so
   the page itself is untouched (its fixed and pinned parts work as ever) and only what shows is bent.
   For each point of the screen, the picture is taken from nearer the middle: p (1 − K g), g =
   (1 − u²)(1 − v²) (u, v −1…1 across the window), so the middle swells and straight lines bow out,
   most midway, while the screen's own edges stay put: nothing is cut off there, the picture only
   crowded toward them (2026-12-03: stronger, the user not seeing it at the first strength). The map: red the sideways shift, green the
   vertical, 0.5 none (barrel()). One pass for the bend and the rolling band's tear together, the
   band's rows added onto the bend's map (2026-12-03: the page lagged with three).
   Chrome and Edge bend it; Safari and Firefox ignore a filter there and show the page flat. */
/* the bulge: the middle of the picture magnified 1 / (1 − K). ?k= in the address tries another
   (0–0.4), to compare (2026-12-03) */
const K0 = 0.11;
let K = K0;
/* The map at the window's full size. An 8-bit map steps the shift in jumps of scale / 255 px, about a
   quarter of a pixel at this strength, which the tube's softness (the blur after) hides. */
const MAP_RES = 4;
function barrel(W: number, H: number) {
  // the largest shift, either way: u (1 − u²) is largest at u = 1/√3; and room for the tear
  const scale = 2 * Math.ceil((K * 0.385) * Math.max(W, H) / 2 + 4);
  /* at a quarter of the window's size, stretched over it by the filter (feImage, preserveAspectRatio
     none): the map is a smooth curve, so nothing is lost, and it is 16 times less work and a far smaller
     image (2026-12-08: at full size it took ~240ms at load and a 600KB PNG) */
  const MW = Math.ceil(W / MAP_RES), MH = Math.ceil(H / MAP_RES);
  const c1 = document.createElement('canvas');
  c1.width = MW; c1.height = MH;
  const x1 = c1.getContext('2d')!;
  const m1 = x1.createImageData(MW, MH);
  const q = (d: number) => Math.max(0, Math.min(255, Math.round(255 * (0.5 + d / scale))));
  for (let y = 0; y < MH; y++) {
    const v = ((y + 0.5) / MH) * 2 - 1;
    for (let x = 0; x < MW; x++) {
      const u = ((x + 0.5) / MW) * 2 - 1;
      const f = -K * (1 - u * u) * (1 - v * v); // how far toward the middle to take it from
      const dx = u * f * (W / 2), dy = v * f * (H / 2); // in window px
      const i = (y * MW + x) * 4;
      const rx = q(dx), ry = q(dy);
      m1.data[i] = rx; m1.data[i + 1] = ry; m1.data[i + 2] = 128; m1.data[i + 3] = 255;
    }
  }
  x1.putImageData(m1, 0, 0);
  return { map: c1.toDataURL(), scale };
}

/* The rolling band's tear (2026-12-03: as an old set's, the picture pulled a little to the right as the
   band passes over it): a map of the band's rows, each row's sideways shift, most at the band's middle,
   ragged row to row, flickering. Each point takes the picture from its left (feDisplacementMap reads
   from p + shift), so the rows move right; the shift is eased in from the window's left side over its
   first 1/16, so nothing from beyond the window is pulled in there (the user saw the sides glitch).
   ROLL_COLS wide, stretched across the window. */
const ROLL = 0.22; // the band's height, of the window's (cd5.css .tv-roll)
const ROLL_PX = 5; // the most it pulls to the right, px
const ROLL_MS = 9000; // a pass, top to foot
const ROLL_COLS = 32;
/* Glitches (/exp/cd-7, 2026-12-03, the user): now and then, every few seconds, a thin strip of the picture
   torn hard to the right for a moment, at a random height, jittering while it lasts. */
const GLITCH_PX = 16; // the most a glitch pulls, px
const GLITCH_EVERY = 4500; // ms between glitches, on average
/* The tear's map is three windows tall, neutral (128: no shift) but for the band at its middle, so that
   wherever the band is put it covers the whole window: no edge of it ever shows (a displacement map's
   empty parts shift the picture). It is its own pass, after the bend, in its own scale (TEAR_SCALE):
   cheaper than adding it onto the bend's map, which cost the page most of its frames (2026-12-03). */
const TALL = 3; // windows
const TALL_ROWS = 768;
const TEAR_SCALE = 2 * (GLITCH_PX + 2);
// amp: px at most; frac: the band's share of the map's height
function rollMap(c: HTMLCanvasElement, amp: number, frac: number) {
  const x = c.getContext('2d')!, n = c.height, w = c.width, img = x.createImageData(w, n);
  img.data.fill(128);
  const rows = Math.max(2, Math.round(frac * n)), r0 = Math.round((n - rows) / 2);
  const ragged = Math.random() * 0.5 + 0.5;
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1);
    // rising to the band's darkest row (55% down, as its shade) and falling away after
    const env = Math.sin((Math.PI / 2) * (t < 0.55 ? t / 0.55 : (1 - t) / 0.45)) ** 1.5;
    const dx = env * amp * (0.7 + 0.3 * Math.random()) + env * ragged * (Math.random() - 0.5) * 1.6;
    for (let col = 0; col < w; col++) {
      const ease = Math.min(1, col / 2); // 0 at the left side, whole by the third column
      const i = ((r0 + k) * w + col) * 4;
      img.data[i] = Math.round(128 - (255 * dx * ease) / TEAR_SCALE);
    }
  }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

// tube={false}: without the tube's grain and scanlines (/exp/cd-7, whose picture is old film, Cd6Film,
// with its own grain); roll={false}: no band rolling down the picture (cd-7); glitch: now and then a
// strip torn hard aside (GLITCH_PX)
export default function Cd5Tv({ tube = true, roll: rolling = true, glitch = false }: { tube?: boolean; roll?: boolean; glitch?: boolean }) {
  const grain = useRef<HTMLCanvasElement>(null);
  const band = useRef<HTMLCanvasElement>(null);

  const mapImg = useRef<SVGFEImageElement>(null);
  const mapDisp = useRef<SVGFEDisplacementMapElement>(null);
  const star = useRef<HTMLCanvasElement>(null);
  const streak = useRef<HTMLCanvasElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const rollImg = useRef<SVGFEImageElement>(null);

  useEffect(() => {
    flare(star.current!, 'star');
    flare(streak.current!, 'streak');
    const root = document.documentElement;
    root.dataset.tv = '';
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) root.dataset.tvStill = '';

    let frame = 0;
    let raf = 0;

    // the grain at a third of the window's pixels, stretched over the screen: specks of 2–3px
    const gc = grain.current!;
    const g = gc.getContext('2d')!;
    let gImg = g.createImageData(1, 1);
    let px = new Uint32Array(gImg.data.buffer);
    const k = parseFloat(new URLSearchParams(location.search).get('k') ?? '');
    K = Number.isFinite(k) ? Math.min(0.4, Math.max(0, k)) : K0;
    const size = () => {
      // the bulge's map, for this window's size
      const W = window.innerWidth, H = window.innerHeight, m = barrel(W, H);
      const fe = mapImg.current!;
      // the filter's region and the map: the window
      for (const el of [fe, fe.parentElement!]) for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) el.setAttribute(k, v);
      fe.setAttribute('href', m.map);
      mapDisp.current!.setAttribute('scale', `${m.scale}`);
      rollImg.current!.setAttribute('width', `${W}`);
      rollImg.current!.setAttribute('height', `${TALL * H}`);
      gc.width = Math.ceil(window.innerWidth / 2.5);
      gc.height = Math.ceil(window.innerHeight / 2.5);
      gImg = g.createImageData(gc.width, gc.height);
      px = new Uint32Array(gImg.data.buffer);
    };
    size();
    // a new map only once the window has settled at a new size (2026-12-08: the scrollbar coming in
    // at load fired a resize, and the whole map was made again mid-load)
    let sized = `${window.innerWidth}x${window.innerHeight}`, rt = 0;
    const resized = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(() => {
        const now = `${window.innerWidth}x${window.innerHeight}`;
        if (now !== sized) { sized = now; size(); }
      }, 150);
    };
    window.addEventListener('resize', resized);
    const b = band.current!.getContext('2d')!;
    const bW = band.current!.width, bH = band.current!.height;
    const bImg = b.createImageData(bW, bH);

    // crack: how hard the hiss is crackling now (hiss.ts: 0 its usual, 1 its loudest crackles)
    let crack = 0;
    const drawGrain = () => {
      for (let i = 0; i < px.length; i++) {
        const v = (205 - 55 * crack + Math.random() * (50 + 55 * crack)) | 0; // light specks (the page stays white, 2026-12-03), darker ones on a crackle
        px[i] = 0xff000000 | (v << 16) | (v << 8) | v;
      }
      g.putImageData(gImg, 0, 0);
    };

    // the tracking band: dense at the foot, thinning upward; mostly grey specks, some red, some blue,
    // rows torn sideways now and then
    const drawBand = (t: number) => {
      const d = bImg.data;
      d.fill(0);
      for (let y = 0; y < bH; y++) {
        const depth = y / (bH - 1); // 0 top … 1 foot
        const density = Math.pow(depth, 2.2) * (0.55 + 0.25 * Math.sin(t / 900 + y * 0.35)) * (0.6 + 1.3 * crack);
        const tear = Math.random() < 0.04 ? (Math.random() * 40) | 0 : 0;
        for (let x = 0; x < bW; x++) {
          if (Math.random() > density) continue;
          const i = (y * bW + ((x + tear) % bW)) * 4;
          const r = Math.random();
          if (r < 0.14) { d[i] = 220; d[i + 1] = 60; d[i + 2] = 80; }
          else if (r < 0.3) { d[i] = 70; d[i + 1] = 90; d[i + 2] = 220; }
          else { const v = 60 + Math.random() * 90; d[i] = d[i + 1] = d[i + 2] = v; }
          d[i + 3] = 90 + Math.random() * 140 * depth;
        }
      }
      b.putImageData(bImg, 0, 0);
    };

    if (still) {
      if (tube) drawGrain();
      drawBand(0);
      return () => {
        window.removeEventListener('resize', resized); window.clearTimeout(rt);
        delete root.dataset.tv;
        delete root.dataset.tvStill;
      };
    }

    // the band rolling down, and its tear with it: only once the picture is up
    const rc = document.createElement('canvas');
    rc.width = ROLL_COLS; rc.height = TALL_ROWS;
    const rEl = roll.current!, rImg = rollImg.current!;
    // the band (centre and height, px) where the tear's map puts it; a new map when its height changes
    let at = NaN, mapH = 0, mapAmp = 0;
    const put = (centre: number, h: number, amp: number, fresh: boolean) => {
      const H = window.innerHeight;
      if (fresh || h !== mapH || amp !== mapAmp) { rImg.setAttribute('href', rollMap(rc, amp, h / (TALL * H))); mapH = h; mapAmp = amp; }
      if (centre !== at) { rImg.setAttribute('y', (centre - (TALL * H) / 2).toFixed(1)); at = centre; }
    };
    // a map from the start, the band above the window: the filter is dropped whole while an image is missing
    put(-0.4 * window.innerHeight, ROLL * window.innerHeight, ROLL_PX, true);
    let t0 = -1;
    let burst: { end: number; y: number; h: number; amp: number } | null = null;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if ('tvOff' in root.dataset) return; // switched off (Cd5Switch): nothing drawn
      frame++;
      /* the texture played to the base hiss (2026-12-04, the user: the look matched to the sound;
         hiss.ts): calm at its usual, on a crackle the grain darker and redrawn every other frame, its
         layer a shade stronger, and the tracking band busier */
      const lv = level(now);
      crack = Math.min(1, Math.max(0, (lv - 1.15) / 1.2));
      const busy = crack > 0.15;
      if (tube && frame % (busy ? 2 : 5) === 0) drawGrain();
      if (frame % (busy ? 2 : 4) === 0) drawBand(now);
      const op = (0.1 + 0.1 * crack).toFixed(2);
      if (gc.style.opacity !== op) gc.style.opacity = op;
      const H = window.innerHeight;
      const away = -0.4 * H; // the band's centre, above the window
      if (!('tvUp' in root.dataset)) { put(away, mapH, mapAmp, false); return; }
      if (t0 < 0) t0 = now;
      const y = (-ROLL + ((now - t0) % ROLL_MS) / ROLL_MS * (1 + ROLL)) * H;
      if (rolling) rEl.style.transform = `translateY(${y.toFixed(1)}px)`;
      // a glitch: the tear's map taken over by a thin strip, torn hard, jittering, for a moment
      const dt = last ? now - last : 0;
      last = now;
      // the loudest crackles: a thin strip torn for a moment, as the hiss spits
      if (!burst && lv >= 2.3 && Math.random() < 0.3) {
        burst = { end: now + 50 + Math.random() * 80, y: H * (0.05 + Math.random() * 0.9), h: Math.round(2 + Math.random() * 4), amp: 3 + Math.random() * 4 };
      }
      if (glitch && !burst && Math.random() < dt / GLITCH_EVERY) {
        burst = { end: now + 90 + Math.random() * 220, y: H * (0.05 + Math.random() * 0.9), h: Math.round(14 + Math.random() * 70), amp: GLITCH_PX * (0.5 + Math.random() * 0.5) };
      }
      if (burst) {
        if (now > burst.end) burst = null;
        else {
          put(burst.y + (Math.random() - 0.5) * 8, burst.h, burst.amp, frame % 2 === 0);
          return;
        }
      }
      // no band: the map left still, above the window, so nothing under the bend changes for it
      if (!rolling) { put(away, Math.round(ROLL * H), ROLL_PX, false); return; }
      put(y + (ROLL * H) / 2, Math.round(ROLL * H), ROLL_PX, frame % 6 === 0);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resized); window.clearTimeout(rt);
      delete root.dataset.tv;
    };
  }, [tube, rolling, glitch]);

  return (
    <>
    <div className="tv" aria-hidden="true">
      <div className="tv-screen">
        <canvas ref={grain} className="tv-grain" hidden={!tube} />
        <div className="tv-lines" hidden={!tube} />
        <div ref={roll} className="tv-roll" hidden={!rolling} />
        <div className="tv-vignette" />
        <canvas ref={band} className="tv-band" width={320} height={28} />
      </div>
      {/* switching on (cd5.css): the glow, the streak, the point of light */}
      <div className="tv-on">
        <canvas ref={streak} className="tv-on-streak" />
        <canvas ref={star} className="tv-on-star" />
      </div>
      {/* the bulge: everything under it seen through the barrel map (barrel()), last so the grain, the
          scanlines and the tracking band bend with the picture */}
      <svg className="tv-bulge-defs" width="0" height="0" aria-hidden="true">
        <filter id="tv-barrel" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage ref={mapImg} preserveAspectRatio="none" result="map" />
          {/* the rolling band's tear: no shift (grey) but where the band is (rollMap), added onto the bend */}
          <feDisplacementMap ref={mapDisp} in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="bent" />
          <feImage ref={rollImg} preserveAspectRatio="none" x="0" y="-9999" width="1" height="1" result="tearMap" />
          <feDisplacementMap in="bent" in2="tearMap" scale={TEAR_SCALE} xChannelSelector="R" yChannelSelector="G" result="rolled" />
          {/* the displacement takes whole pixels, so type steps where the shift crosses one; a tube's
              softness smooths the steps */}
          <feGaussianBlur in="rolled" stdDeviation="0.6" />
        </filter>
      </svg>
    </div>
    {/* outside the set's layer, at the top of the page: a backdrop-filter sees only what is behind it
        within its nearest stacking ancestor, and inside .tv that is the set alone */}
    <div className="tv-bulge" aria-hidden="true" />
    {/* the tube's rim, over the bulge so the band's tear never drags it (cd5.css) */}
    <div className="tv-edge" aria-hidden="true" />
    </>
  );
}
