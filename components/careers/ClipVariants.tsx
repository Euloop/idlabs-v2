'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import DitherClip from './DitherClip';
import { ROLES } from './content';

/* /exp/careers-clips (2026-11-28): the role cards with clips that belong to the role instead of the flowers and the
   jellyfish — four ideas a role, each the /careers small card (clip, name, View role) at its real size, a row per role.
   The clips: Mixkit stock (free under the Mixkit license), baked to tone maps by scripts/bake-careers-roles.py into
   public/assets/careers/clips/roles. Each clip's tone (DitherClip: the darkest tone kept, a gamma) set light, its solid
   darks lifted to dots, as the flowers were. */

export type Clip = { key: string; label: string; src: string; tone?: [number, number]; rate?: number; ink?: [number, number, number] };

const V = '?v=3';
const DIR = '/assets/careers/clips/roles/';
const IDEAS: Record<string, Clip[]> = {
  '01': [
    { key: 'cd-clapper', label: 'Clapperboard', src: DIR + 'cd-clapper.webm' + V, tone: [0.35, 0.55] },
    { key: 'cd-envelope', label: 'Envelope opening', src: DIR + 'cd-envelope.webm' + V, tone: [0.1, 0.75] },
    { key: 'cd-projector', label: 'Film projector', src: DIR + 'cd-projector.webm' + V, tone: [0.1, 0.75] },
    { key: 'cd-storyboard', label: 'Sketching a frame', src: DIR + 'cd-storyboard.webm' + V, tone: [0.3, 0.55] },
  ],
  '02': [
    { key: 'hog-fireworks', label: 'Fireworks', src: DIR + 'hog-fireworks.webm' + V, tone: [0.1, 0.7] },
    { key: 'hog-sprouts', label: 'Seedlings growing', src: DIR + 'hog-sprouts.webm' + V, tone: [0.15, 0.65], rate: 2 },
    { key: 'hog-stage', label: 'On stage', src: DIR + 'hog-stage.webm' + V, tone: [0.05, 0.8] },
    { key: 'hog-megaphone', label: 'Megaphone', src: DIR + 'hog-megaphone.webm' + V, tone: [0.3, 0.55] },
  ],
  '03': [
    { key: 'tw-ink', label: 'Ink in water', src: DIR + 'tw-ink.webm' + V, tone: [0.3, 0.55] },
    { key: 'tw-piano', label: 'Piano', src: DIR + 'tw-piano.webm' + V, tone: [0.35, 0.55] },
    { key: 'tw-pen', label: 'Fountain pen', src: DIR + 'tw-pen.webm' + V, tone: [0, 0.85] },
    { key: 'tw-typewriter', label: 'Typewriter', src: DIR + 'tw-typewriter.webm' + V, tone: [0.4, 0.5] },
  ],
};
const INK: [number, number, number] = [0.17, 0.17, 0.17];

// a card's clip mounted only while near the screen: a page of many cards would pass the browser's limit on live
// WebGL contexts (~16), and the oldest would be lost
function Near({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '400px 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="cv-near">{near && children}</div>;
}

export default function ClipVariants({ ideas = IDEAS, label = 'Clip ideas for the role cards', ink = INK }: { ideas?: Record<string, Clip[]>; label?: string; ink?: [number, number, number] }) {
  const [hot, setHot] = useState<string | null>(null);
  return (
    <section className="cr-open cv" aria-label={label}>
      {ROLES.map((r) => (
        <div key={r.n} className="cv-role">
          <h2 className="cv-head">{r.title}</h2>
          <div className="rc rc--small"><ul className="rc-list cv-list">
            {ideas[r.n].map((c, i) => (
              <li key={c.key}>
                <p className="cv-label"><span>{String.fromCharCode(65 + i)}</span> {c.label}</p>
                <a
                  href={r.href} className="rc-card"
                  onPointerEnter={() => setHot(c.key)} onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(c.key)} onBlur={() => setHot(null)}
                >
                  <div className="rc-media">
                    <Near><DitherClip src={c.src} ink={c.ink ?? ink} tone={c.tone} rate={c.rate} active={hot === c.key} label="" /></Near>
                  </div>
                  <h3 className="rc-name">{r.title}</h3>
                  <div className="rc-foot">
                    <span>View role</span>
                    <span className="rc-arrow" aria-hidden="true">→</span>
                  </div>
                </a>
              </li>
            ))}
          </ul></div>
        </div>
      ))}
    </section>
  );
}
