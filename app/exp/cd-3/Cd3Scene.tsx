'use client';

import { useEffect, useRef } from 'react';
import ScrubVideo from '../cd/ScrubVideo';

/* A 3D scene of the creative process (the office, the whiteboard room, the film set): made by the team as
   a video, played on the page by the scroll, never on its own (2026-12-02). With the video's frames
   (`frames`: a folder of WebPs as public/assets/cd/akai-seq, made from the video with ffmpeg) it is
   /exp/cd's ScrubVideo: pinned, the frame growing to the whole screen, the scroll moving it frame by
   frame. Until the video lands, a placeholder that moves the same way — the pin, the growth, and a
   counter and bar standing in for the frames, so the scroll's length and feel can be judged now. */

const ZOOM = 0.3; // as ScrubVideo: share of the pinned scroll spent growing to full screen
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

type Props = {
  label: string; // what the scene shows (the copy doc's note), for the placeholder and screen readers
  name: string; // "Scene 1" …
  frames?: { dir: string; count: number; poster: string };
};

export default function Cd3Scene({ label, name, frames }: Props) {
  if (frames) return <div className="cd3-scene-video"><ScrubVideo dir={frames.dir} count={frames.count} poster={frames.poster} label={label} /></div>;
  return <Placeholder label={label} name={name} />;
}

function Placeholder({ label, name }: { label: string; name: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { w.dataset.static = ''; return; }
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = w.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp(-r.top / (r.height - vh));
      w.style.setProperty('--z', ease(clamp(p / ZOOM)).toFixed(4));
      w.style.setProperty('--s', p.toFixed(4));
      if (time.current) time.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="cd-scrub cd3-scene-video" ref={wrap}>
      <div className="cd-stage">
        <div className="cd-frame cd3-ph" role="img" aria-label={label}>
          <p className="cd3-ph-name">{name} · video to come · scrubbed by the scroll</p>
          <p className="cd3-ph-note">{label}</p>
          <p className="cd3-ph-time"><span ref={time}>000%</span></p>
          <span className="cd3-ph-bar" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
