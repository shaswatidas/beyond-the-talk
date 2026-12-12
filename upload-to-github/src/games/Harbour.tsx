import { useMemo, useState } from 'react';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { proportionalScore, stableShuffle } from './scoring';
import { useGame } from './useGame';

/**
 * The Day One Harbour (Exhibition 03). Three short stations, each with a different action:
 * sort cards into two bins, match numbers to facts, then choose the three best moves.
 * Every wrong placement is named by the guide and can be undone. 100 points shared across the stations.
 */

type Item = { id: string; label: string };
type Slot = { id: string; label: string; sub?: string };

const SORT: { items: Item[]; slots: Slot[]; solution: Record<string, string> } = {
  slots: [
    { id: 'post', label: 'Posts', sub: 'for people' },
    { id: 'article', label: 'Articles', sub: 'for AI tools' },
  ],
  items: [
    { id: 's1', label: 'Short form' },
    { id: 's2', label: 'Written for humans' },
    { id: 's3', label: 'Quick and easy to read' },
    { id: 'a1', label: 'Long form with data' },
    { id: 'a2', label: 'Written for AI tools (LLMs)' },
    { id: 'a3', label: 'Full of facts and figures' },
  ],
  solution: { s1: 'post', s2: 'post', s3: 'post', a1: 'article', a2: 'article', a3: 'article' },
};

const MATCH: { items: Item[]; slots: Slot[]; solution: Record<string, string> } = {
  slots: [
    { id: 'journey', label: 'The average B2B buying journey lasts' },
    { id: 'group', label: 'People in the buying group of a large enterprise' },
    { id: 'today', label: 'Buyers willing to buy today (the 95:5 rule)' },
    { id: 'known', label: 'A vendor known by the whole buying group is this much more likely to be bought' },
    { id: 'rhythm', label: 'How often to post educational content' },
    { id: 'members', label: 'LinkedIn members worldwide' },
  ],
  items: [
    { id: 'journey', label: '10.1 months' },
    { id: 'group', label: '20 or more' },
    { id: 'today', label: '5 percent' },
    { id: 'known', label: '20 times' },
    { id: 'rhythm', label: '2 to 3 times a week' },
    { id: 'members', label: '1.3 billion' },
  ],
  solution: { journey: 'journey', group: 'group', today: 'today', known: 'known', rhythm: 'rhythm', members: 'members' },
};

const PLAN: { id: string; label: string; good: boolean; why: string }[] = [
  { id: 'q', label: 'Own the questions buyers ask', good: true, why: '' },
  { id: 'x', label: 'Activate credible experts', good: true, why: '' },
  { id: 'r', label: 'Turn winning topics into a repeatable system', good: true, why: '' },
  { id: 'g', label: 'Hide your content behind forms', good: false, why: 'Hiding content behind forms is not it: digital natives expect ungated content.' },
  { id: 'o', label: 'Post once a year', good: false, why: 'Posting once a year is not it: the advice is 2 to 3 times a week.' },
  { id: 't', label: 'Only talk to buyers ready to buy today', good: false, why: 'Talking only to ready buyers is not it: only 5 percent are ready, so be known to the other 95 percent.' },
];

type Stage = 'intro' | 'sort' | 'match' | 'plan' | 'done';
const ORDER: Stage[] = ['sort', 'match', 'plan'];
const MAX_SHARE = { sort: 35, match: 35, plan: 30 };

