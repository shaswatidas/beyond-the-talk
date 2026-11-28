import type { MouseEvent } from 'react';
import { raceBrand, raceFinish } from '../content';
import { useReveals } from '../engine/hooks';
import { scrollToId } from '../engine/scroll';
import { Mark } from './RaceChrome';

function toTop(e: MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  scrollToId('#top');
}

/** Finish line — meet the driver (about), then the footer. Reimagined from SELENE's Reserve. */
export function Finish() {
  const ref = useReveals<HTMLElement>();
  return (
    <>
      <section ref={ref} id="about" aria-labelledby="about-title" className="gp-finish">
        <div className="gp-finish__wrap">
          <div data-reveal>
            <p className="eyebrow">{raceFinish.eyebrow}</p>
            <h2 id="about-title" className="chunk">{raceFinish.heading}</h2>
            <p>{raceFinish.body}</p>
            <p className="gp-finish__signoff">{raceFinish.signoff}</p>
          </div>
          <div className="gp-driver" data-reveal style={{ transitionDelay: '120ms' }}>
            <div className="gp-driver__card">
              <img src="/race/px/shaswati.png" alt="Shaswati Das" loading="lazy" decoding="async" />
              <div className="gp-driver__plate">
                Shaswati Das
                <span>DRIVER · P1</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <footer className="gp-foot">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#fff7e6' }}>
          <Mark className="gp-flag" /> {raceBrand.wordmark}
        </span>
        <span>© {new Date().getFullYear()} · Original art for this concept</span>
        <a href="#top" onClick={toTop}>Back to the start line ↑</a>
      </footer>
    </>
  );
}
