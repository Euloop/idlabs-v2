import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { CLIENTS, CLIPS, CLIPS_BTS, d0 } from '../cd/CdPage';
import CdClients from '../cd/CdClients';
import CdReveal from '../cd/CdReveal';
import Cd3Scene from './Cd3Scene';
import Cd3Grid from './Cd3Grid';
import Cd3Props from './Cd3Props';
import Cd3Scroll from './Cd3Scroll';
import Cd3Stage from './Cd3Stage';
import Cd3Wrap from './Cd3Wrap';
import Cd3Clapper from './Cd3Clapper';
import Cd3Intro from './Cd3Intro';
import { INTROS } from './intro';
import Cd3Names from './Cd3Names';
import Cd3Gallery from './Cd3Gallery';
import Cd3Beats from './Cd3Beats';
import { NOTE_PICS, CLAIM_PICS } from './Cd3Icons';
import '../cd/cd.css';
import './cd3.css';

/* /exp/cd-3 (2026-11-27): the Creative Director page, editorial (the cd-33 to cd-35 frames). Big type on
   a 12-column grid: Season Mix at display size, two tones (grey for the set-up, ink for the point), IBM
   Plex Mono caps for the small labels. The wordmark stays fixed at the top centre.
   Motion, after how the big labs' pages move (measured 2026-11-27; cd3.css): words rise out of their line
   at load and as each block arrives; the ink words fill in from grey with the scroll, one after another
   (as Linear's and Apple's pages read); the clients rise a name at a time; the gallery comes in as
   /exp/cd's (shopify.design's); the film opens from an inset as it rises. Lenis smooth scroll (the root
   layout). Press G for the grid. */

const SHOWN = ['SpaceX', 'OpenAI', 'Andreessen Horowitz', 'Sequoia', 'Lightspeed', 'Cursor', 'Kleiner Perkins', 'Deel', 'Lovable', 'Airwallex', 'Gamma', 'Pocket FM', 'Wispr Flow', 'Matic']
  .map((n) => CLIENTS.find((c) => c.name === n)!);
/* /exp/cd-6's order (the names from the left, two thirds wide): the long names first, so the lines come
   out near even (2026-12-03, the user found the ragged lines poor) */
const SHOWN_LEFT = ['Andreessen Horowitz', 'SpaceX', 'OpenAI', 'Kleiner Perkins', 'Sequoia', 'Lightspeed', 'Airwallex', 'Pocket FM', 'Wispr Flow', 'Deel', 'Lovable', 'Gamma', 'Cursor', 'Matic']
  .map((n) => CLIENTS.find((c) => c.name === n)!);

/* Words for the text animations (cd.css [data-reveal]: each word in a clip box, the inside rising),
   numbered on from `from` so a block's words follow one another. tone="ink" words fill from grey to ink
   with the block's scroll progress (--p, Cd3Scroll), word k of n at its turn (cd3.css .cd3-ink). */
