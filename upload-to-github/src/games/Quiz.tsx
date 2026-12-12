import { useMemo, useState } from 'react';
import type { QuizConfig } from '../activities/quiz/config';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { proportionalScore, stableShuffle } from './scoring';
import { useGame } from './useGame';

/**
 * A plain multiple-choice installation (used by Exhibition 03). One question at a time, four answers,
 * and the visitor sees straight away whether they were right and why. 100 points shared across the questions.
 */
export function Quiz({ exhibition, config }: { exhibition: Exhibition; config: QuizConfig }) {
  const game = useGame(exhibition);
  const questions = config.questions;
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [round, setRound] = useState(1);
  const total = questions.length;
  const question = questions[step];
  const answered = answers[question.id];
  const correct = questions.filter((item) => answers[item.id] === item.answers[0]).length;
  const score = proportionalScore(correct, total, exhibition.game!.max);

  const options = useMemo(() => questions.map((item, index) => stableShuffle([...item.answers], 5 + index + round)), [questions, round]);

  const reset = () => {
    setStarted(false);
    setStep(0);
    setAnswers({});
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
          Cindy Leong explained how brands become known to buyers, and to AI, before anyone starts searching. See how much you remember.
        </p>
        <p className="station__lead">
          <strong>Your task:</strong> answer {total} short questions from the session. Each question has four answers to tap.
        </p>
        <ul className="station__rules">
          <li>About two minutes.</li>
          <li>You see straight away whether you were right, and why.</li>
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

  const right = answered === question.answers[0];
  const last = step === total - 1;

  return (
    <div className="station rl">
      <ol className="rl__chain" aria-label="Your progress">
        {questions.map((item, index) => {
          const given = answers[item.id];
          const state = given ? (given === item.answers[0] ? 'right' : 'wrong') : index === step ? 'now' : 'todo';
          return (
            <li key={item.id} className={`is-${state}`} aria-current={index === step ? 'step' : undefined}>
              <span className="rl__dot">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : index + 1}</span>
              <span className="rl__name">{item.topic}</span>
            </li>
          );
        })}
      </ol>

      <div className="rl__card">
        <p className="rl__count">
          Question {step + 1} of {total} · {question.topic}
        </p>
        <p className="rl__ask">{question.ask}</p>
        <div className="rl__options" role="group" aria-label="Answers">
          {options[step].map((option) => {
            const state = !answered ? '' : option === question.answers[0] ? 'is-right' : option === answered ? 'is-wrong' : 'is-dim';
            return (
              <button
                key={option}
                type="button"
                className={`rl__option ${state}`}
                disabled={Boolean(answered)}
                onClick={() => {
                  setAnswers((value) => ({ ...value, [question.id]: option }));
                  if (option === question.answers[0] && step === total - 1) game.react(correct + 1 === total);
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
              {right ? 'Correct. ' : `Not this one. The answer is ${question.answers[0]}. `}
              {question.why}
            </p>
          )}
        </div>

        {answered && (
          <div className="rl__nav">
            <span className="rl__score">
              {correct} of {step + 1} right so far
            </span>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => (last ? game.finish(score) : setStep(step + 1))}
            >
              {last ? 'Finish and see my points' : 'Next question'} <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
