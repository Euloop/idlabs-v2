import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from './Cd5Page';
import './cd5.css';

/* /exp/cd-5 (2026-12-03): /exp/cd-3 as it stands, played on an old TV — the VHS playback overlay of the
   user's reference (Pinterest, "Recording overlay": PLAY ▶ / SP / VCR TAPE / timecode / VOLUME on a
   rounded CRT) turned to the white theme. The page underneath is cd-3's, untouched; everything here is
   one fixed layer over it (Cd5Tv) and a few rules keyed to html[data-tv] (cd5.css). At load the set
   switches on, and cd-3 comes up with the picture (Cd5Page). */

export const metadata: Metadata = { title: 'Creative Director, on tape — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorTapePage() {
  return <Cd5Page />;
}