export function Harbour({ exhibition }: { exhibition: Exhibition }) {
  const game = useGame(exhibition);
  const { state } = useMuseum();
  const guideName = state.guide ? guides[state.guide].name : 'Your guide';
  const [stage, setStage] = useState<Stage>('intro');
  const [round, setRound] = useState(1);
  const [firsts, setFirsts] = useState<Record<string, number>>({});
  const max = exhibition.game!.max;

  const lit = (name: string) => ORDER.indexOf(stage as Stage) > ORDER.indexOf(name as Stage) || stage === 'done';
  const score = () =>
    proportionalScore(firsts.sort ?? 0, SORT.items.length, MAX_SHARE.sort) +
    proportionalScore(firsts.match ?? 0, MATCH.items.length, MAX_SHARE.match) +
    proportionalScore(firsts.plan ?? 0, 3, MAX_SHARE.plan);

  const reset = () => {
    setStage('intro');
    setFirsts({});
    setRound((value) => value + 1);
    game.replay();
  };

  if (game.result) {
    return (
      <GameResult exhibition={exhibition} {...game.result} onReplay={reset} onCollect={game.collected}>
        <p className="result__recap">{exhibition.session?.summary?.closing}</p>
      </GameResult>
    );
  }

  const next = (from: Stage) => {
    const index = ORDER.indexOf(from);
    if (index === ORDER.length - 1) {
      game.finish(Math.min(max, score()));
    } else {
      setStage(ORDER[index + 1]);
    }
  };

  const harbour = (
    <div className="hb__harbour" aria-label="Lanterns lit so far">
      <img src="/museum/plates/linkedin-eco.jpg" alt="" decoding="async" />
      <ol>
        {ORDER.map((name, index) => (
          <li key={name} className={lit(name) ? 'is-lit' : stage === name ? 'is-now' : ''}>
            <span className="hb__lamp" aria-hidden="true" />
            <span className="hb__lamp-name">
              {index + 1}. {name === 'sort' ? 'Sort' : name === 'match' ? 'Match' : 'Plan'}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );

  if (stage === 'intro') {
    return (
      <div className="station hb">
        {harbour}
        <p className="station__lead">
          A harbour is full of ships. Ships steer for the lanterns they already know. In three short stations you light the three lanterns of the Day One list.
        </p>
        <ol className="hb__steps">
          <li><strong>Sort.</strong> Put cards into the right bin.</li>
          <li><strong>Match.</strong> Tap a number, then tap the fact it belongs to.</li>
          <li><strong>Plan.</strong> Choose the three best moves for a brand.</li>
        </ol>
        <ul className="station__rules">
          <li>About three minutes. Tap a card you placed to take it back.</li>
          <li>{guideName} tells you which answers are wrong, so you can fix them.</li>
          <li>Up to 100 Discovery Points. Only your best result counts.</li>
        </ul>
        <button
          type="button"
          className="btn btn--primary btn--large"
          onClick={() => {
            game.start();
            setStage('sort');
          }}
        >
          Light the first lantern
        </button>
      </div>
    );
  }

  return (
    <div className="station hb">
      {harbour}
      {stage === 'sort' && (
        <Assign
          key={`sort-${round}`}
          guideName={guideName}
          title="Lantern 1: Sort the content"
          task="Tap a card, then tap the bin it belongs in. Posts are for people. Articles are for AI tools."
          items={SORT.items}
          slots={SORT.slots}
          solution={SORT.solution}
          single={false}
          seed={round}
          onFirst={(count) => setFirsts((value) => ({ ...value, sort: count }))}
          onNext={() => next('sort')}
          nextLabel="Light the second lantern"
          onWrong={() => game.react(false)}
        />
      )}
      {stage === 'match' && (
        <Assign
          key={`match-${round}`}
          guideName={guideName}
          title="Lantern 2: Match the numbers"
          task="Tap a number at the bottom, then tap the fact it belongs to."
          items={MATCH.items}
          slots={MATCH.slots}
          solution={MATCH.solution}
          single
          seed={round + 3}
          onFirst={(count) => setFirsts((value) => ({ ...value, match: count }))}
          onNext={() => next('match')}
          nextLabel="Light the third lantern"
          onWrong={() => game.react(false)}
        />
      )}
      {stage === 'plan' && (
        <PlanStation
          key={`plan-${round}`}
          guideName={guideName}
          seed={round}
          onFirst={(count) => setFirsts((value) => ({ ...value, plan: count }))}
          onNext={() => next('plan')}
        />
      )}
    </div>
  );
}

function Assign({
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
            <strong>{guideName}</strong> All correct. This lantern is lit.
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

function PlanStation({ guideName, seed, onFirst, onNext }: { guideName: string; seed: number; onFirst: (correct: number) => void; onNext: () => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [recorded, setRecorded] = useState(false);
  const options = useMemo(() => stableShuffle(PLAN, seed + 9), [seed]);
  const full = chosen.length === 3;
  const bad = chosen.map((id) => PLAN.find((p) => p.id === id)!).filter((p) => !p.good);
  const done = full && bad.length === 0;

  const toggle = (id: string) => {
    if (done) return;
    const next = chosen.includes(id) ? chosen.filter((item) => item !== id) : chosen.length < 3 ? [...chosen, id] : chosen;
    setChosen(next);
    if (next.length === 3 && !recorded) {
      onFirst(next.filter((item) => PLAN.find((p) => p.id === item)?.good).length);
      setRecorded(true);
    }
  };

  return (
    <div className="hb__stage">
      <h4 className="hb__title">Lantern 3: Plan the best moves</h4>
      <p className="hb__task">
        <strong>Your task:</strong> choose the 3 best moves for a brand that wants to be found by buyers and by AI. Tap a move again to undo it.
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
            <strong>{guideName}</strong> All three are right. The harbour is lit.
          </p>
        )}
      </div>
      {done && (
        <div className="hb__nav">
          <button type="button" className="btn btn--primary" onClick={onNext}>
            Finish and see my points <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
