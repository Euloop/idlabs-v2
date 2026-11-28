import type { Metadata } from 'next';
import HeadOfGrowthRole from '../../../../components/careers/roles/HeadOfGrowth';
import { NOINDEX } from '../../../../components/seo';

/* /careers/head-of-growth as it was until 2026-11-28: the step heads and the lines set apart in Season Mix (EdRole type="mono"). */

export const metadata: Metadata = { title: 'Head of Growth, large type — Identity Labs', robots: NOINDEX };

export default function HeadOfGrowthV1() {
  return <HeadOfGrowthRole type="mono" />;
}
