'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ROLES } from './content';

/* /exp/careers-clips, below the clip cards (2026-11-28): the same twelve ideas as outline drawings in SVG instead of
   dithered clips — one thin ink line, no fills but the piano's black keys, on the small card. Each draws itself in
   (stroke-dashoffset over pathLength 1) when it comes on screen; a few move on hover (the clapper claps, the
   projector's reels turn, the letter rises, the seedling sways). Drawn on a 120 x 160 box (the card's 3:4). */

const P = { pathLength: 1 } as const; // every stroke measured as 1, so one dash rule draws them all in

export const DRAWINGS: Record<string, { key: string; label: string; svg: ReactNode }[]> = {
  '01': [
    {
      key: 'clapper', label: 'Clapperboard', svg: (
        <>
          <g className="lc-arm">
            <rect {...P} x="20" y="58" width="80" height="10" rx="1" />
            <path {...P} d="M30 68 L37 58 M44 68 L51 58 M58 68 L65 58 M72 68 L79 58 M86 68 L93 58" />
          </g>
          <circle {...P} cx="22" cy="69" r="2" />
          <rect {...P} x="20" y="70" width="80" height="10" />
          <path {...P} d="M30 80 L37 70 M44 80 L51 70 M58 80 L65 70 M72 80 L79 70 M86 80 L93 70" />
          <rect {...P} x="20" y="80" width="80" height="50" rx="1" />
          <path {...P} d="M20 94 H100 M20 106 H100 M20 118 H100 M47 80 V94 M73 80 V94 M60 118 V130 M80 118 V130" />
          <path {...P} d="M26 88 H40 M53 88 H64 M79 88 H93 M26 100 H58 M26 112 H50" className="lc-thin" />
        </>
      ),
    },
    {
      key: 'envelope', label: 'Envelope opening', svg: (
        <>
          <path {...P} d="M18 84 L60 56 L102 84" />
          <g className="lc-letter">
            <rect {...P} className="lc-solid" x="30" y="46" width="60" height="56" rx="1" />
            <path {...P} d="M38 58 H82 M38 66 H76 M38 74 H80 M38 82 H64" className="lc-thin" />
          </g>
          <path {...P} className="lc-solid" d="M18 84 H102 V136 H18 Z" />
          <path {...P} d="M18 136 L56 106 Q60 103 64 106 L102 136 M18 84 L48 108 M102 84 L72 108" />
        </>
      ),
    },
    {
      key: 'projector', label: 'Film projector', svg: (
        <>
          <g className="lc-reel" style={{ transformOrigin: '38px 50px' }}>
            <circle {...P} cx="38" cy="50" r="22" />
            <circle {...P} cx="38" cy="50" r="4" />
            <path {...P} d="M38 46 V28 M41.5 52 L57 61 M34.5 52 L19 61 M41 48 L56 40 M35 48 L20 40" />
          </g>
          <g className="lc-reel" style={{ transformOrigin: '86px 54px' }}>
            <circle {...P} cx="86" cy="54" r="16" />
            <circle {...P} cx="86" cy="54" r="3.5" />
            <path {...P} d="M86 50.5 V38 M89 56 L100 62 M83 56 L72 62" />
          </g>
          <path {...P} d="M38 72 L48 84 M86 70 L80 84" />
          <rect {...P} x="30" y="84" width="60" height="38" rx="3" />
          <path {...P} d="M36 92 H56 M36 98 H56 M36 104 H56 M36 110 H56" className="lc-thin" />
          <circle {...P} cx="72" cy="102" r="7" />
          <rect {...P} x="90" y="94" width="12" height="16" rx="1" />
          <path {...P} d="M102 92 V112" />
          <path {...P} d="M38 122 L34 138 M82 122 L86 138 M30 138 H40 M80 138 H90" />
        </>
      ),
    },
    {
      key: 'storyboard', label: 'Storyboard', svg: (
        <>
          <rect {...P} x="14" y="28" width="92" height="104" rx="1" />
          <rect {...P} x="22" y="38" width="36" height="26" />
          <rect {...P} x="62" y="38" width="36" height="26" />
          <rect {...P} x="22" y="74" width="36" height="26" />
          <rect {...P} x="62" y="74" width="36" height="26" />
          <path {...P} d="M22 56 Q32 50 40 54 T58 52 M34 48 A4 4 0 1 0 34.01 48" className="lc-thin" />
          <path {...P} d="M74 64 V52 L80 46 L86 52 V64 M70 64 L76 58 M90 64 L84 58" className="lc-thin" />
          <path {...P} d="M30 100 V88 Q34 82 38 88 V100 M44 100 L50 84 L56 100" className="lc-thin" />
          <path {...P} d="M80 80 A2.5 2.5 0 1 0 80.01 80 M80 82.5 V92 M80 92 L76 99 M80 92 L84 99 M80 85 L75 89 M80 85 L85 88 M66 99 H94" className="lc-thin" />
          <path {...P} d="M22 68 H50 M62 68 H86 M22 104 H44 M62 104 H90" className="lc-thin" />
          <g className="lc-pencil">
            <path {...P} d="M70 128 L104 94 L110 100 L76 134 Z M70 128 L66 138 L76 134 M100 98 L106 104" />
          </g>
        </>
      ),
    },
  ],
  '02': [
    {
      key: 'fireworks', label: 'Fireworks', svg: (
        <>
          <path {...P} d="M60 150 Q58 120 60 72" className="lc-thin lc-dash" />
          <path {...P} d={rays(60, 58, 8, 34, 18)} />
          <path {...P} d={dots(60, 58, 38, 18)} />
          <path {...P} d={rays(92, 102, 5, 16, 12)} className="lc-thin" />
          <path {...P} d={rays(30, 106, 4, 12, 10)} className="lc-thin" />
          <path {...P} d="M92 150 Q94 130 92 116 M30 150 Q28 132 30 120" className="lc-thin lc-dash" />
        </>
      ),
    },
    {
      key: 'seedling', label: 'Seedling', svg: (
        <>
          <path {...P} d="M10 128 H110" />
          <path {...P} d="M18 134 Q22 131 26 134 M44 136 Q47 133 50 136 M76 134 Q80 131 84 134 M98 137 Q101 134 104 137" className="lc-thin" />
          <g className="lc-sway" style={{ transformOrigin: '60px 128px' }}>
            <path {...P} d="M60 128 C60 104 56 86 62 62" />
            <path {...P} d="M62 62 C50 60 40 50 38 38 C52 38 62 48 62 62 Z" />
            <path {...P} d="M62 62 C72 54 84 52 92 56 C86 66 74 68 62 62 Z" />
            <path {...P} d="M62 62 C52 52 46 46 40 40 M62 62 C72 58 82 56 90 57" className="lc-thin" />
            <path {...P} d="M59 96 C52 92 46 92 42 96 C48 100 54 100 59 96 Z" />
          </g>
          <path {...P} d="M34 128 C34 120 32 116 34 110 M34 112 C30 108 26 108 24 110 C28 114 32 114 34 112 Z" className="lc-thin" />
        </>
      ),
    },
    {
      key: 'stage', label: 'On stage', svg: (
        <>
          <path {...P} d="M60 10 L22 142 M60 10 L98 142" className="lc-thin lc-dash" />
          <path {...P} d="M52 4 H68 L64 14 H56 Z" />
          <ellipse {...P} cx="60" cy="142" rx="38" ry="6" className="lc-thin" />
          <path {...P} d="M34 92 H86 V100 H34 Z" />
          <path {...P} d="M40 100 L44 140 H76 L80 100" />
          <path {...P} d="M52 112 H68" className="lc-thin" />
          <path {...P} d="M64 92 L70 76" />
          <ellipse {...P} cx="71" cy="72" rx="3" ry="5" transform="rotate(20 71 72)" />
        </>
      ),
    },
    {
      key: 'megaphone', label: 'Megaphone', svg: (
        <>
          <rect {...P} x="18" y="74" width="12" height="20" rx="2" />
          <path {...P} d="M30 76 L84 52 V116 L30 92 Z" />
          <ellipse {...P} cx="84" cy="84" rx="7" ry="32" />
          <path {...P} d="M46 96 L46 116 Q46 120 50 120 H56 L56 101" />
          <path {...P} d="M98 70 Q104 84 98 98 M106 62 Q115 84 106 106 M114 54 Q126 84 114 114" className="lc-thin lc-waves" />
        </>
      ),
    },
  ],
  '03': [
    {
      key: 'ink', label: 'Ink in water', svg: (
        <>
          <path {...P} d="M60 14 C64 22 66 26 66 30 A6 6 0 0 1 54 30 C54 26 56 22 60 14 Z" />
          <ellipse {...P} cx="60" cy="56" rx="40" ry="5" className="lc-thin" />
          <ellipse {...P} cx="60" cy="56" rx="22" ry="2.5" className="lc-thin" />
          <path {...P} d="M60 58 C58 74 44 78 40 92 C36 106 50 112 46 126" />
          <path {...P} d="M60 58 C64 72 78 76 80 90 C82 104 70 108 74 124 C76 132 84 134 86 128" />
          <path {...P} d="M60 58 C60 80 58 96 62 112 C64 122 58 132 52 136" />
          <path {...P} d="M46 92 C52 88 58 94 54 100 M80 90 C74 86 68 92 72 98 M40 108 C34 106 30 112 34 116" className="lc-thin" />
          <path {...P} d="M62 112 C70 110 72 118 66 120" className="lc-thin" />
        </>
      ),
    },
    {
      key: 'piano', label: 'Piano', svg: (
        <>
          <path {...P} d="M12 34 H108 M12 38 H108" className="lc-thin" />
          <path {...P} d={hammers()} className="lc-thin" />
          <rect {...P} x="12" y="74" width="96" height="62" rx="1" />
          <path {...P} d={keys()} />
          <path className="lc-fill" d={blackKeys()} />
        </>
      ),
    },
    {
      key: 'pen', label: 'Fountain pen', svg: (
        <>
          <g transform="rotate(32 60 70)">
            <rect {...P} x="50" y="2" width="20" height="30" rx="3" />
            <path {...P} d="M50 32 H70 L68 40 H52 Z" />
            <path {...P} d="M52 40 C46 60 50 84 60 106 C70 84 74 60 68 40 Z" />
            <path {...P} d="M60 70 V106" className="lc-thin" />
            <circle {...P} cx="60" cy="68" r="2.5" />
          </g>
          <path {...P} d="M16 140 C24 128 30 128 30 136 C30 144 22 146 24 138 C26 130 38 128 42 136 C44 142 48 142 52 134 C54 130 58 130 58 136 C58 142 64 140 68 132" className="lc-write" />
        </>
      ),
    },
    {
      key: 'typewriter', label: 'Typewriter', svg: (
        <>
          <path {...P} d="M34 22 H86 V62 H34 Z" />
          <path {...P} d="M40 32 H78 M40 39 H72 M40 46 H76 M40 53 H58" className="lc-thin" />
          <rect {...P} x="20" y="60" width="80" height="10" rx="5" />
          <circle {...P} cx="16" cy="65" r="4" />
          <circle {...P} cx="104" cy="65" r="4" />
          <path {...P} d="M22 70 L12 124 H108 L98 70" />
          <path {...P} d="M40 80 Q60 74 80 80" className="lc-thin" />
          <path {...P} d={typeKeys()} />
          <rect {...P} x="38" y="118" width="44" height="4" rx="2" />
          <path {...P} d="M12 124 V132 H108 V124" />
        </>
      ),
    },
  ],
};

