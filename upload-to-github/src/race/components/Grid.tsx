import { useEffect, useRef } from 'react';
import { raceGrid } from '../content';
import { clamp, pinProgress, range } from '../engine/math';
import { onFrame } from '../engine/scroll';

/**
 * Race highlights as a reel of stills. The section pins and the reel slides sideways
 * with the scroll; the frame nearest the focus line is in focus, the rest dim back,
 * and each picture drifts against its frame. Ported from SELENE's MissionLog.
 */

const SECTION_VH = 320;

const stills = [
  { image: '/race/px/cover-launchlab.png', tag: 'Session 01', title: 'LaunchLab', body: 'From idea to a live website.' },
  { image: '/race/px/slide-ll.png', tag: 'Slides', title: '29 slides', body: 'The build, step by step.' },
  { image: '/race/px/cover-ai-marketing.png', tag: 'Session 02', title: 'AI marketing team', body: 'A workflow of agents.' },
  { image: '/race/px/slide-ng.png', tag: 'Slides', title: '55 slides', body: 'Nick Goh · YP Academy.' },
  { image: '/race/px/shaswati.png', tag: 'Driver', title: 'The journal', body: 'Why I keep it.' },
];

export function Grid() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const imgRefs = useRef<HTMLImageElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.92);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      cardRefs.current.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - vw * 0.5) / vw;
        const a = clamp(Math.abs(off) * 1.6);
        card.style.opacity = String(1 - a * 0.5);
        card.style.transform = `scale(${1 - a * 0.07})`;
        if (imgRefs.current[i]) imgRefs.current[i].style.transform = `translate3d(${off * -50}px, 0, 0) scale(1.14)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      if (barRef.current) barRef.current.style.transform = `scaleX(${k})`;
      if (countRef.current) countRef.current.textContent = String(nearest + 1).padStart(2, '0');
    });
  }, []);

  return (
    <section ref={rootRef} id="grid" aria-labelledby="grid-title" className="gp-grid" style={{ height: `${SECTION_VH}svh` }}>
      <div className="gp-grid__sticky">
        <div className="gp-grid__intro">
          <p className="eyebrow">{raceGrid.eyebrow}</p>
          <h2 id="grid-title" className="chunk" style={{ fontSize: 'clamp(1.6rem,4vw,3rem)' }}>{raceGrid.heading}</h2>
          <p>{raceGrid.body}</p>
          <div className="gp-meter" aria-hidden="true">
            <span><span ref={countRef} style={{ color: '#fff' }}>01</span> / {String(stills.length).padStart(2, '0')}</span>
            <span className="gp-meter__bar"><span ref={barRef} className="gp-meter__fill" /></span>
          </div>
        </div>

        <ol ref={trackRef} className="gp-reel">
          {stills.map((entry, i) => (
            <li
              key={entry.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="gp-still"
            >
              <figure style={{ margin: 0 }}>
                <div className="gp-still__frame">
                  <img
                    ref={(el) => {
                      if (el) imgRefs.current[i] = el;
                    }}
                    src={entry.image}
                    alt={`${entry.title}: ${entry.body}`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="gp-still__tag">{entry.tag}</span>
                </div>
                <figcaption>
                  <b>{entry.title}</b>
                  <span>{entry.body}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
