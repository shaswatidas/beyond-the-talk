import { useState } from 'react';
import { racers, racerById } from '../characters';
import { RacerFace } from './Racer';

/** The "SELECT YOUR RACER" boot screen. Pick a racer, then PUSH START to enter. */
export function CharacterSelect({ initialId, onStart }: { initialId: string | null; onStart: (id: string) => void }) {
  const [selId, setSelId] = useState<string>(racerById(initialId).id);
  const sel = racerById(selId);

  return (
    <div className="gp-select" role="dialog" aria-modal="true" aria-label="Select your racer">
      <div className="gp-select__crt" aria-hidden="true" />
      <div className="gp-select__inner">
        <p className="gp-select__kicker">Beyond the Talk · Grand Prix</p>
        <h1 className="gp-select__title chunk">Select your racer</h1>

        <ul className="gp-select__grid">
          {racers.map((r) => {
            const active = r.id === selId;
            return (
              <li key={r.id}>
                <button
                  type="button"
                  className={`gp-racer-tile${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelId(r.id)}
                  onDoubleClick={() => onStart(r.id)}
                  style={{ '--hel': r.helmet, '--acc': r.accent } as React.CSSProperties}
                >
                  <RacerFace racer={r} size={84} className="gp-racer-tile__face" />
                  <span className="gp-racer-tile__name">{r.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="gp-select__bay" style={{ '--hel': sel.helmet } as React.CSSProperties}>
          <RacerFace racer={sel} size={64} />
          <div>
            <p className="gp-select__picked">{sel.name}</p>
            <p className="gp-select__tag">{sel.tagline}</p>
          </div>
        </div>

        <button type="button" className="pill pill--red gp-select__start" onClick={() => onStart(sel.id)}>
          ▶ Push start
        </button>
        <p className="gp-select__hint">Your racer rides the circuit and guides you through.</p>
      </div>
    </div>
  );
}
