'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

/* Pocket FM Founder Accelerator, first section (to Outcomes): the diagram prototype (2026-12-07), kept
   at /exp/pocket-fm-diagrams when /exp/pocket-fm became the narration.
   Sources: the Notion doc (copy), the voice notes and the call of 2026-12-07 (structure).

   The page, in the call's order:
     1. the doc's opening line
     2. Track 1: one of Rohan's posts on the $300K standalone engagement (what we did before):
        the post → 20 influencers → ~30% of his target investors
     3. Track 2: the same post with a $2M pool and the cohort: the founders already in (Alex,
        Grant, Jeannette) engage first and their followings see it (point 1, cross-pollination);
        then 300–400 influencers (point 2) take it to 90% of the target investors
     4. the points in detail: the founders (cards; their follower breakdown comes from the scrape),
        the influencers as a sankey with a Track 1 / Track 2 switch, the editorial team

   The circle is investors only. Both track diagrams share one drawing, so the only differences on
   screen are the ones being sold. Line language as /home-2's flowchart (flow/flow.css). Each
   diagram plays once as it comes into view; "Play again" remounts it.                          */

type Kind = 'alone' | 'cohort';

const W = 1000, H = 600;
const POST = { x: 40, y: 290, w: 150, h: 60 };
const PCY = POST.y + POST.h / 2;
const GRID = { x: 300, y: 140, cols: 20, rows: 20, cw: 7, rh: 18 };
const GW = GRID.cols * GRID.cw, GH = GRID.rows * GRID.rh;
const CIRC = { x: 760, y: 320, r: 180 };
const N_DOTS = 260;

const SPEC = {
  alone: { budget: '$300K', influencers: 20, influencersLabel: '20 influencers a year', coverage: 0.3, nodes: '1–2 common nodes with most major investors' },
  cohort: { budget: '$2M', influencers: 350, influencersLabel: '300–400 influencers a year', coverage: 0.9, nodes: '4–5 common nodes with all major investors' },
} as const;

// the founders already in the cohort ("closed"), where they sit, and the part of the circle that follows them
const FOUNDERS = [
  { name: 'Alex Bouaziz', co: 'Deel', x: 380, ang: -140, initials: 'AB', follows: 'Everyone from YC, a16z and General Catalyst engages.', board: 'On Deel’s board: Francis deSouza (Google Cloud, formerly Illumina), Todd Ford (formerly Coupa), Anish Acharya (Andreessen Horowitz), Ali Rowghani (formerly Y Combinator), Yasmin Razavi (Spark Capital), Philippe Bouaziz (Pagatech) and Franck Cohen (formerly SAP).' },
  { name: 'Grant Lee', co: 'Gamma', x: 545, ang: -90, initials: 'GL', follows: 'Everyone from a16z.', board: 'Gamma’s board of investors: to add.' },
  { name: 'Jeannette', co: 'Managing Director, General Catalyst', x: 710, ang: -40, initials: 'J', follows: 'Everyone in US and European VC follows her.', board: '' },
];
const FY = 64;
const NY = POST.y + POST.h + 48; // point 1's note, under the post, clear of the founders' links

/* timelines, seconds from the moment the diagram is in view. Track 2 starts with the founders,
   then the influencers' stage runs as in Track 1, shifted by SHIFT */
const T = { band1: 0.5, ticks: 1.0, ticksLen: 1.1, band2: 2.1, dots: 2.5, dotsLen: 1.5 };
const F = { links: 0.5, dots: 1.3, dotsLen: 1.0 };
const SHIFT = 2.6;

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* the investor circle: a phyllotaxis of dots, each ranked by a smooth field so the influencers'
   reach comes in patches. The founders' followings: each one's sector at the top of the circle.
   In Track 2 the influencers then take the reach up to 90% in all. */
