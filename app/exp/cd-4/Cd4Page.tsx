'use client';

import { useEffect, useRef } from 'react';
import './cd4.css';

/* /exp/cd-4 (2026-12-02): Scene 1 of the Creative Director page — the office — as a storyboard for the
   team rendering it. The scene follows "Every launch begins with you and the founder going deep into the
   product" on /exp/cd-3 and plays there by the scroll (Cd3Scene): one continuous camera move, no cuts.

   Two parts. The rough cut: the five keyframes on a pinned stage, cross-fading and pushing in as you
   scroll, so the move can be felt at the length the page gives it (320vh, as Cd3Scene). Then the
   storyboard: each frame with where it falls in the scroll, the camera, and what is in it.

   The frames are Nano Banana Pro (Gemini) stills made from the user's boards (the a16z building, the
   drafting table, the white studio, the two loft boards); the second set (six frames, 2026-12-02) goes in
   through the arched doors to the glass meeting room. Masters in ref/cd4-scene1 (the first five-frame
   set in ref/cd4-scene1/v1). Stand-ins for the render, not the render. */

type Frame = { at: string; title: string; camera: string; frame: string };

const FRAMES: Frame[] = [
  {
    at: '0%', title: 'The corner at blue hour',
    camera: 'Low, across the street, a little to the left. Starts still, then drifts in toward the arched entrance on the ground floor.',
    frame: 'The brick corner building, every window warm against a deep blue sky. Empty street, bike racks, parking meters. The band over the ground floor plain: no lettering. On the page this is the small frame in the column, before it grows.',
  },
  {
    at: '20%', title: 'Up to the entrance',
    camera: 'Down to standing eye height, square on to the facade, pushing straight at the arched glass doors.',
    frame: 'The charcoal ground floor: the arched entrance between two lanterns, an arched window either side. Through the glass, the lobby glowing: the cascade of glass-bubble pendants, the stair, a figure crossing. The frame reaches the whole screen about here.',
  },
  {
    at: '40%', title: 'Into the atrium',
    camera: 'Through the doors without stopping; the door frames slide off the edges as the room opens up overhead.',
    frame: 'The atrium: the pendants falling from the timber ceiling, the glass room on the mezzanine, the lounge chairs, the drafting table by the arched windows on the left, the stair on the right. Ahead, the glass meeting room, three people at its table.',
  },
  {
    at: '60%', title: 'The glass room',
    camera: 'Gliding across the atrium floor toward the meeting room, slowing as it nears the glass.',
    frame: 'The meeting room from outside: the sliding glass doors, the ring lights on the wooden ceiling, the stair beyond. At the table the founder is talking with his hands; the creative director and a colleague lean in, listening.',
  },
  {
    at: '80%', title: 'Through the open door',
    camera: 'Through the open glass door, the frame of it passing on the left.',
    frame: 'Inside: the long walnut table, the three of them at its far end under the ring lights, a laptop open, a glass of water, a printout.',
  },
  {
    at: '100%', title: 'At the table',
    camera: 'Settling low beside the table, over the shoulder of the colleague at the laptop; ends still.',
    frame: 'Close on the conversation: the founder mid-sentence, hands up, explaining the product; the creative director listening hard. The laptop in the foreground, the ring lights receding overhead.',
  },
];

const src = (i: number) => `/assets/cd4/scene1/frame-${i + 1}.webp`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function Cd4Page() {
  const stage = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);

  // the rough cut: scroll progress through the tall section → the frame position (0 → 4); each frame
  // fades in over the one before as the position passes it, and pushes in slowly while it is on (the
  // forward move between the stills)
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const imgs = [...el.querySelectorAll<HTMLElement>('.cd4-cut-img')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - window.innerHeight));
      const pos = p * (FRAMES.length - 1);
      imgs.forEach((img, i) => {
        const o = i === 0 ? 1 : clamp((pos - (i - 1)) * 1.6 - 0.3);
        const s = still ? 1 : 1 + clamp((pos - i + 1) / 2) * 0.12;
        img.style.opacity = o.toFixed(3);
        img.style.transform = `scale(${s.toFixed(4)})`;
      });
      if (tag.current) {
        const k = Math.round(pos);
        tag.current.textContent = `Frame ${k + 1} · ${FRAMES[k].title} · ${Math.round(p * 100)}%`;
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <main className="cd4">
      <header className="cd4-head">
        <p className="cd4-label">Creative Director page · Scene 1 of 3 · storyboard</p>
        <h1 className="cd4-title">The office</h1>
        <p className="cd4-after">Plays after the line</p>
        <p className="cd4-line">“Every launch begins with you and the founder going deep into the product”</p>
        <p className="cd4-body">
          One continuous camera move, no cuts, played by the scroll: from the street corner at blue hour,
          in through the arched doors, across the atrium and into the glass meeting room, where the creative
          director and the founder are deep in the product. Render at 60fps, 6–8 seconds (360–480 frames), 1920×1080 or
          larger, light motion blur, no grain. Scroll down for the rough cut, then the frames.
        </p>
      </header>

      {/* the rough cut */}
      <section className="cd4-cut" ref={stage} aria-label="Rough cut: the five frames played by the scroll">
        <div className="cd4-cut-stage">
          {FRAMES.map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} className="cd4-cut-img" src={src(i)} alt={i === 0 ? 'Scene 1, the office: the rough cut' : ''} />
          ))}
          <p className="cd4-cut-tag" ref={tag} />
        </div>
      </section>

      {/* the storyboard */}
      <ol className="cd4-board">
        {FRAMES.map((f, i) => (
          <li key={i} className="cd4-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(i)} alt={`Frame ${i + 1}: ${f.title}`} loading="lazy" />
            <div className="cd4-notes">
              <p className="cd4-label">Frame {i + 1} · {f.at} of the scroll</p>
              <h2 className="cd4-h2">{f.title}</h2>
              <p className="cd4-k">Camera</p>
              <p className="cd4-body">{f.camera}</p>
              <p className="cd4-k">In frame</p>
              <p className="cd4-body">{f.frame}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
