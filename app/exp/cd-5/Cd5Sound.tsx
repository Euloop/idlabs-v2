'use client';

import { useEffect, useRef, useState } from 'react';
import { SOUNDS, soundFile, speaker, trackByKey, trackUrl } from './music';
import { hiss } from './hiss';

/* The set's sound (2026-12-03, the user: sound in the switching on, then something like a film reel;
   then small sounds on the logo's hover and between the sections). Recordings, all CC0 from Freesound
   (public/assets/cd5/SOURCES.txt): the first try synthesised them and the user heard a frog.
   - switching on, from load: a Sony CRT's power click and first burst, going into static that fades
     (tv-on.mp3; the first pick, a thunk with a whine, the user didn't like; the Sony's own tail had a
     broadcast's voices in it);
   - the picture coming up (html[data-tv-up]): a channel blip, as the set finds the picture (since
     2026-12-04 the loader's PLAY clunk lands there instead, loader());
   - then, under the page, the set left on: soft static with the tube's high whine faint under it
     (tv-bed.wav: 6s, its seam crossfaded, so it loops; WAV, as an MP3's padding would click at the
     loop). An 8mm projector here first sounded like an engine to the user;
   - a section playing in: a channel blip, a different one each time;
   - the wordmark hovered: a shorter, slightly higher blip.
   The blips: eight channel-change blips in one file, 0.4s apart (tv-blips.wav).
   Browsers keep a page silent until it is clicked or a key is pressed (autoplay rules). So the sound
   starts on the first click or key, picking up the switching on where it is, or, if the picture is up
   already, tuning in (the power click, then the bed). "Sound on / off" at the top right (the choice
   kept, localStorage). Silent while the tab is hidden.
   2026-12-04 (the user: low music that fits, not overkill): the set is tuned to a station playing
   easy-listening, heard through its small speaker: a CC0 track (SOURCES.txt) in mono, cut to the
   speaker's band (HP 320Hz, LP 3.2kHz, a boxy lift at 1.4kHz, a touch of saturation), its pitch
   wobbling slightly as a worn tape's, quiet, just over the static; it comes in with the bed, and when
   it ends, a few seconds of static alone, then again. Off by default since (the user: the track not
   good, and too much); ?music=<key> plays one of music.ts's, chosen at /exp/cd-5/music. The set switched off (Cd5Switch,
   'cd5-switch'): the glitch's sound, a recorded VHS glitch (tv-glitch.mp3) and nothing else, then the bed and the music fading out, the section and
   hover blips quiet; switched on again, the bed and the music come back after the glitch. */

const KEY = 'cd5-sound';
const VOLUME = 0.9;
const LEVEL = { on: 0.6, bed: 0.8, blip: 0.4, hover: 0.4, music: 0.13, glitch: 0.9, chan: 0.7, clip: 0.55 };
const FILES = { on: '/assets/cd5/tv-on.mp3', blips: '/assets/cd5/tv-blips.wav', bed: '/assets/cd5/tv-bed.wav', glitch: '/assets/cd5/tv-glitch.mp3', music: '', chan: '' };
const MUSIC_GAP = 4; // s of static alone between the track's plays
const BLIPS = 8, SLOT = 0.4; // tv-blips.wav
// each blip's silence before it starts, s: skipped, so a blip sounds the moment it is played
const LEAD = [0.054, 0.009, 0.009, 0.009, 0.009, 0.009, 0.004, 0.009];
const SECTIONS = '.cd3 section'; // cd-3's sections

