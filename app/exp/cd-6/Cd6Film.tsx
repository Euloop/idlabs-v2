'use client';

import { useEffect, useRef } from 'react';

/* The old film over /exp/cd-3 (cd-6), after cinecasero.uy (the user's reference, 2026-12-03), drawn
   here rather than taken from it. Two fixed layers, never taking the pointer:
   - the grain: a tile of noise made once at load, many times the window's size, jumping to a new place
     ten times every 6 seconds (cd6.css .film-grain), as the reference's;
   - the dirt (.film-dust, a canvas the window's size), redrawn at film's pace (FPS), every frame new as
     a projected print's is: specks of dust, mostly dark (a positive print shows dirt dark; on cd-3's
     white) and some light (for its dark parts); now and then a bigger fleck; hairs, faint and soft, their
     tone uneven and fading at the ends (drawHair), that catch in the gate and stay a few frames,
     shifting a little; and now and then a fine vertical scratch
     running the whole height, drifting, for a stretch of frames.
   Reduced motion: one frame of dirt and the grain, standing still. */

const FPS = 12;

type Hair = { pts: [number, number][]; life: number; dark: boolean; w: number };
type Scratch = { x: number; life: number; a: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function hairAt(W: number, H: number, k: number): Hair {
  // a thread: short steps whose heading wanders, now smooth, now kinking, as a real fibre lies
  let x = rand(0, W), y = rand(0, H), t = rand(0, Math.PI * 2), turn = rand(-0.12, 0.12);
  const n = Math.round(rand(18, 60)), step = rand(1.2, 2.2) * k;
  const pts: [number, number][] = [[x, y]];
  for (let i = 0; i < n; i++) {
    turn = turn * 0.9 + rand(-0.09, 0.09);
    if (Math.random() < 0.03) turn += rand(-0.5, 0.5); // a kink
    t += turn;
    x += Math.cos(t) * step + rand(-0.25, 0.25);
    y += Math.sin(t) * step + rand(-0.25, 0.25);
    pts.push([x, y]);
  }
  return { pts, life: Math.round(rand(3, 14)), dark: Math.random() < 0.8, w: rand(0.45, 0.85) * k };
}

/* a hair drawn as a print shows one: barely there, soft, its tone uneven along it and fading out at
   both ends (2026-12-03: the user found the even, solid line fake) */
function drawHair(ctx: CanvasRenderingContext2D, h: Hair, dx: number, dy: number) {
  const n = h.pts.length - 1;
  const base = h.dark ? rand(0.1, 0.2) : rand(0.25, 0.4);
  const rgb = h.dark ? '28, 28, 28' : '255, 255, 255';
  ctx.filter = 'blur(0.35px)';
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = base * Math.sin(Math.PI * t) ** 0.6 * rand(0.55, 1); // fading at the ends, uneven along
    const [x0, y0] = h.pts[i], [x1, y1] = h.pts[i + 1];
    ctx.strokeStyle = `rgba(${rgb}, ${a})`;
    ctx.lineWidth = h.w * rand(0.75, 1.15);
    ctx.beginPath();
    ctx.moveTo(x0 + dx, y0 + dy);
    ctx.lineTo(x1 + dx, y1 + dy);
    ctx.stroke();
  }
  ctx.filter = 'none';
}

export default function Cd6Film() {
  const grain = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // the grain tile: grey noise, light and dark about the middle, its alpha its strength
    const tile = document.createElement('canvas');
    tile.width = tile.height = 256;
    const tc = tile.getContext('2d')!;
    const img = tc.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    tc.putImageData(img, 0, 0);
    grain.current!.style.backgroundImage = `url(${tile.toDataURL()})`;

    const c = dust.current!;
    const ctx = c.getContext('2d')!;
    let W = 0, H = 0, k = 1;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight; k = Math.max(0.7, Math.min(W / 1440, 1.4));
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener('resize', size);

    let hairs: Hair[] = [];
    let scratch: Scratch | null = null;

    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      // specks: a fresh scatter every frame
      const n = Math.round(rand(14, 40) * (W * H) / (1440 * 900));
      for (let i = 0; i < n; i++) {
        const dark = Math.random() < 0.78;
        const r = (Math.random() < 0.9 ? rand(0.4, 1.3) : rand(1.3, 2.6)) * k;
        ctx.fillStyle = dark ? `rgba(28, 28, 28, ${rand(0.25, 0.6)})` : `rgba(255, 255, 255, ${rand(0.5, 0.9)})`;
        ctx.beginPath();
        // a speck is rarely round: a squashed, turned ellipse
        ctx.ellipse(rand(0, W), rand(0, H), r, r * rand(0.5, 1), rand(0, Math.PI), 0, Math.PI * 2);
        ctx.fill();
      }
      // now and then a bigger fleck, ragged
      if (Math.random() < 0.08) {
        const x = rand(0, W), y = rand(0, H), r = rand(3, 7) * k;
        ctx.fillStyle = `rgba(28, 28, 28, ${rand(0.3, 0.55)})`;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
          const rr = r * rand(0.55, 1.1);
          ctx[a === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx.fill();
      }
      // hairs: caught in the gate a few frames, shifting slightly as the film runs
      hairs = hairs.filter((h) => --h.life > 0);
      if (hairs.length < 3 && Math.random() < 0.12) hairs.push(hairAt(W, H, k));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const h of hairs) drawHair(ctx, h, rand(-0.8, 0.8), rand(-0.8, 0.8));
      // a fine vertical scratch for a stretch of frames, drifting, fading in and out along its length
      if (!scratch && Math.random() < 0.025) scratch = { x: rand(0.08, 0.92) * W, life: Math.round(rand(8, 30)), a: rand(0.05, 0.12) };
      if (scratch) {
        scratch.x += rand(-1.2, 1.2);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        const a = scratch.a * rand(0.6, 1);
        g.addColorStop(0, `rgba(28, 28, 28, 0)`);
        g.addColorStop(rand(0.1, 0.4), `rgba(28, 28, 28, ${a})`);
        g.addColorStop(rand(0.6, 0.9), `rgba(28, 28, 28, ${a * 0.6})`);
        g.addColorStop(1, `rgba(28, 28, 28, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(scratch.x, 0, Math.max(0.6, 0.7 * k), H);
        if (--scratch.life <= 0) scratch = null;
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame();
      return () => window.removeEventListener('resize', size);
    }

    let raf = 0, last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if ('tvOff' in document.documentElement.dataset) return; // the set switched off (cd-7, Cd5Switch)
      if (now - last < 1000 / FPS) return;
      last = now;
      frame();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <div className="film" aria-hidden="true">
      <div ref={grain} className="film-grain" />
      <canvas ref={dust} className="film-dust" />
    </div>
  );
}
