/* The music the set might be tuned to (/exp/cd-5, Cd5Sound ?music=<key>), and how it is heard: through
   the set's small speaker (speaker()). All CC0, Freesound's HQ previews (public/assets/cd5/SOURCES.txt).
   2026-12-04: the user found the first pick ("Slow and Easy") not good and too much; music is off on
   /exp/cd-5 unless asked for, and /exp/cd-5/music plays every option, clean or through the set, to pick. */

// ambient: no tune to follow, a film's atmosphere under the page (2026-12-04, the user liked the warm
// drone and asked for more of them, to feel like a film)
/* loop: [loopStart, loopEnd] in s, played as one seamless loop (no fade, no gap); local: the file sits in
   public/assets/cd5/local/, git-ignored, never shipped (not licensed); src: where it came from. A local
   track's entry is kept out of the repo too (2026-12-08): public/assets/cd5/local/TRACKS.txt has it, to
   paste back in on this machine. */
export type Track = {
  key: string; title: string; by: string; id: number; feel: string; ambient?: boolean;
  loop?: [number, number]; local?: boolean; src?: string;
};

export const TRACKS: Track[] = [
  { key: 'drone', title: 'Warm Ambient Drone', by: 'indigo.cloud', id: 255169, feel: 'a warm pad, no tune (the one liked)', ambient: true },
  { key: 'opening-scene', title: 'Opening Scene', by: 'eliasyian', id: 140481, feel: 'a film opening, slow atmosphere', ambient: true },
  { key: 'beneath', title: 'beneath ambient 2', by: 'tradeshowmusic', id: 136721, feel: 'low, slow orchestral score', ambient: true },
  { key: 'slow-cinematic', title: 'Slow Cinematic Music', by: 'DeVern', id: 384202, feel: 'cinematic pads with a slow melody', ambient: true },
  { key: 'film-for-music', title: 'film for a music', by: 'evanjones4', id: 411651, feel: 'dreamy, evolving, emotional (7 min)', ambient: true },
  { key: 'cosmic-glow', title: 'Cosmic Glow', by: 'Andrewkn', id: 391438, feel: 'deep, emotional downtempo drone', ambient: true },
  { key: 'listen', title: 'Listen', by: 'Andrewkn', id: 379805, feel: 'deep, calm, emotional', ambient: true },
  { key: 'sad-pad', title: 'sad pad looping', by: 'SamplingSamTheMarylandMan', id: 466300, feel: 'a warm, sad lo-fi pad', ambient: true },
  { key: 'lounge-piano', title: 'Lounge Piano Loop', by: 'NearTheAtmoshphere', id: 704972, feel: 'soft lo-fi piano keys' },
  { key: 'somber-piano', title: 'Old Piano - Somber Chords', by: 'DeVern', id: 427307, feel: 'a detuned old piano, slow chords' },
  { key: 'vinyl', title: 'Old vinyl piano song', by: 'OSFX', id: 414195, feel: 'a 78 on a gramophone, crackle and hiss' },
  { key: 'oldie', title: 'Jazz loop', by: 'FrankyBoomer', id: 261100, feel: 'an oldie: organ, piano, brushed drums' },
  { key: 'elevator', title: 'Elevator Music', by: 'deleted_user_8803593', id: 489999, feel: 'piano elevator music' },
  { key: 'bossa', title: 'Short Elevator Music Loop', by: 'BlondPanda', id: 659889, feel: 'a simple bossa nova' },
  { key: 'vibraphone', title: 'Vibraphone Loop (1)', by: 'Beetlemuse', id: 559497, feel: 'vibraphone and xylophone, a little strange' },
  { key: 'music-box', title: 'gentle music box', by: 'Yuval', id: 210799, feel: 'a music box' },
  { key: 'easy', title: 'Slow and Easy', by: 'BaDoink', id: 538501, feel: 'mellow acoustic jazz (the first pick)' },
  { key: 'vibe', title: 'SweetVibe.', by: 'Bigvegie', id: 574524, feel: 'a sweet, funky interlude' },
];

const FILE: Record<string, string> = { easy: 'music-slow-easy.mp3', vibe: 'music-sweetvibe.mp3' };
export const trackUrl = (key: string) => `/assets/cd5/${FILE[key] ?? `music-${key}.mp3`}`;
export const trackByKey = (key: string) => TRACKS.find((t) => t.key === key);

