'use client';

import { useEffect } from 'react';

/* Scroll progress for the page's scrubbed effects (cd3.css). Each element with data-p="a b" gets --p,
   0 → 1 as its top moves from a to b (fractions of the screen's height from the top), clamped; and with
   data-r="a b" a second one, --r, the same way. CSS does the rest (the words filling from grey to ink, the
   film opening). Lenis drives the real window scroll, so the scroll event is enough; one read and one
   write per element a frame, only while scrolling. Not for reduced motion: then --p stays at its rest (1). */
export default function Cd3Scroll() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('cd-js')) return;
    const parse = (v?: string) => (v ? v.split(' ').map(Number) as [number, number] : null);
    const items = [...document.querySelectorAll<HTMLElement>('.cd3 [data-p], .cd3 [data-r]')].map((el) => ({
      el, p: parse(el.dataset.p), r: parse(el.dataset.r),
      // a line set on a screen of its own (/exp/cd-5, .cd3-c5): measured by its words, not its screen
      box: (el.matches('.cd3-c5 :is(.cd3-step, .cd3-beat)') && el.firstElementChild as HTMLElement) || el,
    }));
    let raf = 0;
    const prog = (top: number, h: number, [a, b]: [number, number]) =>
      Math.min(1, Math.max(0, (top - a * h) / (b * h - a * h)));
    /* every top read first, then every write, and a value written only when it changed (2026-12-08, the
       user: cd-5 lagging): read after write made the browser lay the whole page out again for each
       element, ~260ms a frame on cd-5 */
    // against the inline style itself (Cd3Stage removes some of these): reading it costs no layout
    const set = (el: HTMLElement, k: '--p' | '--r', v: string) => {
      if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v);
    };
    const tick = () => {
      raf = 0;
      const h = window.innerHeight;
      const staged = document.documentElement.classList.contains('cd3-staged');
      const live = items.filter(({ el }) => !(staged && el.closest('.cd3-reel-head'))); // the claim's ink is the stage's (Cd3Stage)
      const tops = live.map(({ box }) => box.getBoundingClientRect().top);
      live.forEach(({ el, p, r }, i) => {
        if (p) set(el, '--p', prog(tops[i], h, p).toFixed(4));
        if (r) set(el, '--r', prog(tops[i], h, r).toFixed(4));
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
