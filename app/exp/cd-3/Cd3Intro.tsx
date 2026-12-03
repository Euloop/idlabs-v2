'use client';

import { useEffect } from 'react';
import OptionTabs, { useOption } from '../../../components/flow/OptionTabs';
import { INTROS, finish, type Intro } from './intro';
import { headline } from './Cd3Props';

/* The headline's entrances (intro.ts), by the option tabs while it is on screen (?intro=…, read before
   paint by the page's inline script). Choosing one plays it, the things falling again with it; choosing
   the same one plays it again. */
const here = (r: DOMRect, vh: number) =>
  document.documentElement.classList.contains('cd3-staged')
    ? !!document.querySelector('.cd3-hero[data-on]')
    : r.top > -vh * 0.4;

// tabs={false}: the default entrance alone, no tabs (/exp/cd-5)
export default function Cd3Intro({ tabs = true }: { tabs?: boolean }) {
  const [v, pick] = useOption<Intro>('intro', INTROS, 'rise');
  useEffect(() => () => { finish(); delete document.documentElement.dataset.cd3Intro; }, []);
  useEffect(() => {
    // (the page's script runs only on a full load)
    if (new URLSearchParams(location.search).get('intro') === v) document.documentElement.dataset.cd3Intro = v;
  }, [v]);
  if (!tabs) return null;
  return (
    <OptionTabs
      groups={[{ label: 'Headline', options: INTROS, value: v, onChange: (x) => {
        pick(x as Intro);
        finish();
        document.documentElement.dataset.cd3Intro = x;
        headline.replay();
      } }]}
      selector=".cd3-hero" when={here} label="Headline options" />
  );
}
