import type { ReactNode } from 'react';
import CdGallery, { type Clip } from '../cd/CdGallery';

/* The gallery as it is on /exp/cd and /exp/cd-2: the claim, then three columns of clips in the page, each
   flying into its place (CdGallery). data-off: none of the reel's pinning (cd3.css). */
export default function Cd3Flat({ clips, head }: { clips: Clip[]; head?: ReactNode }) {
  return (
    <div className="cd3-reel cd3-flat" data-off="">
      <div className="cd3-reel-head">{head}</div>
      <div className="cd3-reel-flat"><CdGallery clips={clips} /></div>
    </div>
  );
}
