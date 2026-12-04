import type { Metadata } from 'next';
import { NOINDEX } from '../../../../components/seo';
import MusicPicker from './MusicPicker';
import '../../exp.css';

/* /exp/cd-5/music (2026-12-04, the user: a page with the background track options, to play through and
   check): every track in music.ts, played clean or through the set's speaker, with the set's static
   under it or not, and a link to /exp/cd-5 playing it (?music=<key>). */

export const metadata: Metadata = { title: 'TV sounds — Identity Labs', robots: NOINDEX };

export default function TvMusicPage() {
  return <MusicPicker />;
}
