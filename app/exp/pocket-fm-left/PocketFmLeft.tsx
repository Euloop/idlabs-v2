'use client';

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import SiteFooter from '../../../components/flow/SiteFooter';
import OptionTabs, { useOption } from '../../../components/flow/OptionTabs';
import FounderCluster from './FounderCluster';

/* /exp/pocket-fm-left (2026-12-08): /exp/pocket-fm left-aligned on #FAFAFA, white cards, and section 1's
   founders as a row of cards (FounderCards). Otherwise as /exp/pocket-fm, whose notes follow.

   Pocket FM Founder Accelerator: the proposal to Pocket FM (2026-12-07). The copy is the Notion doc's,
   word for word (the feedback: no changes to the content). Left out: the doc's notes to the designer
   (the blue links: "Show interface with influencer tick marks", "Create a sankey chart showing …",
   "Show pictures of these people", "Convert org chart …", and the "(animation)" / "(show list)" tags),
   one internal to-do ("—- add people on gamma's board of investors"), the sankey reference image, and
   the sections still TBD (US Employee Engagement, Cost Breakdown) and the rough notes.

   The telling: centred, as /exp/cd-5's text without the set. The page scrolls (Lenis, site-wide);
   each block plays once as it comes into view, on the clock, not the scroll: its words rise in one
   after another, unblurring and filling from grey to ink (cd-3's stage, as transitions).                                           */

const W_STEP = 0.014, W_MAX = 0.35; // s between words; a block's words all start within W_MAX (quick, so a fast scroll never waits)

