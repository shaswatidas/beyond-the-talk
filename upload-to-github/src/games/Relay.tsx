import { useMemo, useState } from 'react';
import { nickGohFlashcards } from '../content/nick-goh-flashcards';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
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
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hint, setHint] = useState(false);
  const [round, setRound] = useState(1);
  const total = cards.length;
  const card = cards[step];
  const answered = answers[card.term];
  const correct = cards.filter((item) => answers[item.term] === item.output).length;
  const score = proportionalScore(correct, total, exhibition.game!.max);

  // Four answers for each question: the right one and three others, in a fixed shuffled order per round.
  const options = useMemo(
    () =>
      cards.map((item, index) => {
        const others = stableShuffle(cards.filter((other) => other !== item).map((other) => other.output), 3 + index + round).slice(0, 3);
        return stableShuffle([item.output, ...others], 11 + index + round);
      }),
    [round],
  );

  const reset = () => {
    setStarted(false);
    setStep(0);
    setAnswers({});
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
          In the session, a marketing team was built from six AI helpers. Each helper does one job and produces one thing.
        </p>
        <p className="station__lead">
          <strong>Your task:</strong> for each helper, pick what it produces. There are {total} short questions and each one has four answers to tap.
        </p>
        <ul className="station__rules">
          <li>About two minutes.</li>
          <li>You see straight away whether you were right.</li>
          <li>Up to 100 Discovery Points. Only your best result counts.</li>
        </ul>
        <button
          type="button"
          className="btn btn--primary btn--large"
          onClick={() => {
            game.start();
            setStarted(true);
          }}
        >
          Start the questions
        </button>
      </div>
    );
  }

  const right = answered === card.output;
  const last = step === total - 1;

  return (
    <div className="station rl">
      <ol className="rl__chain" aria-label="Your progress">
        {cards.map((item, index) => {
          const given = answers[item.term];
          const state = given ? (given === item.output ? 'right' : 'wrong') : index === step ? 'now' : 'todo';
          return (
            <li key={item.term} className={`is-${state}`} aria-current={index === step ? 'step' : undefined}>
              <span className="rl__dot">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : index + 1}</span>
              <span className="rl__name">{item.term}</span>
            </li>
          );
        })}
      </ol>

      <div className="rl__card">
        <p className="rl__count">
          Question {step + 1} of {total} · {card.team} team
        </p>
        <h4 className="rl__role">{card.term}</h4>
        <p className="rl__job">Job: {card.definition}</p>
        <p className="rl__ask">What does the {card.term} hand over when the job is done?</p>
        <div className="rl__options" role="group" aria-label={`What the ${card.term} produces`}>
          {options[step].map((option) => {
            const state = !answered ? '' : option === card.output ? 'is-right' : option === answered ? 'is-wrong' : 'is-dim';
            return (
              <button
                key={option}
                type="button"
                className={`rl__option ${state}`}
                disabled={Boolean(answered)}
                onClick={() => {
                  setAnswers((value) => ({ ...value, [card.term]: option }));
                  if (option === card.output && step === total - 1) game.react(correct + 1 === total);
                }}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="rl__feedback">
          {answered && (
            <p className={right ? 'is-right' : 'is-wrong'}>
              {right ? 'Correct. ' : 'Not this one. '}
              The {card.term} hands over <strong>{card.output}</strong>.
            </p>
          )}
        </div>

        {!answered &&
          (hint ? (
            <p className="station__hint" role="note">
              <span>Hint</span> Read the job above. What would that person have in their hands when they finish?
            </p>
          ) : (
            <button type="button" className="btn btn--quiet" onClick={() => setHint(true)}>
              Show a hint
            </button>
          ))}

        {answered && (
          <div className="rl__nav">
            <span className="rl__score">
              {correct} of {step + 1} right so far
            </span>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (last) {
                  game.finish(score);
                } else {
                  setStep(step + 1);
                  setHint(false);
                }
              }}
            >
              {last ? 'Finish and see my points' : 'Next question'} <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
