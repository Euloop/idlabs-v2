import type { Metadata } from 'next';
import ThinkerWriterRole from '../../../../components/careers/roles/ThinkerWriter';
import { NOINDEX } from '../../../../components/seo';

/* /careers/thinker-writer as it was until 2026-11-28: the step heads and the lines set apart in Season Mix (EdRole type="mono"). */

export const metadata: Metadata = { title: 'Thinker-Writer, large type — Identity Labs', robots: NOINDEX };

export default function ThinkerWriterV1() {
  return <ThinkerWriterRole type="mono" />;
}
