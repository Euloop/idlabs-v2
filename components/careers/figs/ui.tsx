'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/* The role pages' figures as polished mini apps (2026-11-28, after the user picked "polished mini UI" over
   the text diagrams): our own small interfaces — rounded windows with soft shadows on a light stage —
   holding the postings' real content (research: docs/research/2026-11-28-role-page-diagrams.md). No
   third-party chrome, no names or addresses of people outside the text. Inter inside the windows, Plex
   Mono for codes and times; neutral greys, the site's accent (#c2551e) only for what is live: the
   record dot, the playhead, the now line, the aha callouts. Each stage plays once on coming into view
   (data-state idle → play; reduced motion: end). Styles: ui.css. */

const i = (n: number) => ({ '--i': n }) as CSSProperties;

function useStage<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<'idle' | 'play' | 'end'>('idle');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setState('end'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState('play'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, state };
}

function Stage({ n, label, wide, state, stageRef, children, caption }: {
  n: string; label: string; wide?: boolean; state: string; stageRef: React.RefObject<HTMLElement | null>; children: ReactNode; caption?: ReactNode;
}) {
  return (
    <figure ref={stageRef as React.RefObject<HTMLElement>} className={`ui-stage${wide ? ' ui-wide' : ''}`} data-state={state}>
      <p className="ui-label"><span>Fig {n}</span> {label}</p>
      {children}
      {caption && <figcaption className="ui-cap">{caption}</figcaption>}
    </figure>
  );
}

function Win({ title, meta, children, className }: { title: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`ui-win${className ? ' ' + className : ''}`}>
      <div className="ui-bar">
        <span className="ui-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="ui-title">{title}</span>
        <span className="ui-meta">{meta}</span>
      </div>
      {children}
    </div>
  );
}

const Check = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/* ── 01 · Akai: record the task once, the workflow is built from it (the posting's GIF) */

const CAPTURED: [string, string][] = [['Open the payment', '$2,255.00'], ['Read its details', 'JPMorgan'], ['Find the account', 'Deel Inc'], ['Allocate it', 'Client payment']];
const NODES = ['Trigger · new payment', 'Read the details', 'Match the account', 'Allocate', 'Verify and log'];

export function AkaiUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="01" label="Record once, get the workflow" state={state} stageRef={ref}
      caption="Akai records your screen as you manually allocate 1 payment, and from that it builds this workflow in < 2 min">
      <Win title="Akai · New workflow" meta={<span className="ui-rec"><i />Rec</span>}>
        <div className="ui-akai">
          <div className="ui-akai-left">
            <p className="ui-h">Record the task, then build from it</p>
            <ul className="ui-toggles">
              {['Record screen', 'Record voice', 'Chrome extension'].map((t) => <li key={t}><span>{t}</span><span className="ui-switch" aria-label="on" /></li>)}
            </ul>
            <p className="ui-sub">Captured</p>
            <ol className="ui-captured">
              {CAPTURED.map(([a, b], n) => <li key={a} style={i(n)}><span className="ui-ico" aria-hidden="true" /><span>{a}</span><span className="ui-mono ui-dim">{b}</span></li>)}
            </ol>
          </div>
          <div className="ui-akai-right">
            <p className="ui-sub">Workflow</p>
            <ol className="ui-nodes">
              {NODES.map((t, n) => <li key={t} style={i(n)}><span className="ui-mono ui-dim">[{String(n + 1).padStart(2, '0')}]</span>{t}</li>)}
            </ol>
            <p className="ui-toast"><Check /> Workflow ready · built in &lt; 2 min</p>
          </div>
        </div>
      </Win>
    </Stage>
  );
}

/* ── 02 · the Akai storyboard: the script, by section, in a tabbed doc (the posting's three images) */

