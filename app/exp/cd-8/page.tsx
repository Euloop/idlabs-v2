import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from '../cd-5/Cd5Page';
import '../cd-5/cd5.css';

/* /exp/cd-8 (2026-12-08): /exp/cd-5, with the gallery plain. Scrolling down to it, just before the clips
   come in, the set switches off through its black glitch (Cd5Switch, as the TV on / off switch) and the
   gallery shows as the plain site, no tube, no bend, silent; once it has scrolled past, another glitch
   and the set is back on. Back up into the gallery, the same again. The switch still works by hand. */

export const metadata: Metadata = { title: 'Creative Director, on tape, the gallery plain — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorTapePlainGalleryPage() {
  return <Cd5Page plainGallery />;
}
