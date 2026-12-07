'use client';

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import SiteFooter from '../../../components/flow/SiteFooter';

/* Pocket FM Founder Accelerator: the proposal to Pocket FM (2026-12-07). The copy is the Notion doc's,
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

function Section({ title, children }: { n?: string; title: string; children: ReactNode }) { // n: the doc's number, no longer shown
  return (
    <section className="pv-sec">
      <R className="pv-head">
        <h2 className="pv-h2"><Words text={title} /></h2>
      </R>
      {children}
    </section>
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

export default function PocketFm() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.pv-r')];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // plays once and stays: resetting a block as it leaves made the ones near the screen's edge flicker
        if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px 15% 0px' }); // starts just before it is on screen
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
    <main className="pv">
      <a className="wordmark pv-mark" href="/" aria-label="Identity Labs home">
        <span>Identity</span>
        <span className="wm-space"> </span>
        <em>Labs</em>
      </a>

      <header className="pv-hero">
        <R as="h1" className="pv-h1"><Words text="Pocket FM Founder Accelerator" /></R>
        <R as="p" className="pv-lede">
          <Words text="A group of 5-10 founders of $1B+ companies, all growing their personal brands together." from={0.5} />{' '}
          <span className="pv-mark-hi"><Words text="The cohort creates network effects that are impossible to achieve individually" from={0.9} /></span>
        </R>
      </header>

      <Section n="1" title="Cross-pollination of founder folllowing">
        <P text="When one founder likes a post from another, everyone who follows the first founder sees it - investors, operators, other CEOs. Each founder gets organic access to the most important people following every other founder in the group" />
        <List className="pv-founders" items={[
          <>
            <Words text="(Closed) Alex Bouaziz (Deel) - He has everyone from YC and A16Z and General Catalyst to engage" />
            <span className="pv-sub"><Words text="People on deel’s board : Francis deSouza (Google Cloud, formerly Illumina) and Todd Ford (formerly Coupa), plus Anish Acharya (Andreessen Horowitz), Ali Rowghani (formerly Y Combinator), Yasmin Razavi (Spark Capital), Philippe Bouaziz (Pagatech) and Franck Cohen (formerly SAP)." from={0.3} /></span>
          </>,
          <Words key="g" text="(Closed) Grant Lee (Gamma) - He has everyone from A16Z" />,
          <Words key="j" text="(Closed) Jeannette (Managing Director General Catalyst) - She has everyone in US and Europe VC following her" />,
        ]} />
      </Section>

      <Section n="2" title="Employ 5x more influencers, reach 90% of all target investors at 1/3rd the cost (bulk discount)">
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

      <Section title="Outcomes">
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

      <Section title="What We Actually Ship">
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

      <Section title="Org Chart Per Client">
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

      <Section title="What a month looks like">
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
