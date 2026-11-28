import type { Metadata } from 'next';
import CareersPage from '../../../components/careers/CareersPage';
import ClipVariants from '../../../components/careers/ClipVariants';
import LineCards from '../../../components/careers/LineCards';
import HangingCards from '../../../components/careers/HangingCards';
import { NOINDEX } from '../../../components/seo';

/* /exp/careers-clips (2026-11-28): /careers with its role cards tried with clips of the role's own things — four
   ideas a role (components/careers/ClipVariants.tsx), then the same ideas as outline drawings (LineCards.tsx), then the roles as chrome cards on a wire
   (HangingCards.tsx), to pick
   from before /careers changes. */

export const metadata: Metadata = { title: 'Careers, clip ideas — Identity Labs', robots: NOINDEX };

export default function CareersClips() {
  return <CareersPage cards="small" open={<><ClipVariants /><LineCards /><HangingCards /></>} />;
}
