import { useMemo, useState } from 'react';
import { nickGohFlashcards } from '../content/nick-goh-flashcards';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { StationControls } from './StationControls';
import { proportionalScore, stableShuffle } from './scoring';
import { useGame } from './useGame';

/**
 * The Relay (Exhibition 02). A matching installation built from Nick Goh's six-role workflow:
 * the visitor hands each role the work it produces, so the chain holds from brief to sign-off.
 * 100 points shared across six handoffs.
 */
const cards = nickGohFlashcards.cards;

export function Relay({ exhibition }: { exhibition: Exhibition }) {
  const game = useGame(exhibition);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [round, setRound] = useState(1);
  const outputs = useMemo(() => stableShuffle(cards.map((card) => card.output), 7 + round), [round]);
  const correct = cards.filter((card) => answers[card.term] === card.output).length;
  const score = proportionalScore(correct, cards.length, exhibition.game!.max);

  const reset = () => {
    setStarted(false);
    setAnswers({});
    setChecked(false);
    setHint(false);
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

  if (!started) {
    return (
      <div className="station">
        <p className="station__lead">
          Six specialists stand in a line, from the brief to the final sign-off. Each one has one job and hands one piece of work to
          the next. Give each role the work it hands on.
        </p>
        <ul className="station__rules">
          <li>About two minutes.</li>
          <li>Up to 100 Discovery Points, shared across the six handoffs.</li>
          <li>Hints are free. Only your best result counts.</li>
        </ul>
        <button
          type="button"
          className="btn btn--primary btn--large"
          onClick={() => {
            game.start();
            setStarted(true);
          }}
        >
          Begin the relay
        </button>
      </div>
    );
  }

  return (
    <div className="station">
      <h4 className="station__title">The handoff chain</h4>
      <ol className="relay">
        {cards.map((card, index) => {
          const answer = answers[card.term] ?? '';
          const verdict = checked ? (answer === card.output ? 'is-right' : 'is-wrong') : '';
          return (
            <li key={card.term} className={`relay__leg ${verdict}`}>
              <span className="relay__num">{index + 1}</span>
              <span className="relay__team">{card.team}</span>
              <span className="relay__role">{card.term}</span>
              <span className="relay__job">{card.definition}</span>
              <label className="relay__pick">
                <span>Hands on</span>
                <select value={answer} disabled={checked} onChange={(event) => setAnswers((value) => ({ ...value, [card.term]: event.target.value }))}>
                  <option value="">Choose the work</option>
                  {outputs.map((output) => (
                    <option key={output} value={output}>
                      {output}
                    </option>
                  ))}
                </select>
              </label>
              {checked && answer !== card.output && (
                <span className="relay__fix">
                  In the session, the {card.term} hands on <strong>{card.output}</strong>.
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <StationControls
        hint="Follow the work forward: a brief is drafted, then judged, then turned into one Big Idea, before any visuals, copy or review can happen."
        showHint={hint}
        onHint={() => setHint(true)}
        checked={checked}
        canCheck={cards.every((card) => answers[card.term])}
        checkLabel="Run the relay"
        onCheck={() => {
          setChecked(true);
          game.react(correct === cards.length);
        }}
        score={score}
        max={exhibition.game!.max}
        nextLabel="Finish the installation"
        onNext={() => game.finish(score)}
      />
    </div>
  );
}