const HOOK: [string, boolean][] = [
  ['Crew 1 [background]: “Yeah, the set looks fine. We’re good”', false],
  ['Director [foreground]: “Hey, look: shouldn’t you say ‘We raised five hundred million dollars here?’”', true],
  ['Alex: “No, we made five hundred million.”', true],
  ['Director: “For real?”', false],
  ['Alex: “Yep.”', false],
  ['Alex: “Deel just added five hundred million dollars in A-R-R in 90 days”', true],
  ['Alex: “…working from home, without increasing team size.”', false],
  ['Alex: “We’ve been using our automation platform called Akai.”', true],
];
const EXPLAINER: [string, boolean][] = [
  ['Here’s how it works.', true],
  ['Let’s say: I want to automate manually inputting a prospect’s name on Salesforce 10 times a day.', true],
  ['I’m recording myself take the details from email, the enrichment tool and my meeting recorder, logging in and putting it on Salesforce.', true],
  ['And I’ll show it to Akai.', true],
  ['Akai also grabs my voice, and all the server requests and identifies all connections needed to build the automation.', true],
  ['It builds a rigorous step-by-step process.', true],
  ['It builds the connectors.', true],
  ['It automatically understood that it should ‘skip internal calls’ and ‘send the rep a summary of what it wrote on Salesforce’ because it has built-in contextual common sense for common business functions.', true],
];
const FLOW: [string, string | null][] = [
  ['Workflow triggered', 'F-101 Source unavailable'], ['Snapshot source evidence', null], ['Governance gate', null],
  ['Normalize and validate', 'F-305 Invalid payload'], ['Identity sufficient?', 'F-110 Insufficient identity'],
  ['Authorize Salesforce', 'F-301 Auth or permission'], ['Resolve Salesforce entity', null],
  ['Classify match outcome', 'F-201 Ambiguous match'], ['Create lead / merge record', 'F-403 Concurrent duplicate'],
  ['Read-after-write verification', null], ['Persist audit event', 'F-501 Audit failed'],
];
// a line of the script: who speaks (before the first colon, when the script names them) and what
const split = (t: string): [string, string] => { const m = t.match(/^([A-Z][\w ]*(?:\[[^\]]+\])?):\s(.*)$/); return m ? [m[1], m[2]] : ['', t]; };

function Script({ rows, speakers }: { rows: [string, boolean][]; speakers: boolean }) {
  return (
    <div className={`ui-table${speakers ? ' ui-table-who' : ''}`}>
      <div className="ui-thead"><span>#</span>{speakers && <span>Who</span>}<span>V.O.</span><span>Shot</span></div>
      <ol>
        {rows.map(([t, v], n) => {
          const [who, line] = speakers ? split(t) : ['', t];
          return (
            <li key={t} style={i(n)}>
              <span className="ui-mono ui-dim">{String(n + 1).padStart(2, '0')}</span>
              {speakers && <span className="ui-mono ui-who">{who.replace(/\s*\[.*\]/, '')}</span>}
              <span>{line}</span>
              <span className={v ? 'ui-thumb' : 'ui-thumb ui-thumb-none'} role="img" aria-label={v ? 'a shot' : 'no shot'} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* the storyboard's three sections, each its own figure under its own step of the text */
export function StoryHookUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="02" label="Storyboard · section 1: hook" state={state} stageRef={ref} caption="The hook: a question the viewer has to stay for. How could Deel add five hundred million in ARR in 90 days?">
      <Win title="Akai launch · Storyboard" meta={<span className="ui-mono ui-dim">[01] Hook</span>}><Script rows={HOOK} speakers /></Win>
    </Stage>
  );
}

export function StoryExplainerUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="03" label="Storyboard · section 2: explainer" state={state} stageRef={ref} caption="The explainer: one task every salesperson hates, shown once">
      <Win title="Akai launch · Storyboard" meta={<span className="ui-mono ui-dim">[02] Explainer</span>}><Script rows={EXPLAINER} speakers={false} /></Win>
    </Stage>
  );
}

export function StoryAhaUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="04" label="Storyboard · section 3: the aha" state={state} stageRef={ref} caption="The aha: the workflow Akai built on its own, the main path and every failure it handles">
      <Win title="Akai · Write to Salesforce after a call" meta={<span className="ui-mono ui-dim">[03] Aha</span>}>
        <div className="ui-graph">
          <div className="ui-thead ui-graph-head"><span>Step</span><span>If it fails</span></div>
          <ol>
            {FLOW.map(([st, f], n) => (
              <li key={st} style={i(n)} className={n === FLOW.length - 1 ? 'ui-graph-end' : undefined}>
                <span className="ui-node"><span className="ui-dim">{String(n + 1).padStart(2, '0')}</span> {st}</span>{f && <span className="ui-fail ui-mono">{f}</span>}
              </li>
            ))}
          </ol>
        </div>
      </Win>
    </Stage>
  );
}

