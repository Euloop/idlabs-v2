import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import DitherClip from '../../../components/careers/DitherClip';
import HtmlMark from '../../../components/HtmlMark';
import { NOINDEX } from '../../../components/seo';
import LazyCover from './LazyCover';
import '../../../components/sections.css';
import '../../../components/flow/flow.css';
import '../../../components/legal/legal.css';
import '../../../components/careers/ed.css';
import './covers.css';

/* /exp/role-covers (2026-11-28): covers for the three role pages in a scientific register — in place of the
   flowers. Each candidate at the cover's real size (rail to rail, ed.css .ed-cover) with the role's title under
   it, as on the page. Public-domain plates and photographs (Wikimedia Commons), dithered as the clips are
   (DitherClip): Muybridge's gallop as a clip from its 11 frames; Leonardo, Darwin, Cajal and the thinkers'
   portraits as stills; the user's clips (Pinterest: the graph, the petri dish, the formulas) inverted to ink on
   paper; baked by scripts/bake-careers-science.py. */

export const metadata: Metadata = { title: 'Role covers — Identity Labs', robots: NOINDEX };

const INK: [number, number, number] = [0.36, 0.36, 0.36];

type Cand = { id: string; note: string; plate: string; tone?: [number, number]; focus?: [number, number] };

const PT: [number, number] = [0, 0.55]; // the photographs: lifted less than the plates, so the faces hold

