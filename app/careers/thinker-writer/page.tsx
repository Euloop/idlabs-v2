import type { Metadata } from 'next';
import ThinkerWriterRole from '../../../components/careers/roles/ThinkerWriter';
import { SITE_URL } from '../../../components/seo';

/* /careers/thinker-writer: the Thinker-Writer role as a long read; the text in components/careers/roles/ThinkerWriter.tsx. */

const DESCRIPTION = 'Your job will be to hone your faculty for perceiving virality and art to mine and synthesize pattern-interrupting ideas, giving them the form required to shape discourse forever.';

export const metadata: Metadata = {
  title: 'Thinker-Writer | Careers | Identity Labs',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/careers/thinker-writer` },
  openGraph: { title: 'Thinker-Writer | Identity Labs', description: DESCRIPTION, url: '/careers/thinker-writer' },
};

export default function ThinkerWriterPage() {
  return <ThinkerWriterRole />;
}