/* ── 03 · Wispr Flow, second by second: an editor — the frame in the viewer, the score, the callout; the
   cut's eleven clips on a track; the playhead runs through them once when it comes into view, and any
   clip can be picked */

const END = 120;
const CLIPS: { at: number; said: string; tag: string; note: string; score?: number }[] = [
  { at: 0, said: '“We’re giving away a Porsche 911 GT3 RS. All you have to do is beat an AI app.”', tag: 'Set-up', note: 'Tanay in front of the Porsche. The prize is in the first frame, so nobody scrolls past.' },
  { at: 10, said: 'Five challengers who think they can beat Flow. Title card: Human vs Wispr Flow.', tag: 'Set-up', note: 'All 5 challengers lined up in a white studio. One look at the lineup tells you the tests will be different.' },
  { at: 20, said: 'Challenger 1 dictates a WhatsApp message, changing her mind mid-sentence.', tag: 'Reaction', note: 'Phone held up to camera. Her face sells the result before the screen does.' },
  { at: 28, said: '“Hey, let’s do like 10pm, and oh my god, bring Kelsey! I like literally miss her so much.”', tag: 'Aha 01 · Auto-cleanup', note: 'Callouts: recognized name, 8pm → 9pm → 10pm, correct emoji.', score: 1 },
  { at: 40, said: '“I’m in a meeting. Can you do these three things?” Dictated straight into Slack.', tag: 'Aha 02 · Auto-formatting', note: 'Split screen. Callouts: formatted in bullets, got all names.', score: 2 },
  { at: 52, said: '“Take a look at Hub.tsx and add a new function called validateUserToken.”', tag: 'Aha 03 · Developer mode', note: 'Split screen. Callouts: autotags @Hub.tsx, picks camelCase.', score: 3 },
  { at: 64, said: 'The rapper delivers his fastest verse, swear words and all.', tag: 'Aha 04 · Speed, no censorship', note: 'Split screen. Callouts: didn’t censor swear words, got all the words.', score: 4 },
  { at: 76, said: 'Mom dictates with a baby in one arm and her phone in the other.', tag: 'Set-up', note: 'Porsche behind her. The most ordinary use case in the whole video.', score: 4 },
  { at: 82, said: '“Can you get the diapers on the way back? Charger bhi lana mera car se…”', tag: 'Aha 05 · Multi-language', note: 'Callouts: detects Hinglish, 100+ languages, picks up whispers.', score: 5 },
  { at: 94, said: '“The reason they couldn’t beat Wispr Flow is it’s the most accurate voice dictation ever built.”', tag: 'Aha 06 · Product deep dive', note: 'Output accuracy chart: Wispr Flow far ahead of OpenAI, ElevenLabs and Siri.', score: 5 },
  { at: 110, said: '“And today, we’re launching Flow on Android.”', tag: 'Launch', note: 'iOS and Android phones side by side, logos on either side. The news lands last.', score: 5 },
];
const ACTS = [['The hook', 0, 20], ['Wispr Flow aha moments', 20, 90], ['End with offer', 90, 120]] as const;
const tc = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function WisprUI() {
  const { ref, state } = useStage<HTMLElement>();
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { if (state === 'play') setPlaying(true); if (state === 'end') setCur(3); }, [state]);
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (cur >= CLIPS.length - 1) { setPlaying(false); return; }
      setCur((c) => c + 1);
    }, 2200);
    return () => window.clearTimeout(t);
  }, [playing, cur]);
  const c = CLIPS[cur];
  const aha = c.tag.startsWith('Aha') || c.tag === 'Launch';
  return (
    <Stage n="05" label="Wispr Flow, second by second" wide state={state} stageRef={ref}
      caption="Five people try to beat Wispr Flow. If they win, they get a Porsche. Nobody wins. Every challenge is built around one aha moment, called out on screen as it happens; the Android launch lands last, when the viewer is most convinced.">
      <Win title="Wispr Flow · Launch cut" meta={<span className="ui-mono ui-dim">2:00</span>} className="ui-wispr">
        <div className="ui-viewer" aria-live="polite">
          <div className="ui-viewer-top">
            <span className="ui-mono">FR {String(cur + 1).padStart(2, '0')} · {tc(c.at)}</span>
            <span className={`ui-score${c.score ? ' on' : ''}`}><span className="ui-mono">Human 0</span><b>Wispr {c.score ?? 0}</b></span>
          </div>
          <p className="ui-said" key={cur}>{c.said}</p>
          <div className="ui-viewer-foot" key={'f' + cur}>
            <span className={`ui-chip${aha ? ' ui-chip-hot' : ''}`}>{c.tag}</span>
            <span className="ui-note">{c.note}</span>
          </div>
        </div>
        <div className="ui-track">
          <div className="ui-controls">
            <button type="button" className="ui-btn" onClick={() => { if (cur >= CLIPS.length - 1) setCur(0); setPlaying((p) => !p); }} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <svg viewBox="0 0 12 12"><path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" /></svg> : <svg viewBox="0 0 12 12"><path d="M3.5 2.2 9.5 6l-6 3.8z" fill="currentColor" /></svg>}
            </button>
            <span className="ui-mono ui-dim">{tc(c.at)} / 2:00</span>
          </div>
          <div className="ui-lane">
            <div className="ui-acts" aria-hidden="true">
              {ACTS.map(([t, a, b]) => <span key={t} style={{ left: `${(a / END) * 100}%`, width: `${((b - a) / END) * 100}%` }}>{t}</span>)}
            </div>
            <ol className="ui-clips">
              {CLIPS.map((k, n) => {
                const next = CLIPS[n + 1]?.at ?? END;
                const hot = k.tag.startsWith('Aha') || k.tag === 'Launch';
                return (
                  <li key={k.at} style={{ left: `${(k.at / END) * 100}%`, width: `${((next - k.at) / END) * 100}%` }}>
                    <button type="button" className={`ui-clip${hot ? ' hot' : ''}${n === cur ? ' cur' : ''}`} onClick={() => { setPlaying(false); setCur(n); }} aria-label={`Frame ${n + 1}, ${tc(k.at)}, ${k.tag}`} aria-pressed={n === cur} />
                  </li>
                );
              })}
            </ol>
            <span className="ui-playhead" style={{ left: `${(c.at / END) * 100}%` }} aria-hidden="true" />
            <div className="ui-ruler" aria-hidden="true">{[0, 30, 60, 90, 120].map((s) => <span key={s} style={{ left: `${(s / END) * 100}%` }}>{tc(s)}</span>)}</div>
          </div>
        </div>
      </Win>
    </Stage>
  );
}