// breakAt: a line break (.cd3-br) before that word; pics: a little picture before a word, by the word
// as written (Cd3Icons), in its box so it rises in with it
function T({ text, from = 0, tone, breakAt, pics }: { text: string; from?: number; tone?: 'ink'; breakAt?: number; pics?: Record<string, ReactNode> }) {
  const words = text.split(' ');
  const body = words.map((w, k) => (
    <Fragment key={k}>
      {k === breakAt && <br className="cd3-br" />}
      <span className="cd-w">
        <span className="cd-wi" style={{ '--i': from + k, '--k': k } as CSSProperties}>{pics?.[w]}{w}</span>
      </span>
      {k < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
  return tone ? <span className="cd3-ink" style={{ '--n': words.length } as CSSProperties}>{body}</span> : <>{body}</>;
}

/* The process's beats (section 4). Step: an opening line, ink as it arrives and grey again as the scene
   under it rises. Beat: a line in grey with its point (`ink`, or the whole line when none) filling in.
   Still: a placeholder for an image the doc asks for. */
function Step({ text }: { text: string }) {
  return (
    <p className="cd3-lead cd3-span cd3-step" data-reveal="" style={d0(0, 22)} data-p="0.95 0.7" data-r="0.55 0.3">
      <span><span className="cd3-in"><span className="cd3-line"><T text={text} tone="ink" /></span></span></span>
    </p>
  );
}
// story: the long story under the line, in the line's own box (/exp/cd-5, where the box is held at the
// middle of the screen and the two go together)
function Beat({ text, ink, story }: { text: string; ink?: string; story?: string }) {
  const n = text.split(' ').length;
  return (
    <p className="cd3-lead cd3-beat" data-reveal="" style={d0(0, 18)} data-p="0.9 0.55">
      {/* the screen-high box held at the middle on /exp/cd-5, and in it the words' own box, which
          comes and goes (cd3.css .cd3-c5, Cd3Beats) */}
      <span><span className="cd3-in">
        <span className="cd3-line">{ink ? <><T text={text} />{' '}<T text={ink} from={n} tone="ink" /></> : <T text={text} tone="ink" />}</span>
        {story && <span className="cd3-body"><T text={story} /></span>}
      </span></span>
    </p>
  );
}
function Still({ note }: { note: string }) {
  return (
    <figure className="cd3-still" data-p="1 0.4">
      <div className="cd3-film-in cd3-ph"><p className="cd3-ph-name">{note} · to come</p></div>
    </figure>
  );
}

// before paint: hide what will animate in (not for reduced motion); /exp/cd's primary version, for the
// hover and clip-speed rules keyed to it
export const BEFORE_PAINT = "var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('cd-js');d.dataset.cdClients='title';d.dataset.cdLines='off';var i=new URLSearchParams(location.search).get('intro');if(" + JSON.stringify(INTROS.map(([id]) => id)) + ".includes(i))d.dataset.cd3Intro=i";

const STORY = 'Say you’re at 2am workshopping the Wispr Flow launch. Someone on your team drops a MrBeast thumbnail in Slack: “Beat This Race, Win This Lamborghini!” You see it’s got 72M views. You connect it to the Jubilee-style lineup idea you had earlier, and that becomes the launch: find six people who think they can beat Wispr Flow, and challenge them to beat it and take home a brand new Porsche 911.';

const NOTE = 'Our creative directors are forward-deployed inside these companies, working directly with founders';
const NOTE_INK = 'to forge the story of a product they’ve bet the entire company’s success on.';

// script={false}: for a page that mounts this on the client and runs BEFORE_PAINT itself (/exp/cd-5),
// as React never runs a script it renders there. noteApart: the clients' note as a block of its own,
// set as the claim is, its own screen on the stage after the clients' (/exp/cd-5, 2026-12-03); and
// cd-5's picks, no tabs: the clients centred, the plain gallery with the claim mid-screen; the
// process's lines centred, each on a screen of its own (cd3.css .cd3-c5)
// names: the clients' setting with noteApart (centred on /exp/cd-5; left on /exp/cd-6, which has cd-5's layout)
// pics: little pictures in the note and the claim (Cd3Icons; /exp/cd-5)
export default function Cd3Page({ script = true, noteApart = false, names = 'center', pics = false }: { script?: boolean; noteApart?: boolean; names?: 'left' | 'center'; pics?: boolean }) {
  const np = pics ? NOTE_PICS : undefined, cp = pics ? CLAIM_PICS : undefined;
  return (
    <main className={`cd cd3${noteApart ? ' cd3-c5' : ''}`}>
      {script && <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />}
      <CdReveal />
      <Cd3Scroll />
      <Cd3Stage />
      <Cd3Grid />
      <Cd3Intro tabs={!noteApart} />
      <Cd3Names fixed={noteApart ? names : undefined} />
      {noteApart && <Cd3Beats />}
      <a className="wordmark cd-mark" href="/" aria-label="Identity Labs home">
        <span>Identity</span>
        <span className="wm-space"> </span>
        <em>Labs</em>
      </a>

      {/* the headline and the clients take turns on one pinned screen (Cd3Stage) */}
      <div className="cd3-stage">
      <div className="cd3-pin">
      {/* 1. the headline, at the foot of the first screen */}
      <section className="cd3-grid cd3-hero" data-r="0 -0.6">
        <div className="cd3-span cd3-hero-in">
        <h1 className="cd3-display" data-reveal="" style={d0(300, 34)}>
          <span className="cd3-soft"><T text="If a film director and a product marketer had a child," /></span>{' '}
          <span className="cd3-hl"><T text="you’d probably get a Creative Director at Identity Labs." from={11} /></span>
        </h1>
        {/* the creative director's things, falling onto the headline */}
        <Cd3Props />
        </div>
      </section>

      {/* 2. the clients */}
      <section className={`cd3-grid cd3-clients${noteApart ? ' cd3-clients-mid' : ''}`} aria-labelledby="cd3-clients-label" data-step="">
        <p id="cd3-clients-label" className="cd3-label cd3-span" data-reveal="fade" style={d0(0, 18)}>
          <T text="We only work with category-defining companies." />
        </p>
        <CdClients clients={noteApart && names === 'left' ? SHOWN_LEFT : SHOWN} end="." className="cd3-names cd3-span" delay={150} />
        {!noteApart && (
          <p className="cd3-label cd3-note" data-reveal="fade" style={d0(200, 10)}>
            <T text={`${NOTE} ${NOTE_INK}`} />
          </p>
        )}
      </section>

      {/* 2b. the note as its own block (noteApart): its point inks in as it arrives (--p, Cd3Stage) */}
      {noteApart && (
        <section className="cd3-grid cd3-say" aria-label="Forward-deployed" data-step="">
          <p className="cd3-lead cd3-span" data-reveal="" style={d0(0, 22)}>
            <T text={NOTE} pics={np} />{' '}
            <T text={NOTE_INK} from={NOTE.split(' ').length} tone="ink" pics={np} />
          </p>
        </section>
      )}

      </div>
      </div>

      {/* 3. the claim and the gallery */}
      <section className="cd3-grid cd3-work" aria-label="Behind the scenes" data-step="">
        {/* the claim, pinned at the top of the screen with the clips as a reel turning past under it
            (Cd3Reel), or the collage bursting out of one card (Cd3Burst), by the tabs; /exp/cd's gallery
            under it on phones */}
        <div className="cd3-span cd3-gallery">
          <Cd3Gallery
            fixed={noteApart ? 'grid' : undefined}
            clips={noteApart ? CLIPS_BTS : CLIPS}
            head={
              <p className="cd3-lead" data-reveal="" style={d0(0, 22)} data-p="0.8 0.3">
                {/* the breaks (.cd3-br) are for the centred settings: the lines as /exp/cd-2's */}
                <T text="We’re the only company in the world" pics={cp} /><br className="cd3-br" />{' '}
                <T text="with the ability and track record to" from={7} /><br className="cd3-br" />{' '}
                <T text="guarantee" from={14} />{' '}
                <a href="/launches"><T text="10M views on any launch we do" from={15} tone="ink" breakAt={5} pics={cp} /></a>
                <T text=". Our creative process is" from={22} /><br className="cd3-br" />{' '}
                <T text="downstream of this." from={27} />
              </p>
            }
          />
        </div>
      </section>

      {/* 4. the process */}
      <section className="cd3-grid cd3-process" aria-label="Our creative process">
        {/* the clapperboard pinned mid-screen, turning; the statement scrolling up through it and parting
            round it (Cd3Wrap). Not on /exp/cd-5 (the user took it off, 2026-12-03) */}
        {!noteApart && (
        <div className="cd3-span cd3-scene">
          <div className="cd3-scene-pin" aria-hidden="true">
            <Cd3Clapper />
          </div>
          <p className="cd3-lead cd3-brief" data-reveal="" style={d0(0, 22)} data-p="0.8 0.35">
            <T text="Most marketing agencies are handed a brief and then told to come up with the strategy." />{' '}
            <T text="Our creative process starts with coming up with the brief." from={16} tone="ink" />
          </p>
          <Cd3Wrap />
        </div>
        )}
        {/* The beats, as the copy doc (Notion, "Creative Director Page Copy", 2026-12-02) has them, its
            words as written. Each opening line inks in as it arrives and goes back to grey as what
            follows rises under it (.cd3-step). The three 3D scenes are the team's videos, scrubbed by
            the scroll (Cd3Scene, placeholders until they land); the stills are placeholders too. */}
        <Step text="Every launch begins with you and the founder going deep into the product" />
        <Cd3Scene name="Scene 1" label="An office: the creative director and the founder in conversation" />

        <Step text="Then it’s back to the drawing board to find the product’s ‘aha’ moments™" />
        <Cd3Scene name="Scene 2" label="A WeWork-like room, the creative directors in front of a whiteboard; as you scroll it zooms into the whiteboard until it takes the whole screen" />
        <Beat text="You’re rejecting 400+ product and design features, visuals, storyboard ideas, hooks before arriving at the 3-4 that the whole launch gets built around" />

        <Beat text="Ideas in the room range from “let’s get Charlie Puth to make a beat live with the product” to “what if we got Messi to explain multi-agent AI using a passing move?”" />
        <Still note="Image: the ideas in the room" />

        <Beat text="You’re on call with the founder telling them the demo link needs to be in the first tweet." ink="Second tweet performs 400% worse." />
        <Still note="Image: the call with the founder" />

        {noteApart ? <Beat text="You find inspiration in unexpected places." story={STORY} /> : (
          <>
            <Beat text="You find inspiration in unexpected places." />
            <p className="cd3-body" data-reveal="fade" style={d0(0, 8)}>
              <T text={STORY} />
            </p>
          </>
        )}
        <Still note="Image: the thumbnail and the launch tweet" />

        <Beat text="You build the whole second by second storyboard from scratch that will tell the story of a product an entire company has bet its success on" />
        <Still note="Image: the Wispr Flow storyboard" />

        <Step text="You’re on set working hands on with the production team to bring the storyboard to life" />
        <Cd3Scene name="Scene 3" label="A film set in a white studio: lights, a camera dolly, the crew; a white Porsche 911 in the middle, Tanay beside it, the six challengers in a line" />

        <Beat text="You’re in the Meta Ads Library pulling every ad a client has ever run, cross-referencing with their top-performing organic posts, finding which narratives actually converted — and turning those into 40 new assets." />
        <Beat text="You’re up at 2am briefing the editing team - the founder needs to walk in from the left at 0:03, the product demo starts at 0:08, the logo reveal needs to land on the beat drop at 0:22." />
      </section>
    </main>
  );
}
