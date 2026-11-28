import type { Metadata } from 'next';
import CreativeDirectorRole from '../../../../components/careers/roles/CreativeDirector';
import { NOINDEX } from '../../../../components/seo';

/* /careers/creative-director as it was until 2026-11-28: the step heads and the lines set apart in Season Mix (EdRole type="mono"). */

export const metadata: Metadata = { title: 'Creative Director, large type — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorV1() {
  return <CreativeDirectorRole type="mono" />;
}
