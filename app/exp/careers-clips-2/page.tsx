import type { Metadata } from 'next';
import CareersPage from '../../../components/careers/CareersPage';
import ClipVariants, { type Clip } from '../../../components/careers/ClipVariants';
import { NOINDEX } from '../../../components/seo';

/* /exp/careers-clips-2 (2026-11-28): the /careers role cards tried with a second round of clips, each meant to say
   what the role is. Creative Director: the set where a shoot happens (Mixkit stock, scripts/bake-careers-roles.py,
   drawn by what is darker than its surroundings so the lit set reads as a light line drawing). Head of Growth: no
   footage, growth drawn from one to many (scripts/bake-careers-growth.py). Thinker-Writer: the thinker at the board,
   chalk as ink (Mixkit stock; not Einstein himself: his likeness is licensed, and no free footage of him exists). */

export const metadata: Metadata = { title: 'Careers, clip ideas 2 — Identity Labs', robots: NOINDEX };

const V = '?v=1';
const DIR = '/assets/careers/clips/roles/';
const c = (key: string, label: string, tone: [number, number] = [0, 1], rate = 1): Clip => ({ key, label, src: DIR + key + '.webm' + V, tone, rate });

const IDEAS: Record<string, Clip[]> = {
  '01': [
    c('cd-crew', 'Crew on set, boom and camera', [0, 0.9]),
    c('cd-light', 'A studio light switched on', [0, 0.9]),
    c('cd-tvset', 'A TV set between takes', [0, 0.9]),
    c('cd-shoot', 'A shoot in smoky light', [0, 0.8]),
  ],
  '02': [
    c('hog-network', 'One node to a network'),
    c('hog-branch', 'One seed, branching out'),
    c('hog-cells', 'One cell dividing'),
    c('hog-curve', 'The curve outgrowing its axes'),
  ],
  '03': [
    c('tw-board', 'The thinker at the board', [0, 0.9]),
    c('tw-chem', 'A molecule drawn in chalk', [0, 0.9]),
    c('tw-formula', 'A formula written out', [0, 0.9], 1.5),
    c('tw-equation', 'An equation worked through', [0, 0.9], 1.5),
  ],
};

export default function CareersClips2() {
  return <CareersPage cards="small" open={<ClipVariants ideas={IDEAS} label="Clip ideas for the role cards, second round" />} />;
}