// channel={false}: no channel change into the gallery (/exp/cd-8, where the set switches off for it instead)
export default function Cd5Sound({ channel = true }: { channel?: boolean } = {}) {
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

    // the music: none for the time being (2026-12-08, the user); ?music=<key> to hear one (music.ts)
    const pick = new URLSearchParams(location.search).get('music') ?? '';
    const q = new URLSearchParams(location.search);
    /* the channel changed as the gallery comes in and goes (2026-12-05, the user: the gallery's tracks
       all bad; a VHS glitch like changing channels, then the clips' own sound): one of the set's
       glitches (music.ts SOUNDS.glitch), tracking noise unless ?chan= */
    const chan = SOUNDS.glitch.find((x) => x.key === q.get('chan')) ?? SOUNDS.glitch.find((x) => x.key === 'tracking')!;
    // the set's sounds (music.ts SOUNDS): RC-TV's by default since 2026-12-04, the old ones by ?loader=old …
    const files = {
      ...FILES,
      on: soundFile('loader', q.get('loader')),
      bed: soundFile('bed', q.get('bed')),
      glitch: soundFile('glitch', q.get('glitch')),
      music: trackByKey(pick) ? trackUrl(pick) : '',
      chan: chan.file,
    };
    const tvOff = () => 'tvOff' in root.dataset;

    // the clips, fetched and decoded at once (neither needs the page to have been clicked)
    const buf: Partial<Record<keyof typeof FILES, AudioBuffer>> = {};
    const got: Partial<Record<keyof typeof FILES, Promise<void>>> = {};
    for (const k of Object.keys(files) as (keyof typeof FILES)[]) {
      if (files[k]) got[k] = fetch(files[k]).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[k] = b; }).catch(() => {});
    }
    const live = () => alive && want && ctx.state === 'running';

    /* the loader (2026-12-04, the user: the animation matched to the sound): the VCR's motor, then the
       PLAY clunk at HIT s in, which lands as the picture pops up (html[data-tv-up]: Cd5Page says when,
       'cd5-up-at'), the two clicks after it on the picture's overshoot and dip (cd5.css tv-pic); started
       late, it starts part way in, the clunk still on the picture. The bed comes in under its hiss. */
    const HIT = files.on.endsWith('/rc/start.wav') ? 0.3 : 0;
    let upAt = NaN; // performance.now() of the picture coming up
    const onUpAt = (ev: Event) => { upAt = (ev as CustomEvent<number>).detail; if (started && !loaded) loader(); };
    window.addEventListener('cd5-up-at', onUpAt);
    let loaded = false;
    const loader = () => {
      if (!buf.on || loaded) return;
      const now = ctx.currentTime;
      // the picture's moment, on the audio clock (or now, tuning in after it has come up)
      const hit = 'tvUp' in root.dataset || Number.isNaN(upAt) ? now + 0.02 + HIT : now + (upAt - performance.now()) / 1000;
      if (Number.isNaN(upAt) && !('tvUp' in root.dataset)) return; // waits for 'cd5-up-at'
      loaded = true;
      // late: started part way in, but never past the clunk
      const at = hit - HIT, skip = Math.min(HIT, Math.max(0, now + 0.02 - at));
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.on; g.gain.value = LEVEL.on;
      s.connect(g); g.connect(master);
      s.start(Math.max(now + 0.02, at + skip), skip);
      // the bed under the loader's hiss, coming in as that fades
      window.setTimeout(() => alive && bed(), Math.max(0, (hit - now + 0.7) * 1000));
    };
    // blip n (of the eight), at a level, a speed, for at most len seconds (faded off at the end)
    let next = 0;
    const blip = (level: number, rate = 1, len = SLOT, n = next++ % BLIPS) => {
      if (!buf.blips || !live() || tvOff()) return;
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

    // the set's own sound (the bed and the music), faded out while it is switched off
    const set = ctx.createGain();
    set.connect(master);

    // the music: through the set's small speaker
    const mg = ctx.createGain(); mg.gain.value = LEVEL.music;
    mg.connect(set);
    const spk = speaker(ctx, mg);
    // &clean: as it is, not through the set's speaker (a film's ambience wants its whole range)
    const clean = q.has('clean');
    // the page's music and the gallery's, each on its own bus, so one can hand over to the other
    const mainBus = ctx.createGain(), galBus = ctx.createGain();
    galBus.gain.value = 0;
    mainBus.connect(clean ? mg : spk.input);
    // the gallery's (the clips' own sound, to come) through the set's speaker too
    galBus.connect(clean ? mg : spk.input);
    let musicing = false;
    const music = (at: number) => {
      if (!buf.music || !alive) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.music;
      if (!clean) spk.wobble(s);
      // a track with loop points (music.ts): one seamless loop, faded in once, never out, no gap
      const lp = trackByKey(pick)?.loop;
      if (lp) {
        s.loop = true; s.loopStart = lp[0]; s.loopEnd = lp[1];
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(1, at + 2.5);
        s.connect(g); g.connect(mainBus);
        s.start(at);
        return;
      }
      const end = at + buf.music.duration;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(1, at + 2.5);
      g.gain.setValueAtTime(1, end - 2);
      g.gain.linearRampToValueAtTime(0, end);
      s.connect(g); g.connect(mainBus);
      s.start(at);
      s.onended = () => { spk.unwobble(s); music(Math.max(ctx.currentTime, end) + MUSIC_GAP); };
    };

    // the bed (the set left on), fading in; the music coming in with it
    const bed = () => {
      if (bedding || !buf.bed) return;
      bedding = true;
      const t = ctx.currentTime + 0.05;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.bed; s.loop = true;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(LEVEL.bed, t + 1.5);
      s.connect(g); g.connect(set);
      s.start(t, Math.random() * 5);
      /* its loudness for the tube's texture (hiss.ts, Cd5Tv): an analyser on the bed as recorded (before
         its fade), each read against a slow average of itself; only while it is heard */
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      s.connect(an);
      const data = new Float32Array(an.fftSize);
      let avg = 0;
      hiss.read = () => {
        if (!live() || 'tvOff' in root.dataset) return NaN;
        an.getFloatTimeDomainData(data);
        let e = 0;
        for (let i = 0; i < data.length; i++) e += data[i] * data[i];
        const rms = Math.sqrt(e / data.length);
        avg = avg ? avg + (rms - avg) * 0.02 : rms;
        return rms / (avg * 0.85); // the average sits a little over the usual, lifted by the crackles
      };
      if (!musicing) { musicing = true; music(t + 1.2); if (here) toGallery(true); }
    };

    /* the gallery's screen (Cd3Stage: .cd3-work[data-here] as its claim comes in): the channel changed,
       the page's music cut under the glitch; scrolled back up, changed back, the music in again */
    const ramp = (p: AudioParam, to: number, t: number, len: number) => {
      p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(to, t + len);
    };
    let inGallery = false;

    /* the clips' own sound (2026-12-05, the user: the videos' audio, low, the 3-4 on screen): each
       gallery clip's sound cut from its launch film at the clip's moment (public/assets/cd/audio,
       SOURCES.txt there), fetched on the first visit to the gallery; the most-seen four on screen heard,
       each kept with its video's own time, through the set's speaker; heard only while the gallery is */
    const MAX_CLIPS = 4;
    type Voice = { v: HTMLVideoElement; buf?: AudioBuffer; src?: AudioBufferSourceNode; g: GainNode; t0: number };
    const voices = new Map<string, Voice>();
    let clipTimer = 0;
    const slugOf = (v: HTMLVideoElement) => v.getAttribute('src')?.match(/\/assets\/cd\/([\w-]+)\.mp4/)?.[1];
    const fetchClips = () => {
      document.querySelectorAll<HTMLVideoElement>('.cd3-work video').forEach((v) => {
        const slug = slugOf(v);
        if (!slug || voices.has(slug)) return;
        const g = ctx.createGain(); g.gain.value = 0; g.connect(galBus);
        const voice: Voice = { v, g, t0: 0 };
        voices.set(slug, voice);
        fetch(`/assets/cd/audio/${slug}.wav`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
          .then((a) => ctx.decodeAudioData(a)).then((b) => { voice.buf = b; }).catch(() => {});
      });
    };
    // (re)started at the video's own time
    const sync = (x: Voice) => {
      if (!x.buf) return;
      try { x.src?.stop(); } catch {}
      const s = ctx.createBufferSource();
      s.buffer = x.buf; s.loop = true;
      if (!clean) spk.wobble(s);
      s.onended = () => spk.unwobble(s);
      s.connect(x.g);
      const at = ctx.currentTime + 0.01;
      const off = (x.v.currentTime + 0.01) % x.buf.duration;
      s.start(at, off);
      x.src = s; x.t0 = at - off;
    };
    const seen = (el: Element) => {
      const r = el.getBoundingClientRect(), H = window.innerHeight, W = window.innerWidth;
      const w = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
      return r.width && r.height ? (w * h) / (r.width * r.height) : 0;
    };
    const tickClips = () => {
      const t = ctx.currentTime;
      const on = [...voices.entries()]
        .map(([k, x]) => ({ k, x, f: x.buf && !x.v.paused ? seen(x.v) : 0 }))
        .filter((c) => c.f > 0.45)
        .sort((a, b) => b.f - a.f).slice(0, MAX_CLIPS);
      const level = LEVEL.clip / Math.sqrt(Math.max(1, on.length));
      for (const [k, x] of voices) {
        const hear = on.some((c) => c.k === k);
        if (hear) {
          if (!x.src) sync(x);
          else {
            // drifted from its video (a pause off screen, a stall): back in step
            const d = x.buf!.duration, at = (t - x.t0) % d;
            let drift = Math.abs(at - x.v.currentTime); drift = Math.min(drift, d - drift);
            if (drift > 0.12) sync(x);
          }
        }
        x.g.gain.setTargetAtTime(hear ? level : 0, t, hear ? 0.25 : 0.15);
        if (!hear && x.src && x.g.gain.value < 0.002) { try { x.src.stop(); } catch {} x.src = undefined; }
      }
    };
    const clipsOn = (on: boolean) => {
      window.clearInterval(clipTimer);
      if (on) { fetchClips(); tickClips(); clipTimer = window.setInterval(tickClips, 250); }
      else window.setTimeout(() => { if (!inGallery) for (const x of voices.values()) { try { x.src?.stop(); } catch {} x.src = undefined; x.g.gain.value = 0; } }, 600);
    };

    const toGallery = (into: boolean) => {
      if (!musicing || !alive || into === inGallery) return;
      inGallery = into;
      const t = ctx.currentTime + 0.02;
      const len = buf.chan?.duration ?? 0.6;
      if (buf.chan && live() && !tvOff()) {
        const c = ctx.createBufferSource(), cg = ctx.createGain();
        c.buffer = buf.chan; cg.gain.value = LEVEL.chan;
        c.connect(cg); cg.connect(master);
        c.start(t);
      }
      // the old channel gone at once under the glitch, the new one in as it clears
      const [out, inn] = into ? [mainBus, galBus] : [galBus, mainBus];
      ramp(out.gain, 0, t, 0.08);
      ramp(inn.gain, 0, t + 0.08, 0.01);
      ramp(inn.gain, 1, t + len * 0.7, 0.35);
      clipsOn(into);
    };
    const work = document.querySelector('.cd3-work');
    let here = !!work?.hasAttribute('data-here');
    const wo = new MutationObserver(() => {
      const now = !!work?.hasAttribute('data-here');
      if (now === here) return;
      here = now; toGallery(now);
    });
    if (work && channel) wo.observe(work, { attributes: true, attributeFilter: ['data-here'] });


    /* the glitch of the set switched off or on (Cd5Switch): the recorded glitch; the set's sound out
       under it, or back after it */
    const glitch = (ev: Event) => {
      const { tv, ms } = (ev as CustomEvent<{ tv: boolean; ms: number }>).detail;
      // the switch's click may be the page's first: the sound then starts with it (unlock)
      if (ctx.state !== 'running') { if (want) ctx.resume().then(() => alive && play(tv, ms)); return; }
      play(tv, ms);
    };
    const play = (tv: boolean, ms: number) => {
      const t = ctx.currentTime, len = ms / 1000;
      set.gain.cancelScheduledValues(t);
      set.gain.setValueAtTime(set.gain.value, t);
      if (tv) { set.gain.setValueAtTime(0, t + len * 0.75); set.gain.linearRampToValueAtTime(1, t + len + 0.8); }
      else set.gain.linearRampToValueAtTime(0, t + 0.12);
      // one sound: the recorded glitch alone (2026-12-04, the user: with the chopped static and the blips
      // it was three sounds, not one glitch)
      if (!buf.glitch || !live()) return;
      const gs = ctx.createBufferSource(), gg = ctx.createGain();
      gs.buffer = buf.glitch; gg.gain.value = LEVEL.glitch;
      gs.connect(gg); gg.connect(master);
      gs.start(t);
    };
    window.addEventListener('cd5-switch', glitch);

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
      if (!loaded) loader();
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-tv-up'] });
    if ('tvUp' in root.dataset) watchSections();

    // the sound from wherever the set has got to
    const begin = async () => {
      if (started || !live()) return;
      started = true;
      // the loader as soon as its own file is in (waiting on them all, the music too, it missed the picture)
      await got.on;
      if (!alive) return;
      loader();
    };
    const unlock = (ev: Event) => {
      // the toggle's own click is the toggle's (else this turns it on and the click straight off)
      if (!want || (ev.target as Element | null)?.closest?.('.tv-sound')) return;
      // the set's switch as the first click: no power click over its glitch, the set's sound only
      if (!started && (ev.target as Element | null)?.closest?.('.tv-switch')) {
        started = true;
        ctx.resume().then(() => { if (alive) { setOn(true); if ('tvUp' in root.dataset) bed(); } });
        return;
      }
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
      hiss.read = null;
      for (const g of gestures) window.removeEventListener(g, unlock, { capture: true });
      document.removeEventListener('visibilitychange', vis);
      document.removeEventListener('pointerover', hover);
      mo.disconnect();
      ro.disconnect();
      wo.disconnect();
      window.clearInterval(clipTimer);
      window.removeEventListener('cd3-move', sectionBlip);
      window.removeEventListener('cd5-switch', glitch);
      window.removeEventListener('cd5-up-at', onUpAt);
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
