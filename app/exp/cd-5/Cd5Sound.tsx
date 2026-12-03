'use client';

import { useEffect, useRef, useState } from 'react';

/* The set's sound (2026-12-03, the user: sound in the switching on, then something like a film reel;
   then small sounds on the logo's hover and between the sections). Recordings, all CC0 from Freesound
   (public/assets/cd5/SOURCES.txt): the first try synthesised them and the user heard a frog.
   - switching on, from load: a Sony CRT's power click and first burst, going into static that fades
     (tv-on.mp3; the first pick, a thunk with a whine, the user didn't like; the Sony's own tail had a
     broadcast's voices in it);
   - the picture coming up (html[data-tv-up]): a channel blip, as the set finds the picture;
   - then, under the page, the set left on: soft static with the tube's high whine faint under it
     (tv-bed.wav: 6s, its seam crossfaded, so it loops; WAV, as an MP3's padding would click at the
     loop). An 8mm projector here first sounded like an engine to the user;
   - a section playing in: a channel blip, a different one each time;
   - the wordmark hovered: a shorter, slightly higher blip.
   The blips: eight channel-change blips in one file, 0.4s apart (tv-blips.wav).
   Browsers keep a page silent until it is clicked or a key is pressed (autoplay rules). So the sound
   starts on the first click or key, picking up the switching on where it is, or, if the picture is up
   already, tuning in (the power click, then the bed). "Sound on / off" at the top right (the choice
   kept, localStorage). Silent while the tab is hidden. */

const KEY = 'cd5-sound';
const VOLUME = 0.9;
const LEVEL = { on: 0.6, bed: 0.5, blip: 0.4, hover: 0.4 };
const FILES = { on: '/assets/cd5/tv-on.mp3', blips: '/assets/cd5/tv-blips.wav', bed: '/assets/cd5/tv-bed.wav' };
const BLIPS = 8, SLOT = 0.4; // tv-blips.wav
// each blip's silence before it starts, s: skipped, so a blip sounds the moment it is played
const LEAD = [0.054, 0.009, 0.009, 0.009, 0.009, 0.009, 0.004, 0.009];
const SECTIONS = '.cd3 section'; // cd-3's sections

