import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from '../cd-5/Cd5Page';
import '../cd-5/cd5.css';
import '../cd-6/cd6.css';
import './cd7.css';

/* /exp/cd-7 (2026-12-03): /exp/cd-5's old TV — the switching on, the bulging picture, the rounded black
   rim and the shaded sides — showing old film: /exp/cd-6's grain, dust, hairs and scratches in place of
   the tube's grain and scanlines, with the tube's rolling band, its tear and the tracking band kept, and
   glitches now and then (Cd5Page film). cd-5's layout. */

export const metadata: Metadata = { title: 'Creative Director, on film on TV — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorFilmTvPage() {
  return <Cd5Page film />;
}