/* The set's small speaker: mono, cut to its band (HP 320Hz, LP 3.2kHz), a boxy lift at 1.4kHz, a touch
   of saturation; and a worn tape's slight wobble, to connect to each source's playbackRate (wobble()). */
export function speaker(ctx: AudioContext, out: AudioNode) {
  const mono = ctx.createGain();
  mono.channelCount = 1; mono.channelCountMode = 'explicit'; mono.channelInterpretation = 'speakers';
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; hp.Q.value = 0.8;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = 0.9;
  const box = ctx.createBiquadFilter(); box.type = 'peaking'; box.frequency.value = 1400; box.Q.value = 1.2; box.gain.value = 4;
  const sat = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); }
  sat.curve = curve;
  mono.connect(hp); hp.connect(lp); lp.connect(box); box.connect(sat); sat.connect(out);
  const wob = [0.31, 0.83].map((hz, i) => {
    const o = ctx.createOscillator(), d = ctx.createGain();
    o.frequency.value = hz; d.gain.value = i ? 0.0012 : 0.0025;
    o.connect(d); o.start();
    return d;
  });
  return {
    input: mono as AudioNode,
    wobble: (s: AudioBufferSourceNode) => { for (const d of wob) d.connect(s.playbackRate); },
    unwobble: (s: AudioBufferSourceNode) => { for (const d of wob) try { d.disconnect(s.playbackRate); } catch {} },
  };
}

/* The set's own sounds, by part, to choose on /exp/cd-5 (?loader= ?bed= ?glitch=) and hear on
   /exp/cd-5/music. The first of each is the default (2026-12-04, the user's picks: the PLAY
   clunk, the blue screen's quieter hiss, the choppy breakup). rc: cut from RC-TV's VHS interference video
   (2026-12-04, the user's pick; public/assets/cd5/rc/SOURCES.txt): free for non-commercial use only,
   so on /exp only until RC-TV says yes. old: the CC0 recordings from before (SOURCES.txt). */
export type Sound = { key: string; name: string; file: string; rc?: boolean };
const rc = (f: string) => `/assets/cd5/rc/${f}.wav`;
export const SOUNDS: Record<'loader' | 'bed' | 'glitch', Sound[]> = {
  loader: [
    { key: 'play', name: 'VCR PLAY clunk into hiss', file: rc('start'), rc: true },
    { key: 'old', name: 'CRT power click into static (before)', file: '/assets/cd5/tv-on.mp3' },
  ],
  bed: [
    // 2026-12-05, the user: the steady hiss liked, the crackles in it too much. bed-blue with its bursts
    // held down to the hiss's own level, bin by bin (rc/SOURCES.txt); the default since
    { key: 'blue-smooth', name: 'Quieter hiss, blue screen, crackles held down', file: rc('bed-blue-smooth'), rc: true },
    { key: 'blue', name: 'Quieter hiss, blue screen', file: rc('bed-blue'), rc: true },
    { key: 'play', name: 'Tape hiss, PLAY screen', file: rc('bed-play'), rc: true },
    { key: 'bars', name: 'Tape hiss, colour bars', file: rc('bed-bars'), rc: true },
    { key: 'old', name: 'Static and tube whine (before)', file: '/assets/cd5/tv-bed.wav' },
  ],
  glitch: [
    { key: 'choppy', name: 'Choppy breakup', file: rc('glitch-choppy'), rc: true },
    { key: 'burst', name: 'Loud white static burst', file: rc('glitch-burst'), rc: true },
    { key: 'burst-2', name: 'Second burst', file: rc('glitch-burst-2'), rc: true },
    { key: 'torn', name: 'Orange tear', file: rc('glitch-torn'), rc: true },
    { key: 'tracking', name: 'Tracking noise', file: rc('glitch-tracking'), rc: true },
    { key: 'short', name: 'Short hit', file: rc('glitch-short'), rc: true },
    { key: 'vhs', name: 'VHS Glitch, Sassaby, CC0 (before)', file: '/assets/cd5/tv-glitch.mp3' },
  ],
};
export const soundFile = (part: keyof typeof SOUNDS, key: string | null) =>
  (SOUNDS[part].find((x) => x.key === key) ?? SOUNDS[part][0]).file;