const ROLES: { title: string; cands: Cand[] }[] = [
  {
    title: 'Creative Director',
    cands: [
      { id: 'A', plate: '/assets/careers/covers/muybridge.webm', note: 'Eadweard Muybridge, The Horse in Motion (1878) — the first study of motion on film; its 11 frames as a clip' },
      { id: 'B', plate: '/assets/careers/covers/muybridge-strip.webm', note: 'Muybridge — three frames side by side, each a third of the stride on' },
      { id: 'C', plate: '/assets/careers/covers/train.webm', tone: PT, note: 'The Lumière brothers, The Arrival of a Train at La Ciotat (1895) — the first audience; its first 20 s' },
      { id: 'D', plate: '/assets/careers/covers/vitruvian.png', note: 'Leonardo da Vinci, Vitruvian Man (c. 1490) — proportion, the figure in its circle and square' },
      { id: 'E', plate: '/assets/careers/covers/cd-lights.png', tone: PT, note: 'Your image: a lighting kit — umbrella, softboxes, panels on stands' },
      { id: 'F', plate: '/assets/careers/covers/cd-reader.png', tone: PT, note: 'Your image: a reader behind a red book, cross-legged in a chair' },
      { id: 'G', plate: '/assets/careers/covers/cd-director.png', tone: PT, note: 'Your image: the director’s chair, from behind, the monitor ahead' },
      { id: 'H', plate: '/assets/careers/covers/cd-studio.png', tone: PT, note: 'Your image: a white studio, the lighting rig over the backdrop' },
    ],
  },
  {
    title: 'Head of Growth',
    cands: [
      { id: 'A', plate: '/assets/careers/covers/graph.webm', note: 'Your clip: a knowledge graph unfolding (Order / Chaos) — inverted, whole, in the middle' },
      { id: 'B', plate: '/assets/careers/covers/graph-wide.webm', note: 'The same graph filling the width' },
      { id: 'C', plate: '/assets/careers/covers/petri.webm', note: 'Your clip: cultures spreading in a petri dish — inverted' },
      { id: 'D', plate: '/assets/careers/covers/petri-3.webm', note: 'Three dishes side by side, each a third of the way on' },
    ],
  },
  {
    title: 'Thinker-Writer',
    cands: [
      { id: 'A', plate: '/assets/careers/covers/thinkers.png', tone: PT, note: 'Darwin, Tesla, Curie, Einstein, Nietzsche, Freud, Turing — side by side' },
      { id: 'B', plate: '/assets/careers/covers/einstein.png', tone: PT, note: 'Albert Einstein at the blackboard, Vienna 1921 (Ferdinand Schmutzer)' },
      { id: 'C', plate: '/assets/careers/covers/tesla.png', tone: PT, note: 'Nikola Tesla, c. 1890 (Napoleon Sarony)' },
      { id: 'D', plate: '/assets/careers/covers/darwin-portrait.png', tone: PT, note: 'Charles Darwin, 1868 (Julia Margaret Cameron)' },
      { id: 'E', plate: '/assets/careers/covers/curie.png', tone: PT, note: 'Marie Curie, c. 1920' },
      { id: 'F', plate: '/assets/careers/covers/darwin.png', note: 'Charles Darwin, Notebook B, p. 36 (1837) — “I think”, the first sketch of the tree of life' },
      { id: 'G', plate: '/assets/careers/covers/cajal.png', note: 'Santiago Ramón y Cajal, drawings of the cortex (1899) — the cells of thought' },
      { id: 'H', plate: '/assets/careers/covers/formulas.webm', note: 'Your clip: formulas on a blackboard — inverted, a band from the middle' },
      { id: 'I', plate: '/assets/careers/covers/writers.png', tone: PT, note: 'Socrates, Ada Lovelace, Dostoevsky, Tolstoy, Twain, Wilde, Nietzsche — side by side' },
      { id: 'J', plate: '/assets/careers/covers/thinkers-grid.png', tone: PT, note: 'All thirteen, two rows, as a contact sheet' },
      { id: 'K', plate: '/assets/careers/covers/socrates.png', tone: PT, note: 'Socrates, the bust in the Louvre' },
      { id: 'L', plate: '/assets/careers/covers/wilde.png', tone: PT, note: 'Oscar Wilde, 1882 (Napoleon Sarony) — the thinker’s pose' },
      { id: 'M', plate: '/assets/careers/covers/twain.png', tone: PT, note: 'Mark Twain, 1907 (A. F. Bradley)' },
      { id: 'N', plate: '/assets/careers/covers/tw-masters.png', tone: PT, note: 'Your image: three old masters around a laptop, an armillary sphere and star charts' },
      { id: 'O', plate: '/assets/careers/covers/tw-boardroom.png', tone: PT, note: 'Your image: Socrates holding forth in a boardroom' },
      { id: 'P', plate: '/assets/careers/covers/tw-collage.png', tone: PT, note: 'Your image: a collage of thinkers — Einstein, Aristotle, Curie, Dostoevsky, Kafka …' },
      { id: 'Q', plate: '/assets/careers/covers/tw-collage-wide.png', tone: PT, note: 'Full width: the figures of your collage laid again across the cover — Lamarr, Napoleon, Nietzsche, Einstein, Kafka, Plath, Camus …' },
      { id: 'R', plate: '/assets/careers/covers/tw-cat.png', tone: PT, note: 'Your image: Schrödinger’s cat takes a selfie with Einstein and the physicists' },
      { id: 'S', plate: '/assets/careers/covers/tw-cat-wide.png', tone: PT, note: 'The same, near the full width: the physicists’ heads and the cat’s eyes' },
    ],
  },
];

const Cover = ({ c }: { c: Cand }) => <DitherClip src={c.plate} focus={c.focus ?? [0.5, 0.5]} tone={c.tone ?? [0, 0.7]} ink={INK} label="" />;

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="ed-title"><span>{children}</span><span className="ed-pale">at Identity Labs</span></h2>
);

export default function RoleCovers() {
  return (
    <div className="ed ed-plain rc">
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.theme='light'" }} />
      <span className="s2-flow" hidden />
      <HtmlMark name="s2" />
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop-dark"><div className="texture" /></div>
        <div className="backdrop-light" />
      </div>
      <div className="frame rails" aria-hidden="true"><span className="rails-light" /></div>

      <header className="rc-head">
        <a className="ed-back" href="/exp"><span aria-hidden="true">←</span> Exp</a>
        <h1 className="ed-title">Role covers</h1>
      </header>

      {ROLES.map((r) => (
        <section key={r.title} className="rc-role">
          {r.cands.map((c) => (
            <figure key={c.id} className="rc-cand">
              <LazyCover><Cover c={c} /></LazyCover>
              <figcaption className="rc-cap">
                <Title>{r.title}</Title>
                <p className="rc-note"><span>[{c.id}]</span> {c.note}</p>
              </figcaption>
            </figure>
          ))}
        </section>
      ))}
    </div>
  );
}
