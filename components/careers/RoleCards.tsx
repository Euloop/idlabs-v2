'use client';

import { useState } from 'react';
import DitherClip from './DitherClip';
import { ROLES } from './content';

/* /careers, below the roles' table (trying it, 2026-11-27): a card per role after the dithered
   flower and moth cards — the role's clip as a 1-bit Bayer dither on white (DitherClip), the name in Season Mix, a line, and an arrow. Hovering a card pushes its clip in. The
   subjects: a crew on set, boom and camera, a still (Creative Director, Mixkit 22994), the graph growing, finer and lighter, a still (Head of Growth), the Vitruvian Man, a still, as its page's cover (Thinker-Writer). */

// The lines, two at most and
// alike in length: cut down from the Creative Director page and the Head of Growth and Thinker-Writer postings.
export const CARDS: Record<string, { src: string; tone: [number, number]; rate: number; breathes?: boolean; ink?: [number, number, number]; line: string }> = {
  '01': { src: '/assets/careers/clips/cards/cd-crew-still.png?v=1', tone: [0, 0.55], rate: 1, breathes: false, ink: [0.36, 0.36, 0.36], // a frame of cd-crew.webm (bake-careers-stills.py)
    line: 'Find each product’s aha moment, then show it to 10 million people.' },
  '02': { src: '/assets/careers/clips/cards/hog-graph-still.png?v=1', tone: [0, 0.55], rate: 1, breathes: false, ink: [0.6, 0.6, 0.6], // a frame of hog-graph-fine.webm
    line: 'Attention and audience: the most durable leverage of the 21st century.' },
  '03': { src: '/assets/careers/clips/cards/tw-vitruvian.png?v=2', tone: [0, 0.55], rate: 1, breathes: false, ink: [0.36, 0.36, 0.36], // its page's cover (bake-careers-stills.py)
    line: 'Of the 100 ideas that will shape this century, you may contribute one.' },
};
const INK: [number, number, number] = [0.17, 0.17, 0.17];

export default function RoleCards({ size = 'large' }: { size?: 'large' | 'small' }) {
  const [hot, setHot] = useState<string | null>(null);
  return (
    <div className={`rc rc--${size}`}>
      <ul className="rc-list" aria-label="Open roles, as cards">
      {ROLES.map((r) => {
        const ext = r.href.startsWith('http');
        return (
          <li key={r.n}>
            <a
              href={r.href}
              className="rc-card"
              {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              onPointerEnter={() => setHot(r.n)} onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(r.n)} onBlur={() => setHot(null)}
            >
              <div className="rc-media">
                <DitherClip src={CARDS[r.n].src} ink={CARDS[r.n].ink ?? INK} tone={CARDS[r.n].tone} rate={CARDS[r.n].rate} breathes={CARDS[r.n].breathes} active={hot === r.n} label="" />
              </div>
              {size === 'small' ? (
                <>
                  <h3 className="rc-name">{r.title}</h3>
                  <div className="rc-foot">
                    <span>View role</span>
                    <span className="rc-arrow" aria-hidden="true">{ext ? '↗' : '→'}</span>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="rc-title">{r.title}</h3>
                  <p className="rc-line">{CARDS[r.n].line}</p>
                  <div className="rc-foot">
                    <span>View role</span>
                    <span className="rc-arrow" aria-hidden="true">{ext ? '↗' : '→'}</span>
                  </div>
                </>
              )}
            </a>
          </li>
        );
      })}
      </ul>
    </div>
  );
}
