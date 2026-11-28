'use client';

import { useEffect, useRef, useState } from 'react';
import { CAREERS_EMAIL, ROLES } from './content';
import { CARDS } from './RoleCards';
import { DRAWINGS, Drawing } from './LineCards';
import { brushedMetal } from './metal';

/* /exp/careers-clips, the third set (2026-11-28): the three roles as cards hung from a wire (after a Pinterest
   reference of team cards on a line), in the site's own manner — white, hairlines, ink, no colour. Each hangs on
   its string from the wire's sag and swings as a pendulum: a sweep of the pointer across it pushes it, and it
   settles (a damped spring). A click (or Enter) turns it over: the front its outline drawing (LineCards), the
   role and View role; the back the role's line (the large cards' line, from the posting) and Cold email. The
   card is machined metal (metal.ts): the front spun, the back hairline-brushed, the sheen turning with the pointer
   and the swing; its text and drawing engraved into it (a light lower lip, a dark upper one), a hole punched at
   the top for the ring. After the Aviator and Revolut metal cards. */

const PICKS = ['clapper', 'fireworks', 'ink']; // one drawing a role, A from each row above
const AT = [0.18, 0.5, 0.82];                   // where each hangs along the wire (0..1)
const STRING = [26, 58, 36];                    // each string's length, px: staggered, as the reference
const WIRE_Y0 = 8, WIRE_SAG = 48;               // the wire: ends at 8px, its middle 48px lower (a quadratic)
const wireY = (t: number) => WIRE_Y0 + 4 * WIRE_SAG * t * (1 - t); // the curve below, its control point at 2x the sag

// a face's finish: brushed metal, drawn in WebGL (metal.ts) by the swing loop below
function Finish() {
  return (
    <span className="hc-finish" aria-hidden="true">
      <canvas className="hc-chrome" />
    </span>
  );
}

export default function HangingCards() {
  const hangs = useRef<(HTMLDivElement | null)[]>([]);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // per card: angle (deg) and its velocity; they start a little apart, as if just hung, and settle
    const st = ROLES.map((_, i) => ({ a: [5, -4, 3][i], v: 0, mx: 0.5, my: 0.3, lx: 0.5, ly: 0.3 }));
    const metal = hangs.current.map((el, i) => (el ? Array.from(el.querySelectorAll<HTMLCanvasElement>('canvas.hc-chrome'))
      .map((c, k) => brushedMetal(c, k === 0 ? 0 : 1, 1.3 + i * 2.7 + k * 0.9)).filter(Boolean) as ((mx: number, my: number, sw: number) => void)[] : []));
    const draw = () => hangs.current.forEach((el, i) => {
      if (!el) return;
      el.style.transform = `rotate(${st[i].a.toFixed(3)}deg)`;
      el.style.setProperty('--sw', st[i].a.toFixed(3)); // the reflections slide with the swing
      const s = st[i];
      s.lx += (s.mx - s.lx) * 0.12; s.ly += (s.my - s.ly) * 0.12;
      metal[i].forEach((d) => d(s.lx, s.ly, s.a));
    });
    if (reduce) { st.forEach((s) => (s.a = 0)); draw(); return; }

    const offs: (() => void)[] = [];
    hangs.current.forEach((el, i) => {
      if (!el) return;
      let lastX = 0, lastT = 0;
      const card = el.querySelector<HTMLElement>('.hc-card')!;
      const move = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        st[i].mx = (e.clientX - r.left) / r.width; st[i].my = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', st[i].mx.toFixed(3));
        card.style.setProperty('--my', st[i].my.toFixed(3));
        const now = performance.now();
        if (now - lastT < 80) st[i].v += Math.max(-1, Math.min(1, (e.clientX - lastX) / Math.max(8, now - lastT))) * 9;
        lastX = e.clientX; lastT = now;
      };
      const leave = () => { st[i].mx = 0.5; st[i].my = 0.3; card.style.setProperty('--mx', '0.5'); card.style.setProperty('--my', '0.35'); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      offs.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
    });

    let raf = 0, last = performance.now(), t0 = last;
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      st.forEach((s, i) => {
        const breeze = 0.6 * Math.sin(t * 0.7 + i * 1.9) * Math.sin(t * 0.23 + i); // a slow air, never still
        const acc = -26 * (s.a - breeze) - 2.4 * s.v;                          // spring to rest, damped
        s.v += acc * dt; s.a += s.v * dt;
        s.a = Math.max(-24, Math.min(24, s.a));
      });
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); offs.forEach((f) => f()); };
  }, []);

  const flip = (n: string) => setFlipped((f) => ({ ...f, [n]: !f[n] }));

  return (
    <section className="cr-open cv hc" aria-label="The roles as hanging cards">
      <p className="lc-intro">Hanging cards</p>
      <div className="hc-stage">
        <svg className="hc-wire" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M0 ${WIRE_Y0} Q50 ${WIRE_Y0 + 2 * WIRE_SAG} 100 ${WIRE_Y0}`} />
        </svg>
        {ROLES.map((r, i) => {
          const d = DRAWINGS[r.n].find((x) => x.key === PICKS[i])!;
          const on = !!flipped[r.n];
          return (
            <div key={r.n} className="hc-at" style={{ left: `${AT[i] * 100}%`, top: `${wireY(AT[i])}px` }}>
              <span className="hc-knot" aria-hidden="true" />
              <div className="hc-hang" ref={(el) => { hangs.current[i] = el; }}>
                <span className="hc-string" style={{ height: STRING[i] }} aria-hidden="true" />
                <span className="hc-eyelet" aria-hidden="true" />
                <div
                  className={`hc-card${on ? ' is-flipped' : ''}`}
                  role="button" tabIndex={0} aria-pressed={on} aria-label={`${r.title}: turn the card over`}
                  onClick={(e) => { if (!(e.target as HTMLElement).closest('a')) flip(r.n); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(r.n); } }}
                >
                  <div className="hc-face hc-front">
                    <Finish />
                    <span className="hc-hole" aria-hidden="true" />
                    <div className="hc-top hc-plate"><span>Open role</span><span>{r.n} / 03</span></div>
                    <div className="hc-media"><Drawing label={d.label}>{d.svg}</Drawing></div>
                    <div className="hc-plate hc-plate--foot">
                      <h3 className="hc-name">{r.title}</h3>
                      <div className="hc-foot">
                        <a href={r.href}>View role</a>
                        <a href={r.href} className="hc-go" aria-hidden="true" tabIndex={-1}>→</a>
                      </div>
                    </div>
                  </div>
                  <div className="hc-face hc-back" aria-hidden={!on}>
                    <Finish />
                    <span className="hc-hole" aria-hidden="true" />
                    <div className="hc-plate hc-plate--back">
                      <div className="hc-top"><span>{r.title}</span><span>{r.n} / 03</span></div>
                      <p className="hc-line">{CARDS[r.n].line}</p>
                      <div className="hc-rule" />
                      <div className="hc-mail">
                        <span>Cold email</span>
                        <a href={`mailto:${CAREERS_EMAIL}`} tabIndex={on ? 0 : -1}>{CAREERS_EMAIL}</a>
                      </div>
                      <div className="hc-foot">
                        <a href={r.href} tabIndex={on ? 0 : -1}>View role</a>
                        <a href={r.href} className="hc-go" aria-hidden="true" tabIndex={-1}>→</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="hc-hint">Hover to swing · click to turn over</p>
    </section>
  );
}
