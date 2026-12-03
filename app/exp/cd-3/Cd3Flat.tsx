import type { ReactNode } from 'react';
import CdGallery, { type Clip } from '../cd/CdGallery';

/* The gallery as it is on /exp/cd and /exp/cd-2: the claim, then three columns of clips in the page, each
   flying into its place (CdGallery). data-off: none of the reel's pinning (cd3.css). */
// mid: the claim centred and held mid-screen as it comes in, as the joined reel's (cd3.css .cd3-mid)
export default function Cd3Flat({ clips, head, mid }: { clips: Clip[]; head?: ReactNode; mid?: boolean }) {
  return (
    <div className={`cd3-reel cd3-flat${mid ? ' cd3-mid' : ''}`} data-off="">
      <div className="cd3-reel-head">{head}</div>
      <div className="cd3-reel-flat"><CdGallery clips={clips} /></div>
    </div>
  );
}
