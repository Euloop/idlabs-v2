'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import './founder-cluster.css';

/* Section 1's founders as one network, not three cards (2026-12-08, /exp/pocket-fm-cluster). The point the
   section makes, "when one founder likes a post from another, everyone who follows the first founder sees
   it", told as it happens: one founder posts, another likes it, and the post spreads out through the
   liker's followers, node by node. Then the next pair, round the group. Inspired by the user's references:
   a force-graph cluster (dots, hairline edges), a poster of plotted points, grids and small squares.

   Each founder: a hub, their board / following as named squares (names show as the post reaches them),
   and a cloud of unnamed followers (investors, operators, other CEOs). A few followers sit between two
   founders' clouds (they follow both). The founders' cards' content (photo, name, company, [Closed], the
   line on who they bring) stands at the edge as a callout, a leader line to the hub.
   The caption under the graph is new text, not the doc's: the paragraph's own wording, named per step.
   Hover or focus a founder: the loop pauses on their network, every name shown. */

type Founder = { name: string; co: string; line: string; label: string; people: string[]; photo: string };
type Pt = { x: number; y: number };
type Layout = {
  W: number; H: number; R: number; fs: number;
  hubs: Pt[];
  calls: { x: number; y: number; align: 'l' | 'r'; low?: boolean }[]; // callout's box corner (viewBox units; low: sat on the stage's floor)
};

const WIDE: Layout = {
  W: 1000, H: 640, R: 150, fs: 9.5,
  hubs: [{ x: 360, y: 400 }, { x: 510, y: 200 }, { x: 640, y: 420 }], // balanced on the stage's centre line
  calls: [
    { x: 0, y: 0, align: 'l', low: true },
    { x: 1000, y: 30, align: 'r' },
    { x: 1000, y: 0, align: 'r', low: true },
  ],
};
const TALL: Layout = {
  W: 400, H: 740, R: 112, fs: 10.5,
  hubs: [{ x: 160, y: 150 }, { x: 270, y: 370 }, { x: 150, y: 590 }],
  calls: [], // phones: the callouts are listed under the graph
};

type N = { x: number; y: number; kind: 'hub' | 'named' | 'dot'; own: number[]; name?: string; firm?: string; d: number[] };
type E = { a: number; b: number; kind: 'group' | 'spoke' | 'mesh' };

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 'Francis deSouza (Google Cloud, formerly Illumina)' → name, firm
function split(p: string) {
  const m = p.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1], firm: m[2] } : { name: p, firm: '' };
}

// a leader from a to b: level out of a to x = ex, a square turn, along to b's height, another, into b (r: corner radius; square, the user's call, 2026-12-08)
function elbow(a: Pt, ex: number, b: Pt, r = 0) {
  const dy = b.y - a.y, sy = Math.sign(dy) || 1, q = Math.min(r, Math.abs(dy) / 2);
  if (Math.abs(dy) < 1) return `M${a.x},${a.y}H${b.x}`;
  const s1 = Math.sign(ex - a.x) || 1, s2 = Math.sign(b.x - ex) || 1;
  return `M${a.x},${a.y}H${ex - s1 * q}Q${ex},${a.y} ${ex},${a.y + sy * q}V${b.y - sy * q}Q${ex},${b.y} ${ex + s2 * q},${b.y}H${b.x}`;
}

