'use client';

import { useEffect, type ReactNode } from 'react';
import OptionTabs, { useOption } from '../../../components/flow/OptionTabs';
import type { Clip } from '../cd/CdGallery';
import Cd3Reel from './Cd3Reel';
import Cd3Burst from './Cd3Burst';
import Cd3Flat from './Cd3Flat';

/* The claim and the clips, in one of five versions, switched by the option tabs shown while the
   section is pinned (?gallery=reel|strip|tall|collage|grid): the reel turning past (Cd3Reel) or the collage bursting
   out of one card (Cd3Burst), or the plain gallery in the page (Cd3Flat). The joined reels and the collage have the claim centred as cd-2's. */

type G = 'reel' | 'strip' | 'tall' | 'collage' | 'grid';
const OPTS: [G, string][] = [['reel', 'Reel'], ['strip', 'Joined'], ['tall', 'Joined, tall'], ['collage', 'Collage'], ['grid', 'Gallery']];

// fixed: always this version, no tabs (/exp/cd-5, 2026-12-03: the plain gallery, its claim centred mid-screen as the joined reel's)
export default function Cd3Gallery({ clips, head, fixed }: { clips: Clip[]; head: ReactNode; fixed?: G }) {
  const [picked, pick] = useOption<G>('gallery', OPTS, 'reel');
  const g = fixed ?? picked;
  // the lead is mounted anew with each version, after CdReveal's one look at the page: play it in here
  useEffect(() => {
    if (!document.documentElement.classList.contains('cd-js')) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { (e.target as HTMLElement).dataset.in = ''; io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll<HTMLElement>('.cd3-gallery [data-reveal]:not([data-in])').forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [g]);
  return (
    <>
      {g === 'reel' && <Cd3Reel key="reel" clips={clips} head={head} />}
      {g === 'strip' && <Cd3Reel key="strip" clips={clips} head={head} joined="solo" />}
      {g === 'tall' && <Cd3Reel key="tall" clips={clips} head={head} joined="tall" />}
      {g === 'collage' && <Cd3Burst key="collage" clips={clips} head={head} />}
      {g === 'grid' && <Cd3Flat key="grid" clips={clips} head={head} mid={!!fixed} />}
      {!fixed && <OptionTabs
        groups={[{ label: 'Gallery', options: OPTS, value: g, onChange: (v) => pick(v as G) }]}
        selector=".cd3-gallery .cd3-reel" label="Gallery options" />}
    </>
  );
}