function Words({ text, lead, from = 0 }: { text: string; lead?: string; from?: number }) {
  const all = [...(lead ? lead.split(' ').map((w) => ({ w, lead: true })) : []), ...text.split(' ').map((w) => ({ w, lead: false }))].filter((x) => x.w);
  const n = all.length;
  return (
    <>
      {all.map(({ w, lead: l }, k) => (
        <Fragment key={k}>
          <span className={`pv-w${l ? ' lead' : ''}`} style={{ '--d': `${(from + Math.min(k * W_STEP, (W_MAX * k) / Math.max(1, n - 1))).toFixed(3)}s` } as CSSProperties}>{w}</span>
          {k < n - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

// a block that plays as it comes into view
function R({ as: Tag = 'div', className = '', children }: { as?: 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'li' | 'tr' | 'ul' | 'section'; className?: string; children: ReactNode }) {
  return <Tag className={`pv-r ${className}`}>{children}</Tag>;
}

function Section({ title, wide, aside, children }: { n?: string; title: string; wide?: boolean; aside?: ReactNode; children: ReactNode }) { // n: the doc's number, no longer shown
  return (
    <>
    {/* a square on each rule line where the section begins (the rails' x: useFrameVars) */}
    <div className="pl-ticks" aria-hidden><span /><span /></div>
    <section className={`pv-sec${wide ? ' wide' : ''}${aside ? ' side' : ''}`}>
      <R className="pv-head">
        <h2 className="pv-h2"><Words text={title} /></h2>
      </R>
      {children}
      {aside && <div className="pl-aside">{aside}</div>}
    </section>
    </>
  );
}

function P({ text, className = '' }: { text: string; className?: string }) {
  return <R as="p" className={`pv-p ${className}`}><Words text={text} /></R>;
}

function List({ items, className = '' }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={`pv-list ${className}`}>
      {items.map((it, k) => <R as="li" key={k}>{it}</R>)}
    </ul>
  );
}

type Cell = string | { lead: string; text: string };
function Table({ head, rows, className = '' }: { head: string[]; rows: Cell[][]; className?: string }) {
  return (
    <div className={`pv-table ${className}`}>
      <table>
        <thead><R as="tr" className="pv-fade-row">{head.map((h) => <th key={h} scope="col">{h}</th>)}</R></thead>
        <tbody>
          {rows.map((row, i) => (
            <R as="tr" key={i}>
              {row.map((c, j) => (
                <td key={j} data-label={head[j]}>
                  {typeof c === 'string' ? <Words text={c} from={j * 0.04} /> : <Words lead={c.lead} text={c.text} from={j * 0.04} />}
                </td>
              ))}
            </R>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* A portrait, a little dithered: drawn into a canvas one cell per CSS pixel (cropped to fill, as
   object-fit: cover), turned grey, its contrast lifted a touch, then an ordered 4×4 Bayer dither down to
   LEVELS greys, with a little of the smooth grey kept under it, shown pixelated. Done live, so the real photos get the same treatment when swapped in. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LEVELS = 6, CELLS = 120, KEEP = 0.3; // KEEP: the share of the smooth grey kept under the dither
function Dither({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, CELLS, CELLS);
      const d = ctx.getImageData(0, 0, CELLS, CELLS);
      const px = d.data, step = 255 / (LEVELS - 1);
      for (let i = 0; i < px.length; i += 4) {
        const k = i / 4, x = k % CELLS, y = (k / CELLS) | 0;
        let v = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        v = (v - 128) * 1.12 + 128; // a touch more contrast
        const v0 = v;
        v += (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.47) * step;
        const q = Math.max(0, Math.min(255, Math.round(v / step) * step));
        px[i] = px[i + 1] = px[i + 2] = q * (1 - KEEP) + Math.max(0, Math.min(255, v0)) * KEEP;
      }
      ctx.putImageData(d, 0, 0);
      cv.setAttribute('data-ready', '');
    };
    img.src = src;
  }, [src]);
  return <canvas ref={ref} width={CELLS} height={CELLS} aria-hidden />;
}

const WRITERS = [
  { name: 'Ruchir Jajoo', note: '(Founder, Identity Labs) driven 400M views', photo: '/assets/pocket-fm/placeholder-1.jpg' },
  { name: 'Carilu Dietrich', note: '(a16z, Lovable)\n- PR advisor', photo: '/assets/pocket-fm/placeholder-2.jpg' },
  { name: 'Julian Wise', note: '(Yale) - Prolific essay-ist. Written for Sam Altman, Justin Kan.', photo: '/assets/pocket-fm/placeholder-3.jpg' },
  { name: 'Giuliano Mana', note: '(Ex-PE) - followed by Marc Andreesen,', photo: '/assets/pocket-fm/placeholder-4.jpg' },
  { name: 'Vivek', note: '(IIT JEE AIR 39) - AI Research Writer, his ‘How to great research’ article liked by Karpathy, Sam Altman', photo: '/assets/pocket-fm/placeholder-5.jpg' },
  { name: 'Rohan Sanghi', note: '(GP $20M Venture Fund )', photo: '/assets/pocket-fm/placeholder-6.jpg' },
  { name: 'Jash Dholani', note: 'Followed by jeff bezos, Marc Andreesen, Jordan Peterson', photo: '/assets/pocket-fm/placeholder-7.jpg' },
];

/* Section 1's founders as cards in a row that runs off the right edge and scrolls sideways (dragged
   with a mouse). Each card: the name and company large, [CLOSED], the line on who they bring,
   a crosshair, and the people around them in two columns. Alex's line and board are the doc's, word
   for word. DUMMY: Grant Lee's and Jeannette's lists are invented placeholders (people and firms that
   don't exist), asked for to fill the cards until the real names come: replace before sending.
   Photos (public/assets/pocket-fm/founder-*.jpg, square crops, 2026-12-08): Alex from Deel's leadership
   page, Jeannette (zu Fürstenberg) from General Catalyst's team page, Grant from South Park Commons'
   interview with him (blog.southparkcommons.com); plain, in black and white (no dither). */
type Founder = { name: string; co: string; line: string; label: string; people: string[]; photo: string; dummy?: boolean };
const FOUNDERS: Founder[] = [
  {
    name: 'Alex Bouaziz', co: '(Deel)', photo: '/assets/pocket-fm/founder-alex.jpg', line: 'He has everyone from YC and A16Z and General Catalyst to engage',
    label: 'People on deel’s board :',
    people: ['Francis deSouza (Google Cloud, formerly Illumina)', 'Todd Ford (formerly Coupa)', 'Anish Acharya (Andreessen Horowitz)', 'Yasmin Razavi (Spark Capital)', 'Philippe Bouaziz (Pagatech)', 'Ali Rowghani (formerly Y Combinator)', 'Franck Cohen (formerly SAP)'],
  },
  {
    name: 'Grant Lee', co: '(Gamma)', photo: '/assets/pocket-fm/founder-grant.jpg', line: 'He has everyone from A16Z',
    label: 'People on gamma’s board :', dummy: true,
    people: ['Maya Lindqvist (Northlight Ventures)', 'Daniel Okafor (Harbor Peak Capital)', 'Priya Raman (Fieldstone Partners)', 'Owen Mercer (Tallgrass Fund)', 'Lena Hoffmann (Brightwater VC)', 'Samuel Ito (Copperline Capital)'],
  },
  {
    name: 'Jeannette', co: '(Managing Director General Catalyst)', photo: '/assets/pocket-fm/founder-jeannette.jpg', line: 'She has everyone in US and Europe VC following her',
    label: 'People following her :', dummy: true,
    people: ['Clara Whitfield (Meridian Ventures)', 'Marcus Feldt (Alder & Vane)', 'Sofia Brandt (Kestrel Capital)', 'Ethan Rowe (Summit Line Partners)', 'Nadia Vos (Granite Arc)', 'Theo Lambert (Redwood Hollow Fund)'],
  },
];

/* section 1's two variants (2026-12-08): the founders as one network (FounderCluster, the default), or as cards;
   switched by the bar at the bottom while the section is on screen, kept in the address (?group=) */
const GROUP_OPTS: ['cards' | 'cluster', string][] = [['cluster', 'Cluster'], ['cards', 'Cards']]; // the cluster first: the primary (2026-12-08)
const groupInView = (r: DOMRect, vh: number) => r.top < vh * 0.7 && r.bottom > vh * 0.3;
function TheGroup({ fixed }: { fixed?: 'cards' | 'cluster' }) {
  const [opt, setV] = useOption('group', GROUP_OPTS, 'cluster');
  // a route that fixes the variant (/exp/pocket-fm-cards) shows it alone, without the switch
  const v = fixed ?? opt;
  const box = useRef<HTMLDivElement>(null);
  // a variant mounted after the page has started its reveal: let it in at once
  useEffect(() => {
    if (!box.current?.closest('section')?.querySelector('.pv-head[data-in]')) return;
    box.current.querySelectorAll('.pv-r').forEach((el) => el.setAttribute('data-in', ''));
  }, [v]);
  return (
    <div className="pl-group" ref={box}>
      {v === 'cluster' ? <FounderCluster founders={FOUNDERS} /> : <FounderCards />}
      {!fixed && <OptionTabs label="The group options" selector=".pl-group" when={groupInView}
        groups={[{ label: 'The group', options: GROUP_OPTS, value: v, onChange: (x) => setV(x as typeof v) }]} />}
    </div>
  );
}

function FounderCards() {
  const rail = useRef<HTMLDivElement>(null);
  /* drag to scroll with a mouse (touch and trackpads scroll natively): the row follows the hand, then
     coasts on with the speed it was let go at, slowing smoothly. No snapping: it rests where it stops. */
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let x0 = 0, s0 = 0, down = false, moved = false, raf = 0;
    let vx = 0, lastX = 0, lastT = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      stop();
      down = true; moved = false; x0 = lastX = e.clientX; s0 = el.scrollLeft; lastT = performance.now(); vx = 0;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 3) { moved = true; el.setAttribute('data-drag', ''); }
      if (!moved) return;
      el.scrollLeft = s0 - dx;
      const now = performance.now(), dt = Math.max(1, now - lastT);
      vx = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vx; // px per ms, smoothed
      lastX = e.clientX; lastT = now;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.removeAttribute('data-drag');
      if (!moved || performance.now() - lastT > 80) return; // held still before letting go: no coast
      let v = -vx * 16; // px per frame
      const coast = () => {
        v *= 0.94;
        el.scrollLeft += v;
        raf = Math.abs(v) > 0.3 ? requestAnimationFrame(coast) : 0;
      };
      raf = requestAnimationFrame(coast);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    /* the wheel over the row: a mostly sideways swipe scrolls the cards (kept from the page's smooth
       scroll, Lenis, which would otherwise take it and move the page); anything else goes on to the page */
    const onWheel = (e: WheelEvent) => {
      stop();
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
    };
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      stop();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);
  return (
    <div className="pl-cards">
      <div className="pl-rail" ref={rail}>
        {FOUNDERS.map((f) => {
          return (
            <R key={f.name} as="section" className="pl-card">
              {/* the badge's layout (reference, 2026-12-08): the facts in the corners, each with a tiny
                  label under it, a crosshair in the dead centre with a small block of text beside it */}
              <div className="pl-card-top">
                <div>
                  <span className="pl-photo pv-fade"><img src={f.photo} alt="" width={96} height={96} draggable={false} /></span>
                  <h3 className="pl-name"><Words text={f.name} /></h3>
                  <p className="pl-micro"><Words text={f.co} from={0.1} /></p>
                </div>
                <span className="pl-tag pv-fade">[Closed]</span>
              </div>
              <div className="pl-card-mid">
                <p className="pl-line"><Words text={f.line} from={0.15} /></p>
                <span className="pl-cross pv-fade" aria-hidden />
              </div>
              <div className="pl-card-people">
                <p className="pl-micro pl-label"><Words text={f.label} from={0.2} /></p>
                <ul>
                  {f.people.map((p) => <li key={p}><Words text={p} from={0.25} /></li>)}
                </ul>
              </div>
            </R>
          );
        })}
      </div>
    </div>
  );
}

/* the frame's inner edges, measured off the rails themselves (their width follows the viewport's width
   and, at some sizes, its height: globals.css), into --fl / --fin on the page, for the full-width
   sections. Phones hide the rails; the CSS fallback stands there. */
function useFrameVars() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.pv.pl');
    const rails = document.querySelector<HTMLElement>('.frame.rails');
    if (!page || !rails) return;
    const set = () => {
      const r = rails.getBoundingClientRect();
      if (r.width < 10) { page.style.removeProperty('--fl'); page.style.removeProperty('--fin'); page.removeAttribute('data-frame'); return; }
      const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 24;
      page.style.setProperty('--fl', `${r.left + pad}px`);
      page.style.setProperty('--fin', `${r.width - 2 * pad}px`);
      page.style.setProperty('--rl', `${r.left}px`);
      page.style.setProperty('--rr', `${r.right}px`);
      page.setAttribute('data-frame', '');
      // each pair of section squares in the middle of its gap: from the bottom of the section above (its
      // last block's box, margins left out) to the top of the next section's heading
      page.querySelectorAll<HTMLElement>('.pl-ticks').forEach((t) => {
        const prev = t.previousElementSibling as HTMLElement | null;
        const head = (t.nextElementSibling as HTMLElement | null)?.querySelector<HTMLElement>('.pv-head');
        if (!prev || !head) return;
        const last = (prev.lastElementChild as HTMLElement | null) ?? prev;
        const from = prev.classList.contains('pv-hero') ? prev.getBoundingClientRect().bottom : last.getBoundingClientRect().bottom;
        const to = head.getBoundingClientRect().top, at = t.getBoundingClientRect().top;
        t.style.setProperty('--tk', `${Math.round((from + to) / 2 - at)}px`);
      });
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(rails);
    ro.observe(page);
    document.fonts?.ready.then(set);
    window.addEventListener('resize', set);
    return () => { ro.disconnect(); window.removeEventListener('resize', set); };
  }, []);
}

/* Section 2's sankey, one chart (the doc's brief: "$300K → x influencers → and the investors they cover
   of the total; $2M → 10x more influencers → 90% of investors covered"): both budgets through shared
   columns, $300K in grey and $2M in ink.
     budget: the two bars, sized 0.3 : 2
     influencers: slots of ten; $300K pays for 2 (20), $2M for 35 (300–400)
     target investors: the list in ten tenths; $300K reaches 4 (40%: the user's slide of 2026-12-08, the
       doc gives no figure), $2M 9 (90%); nested brackets mark the two shares
   Bands are spread evenly (slot j % pays → tenth j % reach), so every reached tenth receives bands of the
   budget that reaches it; each node's height is shared by the bands leaving or arriving there.
   In view (data-in) it plays as a flow: budgets, bands out ($300K first), slots, bands on, the list, the
   shares. */
const SKC = { W: 640, top: 30, srcX: 0, srcW: 2, infX: 270, infW: 2, invX: 568, invW: 2, SLOT: 6, SG: 2, TG: 6, GAP: 40, GG: 26 };
const TRACKS = [
  { cls: 'a', label: '$300K', count: '20', pays: 2, reach: 4, share: '40%', budget: 0.3 },
  { cls: 'b', label: '$2M', count: '300–400', pays: 35, reach: 9, share: '90%', budget: 2 },
];
function Sankey() {
  /* every label 12px on screen: the chart scales with its width, so its text size is set in its own units
     from the width it is drawn at (--fs), kept on resize */
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const set = () => {
      const w = svg.getBoundingClientRect().width, vb = svg.viewBox.baseVal.width;
      if (w > 0 && vb > 0) svg.style.setProperty('--fs', `${(12 * vb) / w}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);
  const { top, srcX, srcW, infX, infW, invX, invW, SLOT, SG, TG, GAP, GG } = SKC;
  // groups held apart by GG: the slots ($300K's | $2M's) and the tenths (both reach | $2M only | nobody);
  // every column the same height
  const s1 = TRACKS[0].pays, s2 = s1 + TRACKS[1].pays, r1 = TRACKS[0].reach, r2 = TRACKS[1].reach;
  const colH = s2 * (SLOT + SG) - SG + GG; // only the slots paid for; the pool's unused ones aren't drawn
  const TH = (colH - 9 * TG - 2 * GG) / 10;
  const slotY = (i: number) => top + i * (SLOT + SG) + (i >= s1 ? GG : 0);
  // the unreached tenth drawn at a third of its height; what it frees widens the gap above the $2M-only
  // group, which sits lower for it
  const TH10 = TH / 3, FREE = TH - TH10;
  const tenthY = (i: number) => top + i * (TH + TG) + (i >= r1 ? GG + FREE : 0) + (i >= r2 ? GG : 0);
  const tenthH = (i: number) => (i >= r2 ? TH10 : TH);
  const band = (x1: number, a1: number, b1: number, x2: number, a2: number, b2: number) => {
    const xm = (x1 + x2) / 2;
    return `M${x1},${a1.toFixed(1)} C${xm},${a1.toFixed(1)} ${xm},${a2.toFixed(1)} ${x2},${a2.toFixed(1)} L${x2},${b2.toFixed(1)} C${xm},${b2.toFixed(1)} ${xm},${b1.toFixed(1)} ${x1},${b1.toFixed(1)} Z`;
  };
  // budgets: two bars over the column's height, by budget, a gap between
  const usable = colH - GAP, sum = TRACKS.reduce((t, x) => t + x.budget, 0);
  const srcs = TRACKS.map((tr, t) => {
    const h = Math.max(18, (usable * tr.budget) / sum);
    return { y: t === 0 ? top : top + colH - Math.max(18, (usable * TRACKS[1].budget) / sum), h };
  });
  // slots: $300K's first, then $2M's
  const slot0 = [0, TRACKS[0].pays];
  // the right-hand bands of both tracks, counted per tenth first so each tenth's height can be shared
  const links = TRACKS.flatMap((tr, t) => Array.from({ length: Math.max(tr.pays, tr.reach) }, (_, j) => ({ t, slot: slot0[t] + (j % tr.pays), tenth: j % tr.reach })));
  const outs = new Map<number, number>(), ins = new Map<number, number>();
  links.forEach((l) => { outs.set(l.slot, (outs.get(l.slot) ?? 0) + 1); ins.set(l.tenth, (ins.get(l.tenth) ?? 0) + 1); });
  const usedO = new Map<number, number>(), usedI = new Map<number, number>();
  const right = links.map((l, i) => {
    const oh = SLOT / outs.get(l.slot)!, ih = TH / ins.get(l.tenth)!;
    const o = usedO.get(l.slot) ?? 0, n = usedI.get(l.tenth) ?? 0;
    usedO.set(l.slot, o + 1); usedI.set(l.tenth, n + 1);
    const a1 = slotY(l.slot) + o * oh, a2 = tenthY(l.tenth) + n * ih;
    return { d: band(infX + infW, a1, a1 + oh, invX, a2, a2 + ih), cls: TRACKS[l.t].cls, delay: 1.1 + l.t * 0.25 + i * 0.012 };
  });
  const left = TRACKS.flatMap((tr, t) => Array.from({ length: tr.pays }, (_, i) => {
    const s = srcs[t], sh = s.h / tr.pays, y = slotY(slot0[t] + i);
    return { d: band(srcX + srcW, s.y + i * sh, s.y + (i + 1) * sh, infX, y, y + SLOT), cls: tr.cls, delay: 0.2 + t * 0.2 + i * 0.012 };
  }));
  const end = (r: number) => tenthY(r - 1) + TH;
  const H = top + colH + 6;
  const bx = invX + invW;
  return (
    <R as="div" className="pl-sankey">
      {/* the frame trimmed to what is drawn (the bars to the end of the 90% label), so the chart's visible
          centre is the page's */}
      <svg ref={svgRef} viewBox={`0 0 ${bx + 92} ${H}`} role="img" aria-label="With $300K, 20 of 400 influencers reach 40% of the target investors; with $2M, 300 to 400 influencers reach 90%.">
        {/* $300K's bands hatched, so they stay distinct from $2M's through the crossings */}
        <defs>
          <pattern id="sk-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill="#fcfcfc" />
            <line x1="0" y1="0" x2="0" y2="5" stroke="#8a8a8a" strokeWidth="1.6" />
          </pattern>
          {/* $2M's bands shade along their run, light to dark: pale at the budget, grey through the
              influencers, darkest where they reach the list */}
          <linearGradient id="skg-l" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a7a7a" stopOpacity=".07" />
            <stop offset="1" stopColor="#3a3a3a" stopOpacity=".1" />
          </linearGradient>
          <linearGradient id="skg-r" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a3a3a" stopOpacity=".1" />
            <stop offset="1" stopColor="#0d0d0d" stopOpacity=".15" />
          </linearGradient>
        </defs>
        <text className="sk-cap" x={srcX} y={14}>Budget</text>
        <text className="sk-cap" x={infX} y={14}>Influencers</text>
        <text className="sk-cap" x={bx} y={14} textAnchor="end">Target investors</text>
        {left.map((b, i) => <path key={`l${i}`} className={`sk-band ${b.cls} lft`} d={b.d} style={{ ['--d' as string]: `${b.delay.toFixed(3)}s` }} />)}
        {right.map((b, i) => <path key={`r${i}`} className={`sk-band ${b.cls} rgt`} d={b.d} style={{ ['--d' as string]: `${b.delay.toFixed(3)}s` }} />)}
        {srcs.map((s, t) => <rect key={t} className={`sk-node src ${TRACKS[t].cls}`} x={srcX} y={s.y} width={srcW} height={s.h} />)}
        {srcs.map((s, t) => <text key={`st${t}`} className="sk-label src" x={srcX + srcW + 8} y={s.y + 12}>{TRACKS[t].label}</text>)}
        {Array.from({ length: s2 }, (_, i) => {
          const cls = i < slot0[1] ? 'a' : i < slot0[1] + TRACKS[1].pays ? 'b' : 'off';
          return <rect key={i} className={`sk-node inf ${cls}`} x={infX} y={slotY(i)} width={infW} height={SLOT} />;
        })}
        {TRACKS.map((tr, t) => <text key={`it${t}`} className="sk-label inf" x={infX + infW + 8} y={slotY(slot0[t] + (t ? 3 : 0)) + 9}>{tr.count}</text>)}
        {Array.from({ length: 10 }, (_, i) => <rect key={i} className={`sk-node inv${i < TRACKS[0].reach ? ' on both' : i < TRACKS[1].reach ? ' on only' : ''}`} x={invX} y={tenthY(i)} width={invW} height={tenthH(i)} />)}
        {/* the shares, nested: 40% ($300K) inside 90% ($2M) */}
        <path className="sk-brk sk-late a" d={`M${bx + 8},${top} h6 V${end(4)} h-6`} />
        <text className="sk-label sk-late" x={bx + 20} y={(top + end(4)) / 2 + 5}>40%</text>
        <path className="sk-brk sk-late b" d={`M${bx + 46},${top} h6 V${end(9)} h-6`} />
        <text className="sk-label strong sk-late" x={bx + 58} y={(top + end(9)) / 2 + 5}>90%</text>
      </svg>
      <p className="sk-key"><span className="a" />$300K passthrough<span className="b" />$2M passthrough</p>
    </R>
  );
}

export default function PocketFmLeft({ group }: { group?: 'cards' | 'cluster' } = {}) {
  useFrameVars();
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.pv-r')];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // plays once and stays: resetting a block as it leaves made the ones near the screen's edge flicker
        if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px 15% 0px' }); // starts just before it is on screen
    /* the home page's start loader runs over the page first (html[data-loader] 'run' / 'zoom'); the text
       waits for it, so the hero plays in as the loader clears, not unseen beneath it */
    const html = document.documentElement;
    const loading = () => ['run', 'zoom'].includes(html.dataset.loader ?? '');
    let started = false;
    const start = () => { if (started || loading()) return; started = true; mo.disconnect(); els.forEach((el) => io.observe(el)); };
    const mo = new MutationObserver(start);
    mo.observe(html, { attributes: true, attributeFilter: ['data-loader'] });
    start();
    return () => { mo.disconnect(); io.disconnect(); };
  }, []);

  return (
    <>
    <main className="pv pl">

      <header className="pv-hero">
        <R as="h1" className="pv-h1"><Words text="Pocket FM Founder Accelerator" /></R>
        <R as="p" className="pv-lede">
          <Words text="A group of 5-10 founders of $1B+ companies, all growing their personal brands together." from={0.5} />{' '}
          <span className="pv-mark-hi"><Words text="The cohort creates network effects that are impossible to achieve individually" from={0.9} /></span>
        </R>
      </header>

      <Section n="1" title="Cross-pollination of founder folllowing">
        <P text="When one founder likes a post from another, everyone who follows the first founder sees it - investors, operators, other CEOs. Each founder gets organic access to the most important people following every other founder in the group" />
        <TheGroup fixed={group} />
      </Section>

      <Section n="2" title="Employ 5x more influencers, reach 90% of all target investors at 1/3rd the cost (bulk discount)" aside={<Sankey />}>
        <List className="pv-compare" items={[
          <Words key="a" text="With $300K passthrough, you can work with 20 influencers for the year and have 1-2 common nodes with most major investors" />,
          <Words key="b" text="With $2M passthrough, you can work with a 300-400 influencers for the year and have 4-5 common nodes with all major investors" />,
        ]} />
        <P text="With a combined revenue from 6+ clients funds you gain access to 500+ influencers who engage with almost everything the cohort posts. This scale is not possible individually." />
      </Section>

      <Section n="3" title="A world-class editorial team that costs $1.5M a year made affordable through sharing">
        <P text="Instead of having a small team servicing each client individually, you have a world class editorial team cycling between clients in sprints" />
        <P text="A (better than) New York Times quality editorial, creative and analytics team working full time-this team can get 30M views/month themselves and build a strong media company." />
        <P text="Each founder gets a dedicated 11-person team that produces three to four months of content in a single one-month sprint. Founders rotate through sprints, so the team stays creatively fresh. Between sprints, the analytics team handles posting, distribution, and optimisation." />
        <R as="h3" className="pv-h3 pv-wtitle"><Words text="Principal Writers:" /></R>
        {/* each Notion line split into the name and the rest, word for word. The photos are placeholders
            (public/assets/pocket-fm/placeholder-*.jpg, randomuser.me) until the real ones come: swap `photo`. */}
        <div className="pv-writers">
          {WRITERS.map((w) => (
            <R key={w.name} className="pv-writer">
              <span className="pv-face pv-fade"><Dither src={w.photo} /></span>
              <span className="pv-wname"><Words text={w.name} from={0.15} /></span>
              <span className="pv-wnote">
                {/* a \n in a note breaks the line there */}
                {w.note.split('\n').map((line, i) => <span key={i} className="pv-wline"><Words text={line} from={0.3 + i * 0.15} /></span>)}
              </span>
            </R>
          ))}
        </div>
      </Section>

      <Section title="Outcomes" wide>
        <div className="pv-cols">
        <div className="pv-col">
        <R as="h3" className="pv-h3"><Words text="Quantitative:" /></R>
        <List className="pv-outcomes" items={[
          <Words key={1} text="Rohan with 50K followers" />,
          <Words key={2} text="20M+ views across all content in 12 months." />,
          <Words key={3} text="Upto 5 podcast appearances with 500K+ views each." />,
          <Words key={4} text="20+ LPs and investors of $10B funds following you" />,
        ]} />
        </div>
        <div className="pv-col">
        <R as="h3" className="pv-h3"><Words text="Qualitative:" /></R>
        <List className="pv-outcomes" items={[
          <Words key={1} text="The impact that Rohan Nayak created, create that at least 3 times in the year" />,
          <Words key={2} text="PocketFM on every VC Market Map" />,
          <Words key={3} text="All these funds notice/follow Rohan" />,
          <Words key={4} text="Rohan as recognised as Amjad (Replit), Tanay Kothari (Wispr Flow)" />,
          <Words key={5} text="Rohan gets invited to many podcasts" />,
        ]} />
        </div>
        </div>
      </Section>

      <Section title="Operations to achieve this">
        <P text="Doing the same client's work month-over-month kills creativity. The team becomes stale, the ideas become predictable, and the quality silently degrades. So we invert the model: three to four months of content is produced in a single one-month sprint. The team then jumps to the next client and stays fresh." />
        <P text="This requires a slightly larger team per client — roughly 11 people — but the output quality is dramatically higher because no one is grinding through month four of the same account." />
      </Section>

      <Section title="What We Actually Ship" wide>
        <P text="Five parallel work streams, one number: 130M+ views per year." />
        <Table head={['Stream', 'Volume', 'Avg Views', 'Annual Views', 'Team']} rows={[
          [{ lead: 'Moonshot Posts', text: '' }, '10/year', '5M each', '50M', '3 moonshot writers, ~10 days per post'],
          [{ lead: 'Flagship Posts', text: '' }, '30/year', '1M each', '30M', '4 flagship writers, ~2.5 posts/writer/wk'],
          [{ lead: 'Daily Tweets', text: '' }, '300/year', '100K each', '30M', '2 idea/tweet guys, 2–3 tweets/day'],
          [{ lead: 'Influencer Amplification', text: '' }, '20/month', '—', '20M', '1 influencer mgr (shared across 3 clients)'],
          [{ lead: 'Engagement Network', text: '' }, 'Continuous', '—', 'Boost', '1 network ops (shared across 3 clients)'],
        ]} />
        <P className="pv-total" text="Total: 30M + 50M + 30M + 20M + network boost = 130M+ views/year." />
      </Section>

      <Section title="Org Chart Per Client" wide>
        <Table head={['Team', 'Role', 'Count', 'Responsibility']} rows={[
          [{ lead: 'Leadership', text: '' }, 'Account Head', '1', 'Owns creative process, reviews all content, sets calendar, client relationship'],
          [{ lead: 'Ideation', text: '' }, 'Idea / Tweet Guys', '2', '4–5 ideas/day each, 2–3 tweets/day, viral research, pipeline fuel'],
          [{ lead: 'Writing', text: '' }, 'Flagship Writers', '4', '~2.5 posts/wk each, 1M avg views target, long-form backbone'],
          [{ lead: 'Writing', text: '' }, 'Moonshot Writers', '3', '~10 days/post, 5M avg views target, landmark content'],
          [{ lead: 'Data & Analytics', text: '' }, 'Influencer Mgr', '1/3', '20 influencer posts/month, creator scouting, shared across 3 clients'],
          [{ lead: 'Data & Analytics', text: '' }, 'Network Ops', '1/3', 'Engagement network, retweet coordination, shared across 3 clients'],
        ]} />
        <P className="pv-total" text="Total: ~11 people per client." />
      </Section>

      <Section title="Governance">
        <P text="The Account Head is the first line of defense. They catch underperformance early through post-mortems and monthly reports. If the account drifts off trajectory, it escalates to Ruchir for course correction." />
      </Section>

      <Section title="What a month looks like" wide>
        <Table className="pv-month" head={['When', 'What Happens', 'Output']} rows={[
          ['Week 1, Days 1–2', { lead: 'Onboarding.', text: 'Deep research on everything the client has done: content, interviews, podcasts, press. Collect photos, past drafts, team contacts for substance, 5 friends for engagement. Taste calibration: show 50–100 examples. Dan Koe-style 13-question reframe. Kickoff delivered as a doc or video, not a call. Welcome gift sent.' }, 'Client fully briefed. Team has deep context.'],
          ['Week 1, Days 3–7', { lead: 'Ideation Sprint.', text: 'Three sessions with the client across the week. Content board (8 experts) contributes. Ruchir invests personal ideation hours. Session > transcript > parse > generate more ideas > next session. Priority #1: find ALL landmark stories. Client does a soft approval: remove what you explicitly hate, keep everything else.' }, '50+ approved ideas with hooks, visuals, and substance notes.'],
          ['Weeks 2–4', { lead: 'Production Sprint.', text: 'Writers produce all content: 30 flagship, 10 moonshot, 300 tweets. Landmark posts produced first. Quality is built in: the account head reviews every piece. Review is accept or reject, not editing. Each piece is scored out of 5. Low scores mean warnings and less pay. High scores mean bonuses. The creative director has a rejection quota.' }, '3 months of content ready to post.'],
          ['Week 3+', { lead: 'Go-Live.', text: 'Posting begins once a 2-week buffer exists. The first post is always the biggest landmark post, engineered to go viral. Post-mortem after every post, sent to the client. Bi-weekly report: detailed, handwritten. Monthly report: exceptional, designed, with creative director analysis.' }, 'Steady posting cadence. Continuous optimization.'],
        ]} />
      </Section>

    </main>
    <SiteFooter layout="fib" />
    </>
  );
}