function build(L: Layout, founders: Founder[]) {
  const r = rng(7);
  const { R, W, H, hubs } = L;
  const nodes: N[] = hubs.map((h, i) => ({ ...h, kind: 'hub', own: [i], d: [] }));
  founders.forEach((f, i) => {
    const h = hubs[i], n = f.people.length, a0 = r() * Math.PI * 2;
    f.people.forEach((p, k) => {
      const a = a0 + (k * Math.PI * 2) / n + (r() - 0.5) * 0.3, rad = R * (0.62 + r() * 0.2);
      nodes.push({ x: h.x + Math.cos(a) * rad, y: h.y + Math.sin(a) * rad, kind: 'named', own: [i], ...split(p), d: [] });
    });
    for (let k = 0; k < 36; k++) {
      const a = r() * Math.PI * 2, rad = R * (0.22 + 0.86 * Math.sqrt(r()));
      nodes.push({ x: h.x + Math.cos(a) * rad, y: h.y + Math.sin(a) * rad, kind: 'dot', own: [i], d: [] });
    }
  });
  // followers of two founders at once, between their clouds
  for (let i = 0; i < hubs.length; i++) for (let j = i + 1; j < hubs.length; j++) {
    for (let k = 0; k < 4; k++) {
      const t = 0.35 + r() * 0.3;
      nodes.push({ x: hubs[i].x + (hubs[j].x - hubs[i].x) * t + (r() - 0.5) * 70, y: hubs[i].y + (hubs[j].y - hubs[i].y) * t + (r() - 0.5) * 70, kind: 'dot', own: [i, j], d: [] });
    }
  }
  // relax: nothing on top of anything
  for (let it = 0; it < 60; it++) {
    for (let a = hubs.length; a < nodes.length; a++) {
      const A = nodes[a];
      for (let b = 0; b < nodes.length; b++) {
        if (a === b) continue;
        const B = nodes[b], dx = A.x - B.x, dy = A.y - B.y, d = Math.hypot(dx, dy) || 0.01;
        const min = B.kind === 'hub' ? 34 : A.kind === 'named' || B.kind === 'named' ? 24 : 15;
        if (d < min) { const k = (min - d) / d / (B.kind === 'hub' ? 1 : 2); A.x += dx * k; A.y += dy * k; }
      }
      A.x = Math.min(W - 12, Math.max(12, A.x)); A.y = Math.min(H - 12, Math.max(12, A.y));
    }
  }
  const edges: E[] = [];
  const has = new Set<string>();
  const add = (a: number, b: number, kind: E['kind']) => {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a === b || has.has(k)) return;
    has.add(k); edges.push({ a, b, kind });
  };
  for (let i = 0; i < hubs.length; i++) for (let j = i + 1; j < hubs.length; j++) add(i, j, 'group');
  const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
  nodes.forEach((n, i) => {
    if (n.kind === 'hub') return;
    for (const o of n.own) {
      if (n.kind === 'named' || r() < 0.3 || dist(n, nodes[o]) < R * 0.42) add(o, i, 'spoke');
      // to its two nearest in the same cloud
      const near = nodes.map((m, j) => ({ j, d: dist(n, m) })).filter(({ j }) => j !== i && nodes[j].kind !== 'hub' && nodes[j].own.includes(o)).sort((p, q) => p.d - q.d);
      near.slice(0, n.own.length > 1 ? 1 : 2).forEach(({ j, d }) => { if (d < R * 0.7) add(i, j, 'mesh'); });
    }
  });
  // each node's distance from each hub, through its own cloud: the order the post reaches it in
  nodes.forEach((n) => { n.d = hubs.map((h, i) => (n.own.includes(i) ? dist(n, h) / R : -1)); });
  return { nodes, edges };
}

const T_POST = 0, T_LIKE = 700, T_SPREAD = 1700, T_HOLD = 5600, T_NEXT = 6200;

