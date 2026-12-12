import { useState } from 'react';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { proportionalScore } from './scoring';
import { Assign, PlanStation } from './stations';
import type { Item, PlanOption, Slot } from './stations';
import { useGame } from './useGame';
import { Jigsaw } from './Jigsaw';

/** Order in which the fog lifts from the painting, three pieces per lamp. */
const REVEAL = [4, 0, 8, 2, 6, 1, 7, 3, 5];

/** A three-station installation: each station is a card sort, a match, or a choose-three, and each lights a lantern. */
export type StationDef =
  | { kind: 'assign'; title: string; task: string; items: Item[]; slots: Slot[]; solution: Record<string, string>; single: boolean; nextLabel: string; share: number }
  | { kind: 'plan'; title: string; task: string; options: PlanOption[]; finishLabel: string; share: number };

export interface StationConfig {
  banner: string;
  lamps: [string, string, string];
  lead: string;
  steps: [string, string][];
  startLabel: string;
  stations: [StationDef, StationDef, StationDef];
  /** Optional puzzle mode: each lit lamp lifts the fog from three pieces of the painting, and a jigsaw finale follows. */
  puzzle?: { image: string; alt: string; caption: string };
}

export function StationGame({ exhibition, config }: { exhibition: Exhibition; config: StationConfig }) {
  const game = useGame(exhibition);
  const { state } = useMuseum();
  const guideName = state.guide ? guides[state.guide].name : 'Your guide';
  const [stage, setStage] = useState(-1); // -1 is the start screen
  const [round, setRound] = useState(1);
  const [firsts, setFirsts] = useState<number[]>([0, 0, 0]);
  const max = exhibition.game!.max;

  const score = () =>
    config.stations.reduce((sum, station, index) => {
      const total = station.kind === 'assign' ? station.items.length : 3;
      return sum + proportionalScore(firsts[index] ?? 0, total, station.share);
    }, 0);

  const reset = () => {
    setStage(-1);
    setFirsts([0, 0, 0]);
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

  const record = (index: number) => (count: number) => setFirsts((value) => value.map((v, i) => (i === index ? count : v)));
  const next = (index: number) => {
    if (index === config.stations.length - 1 && !config.puzzle) game.finish(Math.min(max, score()));
    else setStage(index + 1);
  };

  const revealed = new Set(REVEAL.slice(0, Math.min(stage, 3) * 3));
  const harbour = (
    <div className={`hb__harbour${config.puzzle ? ' hb__harbour--canvas' : ''}`} aria-label="Lanterns lit so far">
      <div className="hb__picture">
        <img src={config.banner} alt="" decoding="async" />
        {config.puzzle && (
          <div className="hb__fog" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className={revealed.has(i) ? 'is-clear' : ''} />
            ))}
          </div>
        )}
      </div>
      <ol>
        {config.lamps.map((name, index) => (
          <li key={name} className={index < stage ? 'is-lit' : index === stage ? 'is-now' : ''}>
            <span className="hb__lamp" aria-hidden="true" />
            <span className="hb__lamp-name">
              {index + 1}. {name}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );

  if (stage === -1) {
    return (
      <div className="station hb">
        {harbour}
        <p className="station__lead">{config.lead}</p>
        <ol className="hb__steps">
          {config.steps.map(([head, text]) => (
            <li key={head}>
              <strong>{head}</strong> {text}
            </li>
          ))}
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
            setStage(0);
          }}
        >
          {config.startLabel}
        </button>
      </div>
    );
  }

  if (config.puzzle && stage >= config.stations.length) {
    return (
      <div className="station hb">
        {harbour}
        <Jigsaw
          image={config.puzzle.image}
          alt={config.puzzle.alt}
          caption={config.puzzle.caption}
          seed={round * 7 + 3}
          onDone={() => game.finish(Math.min(max, score()))}
        />
      </div>
    );
  }

  const station = config.stations[stage];
  return (
    <div className="station hb">
      {harbour}
      {station.kind === 'assign' ? (
        <Assign
          key={`${stage}-${round}`}
          guideName={guideName}
          title={station.title}
          task={station.task}
          items={station.items}
          slots={station.slots}
          solution={station.solution}
          single={station.single}
          seed={round + stage * 3}
          onFirst={record(stage)}
          onNext={() => next(stage)}
          nextLabel={station.nextLabel}
          onWrong={() => game.react(false)}
        />
      ) : (
        <PlanStation
          key={`${stage}-${round}`}
          guideName={guideName}
          seed={round}
          title={station.title}
          task={station.task}
          options={station.options}
          finishLabel={station.finishLabel}
          onFirst={record(stage)}
          onNext={() => next(stage)}
        />
      )}
    </div>
  );
}
