import type { ReactNode } from 'react';
import SiteFooter from '../flow/SiteFooter';
import SiteChrome from '../SiteChrome';
import HtmlMark from '../HtmlMark';
import DitherClip from './DitherClip';
import EdLightbox from './EdLightbox';
import { CAREERS_EMAIL } from './content';
import '../sections.css';
import '../flow/flow.css';
import '../legal/legal.css';
import './ed.css';

/* A role as a long read (/careers/creative-director, /head-of-growth, /thinker-writer; 2026-11-27): the white page with the rails and the
   site's chrome; a cover from rail to rail, as a Notion page's, filled by the role's clip as a 1-bit
   dither (DitherClip); the title and the way to apply (a cold email) below, in the 512px column; the role's text (children:
   EdPart sections, word for word from its posting); the title and the cold email again; the footer.
   Styles: ed.css. */

// the text's type: 'plain' (the live pages since 2026-11-28: two styles only — Season Mix for the title and
// the part heads, the rest, step heads and the lines set apart included, in the body's 12px Plex Mono caps and
// ink; ed.css .ed-plain), 'mono' (/exp/roles-v1: the first treatment, the step heads and the lines set apart
// in Season Mix 20/32px) or 'reading' (/exp/careers-type: the body in Inter 16px, sentence case; ed.css .ed-read)
export type EdType = 'mono' | 'reading' | 'plain';

export type Cover = { full?: boolean; /* the image meets the cover's top and bottom rules */ src: string; focus?: [number, number]; tone?: [number, number]; rate?: number };

const INK: [number, number, number] = [0.36, 0.36, 0.36]; // a soft grey: the covers stay light

// the way to apply: a cold email, at the top and the foot (the role's form taken off, 2026-11-29); to the
// addresses the posting names (the other roles, 2026-11-30), a button each with whom it writes to, or the
// site's careers address
const Ctas = ({ title, email }: { title: string; email: string[] }) => (
  <div className="ed-ctas">
    {email.map((to) => (
      <a key={to} className="ed-btn" href={`mailto:${to}?subject=${encodeURIComponent(title)}`}>
        {to === CAREERS_EMAIL ? 'Cold email' : `Cold email ${to.split('@')[0]}`} <span aria-hidden="true">↗</span>
      </a>
    ))}
  </div>
);

// a part of the text: its number in brackets over a rule, the title in Season Mix
export function EdPart({ n, id, title, children }: { n: number; id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="ed-part">
      <h2 className="ed-part-h"><span className="ed-part-n">[{String(n).padStart(2, '0')}]</span>{title}</h2>
      {children}
    </section>
  );
}

// a step within a part: its number pale before the title (when the posting numbers its steps)
export function EdStep({ n, id, title, children }: { n?: number; id?: string; title: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="ed-ch">
      <h3 className="ed-ch-h">{n !== undefined && <><span className="ed-ch-n">{n}.</span> </>}{title}</h3>
      {children}
    </section>
  );
}

// a link out of the text, in a new tab
export const Ref = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

// an image from the posting, where the posting places it: the column's width, a hairline round it;
// a click opens it large in a dialog (EdLightbox; the storyboards are dense), at `full` when the posting's
// original is larger than the page's copy
export function EdFig({ src, full, w, h, alt, small }: { src: string; full?: string; w: number; h: number; alt: string; small?: boolean }) {
  return (
    <figure className={`ed-fig${small ? ' ed-fig-sm' : ''}`}>
      <a href={full ?? src} target="_blank" rel="noopener noreferrer" aria-label={`${alt} (view large)`}>
        <img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
      </a>
    </figure>
  );
}

// "the type of person" list, as a checklist the reader ticks
export function EdChecklist({ note, items }: { note: ReactNode; items: ReactNode[] }) {
  return (
    <>
      <p className="ed-aside">{note}</p>
      <div className="ed-check">
        <ul>
          {items.map((t, i) => (
            <li key={i}><label><input type="checkbox" /><span className="ed-box" aria-hidden="true" /><span>{t}</span></label></li>
          ))}
        </ul>
      </div>
    </>
  );
}

// a short posting's text with no parts (the other roles): its paragraphs at the body's 16px rhythm
export const EdText = ({ children }: { children: ReactNode }) => <div className="ed-text">{children}</div>;

/* cover: none for the other roles (2026-11-30), the title then where /careers' is; place: the city, after
   "at Identity Labs"; email: whom to write to (CAREERS_EMAIL when not given); end: false leaves out the title and
   cold email again at the foot (a short posting: they would sit just under the top's); marks: the bold as black
   highlights ('fill') or, as /careers' pitch, in ink within the text's quiet grey ('ink': the other roles, 2026-11-30) */
export default function EdRole({ title, place, cover, email = [CAREERS_EMAIL], type = 'plain', apply = true, end = true, marks = 'fill', children }: { title: string; place?: string; cover?: Cover; email?: string[]; type?: EdType; apply?: boolean; end?: boolean; marks?: 'fill' | 'ink'; children: ReactNode }) {
  const at = place ? `at Identity Labs, ${place}` : 'at Identity Labs';
  return (
    <div className={`${type === 'mono' ? 'ed' : `ed ed-${type === 'reading' ? 'read' : 'plain'}`}${marks === 'ink' ? ' ed-ink' : ''}`}>
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.theme='light'" }} />
      <span className="s2-flow" hidden />
      <HtmlMark name="s2" />
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop-dark"><div className="texture" /></div>
        <div className="backdrop-light" />
      </div>
      <div className="frame rails" aria-hidden="true"><span className="rails-light" /></div>
      <div className="frame lg-ticks" aria-hidden="true">
        <div className="site-header"><span className="tick tick-l" /><span className="tick tick-r" /></div>
      </div>
      <div className="frame lg-veil" aria-hidden="true" />

      {/* the page's own content, at least 90% of a screen tall: on a short posting the footer shows in the screen's last tenth */}
      <div className="ed-page">
      <header className={cover ? 'ed-hero' : 'ed-hero ed-hero--bare'}>
        {cover && (
          <div className={cover.full ? 'frame ed-cover ed-cover--full' : 'frame ed-cover'}>
            <DitherClip src={cover.src} focus={cover.focus ?? [0.5, 0.5]} tone={cover.tone ?? [0, 0.4]} rate={cover.rate ?? 1} ink={INK} label="" />
          </div>
        )}
        <div className="ed-hero-text">
          <a className="ed-back" href="/careers"><span aria-hidden="true">←</span> Careers</a>
          <h1 className="ed-title"><span>{title}</span><span className="ed-pale">{at}</span></h1>
          {apply && <Ctas title={title} email={email} />}
        </div>
      </header>

      <div className="ed-body">
        <article className="ed-article">{children}</article>
      </div>

      {apply && end && (
        <section className="ed-end" aria-label="Apply">
          <p className="ed-end-title">{title}<span className="ed-pale">{at}</span></p>
          <Ctas title={title} email={email} />
        </section>
      )}
      </div>
      <EdLightbox />
      <SiteFooter layout="fib" />
      <SiteChrome />
    </div>
  );
}
