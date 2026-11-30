/* Search and answer-engine basics (2026-11-17): the site's public address, the pages that are
   meant to be found (sitemap.ts), and the schema.org nodes shared by the pages' JSON-LD.
   Experimental routes (/home-2, /hero, /temp …) are left out of the sitemap and set noindex
   (NOINDEX, in each of their metadata). */

export const SITE_URL = 'https://identitylabs.com';

// the pages search engines should know, for sitemap.ts; Manifesto and Careers join once written
export const MAIN_PAGES: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/launches', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/careers', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/careers/creative-director', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/careers/head-of-growth', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/careers/thinker-writer', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/careers/storyteller-videographer-bangalore', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/storyteller-videographer-sf', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/show-producer', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/head-of-sales', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/consultant', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/head-of-design', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/careers/video-editor', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
];

// metadata for pages that should stay out of search (experiments, snapshots, placeholders)
export const NOINDEX = { index: false, follow: false } as const;

// JSON in a script tag: "<" escaped so no value can close the tag
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const ORG_ID = `${SITE_URL}/#organization`;

// the Organization node, as the team sent it for /about (components/about/content.ts); the home page uses it too
export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Identity Labs',
  url: SITE_URL,
  description:
    "Identity Labs is a growth consulting firm that helps the world's largest technology companies build predictable organic distribution through algorithm research, predictive analytics and creative teams embedded inside their organizations.",
  foundingDate: '2022-03',
  founder: [{ '@id': 'https://www.ruchirjajoo.com/#person' }, { '@id': 'https://vedikabhaia.com/about#person' }],
  location: [
    { '@type': 'Place', name: 'San Francisco' },
    { '@type': 'Place', name: 'London' },
    { '@type': 'Place', name: 'Bangalore' },
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '50 California Street',
    addressLocality: 'San Francisco',
    postalCode: '94111',
    addressCountry: 'US',
  },
  knowsAbout: ['Organic distribution', 'Algorithm research', 'Predictive analytics', 'Product launches', 'Executive brand'],
  sameAs: [
    'https://www.wikidata.org/wiki/Q142031928',
    'https://www.crunchbase.com/organization/identity-labs-046c',
    'https://www.linkedin.com/company/theidentitylabs',
    'https://x.com/identitylabsinc',
  ],
};

// Social Capital Inc., the launch firm that merged into Identity Labs (October 2026)
export const SOCIAL_CAPITAL = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#socialcapital`,
  name: 'Social Capital Inc.',
  foundingDate: '2023-07',
  dissolutionDate: '2026-10',
  founder: [{ '@id': 'https://www.ruchirjajoo.com/#person' }, { '@id': 'https://vedikabhaia.com/about#person' }],
  description: 'Launch firm founded by Ruchir Jajoo and Vedika Bhaia in July 2023; merged into Identity Labs in October 2026.',
  sameAs: ['https://www.wikidata.org/wiki/Q142089203', 'https://www.linkedin.com/company/socialcapital-inc', 'https://x.com/socapinc'],
};

// the founders' Person nodes, as the team sent them (2026-11-29); on /about and the home page
export const RUCHIR = {
  '@type': 'Person',
  '@id': 'https://www.ruchirjajoo.com/#person',
  name: 'Ruchir Jajoo',
  jobTitle: 'Co-founder',
  url: 'https://www.ruchirjajoo.com/',
  worksFor: { '@id': ORG_ID },
  sameAs: ['https://www.wikidata.org/wiki/Q142089196', 'https://www.linkedin.com/in/ruchirjajoo', 'https://x.com/ruchirjajoo'],
};

export const VEDIKA = {
  '@type': 'Person',
  '@id': 'https://vedikabhaia.com/about#person',
  name: 'Vedika Bhaia',
  jobTitle: 'Co-founder',
  url: 'https://vedikabhaia.com/',
  worksFor: { '@id': ORG_ID },
  identifier: { '@type': 'PropertyValue', propertyID: 'googleKgMID', value: '/g/11q2xmcrgh' },
  sameAs: [
    'https://www.wikidata.org/wiki/Q142031635',
    'https://www.google.com/search?kgmid=/g/11q2xmcrgh',
    'https://www.linkedin.com/in/vedikabhaia',
    'https://x.com/vedikabhaia',
    'https://www.instagram.com/vedikabhaia',
    'https://www.indianspeakerbureau.com/speaker-profile/vedika-bhaia',
  ],
};

// the home page's graph: the organization, its founders and the website it publishes
export const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    ORGANIZATION,
    RUCHIR,
    VEDIKA,
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Identity Labs',
      publisher: { '@id': ORG_ID },
    },
  ],
};
