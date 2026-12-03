'use client';

import { useEffect } from 'react';
import { block, clamp, clear, clearPart, wave } from './Cd3Stage';

/* /exp/cd-5's process lines (.cd3-c5): the page scrolls as ever, and each line, rising into the middle
   of the screen, holds there a moment (sticky, cd3.css) and goes on up (2026-12-03, the user). As it
   comes up its words rise in one after another and it sharpens; as it goes on up they lift out and
   fade (Cd3Stage's wave and block, a lighter blur than the top's). Drawn from where the line's box
   actually is. Not for reduced motion. */
const IN0 = 0.62, IN1 = 0.04; // screens below the middle: the line starts coming in, and is in
const OUT0 = 0.04, OUT1 = 0.5; // screens above it: starts going, and is gone
const BLUR = 3; // px at most

export default function Cd3Beats() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('cd-js')) return;
    const items = [...document.querySelectorAll<HTMLElement>('.cd3-c5 :is(.cd3-step, .cd3-beat)')].map((el) => {
      const box = el.querySelector<HTMLElement>('.cd3-in')!;
      return { el, box, parts: [...box.querySelectorAll<HTMLElement>('.cd-w')] };
    });
    let raf = 0;
    const draw = () => {
      raf = 0;
      const H = window.innerHeight;
      for (const { el, box, parts } of items) {
        // the box is the screen's height and held at its top while stuck: its top, in screens, is how
        // far its middle is from the screen's
        const r = el.getBoundingClientRect();
        const top = Math.min(Math.max(r.top, 0), r.bottom - H); // where the sticky box sits
        const c = top / H;
        if (c > 1 || c < -1) { if (box.style.opacity !== '0') box.style.opacity = '0'; continue; }
        const e = clamp((IN0 - c) / (IN0 - IN1)), x = clamp((-c - OUT0) / (OUT1 - OUT0));
        block(box, e, x, 0, BLUR);
        if (e <= 0 || x >= 1) continue;
        wave(parts, e, x);
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      for (const { box, parts } of items) { clear(box); box.removeAttribute('data-moving'); parts.forEach(clearPart); }
    };
  }, []);
  return null;
}
