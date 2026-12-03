'use client';

import { useEffect, useRef } from 'react';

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
  for (let y = 0; y < H; y++) {
    const dy = Math.abs(y + 0.5 - cy);
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x + 0.5 - cx);
      let warm = 0, cool = 0; // light near white, and the cooler light further out
      if (kind === 'star') {
        const r = Math.hypot(dx, dy) / k;
        warm = 4 * Math.exp(-((r / 3.2) ** 2)) + 0.9 * Math.exp(-r / 7);
        cool = 0.35 / (1 + (r / 22) ** 2) ** 1.4;
      } else {
        const u = dx / (W * 0.5); // 0 at the centre … 1 at the window's side
        const t = (0.7 + 2.6 * Math.exp(-u * 7)) * k; // the core's half-thickness, in px
        warm = 2.2 * Math.exp(-u * 3.4) * Math.exp(-((dy / t) ** 2));
        cool = 0.5 * Math.exp(-u * 2.6) * Math.exp(-dy / ((5 + 16 * Math.exp(-u * 5)) * k))
          + 0.17 * Math.exp(-2.4 * (dx / (W * 0.42) + dy / (H * 0.3)));
      }
      const i = (y * W + x) * 4;
      // the film curve per channel; the cool light a touch blue
      d[i] = 255 * (1 - Math.exp(-(warm + cool * 0.86)));
      d[i + 1] = 255 * (1 - Math.exp(-(warm + cool * 0.93)));
      d[i + 2] = 255 * (1 - Math.exp(-(warm + cool * 1.08)));
      d[i + 3] = 255;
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
let SCALE = 1; // px the map's full range shifts, the bend's and the tear's (rollMap)
function barrel(W: number, H: number) {
  // the largest shift, either way: u (1 − u²) is largest at u = 1/√3; and room for the tear
  const scale = 2 * Math.ceil((K * 0.385) * Math.max(W, H) / 2 + ROLL_PX + 4);
  const c1 = document.createElement('canvas');
  c1.width = W; c1.height = H;
  const x1 = c1.getContext('2d')!;
  const m1 = x1.createImageData(W, H);
  const q = (d: number) => Math.max(0, Math.min(255, Math.round(255 * (0.5 + d / scale))));
  for (let y = 0; y < H; y++) {
    const v = ((y + 0.5) / H) * 2 - 1;
    for (let x = 0; x < W; x++) {
      const u = ((x + 0.5) / W) * 2 - 1;
      const f = -K * (1 - u * u) * (1 - v * v); // how far toward the middle to take it from
      const dx = u * f * (W / 2), dy = v * f * (H / 2); // in window px
      const i = (y * W + x) * 4;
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
function rollMap(c: HTMLCanvasElement) {
  const x = c.getContext('2d')!, n = c.height, w = c.width, img = x.createImageData(w, n);
  const ragged = Math.random() * 0.5 + 0.5;
  for (let y = 0; y < n; y++) {
    const t = y / (n - 1);
    // rising to the band's darkest row (55% down, as its shade) and falling away after
    const env = Math.sin((Math.PI / 2) * (t < 0.55 ? t / 0.55 : (1 - t) / 0.45)) ** 1.5;
    const dx = env * ROLL_PX * (0.7 + 0.3 * Math.random()) + env * ragged * (Math.random() - 0.5) * 1.6;
    for (let col = 0; col < w; col++) {
      const ease = Math.min(1, col / 2); // 0 at the left side, whole by the third column
      const i = (y * w + col) * 4;
      // 128 none: added onto the bend's map less 128 (the filter's composite), in its scale
      img.data[i] = Math.round(128 - (255 * dx * ease) / SCALE);
      img.data[i + 1] = 128; img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

export default function Cd5Tv() {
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
      SCALE = m.scale;
      // the filter's region and the map: the window
      for (const el of [fe, fe.parentElement!]) for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) el.setAttribute(k, v);
      fe.setAttribute('href', m.map);
      mapDisp.current!.setAttribute('scale', `${m.scale}`);
      rollImg.current!.setAttribute('width', `${W}`);
      rollImg.current!.setAttribute('height', `${Math.round(H * ROLL)}`);
      gc.width = Math.ceil(window.innerWidth / 2.5);
      gc.height = Math.ceil(window.innerHeight / 2.5);
      gImg = g.createImageData(gc.width, gc.height);
      px = new Uint32Array(gImg.data.buffer);
    };
    size();
    window.addEventListener('resize', size);
    const b = band.current!.getContext('2d')!;
    const bW = band.current!.width, bH = band.current!.height;
    const bImg = b.createImageData(bW, bH);

    const drawGrain = () => {
      for (let i = 0; i < px.length; i++) {
        const v = (205 + Math.random() * 50) | 0; // light specks: the page stays white (2026-12-03)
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
        const density = Math.pow(depth, 2.2) * (0.55 + 0.25 * Math.sin(t / 900 + y * 0.35));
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
      drawGrain();
      drawBand(0);
      return () => {
        window.removeEventListener('resize', size);
        delete root.dataset.tv;
        delete root.dataset.tvStill;
      };
    }

    // the band rolling down, and its tear with it: only once the picture is up
    const rc = document.createElement('canvas');
    rc.width = ROLL_COLS; rc.height = 96;
    const rEl = roll.current!, rImg = rollImg.current!;
    let t0 = -1;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      frame++;
      // the grain at film's pace and the band a little faster: each redraw refilters the bend
      if (frame % 5 === 0) drawGrain();
      if (frame % 4 === 0) drawBand(now);
      const H = window.innerHeight;
      if (!('tvUp' in root.dataset)) { rImg.setAttribute('y', `${-2 * H}`); return; }
      if (t0 < 0) t0 = now;
      const y = (-ROLL + ((now - t0) % ROLL_MS) / ROLL_MS * (1 + ROLL)) * H;
      rEl.style.transform = `translateY(${y.toFixed(1)}px)`;
      rImg.setAttribute('y', y.toFixed(1));
      if (frame % 6 === 0) rImg.setAttribute('href', rollMap(rc));
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      delete root.dataset.tv;
    };
  }, []);

  return (
    <>
    <div className="tv" aria-hidden="true">
      <div className="tv-screen">
        <canvas ref={grain} className="tv-grain" />
        <div className="tv-lines" />
        <div ref={roll} className="tv-roll" />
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
          <feFlood floodColor="rgb(128,128,128)" result="flat" />
          <feImage ref={rollImg} preserveAspectRatio="none" x="0" y="-9999" width="1" height="1" result="rollRows" />
          <feMerge result="rollMap"><feMergeNode in="flat" /><feMergeNode in="rollRows" /></feMerge>
          <feComposite in="map" in2="rollMap" operator="arithmetic" k1="0" k2="1" k3="1" k4="-0.502" result="both" />
          <feDisplacementMap ref={mapDisp} in="SourceGraphic" in2="both" xChannelSelector="R" yChannelSelector="G" result="rolled" />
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
