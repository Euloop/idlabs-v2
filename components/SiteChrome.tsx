'use client';

import { useEffect, useState } from 'react';
import TokenText from './TokenText';

/* The light sections' chrome (Figma: the same header and footer on section 2, 3 and 4):
   wordmark + [M] at the top, the footer labels at the bottom, the frame markers. One fixed
   layer, so it stays put while the sections scroll underneath it. It fades in once the page
   has turned light (Section 2 flips html[data-theme]) and out again in the hero.
   The footer's left label names the section in view: each section carries data-foot, and
   the last one whose top has passed the middle of the screen wins. */

export default function SiteChrome() {
  const [on, setOn] = useState(false);
  const [foot, setFoot] = useState('/Algorithm Research');
  const [group, setGroup] = useState('/Our Tech');

  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const sync = () => {
      clearTimeout(timer);
      const t = root.dataset.theme;
      // wait for the light to come up (~400ms) before the chrome appears; it stays through
      // the night theme (sections 3–4)
      if (t === 'light' || t === 'night') timer = window.setTimeout(() => setOn(true), 380);
      else setOn(false);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { mo.disconnect(); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    let raf = 0;
    const root = document.documentElement;
    const measure = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let label = '';
      let grp = '/Our Tech';
      document.querySelectorAll<HTMLElement>('[data-foot]').forEach((el) => {
        if (el.getBoundingClientRect().top <= mid) {
          const night = document.documentElement.dataset.theme === 'night';
          label = (night && el.dataset.footNight) || el.dataset.foot || label;
          // right-hand label: the group the section belongs to (data-foot-group), else "/Our Tech"
          grp = el.dataset.footGroup || '/Our Tech';
        }
      });
      if (label) setFoot(label);
      setGroup(grp);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // the label can depend on the theme (data-foot-night)
    const mo = new MutationObserver(onScroll);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // At the very end of the page (the footer's end, the last thing on it) the wordmark and the nav step
  // away (html[data-page-end], sections.css), leaving the footer the whole screen
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const check = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.toggleAttribute('data-page-end', max > 0 && window.scrollY >= max - 4);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); root.removeAttribute('data-page-end'); };
  }, []);

  return (
    <div className="chrome" data-on={on || undefined}>
      <div className="frame s2-frame chrome-frame">
        <header className="site-header s2-header">
          {/* Phones (2026-11-23): a slim veil behind the wordmark, the page's ground with a progressive blur,
              so section text passes under the logo instead of through it; the logo never leaves (sections.css). */}
          <span className="chrome-veil" aria-hidden="true"><i /><i /><i /></span>
          {/* Back to the home page's hero without the loader (2026-11-17): on / it scrolls up, no reload;
              elsewhere it leaves a one-time flag that StartLoader's boot script reads to skip the loader.
              A reload or a fresh visit still plays it. New-tab clicks are left alone. */}
          {/* The nav (2026-12-01): Launches at the left corner, Careers at the right, the wordmark centred between
              them (the wordmark left and Careers alone at the right looked off balance). Manifesto still off. */}
          <nav className="chrome-nav chrome-side chrome-side--l" aria-label="Launches">
            <a href="/launches" aria-label="Launches"><span className="roll" aria-hidden="true"><span className="roll-track"><span>Launches</span><span>Launches</span></span></span></a>
          </nav>
          <a className="wordmark" href="/" aria-label="Identity Labs home" onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (location.pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              return;
            }
            try { sessionStorage.setItem('il-skip-loader', '1'); } catch {}
          }}>
            <span>Identity</span>
            <span className="wm-space"> </span>
            <em>Labs</em>
          </a>
          <nav className="chrome-nav chrome-side chrome-side--r" aria-label="Careers">
            <a href="/careers" aria-label="Careers"><span className="roll" aria-hidden="true"><span className="roll-track"><span>Careers</span><span>Careers</span></span></span></a>
          </nav>
          <span className="tick tick-l" aria-hidden="true" />
          <span className="tick tick-r" aria-hidden="true" />
        </header>
        <div />
        <footer className="s2-foot">
          <TokenText as="span" text={foot} show={on} delay={200} fade />
          <TokenText as="span" text={group} show={on} delay={260} fade />
          <span className="tick tick-l" aria-hidden="true" />
          <span className="tick tick-r" aria-hidden="true" />
        </footer>
      </div>
    </div>
  );
}
