import { useEffect, useState } from 'react';
import './race.css';
import { startScroll } from './engine/scroll';
import { useReducedMotion } from './engine/hooks';
import { defaultRacer, loadRacerId, racerById, saveRacerId } from './characters';
import { CharacterSelect } from './components/CharacterSelect';
import { Guide } from './components/Guide';
import { RaceHeader } from './components/RaceChrome';
import { StartLine } from './components/StartLine';
import { Circuit } from './components/Circuit';
import { Grid } from './components/Grid';
import { Racers } from './components/Racers';
import { Finish } from './components/Finish';

/**
 * The Mario Kart-style home: one rAF loop (Lenis) drives a parallax start line, a
 * scroll-inked circuit, a sliding reel, the session grid, and the finish line.
 * It opens on a character-select screen; the chosen racer tints the kart and
 * guides the player. The session pages (and their games) are reached from the grid.
 */
export function RaceHome() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  const [started, setStarted] = useState(() => {
    try {
      return sessionStorage.getItem('btt:started') === '1';
    } catch {
      return false;
    }
  });
  const [racerId, setRacerId] = useState<string>(() => loadRacerId() ?? defaultRacer.id);
  const racer = racerById(racerId);

  const start = (id: string) => {
    setRacerId(id);
    saveRacerId(id);
    try {
      sessionStorage.setItem('btt:started', '1');
    } catch {
      /* ignore */
    }
    setStarted(true);
    window.scrollTo(0, 0);
  };

  return (
    <div className="gp">
      <div className="gp-crt" aria-hidden="true" />
      {!started && <CharacterSelect initialId={racerId} onStart={start} />}
      <RaceHeader />
      <StartLine racer={racer} />
      <Circuit racer={racer} />
      <Grid />
      <Racers />
      <Finish />
      {started && <Guide racer={racer} />}
    </div>
  );
}
