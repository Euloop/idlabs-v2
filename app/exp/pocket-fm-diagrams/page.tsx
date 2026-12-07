import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import PocketFmDiagrams from './PocketFmDiagrams';
import './pocketfm-diagrams.css';

/* /exp/pocket-fm-diagrams (2026-12-07): the first take on the Pocket FM proposal, kept as it was when the
   narration (/exp/pocket-fm) replaced it: the two tracks as animated diagrams (one post → influencers →
   the circle of target investors), then the points in detail with a sankey and the founder and writer cards. */

export const metadata: Metadata = { title: 'Pocket FM Founder Accelerator, diagrams — Identity Labs', robots: NOINDEX };

export default function PocketFmDiagramsPage() {
  return <PocketFmDiagrams />;
}
