import type { CSSProperties, ReactNode } from 'react';

/* Little solid pictures in the text, before the word they stand for, as /exp/cd-2's building before
   "company" (2026-12-03, the user: more of that on /exp/cd-5, the text alone was dull). In the same
   manner: solid ink, as heavy as the client logos, the details cut out (evenodd), on a 24 grid, boiling
   all the time (cd.css cd-boil, the filters in CdClients). Each rides in its word's box, in a gap that
   opens once the text is in (Gap; cd3.css .cd3-pw). */

const Pic = ({ children, label }: { children: ReactNode; label: string }) => (
  <svg className="cd3-pic" data-pic={label} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const solid = { fill: 'currentColor', fillRule: 'evenodd' } as const;
// a circle as a subpath, to cut out or fill in with evenodd
const dot = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

// a clapperboard: the slate up, its stripes cut out
const Clapper = () => (
  <Pic label="clapper">
    <path {...solid} d="M2.40 8.60L20.45 4.10L19.72 1.19L1.67 5.69zM3.43 7.78L5.37 7.29L5.88 5.21L3.94 5.69zM7.70 6.71L9.64 6.23L10.15 4.14L8.21 4.63zM11.97 5.65L13.91 5.16L14.42 3.08L12.48 3.56zM16.24 4.58L18.18 4.10L18.69 2.01L16.75 2.50z" />
    <path {...solid} d="M3 10.2h18v9.3a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5zM5.5 12.6h13v1h-13z" />
  </Pic>
);

// /exp/cd-2's building: windows and door cut out
const Building = () => (
  <Pic label="building">
    <path {...solid} d="M4 2h9a1 1 0 0 1 1 1v19H3V3a1 1 0 0 1 1-1zm1.6 3.2v2.4H8V5.2zm3.4 0v2.4h2.4V5.2zM5.6 9.4v2.4H8V9.4zm3.4 0v2.4h2.4V9.4zm-3.4 4.2V16H8v-2.4zm3.4 0V16h2.4v-2.4zM7.3 18.2V22h2.4v-3.8zM15.2 8.5H20a1 1 0 0 1 1 1V22h-5.8zm1.6 3v2.2H19v-2.2zm0 4v2.2H19v-2.2z" />
  </Pic>
);

// an anvil, a few sparks over it
const Anvil = () => (
  <Pic label="anvil">
    <path {...solid} d="M2 9.5h14.5c.4 1.9 2.4 2.9 5.5 3v1.3c-3.4.4-5.6 1.6-6.3 3.4H8.3C7.7 15.4 5.6 14.2 3 13.8zM7.5 18.4h9V20h-9zM5.5 20.8h13V22.5h-13z" />
    <path {...solid} d={`M11.2 3.2l1.1 3.1-.9.3zM14.6 4l-1.4 2.9.8.4zM8 4.6l2.2 2.3-.6.6z${dot(17.2, 6.2, 0.6)}`} />
  </Pic>
);

// a die, tipped, showing five
const Die = () => (
  <Pic label="die">
    <g transform="rotate(-12 12 12)">
      <path {...solid} d={`M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3z${dot(7.6, 7.6, 1.5)}${dot(16.4, 7.6, 1.5)}${dot(12, 12, 1.5)}${dot(7.6, 16.4, 1.5)}${dot(16.4, 16.4, 1.5)}`} />
    </g>
  </Pic>
);

// a globe: the meridians and the parallels cut out of a solid ball
const Globe = () => (
  <Pic label="globe">
    <path {...solid} d={`${dot(12, 12, 10)}M11.3 2.6c-2.4 2.6-3.6 5.7-3.6 9.4s1.2 6.8 3.6 9.4h1.4c-2.2-2.6-3.3-5.7-3.3-9.4s1.1-6.8 3.3-9.4zM3 11.3h18v1.4H3zM4.6 6.6h14.8v1.2H4.6zM4.6 16.2h14.8v1.2H4.6z`} />
  </Pic>
);

// a rocket going up: its window cut out, a flame under it
const Rocket = () => (
  <Pic label="rocket">
    <path {...solid} d={`M12 1.5c3.6 2.6 5.4 6.6 5.4 11.4V17H6.6v-4.1C6.6 8.1 8.4 4.1 12 1.5z${dot(12, 9, 2.1)}`} />
    <path {...solid} d="M6.6 11.8 3 15.8v4l3.6-1.6zM17.4 11.8l3.6 4v4l-3.6-1.6zM9.6 18h4.8l-.9 3.3-1.5 2.2-1.5-2.2z" />
  </Pic>
);

/* Each in a gap that is closed at first, so the line reads as text alone; once the block has come in,
   the gaps open one after another, the words either side moving apart (the lines are centred), and
   the picture pops up in each (2026-12-03, the user; as /exp/cd-2's building). i: its turn. */
const Gap = ({ i, children }: { i: number; children: ReactNode }) => (
  <span className="cd3-pw" style={{ '--pi': i } as CSSProperties}>{children}</span>
);

/* Which word each goes before, by the word as written (punctuation and all) */
// (the user took off the building before "companies," and the eye before "views", 2026-12-03)
export const NOTE_PICS: Record<string, ReactNode> = { creative: <Gap i={0}><Clapper /></Gap>, forge: <Gap i={1}><Anvil /></Gap>, bet: <Gap i={2}><Die /></Gap> };
export const CLAIM_PICS: Record<string, ReactNode> = { company: <Gap i={0}><Building /></Gap>, world: <Gap i={1}><Globe /></Gap>, launch: <Gap i={2}><Rocket /></Gap> };
