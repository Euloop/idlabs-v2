import type { Metadata } from 'next';
import EdRole, { EdPart } from '../../../components/careers/EdRole';
import { AkaiUI, BriefUI, DayUI, LaunchUI, OutreachUI, StoryAhaUI, StoryExplainerUI, StoryHookUI, WisprUI } from '../../../components/careers/figs/ui';
import { NOINDEX } from '../../../components/seo';
import '../../../components/careers/figs/ui.css';

/* /exp/role-figs (2026-11-28): our own figures for the role pages, in place of the postings' screenshots,
   as polished mini apps (components/careers/figs/ui.tsx), each under the line of the text it belongs to.
   Research: docs/research/2026-11-28-role-page-diagrams.md. */

export const metadata: Metadata = { title: 'Role figures — Identity Labs', robots: NOINDEX };

const Lead = ({ at, children }: { at: string; children: string }) => (
  <p className="ed-aside">{at}: “{children}”</p>
);

export default function RoleFigs() {
  return (
    <EdRole title="Role figures" apply={false} cover={{ src: '/assets/careers/clips/branch.webm?v=2', focus: [0.55, 0.5], tone: [0, 0.4] }}>
      <EdPart n={1} id="creative-director" title="Creative Director">
        <Lead at="Step 2">You record your screen while doing the task once, and Akai maps every step and builds the entire workflow for you in under 2 minutes.</Lead>
        <AkaiUI />
        <Lead at="Step 3 · [01]">Give people a reason to stop and watch on. For example, in the Akai storyboard, the video starts with the director asking Alex (founder of Deel)…</Lead>
        <StoryHookUI />
        <Lead at="Step 3 · [02]">Then you make the viewer understand Akai by taking a use case general enough that everyone relates to, but interesting enough to showcase Akai’s aha features.</Lead>
        <StoryExplainerUI />
        <Lead at="Step 3 · [03]">Then the aha moment lands. Akai picks up the voice and every server request, and builds the step-by-step process and all the connectors on its own.</Lead>
        <StoryAhaUI />
        <Lead at="Step 4">Here’s what the second-by-second storyboard looked like for our Wispr Flow launch:</Lead>
        <WisprUI />
      </EdPart>
      <EdPart n={2} id="head-of-growth" title="Head of Growth">
        <Lead at="Step 1">This is what a typical launch looks like:</Lead>
        <LaunchUI />
        <Lead at="Step 3">Here’s what a typical day looks like:</Lead>
        <DayUI />
        <Lead at="The type of person">You’re high agency. For example, you think reaching out to 220K influencers is normal.</Lead>
        <OutreachUI />
      </EdPart>
      <EdPart n={3} id="thinker-writer" title="Thinker-Writer">
        <Lead at="Step 3">Your creative brief is a link to 2 inspirational twitter posts, a chapter from the book Polymaths by Peter Hollins, a quote, link to a research paper, a graph, a working theory.</Lead>
        <BriefUI />
      </EdPart>
    </EdRole>
  );
}
