import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import PocketFmLeft from '../pocket-fm-left/PocketFmLeft';
import SiteChrome from '../../../components/SiteChrome';
import HtmlMark from '../../../components/HtmlMark';
import StartLoader from '../../../components/flow/StartLoader';
import '../../../components/sections.css';
import '../../../components/flow/flow.css';
import '../../../components/legal/legal.css';
import '../pocket-fm/pocketfm.css';
import '../pocket-fm-left/pocketfm-left.css';

/* /exp/pocket-fm-cards (2026-12-08): /exp/pocket-fm-left exactly, with section 1's founders as the row of
   cards (not the cluster) and no switch between them. Everything else is that page's (PocketFmLeft,
   group="cards"), so the two never drift apart. */

export const metadata: Metadata = { title: 'Pocket FM Founder Accelerator — Identity Labs', robots: NOINDEX };

export default function PocketFmCardsPage() {
  // the home page's frame, as /about: the light page, the rails 1056px apart, their squares at the
  // header's base, the white band behind the fixed header, and the site's navbar (SiteChrome)
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.theme='light'" }} />
      <span className="s2-flow" hidden />
      <HtmlMark name="s2" />
      {/* the home page's start loader, as / mounts it (the reel, the spiral, the logo drawn, then it fades
          onto the page); before the page, so it covers it from first paint */}
      <StartLoader fixed video caption={false} />
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop-dark"><div className="texture" /></div>
        <div className="backdrop-light" />
      </div>
      <div className="frame rails" aria-hidden="true"><span className="rails-light" /></div>
      <div className="frame lg-ticks" aria-hidden="true">
        <div className="site-header"><span className="tick tick-l" /><span className="tick tick-r" /></div>
      </div>
      <div className="frame lg-veil" aria-hidden="true" />
      <PocketFmLeft group="cards" />
      <SiteChrome />
    </>
  );
}
