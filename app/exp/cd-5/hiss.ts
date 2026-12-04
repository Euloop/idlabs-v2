/* The base's crackle (/exp/cd-5, 2026-12-04, the user: the set's look matched to its sound). The hiss is
   not steady: it crackles in bursts (rc/bed-blue.wav: about one every half second to a second, 100–200ms
   long), and the tube's texture follows (Cd5Tv): grain and tracking band busier on a crackle, a thin
   strip torn on the loudest. level() is the hiss's loudness against its usual (1 usual, 2+ a crackle):
   from the sound itself while it plays (Cd5Sound sets read, an analyser on the bed), else from ENV, the
   same file's loudness every STEP ms, on the clock, so the picture keeps the hiss's rhythm silent too. */

export const STEP = 32;
// prettier-ignore
export const ENV = [1,1,1,1,1,1,1,1.1,1,1,1,1.1,2,2.1,1.7,1.5,1.2,0.9,0.8,0.9,0.9,0.9,0.9,0.9,0.8,0.9,0.9,0.9,1.9,1.8,1.6,1.9,1.6,1.1,0.8,0.8,0.9,0.8,1,1,1,0.8,0.8,0.9,0.9,1,1.5,0.9,0.9,2,1.9,1.5,1.1,1,2.2,1.5,0.9,0.9,2,1.3,1.1,1,1,1.2,0.9,0.9,0.8,0.9,0.8,0.8,0.8,0.9,0.9,0.9,0.9,0.9,0.9,1.1,2.3,2.3,2,1.2,1.1,1.1,0.9,1.1,1,0.9,0.9,1,0.8,0.9,0.8,1.2,1,0.9,0.9,0.9,0.9,0.9,0.8,0.9,0.9,0.8,0.9,0.9,0.9,1,0.9,1.2,1.4,1.8,2.7,2.2,2.9,2.3,2.7,2.4,2.1,0.9,0.9,2,1.3,2.6,1.4,2.6,0.9,0.8,0.8,0.9,2,1.2,1.7,2.4,0.9,1.2,1.8,0.9,0.9,1,0.8,0.9,0.8,1,0.8,0.9,0.9,1,0.9,0.9,0.8,0.8,0.8,0.8,0.9,0.8,0.9,0.9,0.9,1,0.9,2,1.5,1.1,0.9,0.9,0.9,0.9,0.8,0.8,1,1.1,1,1.2,1.2,1.1,1.4,1.6,1.1,1,1,1.4,2,1.2,1,1,1,1,1,1,1.1,1.2,1.8,1,1.1,1.1,1.2,0.9,1,1,1,1,0.9,1.8,1.8,1.3,1,1,1,1,1,1,1,1,0.9,1,1,1,1,1,1,1,1,0.9,1,1,1,1.3,1.5,1.5,1.4,1,1,1.1,1.4,2.1,2.2,2.9,1.6,1,2.5,1.2,1,1,1.1,1,1,1.1,1,1,1.1,1.1,1.1,1,1.6,2.6,2.3,1.7,2,1.6,1,0.9,1,1.1,1,1,1,1,1,1,1,1,1,1,1,1.1,1,1,1.1,1,1];

export const hiss: { read: (() => number) | null } = { read: null };

export function level(now: number) {
  const r = hiss.read?.();
  if (r !== undefined && Number.isFinite(r)) return r;
  return ENV[Math.floor(now / STEP) % ENV.length];
}
