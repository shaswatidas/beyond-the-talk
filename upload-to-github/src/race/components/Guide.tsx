import { useEffect, useRef, useState } from 'react';
import type { Racer } from '../characters';
import { RacerFace } from './Racer';

const TIPS: Record<string, string> = {
  top: "Pick a gear and scroll — let's ride!",
  circuit: 'Scroll to draw the track. The flags are sessions!',
  grid: 'Highlights reel — it slides as you go.',
  sessions: 'Tap a cover to open up a session.',
  about: "That's the lap done. Meet the driver!",
};
const ORDER = ['top', 'circuit', 'grid', 'sessions', 'about'];

/** The chosen racer rides along in the corner and hands out a tip per section. */
export function Guide({ racer }: { racer: Racer }) {
  const [active, setActive] = useState('top');
  const ratios = useRef<Record<string, number>>({});

  useEffect(() => {
    const els = ORDER.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          ratios.current[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0;
        });
        let best = 'top';
        let bestR = -1;
        for (const id of ORDER) {
          const r = ratios.current[id] ?? 0;
          if (r > bestR) {
            bestR = r;
            best = id;
          }
        }
        setActive(best);
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="gp-guide" aria-hidden="true">
      <div className="gp-guide__bubble" key={active}>{TIPS[active]}</div>
      <div className="gp-guide__racer">
        <RacerFace racer={racer} size={56} />
      </div>
    </div>
  );
}
