'use client';

import { useEffect, useRef, useState } from 'react';
import { SOUNDS } from '../music';

/* The set's own sounds (music.ts SOUNDS), each played as it is, once (the base sounds looping till
   stopped), one at a time; and a link to /exp/cd-5 with it. */

const PARTS = [
  ['loader', 'Loader', 'at load, as the picture comes on'],
  ['bed', 'Base', 'under the page, looping'],
  ['glitch', 'Glitch', 'the TV switched off and on'],
] as const;

export default function Samples() {
  const [on, setOn] = useState<string | null>(null);
  const el = useRef<HTMLAudioElement | null>(null);

  const stop = () => { el.current?.pause(); el.current = null; setOn(null); };
  useEffect(() => () => el.current?.pause(), []);

  const play = (id: string, file: string, loop: boolean) => {
    const same = on === id;
    stop();
    if (same) return;
    window.dispatchEvent(new Event('tm-stop')); // the music above stops
    const a = new Audio(file);
    a.loop = loop; a.volume = 0.8;
    a.onended = () => { if (el.current === a) stop(); };
    a.play();
    el.current = a;
    setOn(id);
  };
  useEffect(() => {
    const h = () => stop();
    window.addEventListener('tm-music', h);
    return () => window.removeEventListener('tm-music', h);
  }, []);

  return (
    <>
      {PARTS.map(([part, title, note]) => (
        <div key={part} className="xi-group">
          <h2 className="xi-group-title">{title}, {note}</h2>
          <ul className="xi-list">
            {SOUNDS[part].map((x, i) => {
              const id = `${part}-${x.key}`;
              return (
                <li key={id} className="xi-row tm-row">
                  <button type="button" className="tm-play" aria-pressed={on === id} onClick={() => play(id, x.file, part === 'bed')}>
                    <span className="xi-name">{x.name}</span>
                    <span className="tm-feel">{x.rc ? 'RC-TV video, non-commercial' : x.file.includes('/local/') ? 'local only' : 'CC0'}{i === 0 ? ' · on cd-5 now' : ''}</span>
                  </button>
                  <span className="xi-kind tm-side">
                    <span className="tm-state">{on === id ? 'Stop' : 'Play'}</span>
                    <a className="tm-link" href={`/exp/cd-5?${part}=${x.key}`}>On cd-5</a>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}
