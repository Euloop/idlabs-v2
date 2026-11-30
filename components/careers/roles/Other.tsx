import type { ReactNode } from 'react';
import EdRole, { EdPart, EdStep, EdText, Ref } from '../EdRole';
import { OTHER_ROLES, type OtherRole } from '../content';

/* The other roles' pages (/careers/<slug>, 2026-11-30): no cover. The text word for word from the founders'
   Notion page "Other roles - career page" (the two Storyteller-Videographer postings are its subpages), its bold
   set as the highlights; the short postings as plain paragraphs (EdText), the two long ones with their own heads
   as parts. The title and cold email again at the foot only on those two. The line on whom to write to stays at the end, as in the posting, its addresses as links. */

const Mail = ({ to }: { to: string }) => <a href={`mailto:${to}`}>{to}</a>;

const WriteToFounders = () => (
  <p>If this is of interest to you, send an email to <Mail to="vedika@identitylabs.com" /> or <Mail to="ruchir@identitylabs.com" /></p>
);

// the films both Storyteller-Videographer postings love, and whom to write to
const Films = () => (
  <>
    <EdPart n={2} id="films-we-love" title="Films we love">
      <p>Start with Ben Cera’s <em>aisloP</em> series for Polsia. It’s the closest to what we want: long documentary episodes, shot while a company is actually being built, camera in the room as the week unfolds, including the difficult parts.</p>
      <EdStep title="Polsia · aisloP, by Ben Cera">
        <p><Ref href="https://x.com/Bencera/status/2068001051450773956">The Launch</Ref> 13:48 · <Ref href="https://x.com/Bencera/status/2081790522461675763">The Bill</Ref> 17:10</p>
        <p>The rest of the series is on his <Ref href="https://www.youtube.com/@bencera-aislop">YouTube channel</Ref>.</p>
        <p>Observational and slightly filmic, with yellow captions and people talking in their own spaces. A founder walking the office and explaining how the company operates is a different kind of film.</p>
      </EdStep>
      <p><em>These are close too:</em></p>
      <EdStep title="Atomik Growth">
        <p><Ref href="https://www.youtube.com/watch?v=J4ZTcZjlJ4E">The unsexy side of running a ₹9 CR/mo agency in blr</Ref> 10:46</p>
        <p>A Bangalore agency filmed through lost work and a hard week, not a highlight reel.</p>
      </EdStep>
      <EdStep title="The Browser Company">
        <p><Ref href="https://www.youtube.com/watch?v=JcnDHK_Lqlc">Meet the team who builds Arc</Ref> 13:36</p>
        <p>In-house films about the people building the product, including the ideas that didn’t work.</p>
      </EdStep>
      <p><em>These are worth watching too:</em></p>
      <ul className="ed-qs">
        <li><span className="ed-lead">Matic Robots:</span> <Ref href="https://x.com/mehul/status/2089784603737575470">Design documentary</Ref> 6:01</li>
        <li><span className="ed-lead">Aevy:</span> <Ref href="https://www.youtube.com/watch?v=Cj4TXpb6zzk">Why We Quit Everything To Build Our Dream Company</Ref></li>
        <li><span className="ed-lead">Replit:</span> <Ref href="https://www.youtube.com/watch?v=zB1lpGNWVtg">The Untold Chaos Behind a $3 Billion AI Startup Launch</Ref> 52:48</li>
        <li><span className="ed-lead">Google DeepMind:</span> <Ref href="https://www.youtube.com/watch?v=d95J8yzvjbQ">The Thinking Game</Ref> 1:24:07</li>
        <li><span className="ed-lead">Stripe:</span> <Ref href="https://www.youtube.com/watch?v=0Rqoe5quCJQ">24 Hours Inside Stripe: How They Build So Fast</Ref> 19:50</li>
        <li><span className="ed-lead">sunbeam:</span> <Ref href="https://www.youtube.com/watch?v=PJ05peAnXxM">24h Inside a Silicon Valley Startup Launching an Autonomous SEO Agent</Ref> 11:07</li>
      </ul>
    </EdPart>
    <EdText>
      <p>If this sounds like you, write to</p>
      <p><span className="ed-lead">Punit Palial</span><br />Head of Growth<br /><Mail to="punit@identitylabs.com" /></p>
    </EdText>
  </>
);