function useGeometry() {
  return useMemo(() => {
    const r = rng(7);
    const dots = Array.from({ length: N_DOTS }, (_, i) => {
      const rr = CIRC.r * 0.95 * Math.sqrt((i + 0.5) / N_DOTS);
      const th = i * 2.399963;
      const x = CIRC.x + rr * Math.cos(th), y = CIRC.y + rr * Math.sin(th);
      const field = Math.sin(x * 0.029 + 1.3) + Math.sin(y * 0.024 + 0.4) + 0.8 * Math.sin((x - y) * 0.017) + 0.5 * r();
      return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, field, rank: 0, founder: -1 };
    });
    [...dots].sort((a, b) => a.field - b.field).forEach((p, k) => { p.rank = k; });
    FOUNDERS.forEach((f, k) => {
      const a = (f.ang * Math.PI) / 180;
      dots.forEach((p) => {
        const dx = p.x - CIRC.x, dy = p.y - CIRC.y;
        let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (p.founder < 0 && Math.hypot(dx, dy) > CIRC.r * 0.4 && Math.abs(da) < 0.33) p.founder = k;
      });
    });
    const ftarget = FOUNDERS.map((f) => {
      const a = (f.ang * Math.PI) / 180;
      return { x: Math.round(CIRC.x + Math.cos(a) * CIRC.r * 0.7), y: Math.round(CIRC.y + Math.sin(a) * CIRC.r * 0.7) };
    });
    // which ticks are lit, in a random order, nested (the 20 are among the 350)
    const order = Array.from({ length: GRID.cols * GRID.rows }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const tickRank = new Array<number>(order.length);
    order.forEach((t, k) => { tickRank[t] = k; });
    return { dots, tickRank, ftarget, nFounder: dots.filter((p) => p.founder >= 0).length };
  }, []);
}

const band = (x1: number, a1: number, b1: number, x2: number, a2: number, b2: number) => {
  const xm = (x1 + x2) / 2;
  return `M${x1},${a1} C${xm},${a1} ${xm},${a2} ${x2},${a2} L${x2},${b2} C${xm},${b2} ${xm},${b1} ${x1},${b1} Z`;
};

