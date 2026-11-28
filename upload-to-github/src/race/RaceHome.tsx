import { useEffect } from 'react';
import './race.css';
import { startScroll } from './engine/scroll';
import { useReducedMotion } from './engine/hooks';
import { RaceHeader } from './components/RaceChrome';
import { StartLine } from './components/StartLine';
import { Circuit } from './components/Circuit';
import { Grid } from './components/Grid';
import { Racers } from './components/Racers';
import { Finish } from './components/Finish';

/**
 * The Mario Kart-style home: one rAF loop (Lenis) drives a parallax start line, a
 * scroll-inked circuit, a sliding highlights reel, the session "starting grid", and
 * the finish line. The session pages (and their games) are reached from the grid.
 */
export function RaceHome() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <div className="gp">
      <div className="gp-crt" aria-hidden="true" />
      <RaceHeader />
      <StartLine />
      <Circuit />
      <Grid />
      <Racers />
      <Finish />
    </div>
  );
}