const TEXT: Record<string, ReactNode> = {
  'storyteller-videographer-bangalore': (
    <>
      <EdText>
        <p><em>direct, shoot &amp; edit our company’s story</em></p>
        <p><strong>Bangalore-based role · Two films a month</strong></p>
        <p><Ref href="https://identitylabs.com/">Identity Labs</Ref> (formerly <Ref href="https://www.sociallcapital.com/">Social Capital</Ref>) is a consulting firm based in Bangalore. We work with startups on launches and distribution. Work we’ve shipped: <Ref href="https://x.com/tankots/status/2025981424470479008">Wispr Flow</Ref>, <Ref href="https://x.com/antonosika/status/1948017850809270314">Lovable</Ref>, <Ref href="https://x.com/maticrobots/status/2087962897267990915">Matic</Ref>, <Ref href="https://x.com/icon/status/1886836061378372064">Icon</Ref>, <Ref href="https://x.com/krandiash/status/1983202316397453676">Cartesia</Ref>, <Ref href="https://x.com/Bouazizalex/status/2102127902510944722">Akai</Ref>, <Ref href="https://x.com/FishAudio/status/2082152596739862853">Fish Audio</Ref> and <Ref href="https://x.com/RohanNayak2/status/2101019876269973593">Pocket FM</Ref>.</p>
        <p>We’re growing fast (&gt;$30M ARR), and we need someone to film our own story. <strong>Two mini-documentaries a month.</strong> Most will be behind the scenes of the launches we make for clients, shot as those campaigns come together. Between launches, we turn the camera on the team and the work, including the weeks that go badly and the ones that don’t.</p>
        <p>The films are horizontal, widescreen, and they go out mainly on X and YouTube, with the occasional post on LinkedIn and Instagram.</p>
        <p>The Storyteller <strong>owns the story, the shoot, and the edit.</strong></p>
        <p>The role is in Bangalore, with regular <strong>on-demand availability</strong>: you come shoot when we need to film. If you’re not here yet but you’re the right person, we’ll help you relocate to Bangalore so you can be available on demand. We want this to be a full-time hire, but a contract works if you can dedicate a significant part of your month to the work.</p>
      </EdText>
      <EdPart n={1} id="the-work" title="The kind of work we love">
        <p>We want filmmakers who shoot and edit their own work, and who bring a cinematic eye to it. The films that stay with us run five minutes or longer, and they hold real tension, often about a company in the middle of a hard week. Someone who can <strong>capture the raw moments</strong> as they happen, then cut them into a story that holds.</p>
        <p>If you’re early in your career, including work from film school, that’s welcome, as long as you’ve directed, shot, and edited the films yourself.</p>
      </EdPart>
      <Films />
    </>
  ),

  'storyteller-videographer-sf': (
    <>
      <EdText>
        <p><em>direct, shoot &amp; edit our company’s story</em></p>
        <p><strong>SF-based role · On set for every SF launch</strong></p>
        <p>Identity Labs is growing fast (&gt;$30M ARR), and we need someone to film our story in SF. Whenever we have a launch in the city, you’re there, capturing the behind the scenes as it comes together: the founders, the set, the last-minute changes, the moment it goes live. You record it, then cut it into a film. Between launches, you film our clients, the founders we’ve worked with, talking about what we built together.</p>
        <p>The films are horizontal and widescreen. They go out mainly on X and YouTube, with the occasional post on LinkedIn and Instagram.</p>
        <p>The Storyteller <strong>owns the story, the shoot, and the edit.</strong></p>
        <p>The role is in San Francisco and needs <strong>on-demand availability</strong>, because launches move fast and shoots often get planned last minute. We want this to be a full-time hire, but a contract works if you can give us most of your month.</p>
      </EdText>
      <EdPart n={1} id="the-work" title="The kind of work we love">
        <p>We want filmmakers who shoot and edit their own work, and who bring a cinematic eye to it. The films that stay with us run five minutes or longer and hold real tension, often about a company in the middle of a hard week. We want someone who can <strong>capture the raw moments</strong> as they happen, then cut them into a story that holds.</p>
        <p>If you’re early in your career, including work from film school, that’s welcome, as long as you’ve directed, shot and edited the films yourself.</p>
      </EdPart>
      <Films />
    </>
  ),

  'show-producer': (
    <EdText>
      <p>The First Principles Show brings founders on to talk through the 10 to 12 borrowed ideas that have shaped them. The founder is the star, and the show plays more like a monologue with great edits (<Ref href="https://x.com/mehul/status/2089784603737575470">example</Ref>, <Ref href="https://x.com/figma/status/2097077105754288188">example</Ref>) than two people talking. It goes out on the Identity Labs YouTube channel.</p>
      <p>As Show Lead, you’ll run the show behind the scenes. You’ll ask the founder the questions, design the set, coordinate with the founder and their team, and take each episode through the shoot and the edit. The most important part of the job is business storytelling: asking the right questions and drawing the insight out of the founder. A purely creative person can’t run this show. Think Dwarkesh Patel, Lenny Rachitsky or Nathan Fielder, but for tech and startups. You should have written, produced and run a show before.</p>
      <p>If this is of interest to you, send an email to <Mail to="vijay@identitylabs.com" /></p>
    </EdText>
  ),

  'head-of-sales': (
    <EdText>
      <p>As Head of Sales, you’ll be in charge of business development and expanding the business by bringing in new clients. You’ll write proposals, scope deals and close them. Once a client signs, you’ll own the relationship and expand the contract into more launches and longer engagements.</p>
      <WriteToFounders />
    </EdText>
  ),

  consultant: (
    <EdText>
      <p>As a Consultant, you’ll manage client projects end to end. You’ll be the client’s main point of contact, working directly with them and our team to make sure every deliverable ships on time, within budget and in scope. You’ll set and manage client expectations, own the overall client experience, and find opportunities to expand the contract.</p>
      <WriteToFounders />
    </EdText>
  ),

  'head-of-design': (
    <EdText>
      <p>As head of design, you’ll build a brand and website that match the scale of what we do, and design everything that goes out with our name on it: design collaterals, proposals, invoices, the website and our socials.</p>
      <p>The brand needs to communicate two things. The first is scientific precision: we go viral 1 in 4 times (1M+ views) because we understand the <Ref href="https://assets.ctfassets.net/xsgwjwcuxltx/2D7hwss9WnXBNLD3T8e7mK/8a276a95b9f7b0f2f1c0d1d6b14b450e/How_the_X_Algorithm_Works_2026.pdf">X</Ref> and <Ref href="https://assets.ctfassets.net/xsgwjwcuxltx/7ydGxl5W28i2QZued6Z4N7/3ef2f08644ca45b23820e3b6aa6bc9ca/How_the_LinkedIn_Algorithm_Works_2026.pdf">LinkedIn</Ref> algorithms. The second is craft: our team of thinker-writers is followed by Jeff Bezos, Elon Musk, Paul Graham and Marc Andreessen. Think <Ref href="https://pin.it/6QW39EwJr">research lab x writing/film company</Ref>.</p>
      <WriteToFounders />
    </EdText>
  ),

  'video-editor': (
    <EdText>
      <p>As a Video Editor, you’ll edit the main launch films for clients like Sequoia, Kleiner Perkins, Gamma, Wispr Flow, Lovable, Airwallex, Deel and Matic. You’ll also edit the video assets that go out alongside each launch: the GIFs, short clips and cutdowns that creators post on launch day. Think <Ref href="https://inspiration-assets.pages.dev/#dyson">Dyson</Ref> and <Ref href="https://inspiration-assets.pages.dev/#remarkable">Remarkable Paper</Ref>.</p>
      <WriteToFounders />
    </EdText>
  ),
};

export const otherRole = (slug: string): OtherRole | undefined => OTHER_ROLES.find((r) => r.slug === slug);

export default function OtherRolePage({ role }: { role: OtherRole }) {
  return (
    <EdRole title={role.title} place={role.place} email={role.email} end={role.slug.startsWith('storyteller')} marks="ink">
      {TEXT[role.slug]}
    </EdRole>
  );
}
