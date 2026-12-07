import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import PocketFm from './PocketFm';
import '../../../components/sections.css';
import '../../../components/flow/flow.css';
import './pocketfm.css';

/* /exp/pocket-fm (2026-12-07): the Pocket FM Founder Accelerator proposal, the Notion doc word for word,
   told centred in cd-5's text animations (PocketFm.tsx), with the site footer. The first take, the
   animated diagrams, is kept at /exp/pocket-fm-diagrams. sections.css and flow.css: the footer's, as /about. */

export const metadata: Metadata = { title: 'Pocket FM Founder Accelerator — Identity Labs', robots: NOINDEX };

export default function PocketFmPage() {
  return <PocketFm />;
}
