import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd4Page from './Cd4Page';

/* /exp/cd-4: the Creative Director page's 3D scenes as storyboards, for the team making the videos
   (Cd4Page). Scene 1, the office, first. */

export const metadata: Metadata = { title: 'Creative Director, scene storyboards — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorScenesPage() {
  return <Cd4Page />;
}
