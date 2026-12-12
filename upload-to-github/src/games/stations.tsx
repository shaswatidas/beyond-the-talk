import { useMemo, useState } from 'react';
import { stableShuffle } from './scoring';

export type Item = { id: string; label: string };
export type Slot = { id: string; label: string; sub?: string };
export type PlanOption = { id: string; label: string; good: boolean; why: string };

export function Assign({
  guideName,
  title,
  task,
  items,
  slots,
  solution,
  single,
  seed,
  onFirst,
  onNext,
  nextLabel,
  onWrong,
}: {
  guideName: string;
  title: string;
  task: string;
  items: Item[];
  slots: Slot[];
  solution: Record<string, string>;
  single: boolean;
  seed: number;
  onFirst: (correct: number) => void;
  onNext: () => void;
  nextLabel: string;
  onWrong: () => void;
}) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(false);
  const order = useMemo(() => stableShuffle(items, seed), [items, seed]);
  const labelOf = (id: string) => items.find((item) => item.id === id)?.label ?? '';

  const evaluate = (next: Record<string, string>) => {
    if (Object.keys(next).length < items.length) {
      setWrong([]);
      return;
    }
    const bad = items.filter((item) => next[item.id] !== solution[item.id]).map((item) => item.id);
    if (!checked) {
      onFirst(items.length - bad.length);
      setChecked(true);
    }
    setWrong(bad);
    if (bad.length === 0) setDone(true);
    else onWrong();
  };

  const place = (slotId: string) => {
    if (!picked || done) return;
    const next = { ...placed };
    if (single) {
      const occupant = Object.keys(next).find((id) => next[id] === slotId);
      if (occupant) delete next[occupant];
    }
    next[picked] = slotId;
    setPlaced(next);
    setPicked(null);
    evaluate(next);
  };

  const remove = (id: string) => {
    if (done) return;
    const next = { ...placed };
    delete next[id];
    setPlaced(next);
    setWrong([]);
    setPicked(null);
  };

  const tray = order.filter((item) => !placed[item.id]);
  const itemsIn = (slotId: string) => items.filter((item) => placed[item.id] === slotId);

  return (
    <div className="hb__stage">
      <h4 className="hb__title">{title}</h4>
      <p className="hb__task">
        <strong>Your task:</strong> {task}
      </p>

      <div className={`hb__slots${single ? ' hb__slots--list' : ''}`}>
        {slots.map((slot) => {
          const inside = itemsIn(slot.id);
          return (
            <div key={slot.id} className={`hb__slot${picked && !done ? ' is-open' : ''}`}>
              <button type="button" className="hb__slot-name" onClick={() => place(slot.id)} disabled={!picked || done} aria-label={`Put the chosen card in: ${slot.label}${slot.sub ? ` (${slot.sub})` : ''}`}>
                <span>{slot.label}</span>
                {slot.sub && <em>{slot.sub}</em>}
              </button>
              <div className="hb__slot-items">
                {inside.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`hb__chip is-placed ${done ? 'is-right' : wrong.includes(item.id) ? 'is-wrong' : ''}`}
                    onClick={() => remove(item.id)}
                    disabled={done}
                    aria-label={`${item.label}. Tap to take it back.`}
                  >
                    {item.label}
                  </button>
                ))}
                {inside.length === 0 && <span className="hb__empty">{picked ? 'Tap here to place it' : 'Empty'}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {!done && (
        <div className="hb__tray" role="group" aria-label="Cards to place">
          {tray.length === 0 ? (
            <p className="hb__tray-empty">All placed. Fix the red ones by tapping them.</p>
          ) : (
            tray.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`hb__chip${picked === item.id ? ' is-picked' : ''}`}
                aria-pressed={picked === item.id}
                onClick={() => setPicked(picked === item.id ? null : item.id)}
              >
                {item.label}
              </button>
            ))
          )}
        </div>
      )}

      <div aria-live="polite" className="hb__bubble-wrap">
        {wrong.length > 0 && !done && (
          <p className="hb__bubble is-bad">
            <strong>{guideName}</strong> Not quite right yet: {wrong.map(labelOf).join(', ')}. Tap {wrong.length === 1 ? 'it' : 'them'} to take {wrong.length === 1 ? 'it' : 'them'} back and try again.
          </p>
        )}
        {done && (
          <p className="hb__bubble is-good">
            <strong>{guideName}</strong> All correct. Well done.
          </p>
        )}
      </div>

      {done && (
        <div className="hb__nav">
          <button type="button" className="btn btn--primary" onClick={onNext}>
            {nextLabel} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function PlanStation({
  guideName,
  seed,
  title,
  task,
  options: plan,
  finishLabel,
  onFirst,
  onNext,
}: {
  guideName: string;
  seed: number;
  title: string;
  task: string;
  options: PlanOption[];
  finishLabel: string;
  onFirst: (correct: number) => void;
  onNext: () => void;
}) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [recorded, setRecorded] = useState(false);
  const options = useMemo(() => stableShuffle(plan, seed + 9), [plan, seed]);
  const full = chosen.length === 3;
  const bad = chosen.map((id) => plan.find((p) => p.id === id)!).filter((p) => !p.good);
  const done = full && bad.length === 0;

  const toggle = (id: string) => {
    if (done) return;
    const next = chosen.includes(id) ? chosen.filter((item) => item !== id) : chosen.length < 3 ? [...chosen, id] : chosen;
    setChosen(next);
    if (next.length === 3 && !recorded) {
      onFirst(next.filter((item) => plan.find((p) => p.id === item)?.good).length);
      setRecorded(true);
    }
  };

  return (
    <div className="hb__stage">
      <h4 className="hb__title">{title}</h4>
      <p className="hb__task">
        <strong>Your task:</strong> {task}
      </p>
      <p className="hb__count">{chosen.length} of 3 chosen</p>
      <div className="hb__plan" role="group" aria-label="Moves">
        {options.map((option) => {
          const on = chosen.includes(option.id);
          const state = on && full ? (option.good ? 'is-right' : 'is-wrong') : '';
          return (
            <button key={option.id} type="button" className={`hb__move${on ? ' is-on' : ''} ${state}`} aria-pressed={on} onClick={() => toggle(option.id)} disabled={done && !on}>
              <span className="hb__tick" aria-hidden="true">{on ? (full ? (option.good ? '✓' : '✗') : '●') : ''}</span>
              {option.label}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="hb__bubble-wrap">
        {full && bad.length > 0 && (
          <p className="hb__bubble is-bad">
            <strong>{guideName}</strong> {bad[0].why} Tap it to take it back and choose another.
          </p>
        )}
        {done && (
          <p className="hb__bubble is-good">
            <strong>{guideName}</strong> All three are right.
          </p>
        )}
      </div>
      {done && (
        <div className="hb__nav">
          <button type="button" className="btn btn--primary" onClick={onNext}>
            {finishLabel} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
