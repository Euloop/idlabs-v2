import type { Metadata } from 'next';
import HeadOfGrowthRole from '../../../components/careers/roles/HeadOfGrowth';
import { SITE_URL } from '../../../components/seo';

/* /careers/head-of-growth: the Head of Growth role as a long read; the text in components/careers/roles/HeadOfGrowth.tsx. */

const DESCRIPTION = 'As a Head of Growth at Identity Labs, you’ll own the outcome of every launch you run for AI products of Silicon Valley’s fastest-growing companies.';

export const metadata: Metadata = {
  title: 'Head of Growth | Careers | Identity Labs',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/careers/head-of-growth` },
  openGraph: { title: 'Head of Growth | Identity Labs', description: DESCRIPTION, url: '/careers/head-of-growth' },
};

export default function HeadOfGrowthPage() {
  return <HeadOfGrowthRole />;
}
