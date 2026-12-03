import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd3Page from '../cd-3/Cd3Page';
import Cd6Film from './Cd6Film';
import './cd6.css';

/* /exp/cd-6 (2026-12-03): /exp/cd-3 as it stands, as if projected from an old film print — the user's
   reference, cinecasero.uy (its grain tile jumping about, its dust-and-hair loop laid over everything),
   made here from scratch and turned to cd-3's white: the dirt dark, as a positive print shows it.
   The page underneath is cd-3's in /exp/cd-5's layout (the note apart, the clapperboard off, the
   process lines centred and held, the plain gallery; 2026-12-03), but the clients from the left; the
   film is one fixed layer over it (Cd6Film). */

export const metadata: Metadata = { title: 'Creative Director, on film — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorFilmPage() {
  return (
    <>
      <Cd3Page noteApart names="left" />
      <Cd6Film />
    </>
  );
}