/* ── 04 · a typical launch: a launch board on four weeks, each workstream a card on the day it starts
   (the posting's Notion timeline; days read from it) */

const START = Date.UTC(2025, 8, 19);
const DAYS = 32; // Sep 19 → Oct 20: the posting's four weeks, and room for the last cards' labels
const PLAN: { g: string; rows: [string, number][] }[] = [
  { g: 'Set-up', rows: [['Team assembly, tasks and delegation', 0], ['Project scope finalised, payment done', 0], ['Project management set-up for QC', 6]] },
  { g: 'Creative', rows: [['Launch video and offer', 2], ['Hook ideas to package the launch', 3], ['Twitter virality guide and brief', 4], ['LinkedIn virality guide and brief', 5], ['Video assets for influencers', 13]] },
  { g: 'Distribution', rows: [['List of Twitter influencers', 15], ['List of Twitter AI pages', 17], ['Outreach, negotiation and payment', 20], ['List of investors', 20], ['List of LinkedIn AI influencers', 21], ['Engagement pod with investors', 22]] },
];
const date = (d: number) => new Date(START + d * 864e5);

export function LaunchUI() {
  const { ref, state } = useStage<HTMLElement>();
  let k = 0;
  return (
    <Stage n="06" label="A typical launch" wide state={state} stageRef={ref} caption="A typical launch: fourteen workstreams over four weeks, each on the day it starts">
      <Win title="Launch plan" meta={<span className="ui-mono ui-dim">Sep 19 → Oct 20</span>} className="ui-plan">
        <div className="ui-scroll">
          <div className="ui-plan-in" style={{ '--days': DAYS } as CSSProperties}>
            <div className="ui-days" aria-hidden="true">
              {Array.from({ length: DAYS }, (_, d) => {
                const dt = date(d); const wk = dt.getUTCDay() === 0 || dt.getUTCDay() === 6;
                return <span key={d} className={wk ? 'we' : undefined}><b>{d === 0 || dt.getUTCDate() === 1 ? dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) : ''}</b>{dt.getUTCDate()}</span>;
              })}
            </div>
            {PLAN.map((grp) => (
              <section key={grp.g} className="ui-plan-g">
                <p className="ui-sub">{grp.g}</p>
                <ol>
                  {grp.rows.map(([t, d]) => (
                    <li key={t} style={{ ...i(k++), '--d': d } as CSSProperties}><span className="ui-card">{t}</span></li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </Win>
    </Stage>
  );
}

/* ── 05 · a typical day: a day calendar (the posting's), its five blocks, the now line */

const DAY: { from: number; to: number; t: string; d?: string }[] = [
  { from: 9.5, to: 10, t: 'Daily stand-up with creator managers' },
  { from: 10.5, to: 12.5, t: 'Storyboard working session with the Creative Director', d: 'Main launch video, lock by Friday' },
  { from: 14.5, to: 15.5, t: 'Launch outcome alignment with Anton (Lovable)', d: '10am Stockholm' },
  { from: 16, to: 18, t: 'Deep work: ads performance analysis', d: 'Creatives, demographics, use cases' },
  { from: 21.5, to: 22.25, t: 'Interview: SF filmmaker', d: '9am San Francisco' },
];
// the day's axis: 9am–6:30pm, then the empty evening folded into a break, then 9–10:30pm (compact)
const PX = 40, GAP = 22, NOW = 13.33;
const SEGS: [number, number][] = [[9, 18.5], [21, 22.5]];
const y = (h: number) => { let top = 0; for (const [a, b] of SEGS) { if (h <= b) return top + Math.max(0, h - a) * PX; top += (b - a) * PX + GAP; } return top; };
const HEIGHT = SEGS.reduce((t, [a, b]) => t + (b - a) * PX, 0) + GAP * (SEGS.length - 1);
const hh = (h: number) => { const H = Math.floor(h), m = Math.round((h - H) * 60); return `${((H + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''}${H >= 12 ? 'pm' : 'am'}`; };
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 22];

export function DayUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="07" label="A typical day" state={state} stageRef={ref} caption="A typical day: creators, the creative director, a founder, the ads, a hire">
      <Win title="Tuesday, October 27" meta={<span className="ui-mono ui-dim">Day</span>}>
        <div className="ui-day" style={{ height: HEIGHT }}>
          {HOURS.map((h) => <span key={h} className="ui-hour" style={{ top: y(h) }}><span className="ui-mono">{hh(h)}</span></span>)}
          <span className="ui-fold" style={{ top: y(18.5), height: GAP }} aria-hidden="true"><span className="ui-mono">6:30 – 9pm</span></span>
          <ol>
            {DAY.map((b, n) => (
              <li key={b.t} className={b.to - b.from <= 1 ? "short" : undefined} style={{ ...i(n), top: y(b.from) + 1, height: y(b.to) - y(b.from) - 2 } as CSSProperties}>
                <span className="ui-ev-t">{b.t}</span>
                <span className="ui-mono ui-dim">{hh(b.from)} – {hh(b.to)}{b.d ? ` · ${b.d}` : ''}</span>
              </li>
            ))}
          </ol>
          <span className="ui-now" style={{ top: y(NOW) }} aria-hidden="true" />
        </div>
      </Win>
    </Stage>
  );
}

/* ── 06 · 220K: an outreach dashboard — the number, and the field of squares, one per hundred */

export function OutreachUI() {
  const { ref, state } = useStage<HTMLElement>();
  const [n, setN] = useState(220000);
  useEffect(() => {
    if (state !== 'play') return;
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1800); setN(Math.round(220000 * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    setN(0); raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);
  return (
    <Stage n="08" label="Reaching out to 220K influencers" state={state} stageRef={ref}>
      <Win title="Outreach" meta={<span className="ui-mono ui-dim">All channels</span>}>
        <div className="ui-kpi">
          <div><p className="ui-sub">Influencers contacted</p><p className="ui-big" aria-label="220,000">{n.toLocaleString('en-US')}</p></div>
          <span className="ui-chip">1 square = 100</span>
        </div>
        <svg className="ui-field" viewBox="0 0 440 200" role="img" aria-label="2,200 squares, one for every hundred of 220,000 influencers">
          <defs><pattern id="ui-dot" width="8" height="8" patternUnits="userSpaceOnUse"><rect x="2" y="2" width="4" height="4" rx="1" fill="currentColor" /></pattern></defs>
          <rect width="440" height="200" fill="url(#ui-dot)" />
        </svg>
      </Win>
    </Stage>
  );
}

/* ── 07 · the creative brief: a brief doc, its seven references attached, the thread it is for */

const REFS: [string, string, string][] = [
  ['post', 'Post', 'An inspirational Twitter post'],
  ['post', 'Post', 'A second one'],
  ['book', 'Chapter', 'Polymaths, Peter Hollins'],
  ['quote', 'Quote', '“I decided to take a calligraphy class…” Steve Jobs, Stanford, 2005'],
  ['paper', 'Paper', 'Hot streaks in artistic, cultural and scientific careers, Nature, 2018'],
  ['graph', 'Graph', 'Explore → explore → explore → breakthrough'],
  ['idea', 'Working theory', 'Collisions create ideas (the Medici effect)'],
];
const Glyph = ({ k }: { k: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    {k === 'post' && <><rect x="3" y="3" width="10" height="10" rx="2" /><path d="M5.5 6.5h5M5.5 9h3" /></>}
    {k === 'book' && <><path d="M3 4.5c2-1 3.5-1 5 0v8c-1.5-1-3-1-5 0zM13 4.5c-2-1-3.5-1-5 0v8c1.5-1 3-1 5 0z" /></>}
    {k === 'quote' && <><path d="M4 10.5V8c0-1.5.8-2.5 2.5-3M9 10.5V8c0-1.5.8-2.5 2.5-3" /></>}
    {k === 'paper' && <><path d="M4.5 2.5h5l2.5 2.5v8.5h-7.5z" /><path d="M6.5 7.5h3.5M6.5 10h3.5" /></>}
    {k === 'graph' && <><path d="M3 12.5h10" /><path d="M4 10.5l2.5-2 2 1.2 3.5-4.2" /></>}
    {k === 'idea' && <><circle cx="6.5" cy="8" r="3" /><circle cx="9.5" cy="8" r="3" /></>}
  </svg>
);

export function BriefUI() {
  const { ref, state } = useStage<HTMLElement>();
  return (
    <Stage n="09" label="A creative brief" state={state} stageRef={ref} caption="A creative brief: seven references from different fields, one idea">
      <Win title="Creative brief" meta={<span className="ui-mono ui-dim">For writers</span>}>
        <div className="ui-brief">
          <p className="ui-mono ui-dim">Thread · for Kennan, Icon</p>
          <p className="ui-doc-h">Why polymaths make the best entrepreneurs</p>
          <p className="ui-sub">References · 7</p>
          <ol className="ui-refs">
            {REFS.map(([k, t, d], n) => (
              <li key={n} style={i(n)}><span className="ui-glyph"><Glyph k={k} /></span><span><span className="ui-ref-k">{t}</span><span className="ui-ref-d">{d}</span></span></li>
            ))}
          </ol>
          <p className="ui-send"><span className="ui-btn-solid">Hand off to writers</span><span className="ui-mono ui-dim">Hook, flow, visuals in the brief</span></p>
        </div>
      </Win>
    </Stage>
  );
}
