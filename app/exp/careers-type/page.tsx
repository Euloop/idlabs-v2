import type { Metadata } from 'next';
import CreativeDirectorRole from '../../../components/careers/roles/CreativeDirector';
import { NOINDEX } from '../../../components/seo';

/* /careers/creative-director, variant (2026-11-28): the reading type — the body in Inter 16px, sentence case;
   mono only for labels; the lines set apart in ink on a rule (EdRole type="reading", ed.css .ed-read). */

export const metadata: Metadata = { title: 'Creative Director, reading type — Identity Labs', robots: NOINDEX };

export default function CareersType() {
  return <CreativeDirectorRole type="reading" />;
}
