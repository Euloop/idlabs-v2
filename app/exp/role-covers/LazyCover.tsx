'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/* /exp/role-covers holds some twenty dithered covers, more WebGL canvases than a browser keeps alive (~16):
   each cover is mounted only while near the screen, and unmounted (its context freed) when far from it. */
export default function LazyCover({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '600px 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="frame ed-cover">{near && children}</div>;
}
