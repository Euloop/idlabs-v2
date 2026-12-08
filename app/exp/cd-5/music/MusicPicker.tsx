'use client';

import { useEffect, useRef, useState } from 'react';
import { TRACKS, soundFile, speaker, trackUrl } from '../music';
import Samples from './Samples';

/* One track at a time, from its start. The speaker and the static are switched live, so the same moment
   can be heard both ways. Levels as on /exp/cd-5 (Cd5Sound: bed 0.8, music 0.25, under 0.9) unless
   "Louder" is on, for judging the track itself. */

const BED = soundFile('bed', null); // cd-5's base, as it is there
const LEVEL = { bed: 0.8 * 0.9, music: 0.25 * 0.9 };

type Audio = {
  ctx: AudioContext; clean: GainNode; tv: GainNode; bed: GainNode; vol: GainNode;
  spk: ReturnType<typeof speaker>; bufs: Map<string, Promise<AudioBuffer>>;
};

export default function MusicPicker() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [tv, setTv] = useState(true);
  const [stat, setStat] = useState(true);
  const [loud, setLoud] = useState(false);
  const [time, setTime] = useState(0);
  const a = useRef<Audio | null>(null);
  const src = useRef<{ s: AudioBufferSourceNode; t0: number; dur: number } | null>(null);
  const bedSrc = useRef<AudioBufferSourceNode | null>(null);

  const audio = () => {
    if (a.current) return a.current;
    const ctx = new AudioContext();
    const vol = ctx.createGain(); vol.connect(ctx.destination);
    const clean = ctx.createGain(), tvG = ctx.createGain(), bed = ctx.createGain();
    clean.connect(vol); tvG.connect(vol); bed.connect(ctx.destination);
    const spk = speaker(ctx, tvG);
    a.current = { ctx, clean, tv: tvG, bed, vol, spk, bufs: new Map() };
    return a.current;
  };
  const load = (au: Audio, url: string) => {
    let p = au.bufs.get(url);
    if (!p) { p = fetch(url).then((r) => r.arrayBuffer()).then((b) => au.ctx.decodeAudioData(b)); au.bufs.set(url, p); }
    return p;
  };

  // the routing and levels, live
  useEffect(() => {
    const au = a.current;
    if (!au) return;
    const t = au.ctx.currentTime;
    au.clean.gain.setTargetAtTime(tv ? 0 : 1, t, 0.03);
    au.tv.gain.setTargetAtTime(tv ? 1 : 0, t, 0.03);
    au.vol.gain.setTargetAtTime(loud ? 0.9 : LEVEL.music, t, 0.03);
    au.bed.gain.setTargetAtTime(stat && playing ? LEVEL.bed : 0, t, 0.08);
  }, [tv, stat, loud, playing]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const p = src.current, au = a.current;
      if (p && au) setTime(Math.max(0, au.ctx.currentTime - p.t0));
    }, 250);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => () => { a.current?.ctx.close(); }, []);
  // a sample below playing stops the music (Samples, 'tm-stop')
  useEffect(() => {
    const h = () => stop();
    window.addEventListener('tm-stop', h);
    return () => window.removeEventListener('tm-stop', h);
  });

  const stop = () => {
    const p = src.current;
    if (p) { p.s.onended = null; try { p.s.stop(); } catch {} a.current?.spk.unwobble(p.s); }
    src.current = null;
    setPlaying(null);
  };

  const play = async (key: string) => {
    if (playing === key) return stop();
    stop();
    window.dispatchEvent(new Event('tm-music'));
    const au = audio();
    await au.ctx.resume();
    setLoading(key);
    try {
      const [buf, bed] = await Promise.all([load(au, trackUrl(key)), load(au, BED)]);
      if (!bedSrc.current) {
        const b = au.ctx.createBufferSource();
        b.buffer = bed; b.loop = true; b.connect(au.bed); b.start();
        bedSrc.current = b;
      }
      const s = au.ctx.createBufferSource();
      s.buffer = buf;
      const lp = TRACKS.find((t) => t.key === key)?.loop;
      if (lp) { s.loop = true; s.loopStart = lp[0]; s.loopEnd = lp[1]; }
      s.connect(au.clean); s.connect(au.spk.input);
      au.spk.wobble(s);
      const t0 = au.ctx.currentTime + 0.05;
      s.start(t0);
      s.onended = () => { if (src.current?.s === s) stop(); };
      src.current = { s, t0, dur: buf.duration };
      setTime(0);
      setPlaying(key);
    } finally {
      setLoading(null);
    }
  };

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const sw = (on: boolean, set: (v: boolean) => void, label: string) => (
    <button type="button" className="tm-sw" aria-pressed={on} onClick={() => set(!on)}>
      {label}: {on ? 'on' : 'off'}
    </button>
  );

  return (
    <main className="xi">
      <header className="xi-head">
        <h1 className="xi-title">TV sounds</h1>
        <p className="xi-sub">The sounds and music options for /exp/cd-5.</p>
      </header>
      <Samples />
      {([
        ['Ambient, like a film', 'amb'],
        ['Music', 'music'],
      ] as const).map(([head, kind]) => (
        <div key={String(head)}>
          <div className="xi-group tm-music-head">
            <h2 className="xi-group-title">{head} (off on cd-5 unless picked)</h2>
          </div>
          <div className="xi-group tm-controls">
            {sw(tv, setTv, 'Through the TV')}
            {sw(stat, setStat, 'Static under it')}
            {sw(loud, setLoud, 'Louder')}
          </div>
          <div className="xi-group">
            <ul className="xi-list">
              {TRACKS.filter((t) => (t.ambient ? 'amb' : 'music') === kind).map((t) => {
                const on = playing === t.key;
                return (
                  <li key={t.key} className="xi-row tm-row">
                    <button type="button" className="tm-play" onClick={() => play(t.key)} aria-pressed={on}>
                      <span className="xi-name">{t.title}</span>
                      <span className="tm-feel">{t.feel}</span>
                    </button>
                    <span className="xi-kind tm-side">
                      <span className="tm-state">
                        {loading === t.key ? 'Loading' : on ? `${mmss(time)} / ${mmss(src.current?.dur ?? 0)} · Stop` : 'Play'}
                      </span>
                      <a className="tm-link" href={`/exp/cd-5?music=${t.key}${tv ? '' : '&clean'}`}>On cd-5{tv ? '' : ', clean'}</a>
                      <a className="tm-link" href={t.src ?? `https://freesound.org/s/${t.id}/`} target="_blank" rel="noreferrer">{t.by}</a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ))}
    </main>
  );
}