export default function Cd5Sound() {
  const [on, setOn] = useState(false); // shown: wanted and playing
  const api = useRef<{ toggle: () => void } | null>(null);

  useEffect(() => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const root = document.documentElement;
    let want = localStorage.getItem(KEY) !== 'off';
    let started = false; // the switching on (or the tuning in) played
    let bedding = false;
    let alive = true;

    const master = ctx.createGain();
    master.gain.value = want ? VOLUME : 0;
    master.connect(ctx.destination);

    // the clips, fetched and decoded at once (neither needs the page to have been clicked)
    const buf: Partial<Record<keyof typeof FILES, AudioBuffer>> = {};
    const ready = Promise.all(
      (Object.keys(FILES) as (keyof typeof FILES)[]).map((k) =>
        fetch(FILES[k]).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[k] = b; }).catch(() => {}),
      ),
    );
    const live = () => alive && want && ctx.state === 'running';

    const powerOn = (at: number) => {
      if (!buf.on) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.on; g.gain.value = LEVEL.on;
      s.connect(g); g.connect(master);
      s.start(Math.max(ctx.currentTime, at));
    };
    // blip n (of the eight), at a level, a speed, for at most len seconds (faded off at the end)
    let next = 0;
    const blip = (level: number, rate = 1, len = SLOT, n = next++ % BLIPS) => {
      if (!buf.blips || !live()) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.blips; s.playbackRate.value = rate;
      g.gain.setValueAtTime(level, t);
      g.gain.setValueAtTime(level, t + len - 0.03);
      g.gain.linearRampToValueAtTime(0, t + len);
      s.connect(g); g.connect(master);
      s.start(t, n * SLOT + LEAD[n], SLOT - LEAD[n]);
      s.stop(t + len);
    };

    // the bed (the set left on), fading in
    const bed = () => {
      if (bedding || !buf.bed) return;
      bedding = true;
      const t = ctx.currentTime + 0.05;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.bed; s.loop = true;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(LEVEL.bed, t + 1.5);
      s.connect(g); g.connect(master);
      s.start(t, Math.random() * 5);
    };
    const bedSoon = (ms: number) => window.setTimeout(() => alive && bed(), ms);

    /* the sections: a blip as each one starts playing in, the moment its first block of text gets
       data-in (CdReveal: as it comes into view), so the sound lands with what is seen (the user found a
       blip at the window's middle too late, 2026-12-03). Once a section, as a section's blocks come in
       one after another; nothing until the picture has been up a moment (the hero plays in with it). */
    const played = new WeakSet<Element>();
    let quietUntil = Infinity, lastBlip = 0;
    const ro = new MutationObserver((ms) => {
      if (performance.now() < quietUntil) return;
      for (const m of ms) {
        const el = m.target as Element;
        if (!el.hasAttribute('data-in')) continue;
        const sec = el.closest(SECTIONS);
        if (!sec || played.has(sec)) continue;
        played.add(sec);
        sectionBlip();
      }
    });
    ro.observe(document.body, { attributes: true, attributeFilter: ['data-in'], subtree: true });
    // the pinned blocks at the top (the headline, the clients, the claim) are moved by the scroll,
    // not revealed: their blip as the page sets off from one to the next (Cd3Stage, 'cd3-move')
    const sectionBlip = () => {
      const now = performance.now();
      if (now < quietUntil || now - lastBlip < 600) return;
      lastBlip = now;
      blip(LEVEL.blip);
    };
    window.addEventListener('cd3-move', sectionBlip);
    const watchSections = () => {
      if (quietUntil !== Infinity) return;
      quietUntil = performance.now() + 1200;
      // what is in already by then has played with the page coming up
      window.setTimeout(() => document.querySelectorAll(`${SECTIONS} [data-in]`).forEach((el) => played.add(el.closest(SECTIONS)!)), 1150);
    };

    // the wordmark hovered
    let lastHover = 0;
    const hover = (ev: PointerEvent) => {
      const mark = (ev.target as Element | null)?.closest?.('.cd-mark');
      if (!mark || mark.contains(ev.relatedTarget as Node | null)) return;
      const now = performance.now();
      if (now - lastHover < 250) return;
      lastHover = now;
      blip(LEVEL.hover, 1.15, 0.22, Math.floor(Math.random() * BLIPS));
    };
    document.addEventListener('pointerover', hover);

    // the picture coming up: a blip as the set finds it, then the bed; and the sections watched
    const mo = new MutationObserver(() => {
      if (!('tvUp' in root.dataset)) return;
      watchSections();
      if (!started || bedding || !live()) return;
      blip(LEVEL.blip);
      bedSoon(350);
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-tv-up'] });
    if ('tvUp' in root.dataset) watchSections();

    // the sound from wherever the set has got to
    const begin = async () => {
      if (started || !live()) return;
      started = true;
      await ready;
      if (!alive) return;
      const now = ctx.currentTime;
      powerOn(now + 0.02);
      if ('tvUp' in root.dataset) bedSoon(700);
    };
    const unlock = (ev: Event) => {
      // the toggle's own click is the toggle's (else this turns it on and the click straight off)
      if (!want || (ev.target as Element | null)?.closest?.('.tv-sound')) return;
      ctx.resume().then(() => { if (alive) { setOn(true); begin(); } });
    };
    const gestures = ['pointerdown', 'keydown', 'touchend'] as const;
    for (const g of gestures) window.addEventListener(g, unlock, { capture: true });
    // allowed already (a site the browser trusts): straight away, with the light
    ctx.resume().then(() => { if (live()) { setOn(true); begin(); } });

    const vis = () => {
      if (document.hidden) ctx.suspend();
      else if (want && started) ctx.resume();
    };
    document.addEventListener('visibilitychange', vis);

    api.current = {
      toggle: () => {
        want = !want;
        localStorage.setItem(KEY, want ? 'on' : 'off');
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(want ? VOLUME : 0, now + 0.25);
        if (want) {
          ctx.resume().then(() => {
            if (!alive) return;
            setOn(true);
            if (!started) begin();
            else if (!bedding && 'tvUp' in root.dataset) bed();
          });
        } else setOn(false);
      },
    };

    return () => {
      alive = false;
      for (const g of gestures) window.removeEventListener(g, unlock, { capture: true });
      document.removeEventListener('visibilitychange', vis);
      document.removeEventListener('pointerover', hover);
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener('cd3-move', sectionBlip);
      api.current = null;
      ctx.close();
    };
  }, []);

  return (
    <button type="button" className="tv-sound" aria-pressed={on} onClick={() => api.current?.toggle()}>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  );
}