const d = (s: number): CSSProperties => ({ ['--d' as string]: `${s.toFixed(3)}s` });
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function Diagram({ kind, play }: { kind: Kind; play: boolean }) {
  const { dots, tickRank, ftarget, nFounder } = useGeometry();
  const s = SPEC[kind];
  const cohort = kind === 'cohort';
  const o = cohort ? SHIFT : 0;
  const target = Math.round(s.coverage * N_DOTS);
  const fShare = cohort ? nFounder / N_DOTS : 0;
  // the influencers' dots: by rank, skipping the founders' (Track 2), until the total is the coverage
  const infl = useMemo(() => {
    const m = new Map<number, number>();
    const need = target - (cohort ? nFounder : 0);
    [...dots.keys()].sort((a, b) => dots[a].rank - dots[b].rank)
      .filter((i) => !cohort || dots[i].founder < 0)
      .slice(0, need).forEach((i, k) => m.set(i, k / need));
    return m;
  }, [dots, target, cohort, nFounder]);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!play) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setPct(s.coverage); return; }
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      const a = cohort ? fShare * ease((t - F.dots) / F.dotsLen) : 0;
      const b = (s.coverage - fShare) * ease((t - o - T.dots) / T.dotsLen);
      setPct(a + b);
      if (t < o + T.dots + T.dotsLen + 0.1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [play, s.coverage, cohort, fShare, o]);

  // band widths: the budget's (left), the influencers' share of the grid, the influencers' reach
  const b1 = cohort ? 44 : 7;
  const g = Math.max(8, (s.influencers / (GRID.cols * GRID.rows)) * GH);
  const c = (s.coverage - fShare) * 2 * CIRC.r * 0.95;

  return (
    <svg className={`pf-svg${play ? ' pf-play' : ''}`} viewBox={`0 0 ${W} ${H}`} role="img"
      style={{ ['--pd' as string]: `${(o + 0.3).toFixed(2)}s` }}
      aria-label={cohort
        ? 'Track 2: Alex Bouaziz, Grant Lee and Jeannette engage with Rohan’s post first, so the investors who follow them see it; then 300 to 400 influencers take it to 90% of his target investors.'
        : 'Track 1: on $300K, Rohan’s post is amplified by 20 influencers and reaches about 30% of his target investors.'}>
      <text className="pf-cap" x={GRID.x} y={GRID.y - 22}>Influencers</text>
      {!cohort && <text className="pf-cap" x={CIRC.x} y={GRID.y - 22} textAnchor="middle">Rohan’s target investors</text>}

      {/* bands, sankey-like: budget → influencers → investors reached */}
      <path className="pf-band" style={d(o + T.band1)} d={band(POST.x + POST.w, PCY - b1 / 2, PCY + b1 / 2, GRID.x - 8, CIRC.y - g / 2, CIRC.y + g / 2)} />
      <path className="pf-band" style={d(o + T.band2)} d={band(GRID.x + GW + 8, CIRC.y - g / 2, CIRC.y + g / 2, CIRC.x - CIRC.r * 0.98, CIRC.y + CIRC.r * 0.95 - c, CIRC.y + CIRC.r * 0.95)} />

      <g className="pf-post">
        <rect x={POST.x} y={POST.y} width={POST.w} height={POST.h} rx={6} />
        <text x={POST.x + 14} y={POST.y + 26} className="pf-post-t">Rohan’s post</text>
        <text x={POST.x + 14} y={POST.y + 44} className="pf-post-m">{s.budget} {cohort ? 'pool' : 'standalone'}</text>
      </g>

      {/* influencers: one tick each, the same 400 slots in both diagrams */}
      <g>
        {tickRank.map((rank, i) => {
          const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
          const x = GRID.x + col * GRID.cw + GRID.cw / 2, y = GRID.y + row * GRID.rh + 4;
          const on = rank < s.influencers;
          return <line key={i} className={`pf-tick${on ? ' on' : ''}`} x1={x} x2={x} y1={y} y2={y + 10}
            style={on ? d(o + T.ticks + (rank / s.influencers) * T.ticksLen) : undefined} />;
        })}
      </g>
      <text className="pf-note" x={GRID.x} y={GRID.y + GH + 30} style={d(o + T.ticks + 0.6)}>{s.influencersLabel}</text>

      {/* investors */}
      <circle className="pf-ring" cx={CIRC.x} cy={CIRC.y} r={CIRC.r} />
      <g>
        {dots.map((p, i) => {
          const f = cohort && p.founder >= 0;
          const k = infl.get(i);
          const cls = f ? ' f' : k !== undefined ? ' on' : '';
          const st = f ? d(F.dots + p.founder * 0.2 + (i % 9) * 0.06)
            : k !== undefined ? d(o + T.dots + k * T.dotsLen) : undefined;
          return <circle key={i} className={`pf-dot${cls}`} cx={p.x} cy={p.y} r={3.2} style={st} />;
        })}
      </g>
      <g className="pf-stat" style={d(cohort ? F.dots : T.dots)}>
        <text className="pf-big" x={CIRC.x} y={GRID.y + GH + 34} textAnchor="middle">{Math.round(pct * 100)}%</text>
      </g>
      <text className="pf-note" x={CIRC.x} y={GRID.y + GH + 56} textAnchor="middle" style={d(o + T.dots + T.dotsLen)}>of Rohan’s target investors reached</text>
      <text className="pf-note m" x={CIRC.x} y={GRID.y + GH + 74} textAnchor="middle" style={d(o + T.dots + T.dotsLen)}>{s.nodes}</text>

      {/* the post travelling: budget → influencers → investors */}
      <circle className="pf-pulse" cx={POST.x + POST.w} cy={PCY} r={5} />

      {/* Track 2, first: the cohort's founders engage, and their followings see the post */}
      {cohort && <text className="pf-cap" x={FOUNDERS[0].x - 6} y={FY - 30} style={{ fill: 'var(--muted)' }}>Already in the cohort</text>}
      {cohort && FOUNDERS.map((f, k) => {
        const { x: tx, y: ty } = ftarget[k];
        return (
          <g key={f.name} className="pf-founder" style={d(F.links + k * 0.2)}>
            <path className="pf-link" d={`M${POST.x + POST.w * 0.5},${POST.y} C${POST.x + 75},${FY + 30} ${f.x - 90},${FY} ${f.x - 8},${FY}`} />
            <path className="pf-link" d={`M${f.x},${FY + 8} C${f.x},${FY + 70} ${tx},${ty - 60} ${tx},${ty}`} />
            <circle className="pf-fnode" cx={f.x} cy={FY} r={6} />
            <text className="pf-fname" x={f.x + 14} y={FY - 3}>{f.name}</text>
            <text className="pf-note m pf-on" x={f.x + 14} y={FY + 13}>{f.co.replace('Managing Director, ', '')}</text>
          </g>
        );
      })}
      {cohort && (
        <g className="pf-point" style={d(F.dots)}>
          <text className="pf-num" x={POST.x} y={NY}>1</text>
          <text className="pf-note pf-on" x={POST.x + 16} y={NY}>Cross-pollination of</text>
          <text className="pf-note pf-on" x={POST.x + 16} y={NY + 16}>founder following</text>
          <text className="pf-note m pf-on" x={POST.x + 16} y={NY + 36}>When one founder likes</text>
          <text className="pf-note m pf-on" x={POST.x + 16} y={NY + 52}>a post, everyone who</text>
          <text className="pf-note m pf-on" x={POST.x + 16} y={NY + 68}>follows them sees it</text>
        </g>
      )}
      {cohort && (
        <g className="pf-point" style={d(o + T.ticks + 0.9)}>
          <text className="pf-num" x={GRID.x} y={GRID.y + GH + 52}>2</text>
          <text className="pf-note pf-on" x={GRID.x + 16} y={GRID.y + GH + 52}>Employ 5x more influencers</text>
          <text className="pf-note m pf-on" x={GRID.x + 16} y={GRID.y + GH + 68}>at 1/3rd the cost (bulk discount)</text>
        </g>
      )}
      {cohort && (
        <g className="pf-point" style={d(o + T.dots + T.dotsLen + 0.3)}>
          <circle cx={CIRC.x - 170} cy={GRID.y + GH + 88} r={3.2} className="pf-key f" />
          <text className="pf-note m pf-on" x={CIRC.x - 161} y={GRID.y + GH + 92}>founders’ followings</text>
          <circle cx={CIRC.x + 40} cy={GRID.y + GH + 88} r={3.2} className="pf-key" />
          <text className="pf-note m pf-on" x={CIRC.x + 49} y={GRID.y + GH + 92}>influencers’ followings</text>
        </g>
      )}
    </svg>
  );
}

