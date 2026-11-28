import type { Metadata } from 'next';
import HeroVertical from '../components/HeroVertical';
import StartLoader from '../components/flow/StartLoader';
import SectionTwo from '../components/SectionTwo';
import ResearchLab from '../components/flow/ResearchLab';
import SectionThree from '../components/SectionThree';
import MonoTrail from '../components/flow/MonoTrail';
import ToolsByWidth from '../components/flow/ToolsByWidth';
import ServicesCards from '../components/flow/ServicesCards';
import Launches from '../components/flow/Launches';
import SiteFooter from '../components/flow/SiteFooter';
import SiteChrome from '../components/SiteChrome';
import ThemeDriver from '../components/flow/ThemeDriver';
import HeroLight from '../components/flow/HeroLight';
// the diagram's styles (on /home-2 they come with the flowchart variants of Section 2)
import '../components/flow/flow.css';
import HtmlMark from '../components/HtmlMark';
import { HOME_JSON_LD, SITE_URL, ldJson } from '../components/seo';
import PhoneSettle from '../components/flow/PhoneSettle';
// phone layout for this page, last so it wins (2026-11-17)
import '../components/flow/mobile.css';

/* The home page: /home-4 with its picks made and no option tabs (2026-11-14). The "Video first" loader
   (since 2026-11-16; before it, the /hero loader) and
   the clean light hero after it (StartLoader fixed: html[data-intro='fade']); the client's 12 logos,
   no "Our Network" (html[data-clients='picked']); Section 2 Diagram; research papers with the
   Paper cover; tools Research sequence · auto (the research plays itself, then the tools); Services Columns (light); Launches Selected (Float IV with the six,
   then See all → /launches); the Fibonacci footer. The previous home page is at /old-home;
   /home-4 keeps the tabs for trying variants. */

export const metadata: Metadata = {
  title: 'Identity Labs',
  description:
    'Identity Labs is a consulting firm based in London. The largest tech companies on earth rely on our algorithm research, analytics software, and deployed services to reach a billion people.',
  // the launch reel plays X's videos, which refuse another site's referrer (flow/launch-videos.ts)
  referrer: 'no-referrer',
  alternates: { canonical: SITE_URL },
  // Search Console ownership: <meta name="google-site-verification" …> in the home page's head
  verification: { google: 'vyekwV9gh0nVYN6ucO9943PjPdQhwHL3FQWe16Vd-bA' },
  // the start loader as the link preview's video (public/og/loader.mp4: the reel, the spiral, the logo
  // drawn, 10s, H.264 1200 × 630, muted). iMessage and Discord play it; WhatsApp, Slack, X and LinkedIn
  // show the still (app/opengraph-image.jpg). The layout's openGraph is restated: segments merge shallowly.
  openGraph: {
    siteName: 'Identity Labs',
    type: 'website',
    videos: [{ url: `${SITE_URL}/og/loader.mp4`, type: 'video/mp4', width: 1200, height: 630 }],
  },
};

export default function Home() {
  return (
    <>
      {/* who we are, for search and answer engines: the organization and the website (components/seo.ts) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(HOME_JSON_LD) }} />
      {/* light hero and the client's 12 logos, before first paint (HeroLight keeps the light and
          clears it on leaving) */}
      <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.dataset.hero='light';d.dataset.clients='picked'" }} />
      {/* page marker: the shared /home-2 styles key off html[data-s2] (HtmlMark) */}
      <span className="s2-flow" hidden />
      <HtmlMark name="s2" />
      {/* the start loader, "Video first" (2026-11-16): the reel from the first moment (its first half
          shortened), the golden half's spiral, the Fibonacci diagram drawn faint behind it all, then the logo
          drawn in the frame, onto the clean hero; before the hero, so it covers it from first paint */}
      {/* no caption (client feedback 2026-11-21); the Fibonacci lines behind it on desktop only (2026-11-23:
          start-loader.css hides .sl-fib below 960px) */}
      <StartLoader fixed video caption={false} />
      <HeroVertical />
      <HeroLight />
      <SectionTwo noOutro compact />
      <ResearchLab fixed />
      <SectionThree lead="Read our published findings" cover="paper" holes={false} />
      <MonoTrail selector="section.s3 .s3-band" />
      {/* the tools as /home-4's Research sequence · auto (since 2026-11-16; Motion scroll before): the line, then the
          research pieces playing one by one by themselves, the scatter, then the glass card; then the scroll moves
          through the four tools (a screen each); phones keep the cycle */}
      {/* phones: the tools as a slider in the card's place (ToolsByWidth: only the one for the width stays mounted) */}
      <ToolsByWidth />
      <ServicesCards light layout="columns" still />
      <Launches variant="selected" />
      <SiteFooter layout="fib" />
      <SiteChrome />
      <ThemeDriver />
      {/* phones: a swipe never ends between two states of a scroll-driven section (flow/settle.ts) */}
      <PhoneSettle />
    </>
  );
}
