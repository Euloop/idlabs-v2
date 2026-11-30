'use client';

import { useEffect } from 'react';
import OptionTabs, { useOption } from '../../../components/flow/OptionTabs';

/* The clients in one of two settings, by the option tabs shown while they are on screen
   (?names=left|center): the page's own, large from the left margin; or as /exp/cd-2's, centred at its
   size (cd3.css, html[data-cd3-names]). */
type N = 'left' | 'center';
const OPTS: [N, string][] = [['left', 'Left'], ['center', 'Centred']];
const here = (r: DOMRect, vh: number) =>
  document.documentElement.classList.contains('cd3-staged')
    ? !!document.querySelector('.cd3-clients[data-on]')
    : r.top <= vh * 0.3 && r.bottom >= vh * 0.7;

export default function Cd3Names() {
  const [n, pick] = useOption<N>('names', OPTS, 'left');
  useEffect(() => {
    document.documentElement.dataset.cd3Names = n;
    window.dispatchEvent(new Event('resize')); // does it still fit the screen? (Cd3Stage)
    return () => { delete document.documentElement.dataset.cd3Names; };
  }, [n]);
  return (
    <OptionTabs
      groups={[{ label: 'Clients', options: OPTS, value: n, onChange: (v) => pick(v as N) }]}
      selector=".cd3-clients" when={here} label="Clients options" />
  );
}
