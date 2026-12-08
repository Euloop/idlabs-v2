'use client';

import { useEffect, useRef, useState } from 'react';
import Cd3Page, { BEFORE_PAINT } from '../cd-3/Cd3Page';
import Cd5Tv from './Cd5Tv';
import Cd6Film from '../cd-6/Cd6Film';
import Cd5Sound from './Cd5Sound';
import Cd5Switch from './Cd5Switch';

/* /exp/cd-5's page: the set (Cd5Tv) at once; cd-3 as its picture, coming up as an old tube's does
   (cd5.css, "Switching on"): in the dark the point of light and the streak (Cd5Tv), then the picture,
   squashed to the streak, stretching out to the full height, washed out and settling (.tv-pic).

   The order is held, not timed: cd-3 mounts at MOUNT, clipped out of sight at its full size; once its
   fonts are in and it has measured its layout (its own fonts.ready handlers run before this one, being
   registered first, and two frames more for what they schedule), and not before UP, html[data-tv-up]
   brings the picture up. cd-3 measures with getBoundingClientRect as it starts, so it must never be
   mid-transform then (the props fell beside the headline when it was). Its opening runs on its own
   clock from mounting (the headline rising 300ms in), so it plays as the picture comes up.
   cd-3's before-paint script never runs when React puts it in on the client, so it is left out of the
   markup and run here first. Reduced motion: no switching on, cd-3 at once. */

const MOUNT = 450; // ms from load
const UP = 850; // ms from load: the streak drawn out (cd5.css)

// film: the set showing old film in place of the tube's own texture (/exp/cd-7: cd-6's grain, dust, hairs
// and scratches, under the bulge so they bend with the picture)
// plainGallery: the set switched off through its glitch for the gallery, on again after it (/exp/cd-8)
export default function Cd5Page({ film = false, plainGallery = false }: { film?: boolean; plainGallery?: boolean }) {
  const [on, setOn] = useState(false);
  const pic = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const go = () => {
      new Function(BEFORE_PAINT)();
      // the picture grows from the middle of the window, wherever the page is scrolled to
      const y = window.scrollY, h = window.innerHeight, el = pic.current!;
      el.style.transformOrigin = `50% ${y + h / 2}px`;
      // and only the window's part of it is squashed (cd5.css tv-pic)
      el.style.setProperty('--ct', `${y}px`);
      el.style.setProperty('--cb', `calc(100% - ${y + h}px)`);
      setOn(true);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    const t = window.setTimeout(go, MOUNT);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    let alive = true;
    let t = 0;
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!alive) return;
        // when the picture will come up, so the loader's sound can be started to land on it (Cd5Sound)
        const wait = Math.max(0, UP - performance.now());
        window.dispatchEvent(new CustomEvent('cd5-up-at', { detail: performance.now() + wait }));
        t = window.setTimeout(() => {
          root.dataset.tvUp = '';
          // the picture's feathering mask off once it has come up (cd5.css)
          t = window.setTimeout(() => { root.dataset.tvDone = ''; }, 1000);
        }, wait);
      }));
    });
    return () => {
      alive = false;
      window.clearTimeout(t);
      delete root.dataset.tvUp;
      delete root.dataset.tvDone;
    };
  }, [on]);

  return (
    <>
      <div className="tv-dark" aria-hidden="true" />
      <div className="tv-pic">
        <div ref={pic} className="tv-pic-in">
          {on && <Cd3Page script={false} noteApart pics />}
        </div>
      </div>
      <Cd5Tv tube={!film} roll={!film} glitch={film} />
      {film && <Cd6Film />}
      {/* the set's sound: switching on, then a projector running (Cd5Sound) */}
      <Cd5Sound channel={!plainGallery} />
      {/* the set off and on: the plain site, through a black glitch (Cd5Switch) */}
      <Cd5Switch auto={plainGallery ? '.cd3-work .cd3-reel-flat' : undefined} />
    </>
  );
}