export default function FounderCluster({ founders }: { founders: Founder[] }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const calls = useRef<(HTMLDivElement | null)[]>([]);
  // each callout's port: on its inner edge, level with the photo's middle, in the graph's units (measured,
  // as the callouts are sized in px and the graph scales with the column)
  const [ports, setPorts] = useState<Pt[]>([]);
  const [tall, setTall] = useState(false);
  const L = tall ? TALL : WIDE;
  const { nodes, edges } = useMemo(() => build(L, founders), [L, founders]);
  // the loop: pair c: founder (c+1)%n posts, founder c likes it, c's followers see it
  const [c, setC] = useState(0);
  const [step, setStep] = useState(0); // 0 rest, 1 post, 2 like, 3 spread
  const [hover, setHover] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);
  const n = founders.length;

  useLayoutEffect(() => {
    const st = stage.current;
    if (!st || tall) return;
    const measure = () => {
      const S = st.getBoundingClientRect(), k = L.W / S.width;
      setPorts(L.calls.map((cl, i) => {
        const c = calls.current[i]?.getBoundingClientRect();
        if (!c) return { x: 0, y: 0 };
        return { x: ((cl.align === 'r' ? c.left : c.right) - S.left) * k, y: (c.top + 36 - S.top) * k };
      }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st); calls.current.forEach((c) => c && ro.observe(c));
    return () => ro.disconnect();
  }, [tall, L]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => { setTall(mq.matches); setStill(rm.matches); };
    on();
    mq.addEventListener('change', on); rm.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); rm.removeEventListener('change', on); };
  }, []);

  // plays while on screen, not under the home page's start loader (html[data-loader] 'run' / 'zoom')
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    let seen = false;
    const set = () => setLive(seen && !['run', 'zoom'].includes(html.dataset.loader ?? ''));
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); }, { threshold: 0.25 });
    const mo = new MutationObserver(set);
    io.observe(el); mo.observe(html, { attributes: true, attributeFilter: ['data-loader'] });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  useEffect(() => {
    if (still) { setStep(3); return; }
    if (!live || hover !== null) return;
    const ts = [
      setTimeout(() => setStep(1), T_POST + 300),
      setTimeout(() => setStep(2), T_LIKE + 300),
      setTimeout(() => setStep(3), T_SPREAD + 300),
      setTimeout(() => setStep(0), T_HOLD + 300),
      setTimeout(() => setC((x) => (x + 1) % n), T_NEXT + 300),
    ];
    return () => ts.forEach(clearTimeout);
  }, [live, hover, c, n, still]);

  const liker = hover ?? c, poster = (c + 1) % n;
  const spread = hover !== null || step >= 3;
  const S = L.W / 1000; // sizes are drawn for the wide layout
  const first = (f: Founder) => f.name.split(' ')[0];

  const on = (i: number) => spread && nodes[i].d[liker] >= 0;
  const dly = (i: number) => (hover !== null ? 0.15 : 1) * Math.max(0, nodes[i].d[liker]) * 1.1;

  const callout = (f: Founder, i: number, style?: CSSProperties, align: 'l' | 'r' = 'l') => (
    <div key={f.name} ref={(el) => { calls.current[i] = el; }} className={`fc-call${align === 'r' ? ' r' : ''}${liker === i && (hover !== null || step >= 2) ? ' on' : ''}`} style={style}
      onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
      <div className="fc-call-top">
        <span className="fc-photo"><img src={f.photo} alt="" width={44} height={44} draggable={false} /></span>
        <span className="fc-tag">[Closed]</span>
      </div>
      <h3 className="fc-name">{f.name}</h3>
      <p className="fc-micro">{f.co}</p>
      <p className="fc-line">{f.line}</p>
    </div>
  );

  return (
    <div className={`fc${tall ? ' tall' : ''}`} ref={root} data-spread={spread || undefined}>
      <div className="fc-stage" ref={stage} style={{ aspectRatio: `${L.W} / ${L.H}` }}>
        <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`The group as one network: ${founders.map((f) => f.name).join(', ')}, each with the people who follow them`}>
          {/* the callouts' leaders */}
          {!tall && L.calls.map((cl, i) => {
            const h = L.hubs[i], p = ports[i];
            if (!p) return null;
            // out of the hub level, one square turn short of the card, then straight into its port
            const ex = p.x + (cl.align === 'r' ? -32 : 32);
            return (
              <g key={i} className={`fc-leader${liker === i && (hover !== null || step >= 2) ? ' on' : ''}`}>
                <path d={elbow(h, ex, p)} />
                <rect x={p.x - 3.5} y={p.y - 3.5} width={7} height={7} className="fc-port" />
              </g>
            );
          })}

          {edges.map((e, k) => {
            const A = nodes[e.a], B = nodes[e.b];
            const lit = e.kind !== 'group' && on(e.a) && on(e.b);
            return (
              <line key={k} x1={A.x} y1={A.y} x2={B.x} y2={B.y} className={`fc-e ${e.kind}${lit ? ' on' : ''}`}
                style={{ '--d': `${Math.max(dly(e.a), dly(e.b)).toFixed(2)}s` } as CSSProperties} />
            );
          })}

          {/* the like: the post travelling from its author to the founder who liked it */}
          {hover === null && (
            <line key={`t${c}`} x1={L.hubs[poster].x} y1={L.hubs[poster].y} x2={L.hubs[c].x} y2={L.hubs[c].y} pathLength={1}
              className={`fc-travel${step >= 2 ? ' on' : ''}`} />
          )}

          {nodes.map((nd, i) => {
            if (nd.kind === 'hub') return null;
            const lit = on(i);
            const st = { '--d': `${dly(i).toFixed(2)}s` } as CSSProperties;
            if (nd.kind === 'dot') return <circle key={i} cx={nd.x} cy={nd.y} r={2.7 * (tall ? 1.3 : 1)} className={`fc-n${lit ? ' on' : ''}`} style={st} />;
            // phones: every name reads toward the middle, so none runs off the narrow stage
            const right = tall ? nd.x < L.W / 2 : nd.x >= L.hubs[nd.own[0]].x;
            const tx = nd.x + (right ? 9 : -9);
            return (
              <g key={i} className={`fc-named${lit ? ' on' : ''}`} style={st}>
                <rect x={nd.x - 3.5} y={nd.y - 3.5} width={7} height={7} className="fc-sq" />
                <text x={tx} y={nd.y - 1} textAnchor={right ? 'start' : 'end'} className="fc-lab" style={{ fontSize: L.fs }}>
                  <tspan x={tx}>{nd.name}</tspan>
                  {nd.firm && <tspan x={tx} dy={L.fs * 1.25} className="fc-firm">{nd.firm}</tspan>}
                </text>
              </g>
            );
          })}

          {founders.map((f, i) => {
            const h = L.hubs[i];
            const tag = hover === null && step >= 1 ? (i === poster ? 'Post' : i === c && step >= 2 ? 'Like' : null) : null;
            return (
              <g key={f.name} className={`fc-hub${liker === i && (hover !== null || step >= 2) ? ' on' : ''}${i === poster && hover === null && step >= 1 ? ' post' : ''}`}
                onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                <rect x={h.x - 13} y={h.y - 13} width={26} height={26} className="fc-hub-ring" />
                <rect x={h.x - 6} y={h.y - 6} width={12} height={12} className="fc-hub-core" />
                {tall && <text x={h.x + 20} y={h.y + 4} className="fc-hub-lab" style={{ fontSize: 15 }}>{f.name}</text>}
                <g className={`fc-step${tag ? ' on' : ''}`} transform={`translate(${h.x + (tall ? -24 : 20)} ${h.y + (tall ? 22 : -34)})`}>
                  <rect width={48} height={17} />
                  <text x={24} y={12} textAnchor="middle" style={{ fontSize: 9.5 }}>[{tag ?? (i === poster ? 'Post' : 'Like')}]</text>
                </g>
              </g>
            );
          })}
        </svg>

        {!tall && founders.map((f, i) => {
          const cl = L.calls[i];
          const style: CSSProperties = {
            ...(cl.align === 'l' ? { left: `${(cl.x / L.W) * 100}%` } : { right: `${((L.W - cl.x) / L.W) * 100}%` }),
            ...(cl.low ? { bottom: 0 } : { top: `${(cl.y / L.H) * 100}%` }),
          };
          return callout(f, i, style, cl.align);
        })}
      </div>

      {/* the step in plain words: the section's sentence, named for the pair on screen */}
      <p className="fc-cap" aria-live="polite">
        {hover !== null ? (
          <span className="on">{founders[hover].label.replace(/\s*:\s*$/, '')}</span>
        ) : (
          <>
            <span className={step >= 1 || still ? 'on' : ''}>[01] {founders[poster].name} posts</span>
            <span className={step >= 2 || still ? 'on' : ''}>[02] {founders[c].name} likes it</span>
            <span className={step >= 3 || still ? 'on' : ''}>[03] Everyone who follows {first(founders[c])} sees it</span>
          </>
        )}
      </p>

      {tall && <div className="fc-list">{founders.map((f, i) => callout(f, i))}</div>}
    </div>
  );
}
