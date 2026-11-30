import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OtherRolePage, { otherRole } from '../../../components/careers/roles/Other';
import { OTHER_ROLES } from '../../../components/careers/content';
import { SITE_URL } from '../../../components/seo';

/* /careers/<slug>: the other roles (2026-11-30), one page each, no cover; the text in components/careers/roles/Other.tsx.
   Only the slugs in OTHER_ROLES (the three long reads keep their own folders). */

export const dynamicParams = false;

export function generateStaticParams() {
  return OTHER_ROLES.map((r) => ({ role: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }): Promise<Metadata> {
  const r = otherRole((await params).role);
  if (!r) return {};
  const name = r.place ? `${r.title}, ${r.place}` : r.title;
  return {
    title: `${name} | Careers | Identity Labs`,
    description: r.description,
    alternates: { canonical: `${SITE_URL}/careers/${r.slug}` },
    openGraph: { title: `${name} | Identity Labs`, description: r.description, url: `/careers/${r.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  const r = otherRole((await params).role);
  if (!r) notFound();
  return <OtherRolePage role={r} />;
}
