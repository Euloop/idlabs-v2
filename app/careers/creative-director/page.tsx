import type { Metadata } from 'next';
import CreativeDirectorRole from '../../../components/careers/roles/CreativeDirector';
import { SITE_URL } from '../../../components/seo';

/* /careers/creative-director: the Creative Director role as a long read; the text in components/careers/roles/CreativeDirector.tsx. */

const DESCRIPTION = 'As a Creative Director at Identity Labs, you will identify the aha moment that sets each product apart, then work backwards to find the most creative, undeniable way to show it to 10 million people.';

export const metadata: Metadata = {
  title: 'Creative Director | Careers | Identity Labs',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/careers/creative-director` },
  openGraph: { title: 'Creative Director | Identity Labs', description: DESCRIPTION, url: '/careers/creative-director' },
};

export default function CreativeDirectorPage() {
  return <CreativeDirectorRole />;
}