function useInView<T extends Element>(threshold = 0.45) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

function Track({ kind, n, title, sub }: { kind: Kind; n: number; title: string; sub: string }) {
  const [ref, seen] = useInView<HTMLElement>();
  const [run, setRun] = useState(0);
  return (
    <figure ref={ref} className="pf-fig">
      <figcaption className="pf-figcap">
        <span className="pf-track">Track {n}</span>
        <span className="pf-figt">{title}</span>
        <span className="pf-figs">{sub}</span>
        <button type="button" className="pf-again" onClick={() => setRun((r) => r + 1)}>Play again</button>
      </figcaption>
      <div className="pf-scroll">
        <Replay key={run} kind={kind} seen={seen} fresh={run > 0} />
      </div>
    </figure>
  );
}

// a remounted diagram starts unplayed for two frames, so its transitions run again
function Replay({ kind, seen, fresh }: { kind: Kind; seen: boolean; fresh: boolean }) {
  const [ready, setReady] = useState(!fresh);
  useEffect(() => {
    if (ready) return;
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [ready]);
  return <Diagram kind={kind} play={seen && ready} />;
}

/* point 2 in detail: the influencer list as a sankey, switched between the tracks.
   budget → the 400+ influencers on the list (the ones worked with lit) → the target investors
   their followings cover. Tweened in JS (one number, 0 = Track 1, 1 = Track 2). */
const SK = { h: 420, top: 40, colH: 320, inX: 420, invX: 820 };
const ROWS = 100, COLS = 4;
function Sankey() {
  const [track, setTrack] = useState<0 | 1>(0);
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  useEffect(() => {
    const from = tRef.current, to = track;
    if (from === to) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tRef.current = to; setT(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 900);
      const v = from + (to - from) * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
      tRef.current = v; setT(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [track]);

  const lerp = (a: number, b: number) => a + (b - a) * t;
  const budgetH = lerp(48, 320);
  const nInf = Math.round(lerp(20, 300));
  const cov = lerp(0.3, 0.9);
  const infH = (nInf / (ROWS * COLS)) * SK.colH;
  const covH = cov * SK.colH;
  const y0 = SK.top;
  const bx = 40, bw = 14;

  return (
    <div className="pf-sankey">
      <div className="pf-switch" role="group" aria-label="Track">
        <button type="button" aria-pressed={track === 0} onClick={() => setTrack(0)}>Track 1 · $300K</button>
        <button type="button" aria-pressed={track === 1} onClick={() => setTrack(1)}>Track 2 · $2M pool</button>
      </div>
      <div className="pf-scroll">
        <svg className="pf-svg pf-sk" viewBox={`0 0 1000 ${SK.h}`} role="img"
          aria-label={`${track ? '$2M' : '$300K'}: ${track ? 300 : 20} of the 400+ influencers on the list, covering ${track ? 90 : 30}% of the target investors.`}>
          <text className="pf-cap" x={bx} y={y0 - 16}>Budget</text>
          <text className="pf-cap" x={SK.inX} y={y0 - 16}>400+ influencers on our list</text>
          <text className="pf-cap" x={SK.invX} y={y0 - 16}>Target investors</text>
          <path className="pf-skband" d={band(bx + bw, y0, y0 + budgetH, SK.inX - 6, y0, y0 + infH)} />
          <path className="pf-skband" d={band(SK.inX + COLS * 14 + 6, y0, y0 + infH, SK.invX, y0, y0 + covH)} />
          <rect className="pf-sknode" x={bx} y={y0} width={bw} height={budgetH} />
          <text className="pf-note" x={bx + bw + 10} y={y0 + 14}>{t < 0.5 ? '$300K' : '$2M'}</text>
          {Array.from({ length: ROWS * COLS }, (_, i) => {
            const row = Math.floor(i / COLS), col = i % COLS;
            const y = y0 + row * (SK.colH / ROWS) + 0.6;
            return <line key={i} className={`pf-skt${i < nInf ? ' on' : ''}`} x1={SK.inX + col * 14} x2={SK.inX + col * 14 + 10} y1={y} y2={y} />;
          })}
          <text className="pf-note" x={SK.inX + COLS * 14 + 14} y={y0 + Math.max(14, infH) - 2}>{nInf} worked with</text>
          <rect className="pf-skbar" x={SK.invX} y={y0} width={14} height={SK.colH} />
          <rect className="pf-skbar on" x={SK.invX} y={y0} width={14} height={covH} />
          <text className="pf-big" x={SK.invX + 28} y={y0 + covH - 4}>{Math.round(cov * 100)}%</text>
          <text className="pf-note m" x={SK.invX + 28} y={y0 + covH + 16}>covered</text>
        </svg>
      </div>
    </div>
  );
}

const WRITERS = [
  { name: 'Ruchir Jajoo', note: 'Founder, Identity Labs. Driven 400M views' },
  { name: 'Carilu Dietrich', note: 'a16z, Lovable. PR advisor' },
  { name: 'Julian Wise', note: 'Yale. Prolific essayist; has written for Sam Altman and Justin Kan' },
  { name: 'Giuliano Mana', note: 'Ex-PE. Followed by Marc Andreessen' },
  { name: 'Vivek', note: 'IIT JEE AIR 39. AI research writer; his essay on doing great research liked by Karpathy and Sam Altman' },
  { name: 'Rohan Sanghi', note: 'GP, $20M venture fund' },
  { name: 'Jash Dholani', note: 'Followed by Jeff Bezos, Marc Andreessen and Jordan Peterson' },
];
const initials = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

export default function PocketFmDiagrams() {
  return (
    <main className="pf">
      <header className="pf-head">
        <p className="pf-kicker">Identity Labs × Pocket FM · prototype</p>
        <h1>Pocket FM Founder Accelerator</h1>
        <p className="pf-lede">
          A group of 5–10 founders of $1B+ companies, all growing their personal brands together.{' '}
          <em>The cohort creates network effects that are impossible to achieve individually.</em>
        </p>
      </header>

      <Track kind="alone" n={1} title="What we did before" sub="How one of your posts is treated on a $300K standalone engagement" />
      <Track kind="cohort" n={2} title="The cohort" sub="The same post, with a $2M pool and the network effects of a cohort of 5–10 founders" />

      <section className="pf-points">
        <article>
          <p className="pf-n">1</p>
          <h2>Cross-pollination of founder following</h2>
          <p>When one founder likes a post from another, everyone who follows the first founder sees it: investors, operators, other CEOs. Each founder gets organic access to the most important people following every other founder in the group.</p>
          <div className="pf-founders">
            {FOUNDERS.map((f) => (
              <div key={f.name} className="pf-card">
                <div className="pf-card-top">
                  <span className="pf-face" aria-hidden>{f.initials}</span>
                  <span className="pf-tag">Closed</span>
                </div>
                <p className="pf-card-n">{f.name}</p>
                <p className="pf-card-c">{f.co}</p>
                <p className="pf-card-t">{f.follows}</p>
                {f.board && <p className="pf-card-t m">{f.board}</p>}
                <div className="pf-mix" aria-label="Who follows them: data to come">
                  {['Founders', 'Tech Twitter', 'VCs', 'Media', 'AI research'].map((k) => <span key={k}>{k}</span>)}
                </div>
                <p className="pf-card-t m pf-todo">Follower breakdown to come from the scrape</p>
              </div>
            ))}
            <div className="pf-card pf-card-you">
              <div className="pf-card-top"><span className="pf-face" aria-hidden>RN</span><span className="pf-tag open">Invited</span></div>
              <p className="pf-card-n">Rohan Nayak</p>
              <p className="pf-card-c">Pocket FM</p>
              <p className="pf-card-t">Alex, Grant and Jeannette are already in. This is your invitation to join.</p>
            </div>
          </div>
        </article>

        <article>
          <p className="pf-n">2</p>
          <h2>Employ 5x more influencers, reach 90% of all target investors at 1/3rd the cost</h2>
          <p>With $300K passthrough, you can work with 20 influencers for the year and have 1–2 common nodes with most major investors. With $2M passthrough, you can work with 300–400 influencers for the year and have 4–5 common nodes with all major investors.</p>
          <p>Combined revenue from 6+ clients gives access to 500+ influencers who engage with almost everything the cohort posts. This scale is not possible individually.</p>
        </article>
      </section>
      <Sankey />

      <section className="pf-points">
        <article>
          <p className="pf-n">3</p>
          <h2>A world-class editorial team that costs $1.5M a year, made affordable through sharing</h2>
          <p>Instead of a small team servicing each client individually, a world-class editorial team cycles between clients in sprints: a (better than) New York Times quality editorial, creative and analytics team, working full time, that could get 30M views a month on its own.</p>
          <p>Each founder gets a dedicated 11-person team that produces three to four months of content in a single one-month sprint. Founders rotate through sprints, so the team stays creatively fresh. Between sprints, the analytics team handles posting, distribution and optimisation.</p>
          <h3>Principal writers</h3>
          <div className="pf-writers">
            {WRITERS.map((w) => (
              <div key={w.name} className="pf-writer">
                <span className="pf-face lg" aria-hidden>{initials(w.name)}</span>
                <p className="pf-card-n">{w.name}</p>
                <p className="pf-card-t">{w.note}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