// a burst: n rays from r0 to r1 around (cx, cy)
function rays(cx: number, cy: number, r0: number, r1: number, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const c = Math.cos(a), s = Math.sin(a);
    d += `M${(cx + c * r0).toFixed(1)} ${(cy + s * r0).toFixed(1)} L${(cx + c * r1).toFixed(1)} ${(cy + s * r1).toFixed(1)} `;
  }
  return d;
}
// the sparks past a burst's rays: a tiny tick at each ray's end
function dots(cx: number, cy: number, r: number, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2 + Math.PI / n;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    d += `M${x.toFixed(1)} ${y.toFixed(1)} l0.6 0.6 `;
  }
  return d;
}
// the piano's action above the keys: a hammer per white key, its shank and felt head, under the strings
function hammers() {
  let d = '';
  for (let i = 0; i < 12; i++) {
    const x = 16 + i * 8;
    const up = i === 4 || i === 9 ? 4 : 0; // two hammers struck, up against the strings
    d += `M${x} ${68 - up} V${48 - up} M${x - 2.5} ${48 - up} H${x + 2.5} V${42 - up} H${x - 2.5} Z `;
  }
  return d;
}
function keys() {
  let d = '';
  for (let i = 1; i < 12; i++) d += `M${12 + i * 8} 74 V136 `;
  return d;
}
function blackKeys() {
  let d = '';
  [0, 1, 3, 4, 5, 7, 8, 10].forEach((i) => { const x = 12 + (i + 1) * 8 - 2.5; d += `M${x} 74 h5 v36 h-5 Z `; });
  return d;
}
function typeKeys() {
  let d = '';
  [[90, 8, 26], [100, 9, 21], [110, 8, 25]].forEach(([y, n, x0]) => {
    for (let i = 0; i < n; i++) { const x = x0 + i * 9; d += `M${x + 3} ${y} A3 3 0 1 0 ${x + 3.01} ${y} `; }
  });
  return d;
}

export function Drawing({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className={`lc-svg${inView ? ' is-in' : ''}`} viewBox="0 0 120 160" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

export default function LineCards() {
  return (
    <section className="cr-open cv lc" aria-label="Outline drawings for the role cards">
      <p className="lc-intro">Outline drawings</p>
      {ROLES.map((r) => (
        <div key={r.n} className="cv-role">
          <h2 className="cv-head">{r.title}</h2>
          <div className="rc rc--small"><ul className="rc-list cv-list">
            {DRAWINGS[r.n].map((c, i) => (
              <li key={c.key}>
                <p className="cv-label"><span>{String.fromCharCode(65 + i)}</span> {c.label}</p>
                <a href={r.href} className="rc-card">
                  <div className="rc-media"><Drawing label={c.label}>{c.svg}</Drawing></div>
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
