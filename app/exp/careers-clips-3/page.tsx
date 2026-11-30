import type { Metadata } from 'next';
import CareersPage from '../../../components/careers/CareersPage';
import ClipVariants, { type Clip } from '../../../components/careers/ClipVariants';
import { NOINDEX } from '../../../components/seo';

/* /exp/careers-clips-3 (2026-11-28): the /careers role cards, third round, after the second read as noise at the
   card's size, with round two's options brought in (re-baked the same way; the drawn growth clips as they were).
   Dithered as the covers on /exp/role-covers are (the photograph's levels stretched, its edges faded,
   tone [0, .55], ink .36). Each one subject, close, on a light ground, as the flower was; clips and stills (a still breathes and
   pushes in as a clip does). Baked by scripts/bake-careers-cards.py (its header lists every source and licence).
   Creative Director: a director's chair, a studio, stacked monitors and lights (references the user supplied, their
   licence to clear before they go live), the empty studio (Commons CC0) and the clapperboard (Mixkit).
   Head of Growth: real growth — slime moulds and mycelium spreading from one point (Wikimedia Commons, CC BY / BY-SA:
   to be credited if used). Thinker-Writer: ten thinkers and writers, public-domain portraits (Einstein, Curie, Woolf, Kafka, Darwin,
   Twain, Wilde, Lovelace, Tesla) cut from their grounds. */

export const metadata: Metadata = { title: 'Careers, clip ideas 3 — Identity Labs', robots: NOINDEX };

const V = '?v=3';
const DIR = '/assets/careers/clips/cards/';
// as the covers on /exp/role-covers: the photographs' tone lifted (gamma .55), a soft grey ink
const PT: [number, number] = [0, 0.55];
const INK: [number, number, number] = [0.36, 0.36, 0.36];
const clip = (key: string, label: string, rate = 1): Clip => ({ key, label, src: DIR + key + '.webm' + V, tone: PT, rate });
const still = (key: string, label: string): Clip => ({ key, label, src: DIR + key + '.png' + V, tone: PT });

const IDEAS: Record<string, Clip[]> = {
  '01': [
    still('cd-chair', 'The director’s chair'),
    still('cd-cyc', 'The studio, cyc and softboxes'),
    still('cd-tvs', 'Three monitors, stacked'),
    still('cd-lights', 'Lights on their stands'),
    still('cd-studio', 'The empty studio'),
    clip('cd-clapper', 'The clapperboard'),
    clip('cd-crew', 'Crew on set, boom and camera (round 2)'),
    clip('cd-light', 'A studio light switched on (round 2)'),
    clip('cd-tvset', 'A TV set between takes (round 2)'),
    clip('cd-shoot', 'A shoot in smoky light (round 2)'),
  ],
  '02': [
    { ...clip('hog-plexus', 'A plexus, points joined by fine lines (your pin)'), tone: [0, 1] }, // scripts/bake-careers-hog-card.py, fill
    clip('hog-graph', 'A graph unfolding (as the cover)'),
    // finer (thick 3, levels .03–.25, scripts/bake-careers-cards.py), a paler ink and at a third of the speed
    { ...clip('hog-graph-fine', 'The same graph, finer, lighter and slower', 0.3), src: DIR + 'hog-graph-fine.webm?v=1', ink: [0.6, 0.6, 0.6] },
    clip('hog-petri', 'Cultures spreading in a dish (as the cover)'),
    clip('hog-physarum', 'Slime mould, one to a network'),
    clip('hog-slime', 'Slime mould, the front advancing'),
    clip('hog-lobes', 'Slime mould spreading over paper'),
    clip('hog-hyphae', 'Mycelium tips growing'),
    clip('hog-network', 'One node to a network, drawn (round 2)'),
    clip('hog-branch', 'One seed, branching out, drawn (round 2)'),
    clip('hog-cells', 'One cell dividing, drawn (round 2)'),
    clip('hog-curve', 'The curve outgrowing its axes, drawn (round 2)'),
    still('hog-curve-peak', 'The same curve, held at its peak'), // hog-curve.webm's frame 250
  ],
  '03': [
    { ...clip('tw-fpen', 'A fountain pen writing, close on the nib (Pexels 32023790)'), src: DIR + 'tw-fpen.webm?v=4' },
    clip('tw-nib', 'A dip pen writing, close on the nib (Mixkit 50700)'),
    still('tw-einstein', 'Albert Einstein'),
    still('tw-einstein-sketch', 'Einstein, a sketch'),
    still('tw-curie', 'Marie Curie'),
    still('tw-woolf', 'Virginia Woolf'),
    still('tw-kafka', 'Franz Kafka'),
    still('tw-darwin', 'Charles Darwin'),
    still('tw-twain', 'Mark Twain'),
    still('tw-wilde', 'Oscar Wilde'),
    still('tw-lovelace', 'Ada Lovelace'),
    still('tw-tesla', 'Nikola Tesla'),
    clip('tw-board', 'The thinker at the board (round 2)'),
    clip('tw-chem', 'A molecule drawn in chalk (round 2)'),
    clip('tw-formula', 'A formula written out (round 2)', 1.5),
    clip('tw-equation', 'An equation worked through (round 2)', 1.5),
  ],
};

export default function CareersClips3() {
  return <CareersPage cards="small" open={<ClipVariants ideas={IDEAS} label="Clip ideas for the role cards, third round" ink={INK} />} />;
}
