import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { useGame } from './useGame';

export interface CrosswordWord {
  answer: string;
  row: number;
  col: number;
  dir: 'A' | 'D';
  clue: string;
}

export interface CrosswordConfig {
  banner: string;
  lead: string;
  steps: [string, string][];
  startLabel: string;
  words: CrosswordWord[];
}

const HINT_COST = 2;
type Dir = 'A' | 'D';
const key = (r: number, c: number) => `${r},${c}`;

/**
 * A crossword installation. Every answer and clue comes from the speaker's slides.
 * Score: the share of words right on the first check, minus a small cost for each revealed letter.
 */
export function Crossword({ exhibition, config }: { exhibition: Exhibition; config: CrosswordConfig }) {
  const game = useGame(exhibition);
  const { state } = useMuseum();
  const guideName = state.guide ? guides[state.guide].name : 'Your guide';
  const max = exhibition.game!.max;

  const model = useMemo(() => {
    const cells = new Map<string, { answer: string; words: number[] }>();
    config.words.forEach((word, index) => {
      for (let i = 0; i < word.answer.length; i += 1) {
        const r = word.row + (word.dir === 'D' ? i : 0);
        const c = word.col + (word.dir === 'A' ? i : 0);
        const cell = cells.get(key(r, c)) ?? { answer: word.answer[i], words: [] };
        cell.words.push(index);
        cells.set(key(r, c), cell);
      }
    });
    const starts = Array.from(new Set(config.words.map((w) => key(w.row, w.col))))
      .map((k) => k.split(',').map(Number) as [number, number])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const numbers = new Map(starts.map(([r, c], i) => [key(r, c), i + 1]));
    const rows = Math.max(...config.words.map((w) => w.row + (w.dir === 'D' ? w.answer.length : 1)));
    const cols = Math.max(...config.words.map((w) => w.col + (w.dir === 'A' ? w.answer.length : 1)));
    const numberOf = (w: CrosswordWord) => numbers.get(key(w.row, w.col)) as number;
    return { cells, numbers, rows, cols, numberOf };
  }, [config.words]);

  const [started, setStarted] = useState(false);
  const [letters, setLetters] = useState<Record<string, string>>({});
  const [hinted, setHinted] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [firstCorrect, setFirstCorrect] = useState<number | null>(null);
  const [badWords, setBadWords] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [bankNote, setBankNote] = useState('');
  const [active, setActive] = useState<{ r: number; c: number; dir: Dir }>(() => ({
    r: config.words[0].row,
    c: config.words[0].col,
    dir: config.words[0].dir,
  }));
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  const programmatic = useRef(false);
  const wasActive = useRef(false);

  const total = config.words.length;
  const filled = Array.from(model.cells.keys()).every((k) => letters[k]);
  const activeIndex = model.cells.get(key(active.r, active.c))?.words.find((i) => config.words[i].dir === active.dir);
  const activeWord = activeIndex !== undefined ? config.words[activeIndex] : undefined;

  const inActiveWord = (r: number, c: number) => {
    if (!activeWord) return false;
    const i = activeWord.dir === 'A' ? c - activeWord.col : r - activeWord.row;
    const onLine = activeWord.dir === 'A' ? r === activeWord.row : c === activeWord.col;
    return onLine && i >= 0 && i < activeWord.answer.length;
  };

  const focusCell = (r: number, c: number, dir: Dir) => {
    if (!model.cells.has(key(r, c))) return;
    setActive({ r, c, dir });
    programmatic.current = true;
    refs.current[key(r, c)]?.focus();
    programmatic.current = false;
  };

  /** Choose a square the player tapped. Tapping the already selected square flips across and down. */
  const select = (r: number, c: number, flip: boolean) => {
    const cell = model.cells.get(key(r, c));
    if (!cell) return;
    const dirs = cell.words.map((i) => config.words[i].dir);
    let dir = active.dir;
    if (!dirs.includes(dir)) dir = dirs[0];
    else if (flip && dirs.length > 1) dir = dir === 'A' ? 'D' : 'A';
    setActive({ r, c, dir });
  };

  const step = (r: number, c: number, dir: Dir, by: number) => (dir === 'A' ? [r, c + by] : [r + by, c]);

  const typeLetter = (r: number, c: number, value: string) => {
    const letter = value.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();
    setLetters((current) => ({ ...current, [key(r, c)]: letter }));
    setWrong((current) => current.filter((k) => k !== key(r, c)));
    if (letter) {
      const [nr, nc] = step(r, c, active.dir, 1);
      if (model.cells.has(key(nr, nc))) focusCell(nr, nc, active.dir);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
    const moves: Record<string, [number, number, Dir]> = {
      ArrowRight: [r, c + 1, 'A'],
      ArrowLeft: [r, c - 1, 'A'],
      ArrowDown: [r + 1, c, 'D'],
      ArrowUp: [r - 1, c, 'D'],
    };
    if (moves[event.key]) {
      event.preventDefault();
      const [nr, nc, dir] = moves[event.key];
      if (model.cells.has(key(nr, nc))) focusCell(nr, nc, dir);
    } else if (event.key === 'Backspace' && !letters[key(r, c)]) {
      event.preventDefault();
      const [pr, pc] = step(r, c, active.dir, -1);
      if (model.cells.has(key(pr, pc)) && !hinted.includes(key(pr, pc))) {
        setLetters((current) => ({ ...current, [key(pr, pc)]: '' }));
        focusCell(pr, pc, active.dir);
      }
    }
  };

  const wordCorrect = (word: CrosswordWord) => {
    for (let i = 0; i < word.answer.length; i += 1) {
      const r = word.row + (word.dir === 'D' ? i : 0);
      const c = word.col + (word.dir === 'A' ? i : 0);
      if (letters[key(r, c)] !== word.answer[i]) return false;
    }
    return true;
  };

  const check = () => {
    const bad = config.words.map((w, i) => (wordCorrect(w) ? -1 : i)).filter((i) => i >= 0);
    const badCells = Array.from(model.cells.entries())
      .filter(([k, cell]) => letters[k] && letters[k] !== cell.answer)
      .map(([k]) => k);
    if (firstCorrect === null) setFirstCorrect(total - bad.length);
    setBadWords(bad);
    setWrong(badCells);
    if (bad.length === 0) {
      setDone(true);
      game.react(true);
    } else game.react(false);
  };

  const hint = () => {
    const k = key(active.r, active.c);
    const cell = model.cells.get(k);
    if (!cell || hinted.includes(k) || letters[k] === cell.answer) return;
    setHinted((current) => [...current, k]);
    setLetters((current) => ({ ...current, [k]: cell.answer }));
    setWrong((current) => current.filter((x) => x !== k));
  };

  const label = (w: CrosswordWord) => `${model.numberOf(w)} ${w.dir === 'A' ? 'Across' : 'Down'}`;

  const wordCells = (word: CrosswordWord) =>
    Array.from({ length: word.answer.length }, (_, i) =>
      key(word.row + (word.dir === 'D' ? i : 0), word.col + (word.dir === 'A' ? i : 0)),
    );

  const bank = useMemo(
    () =>
      config.words
        .map((w) => w.answer)
        .sort((a, b) => a.length - b.length || a.localeCompare(b)),
    [config.words],
  );

  /** A word counts as placed when its letters sit, in order, in some word of the same length. */
  const placed = (answer: string) =>
    config.words.some((w) => w.answer.length === answer.length && wordCells(w).every((k, i) => letters[k] === answer[i]));

  const pick = (answer: string) => {
    if (done) return;
    if (!activeWord) {
      setBankNote('Tap a square or a clue first, then choose a word.');
      return;
    }
    if (activeWord.answer.length !== answer.length) {
      setBankNote(`${answer} has ${answer.length} letters, but ${label(activeWord)} has ${activeWord.answer.length} squares. Pick a clue that fits.`);
      return;
    }
    setBankNote('');
    const cells = wordCells(activeWord);
    setLetters((current) => {
      const next = { ...current };
      cells.forEach((k, i) => {
        if (!hinted.includes(k)) next[k] = answer[i];
      });
      return next;
    });
    setWrong((current) => current.filter((k) => !cells.includes(k)));
  };

  const score = (correct: number | null) =>
    Math.max(0, Math.round(((correct ?? 0) / total) * max) - HINT_COST * hinted.length);

  const reset = () => {
    setStarted(false);
    setLetters({});
    setHinted([]);
    setWrong([]);
    setBadWords([]);
    setFirstCorrect(null);
    setDone(false);
    game.replay();
  };

  if (game.result) {
    return (
      <GameResult exhibition={exhibition} {...game.result} onReplay={reset} onCollect={game.collected}>
        <p className="result__recap">{exhibition.session?.summary?.closing}</p>
      </GameResult>
    );
  }

  const banner = (
    <div className="cw__banner">
      <img src={config.banner} alt="" decoding="async" />
    </div>
  );

  if (!started) {
    return (
      <div className="station cw">
        {banner}
        <p className="station__lead">{config.lead}</p>
        <ol className="hb__steps">
          {config.steps.map(([head, text]) => (
            <li key={head}>
              <strong>{head}</strong> {text}
            </li>
          ))}
        </ol>
        <ul className="station__rules">
          <li>About five minutes. Every clue comes from the speaker's slides, and a word bank under the grid lists the ten answers.</li>
          <li>
            Fill the whole grid, then press Check. {guideName} names the clues that are wrong and the wrong letters turn red, so you can fix them.
          </li>
          <li>
            Your points are the share of words right on your first check, and each revealed letter costs {HINT_COST} points. Up to 100 Discovery Points. Only your best result counts.
          </li>
        </ul>
        <button
          type="button"
          className="btn btn--primary btn--large"
          onClick={() => {
            game.start();
            setStarted(true);
          }}
        >
          {config.startLabel}
        </button>
      </div>
    );
  }

  const clueList = (dir: Dir) => (
    <ol className="cw__clues">
      {config.words
        .map((w, i) => ({ w, i }))
        .filter(({ w }) => w.dir === dir)
        .sort((a, b) => model.numberOf(a.w) - model.numberOf(b.w))
        .map(({ w, i }) => (
          <li key={i}>
            <button
              type="button"
              className={`cw__clue${i === activeIndex ? ' is-active' : ''}${badWords.includes(i) ? ' is-bad' : ''}${done || (firstCorrect !== null && !badWords.includes(i) && wordCorrect(w)) ? ' is-right' : ''}`}
              onClick={() => focusCell(w.row, w.col, w.dir)}
            >
              <span className="cw__clue-no">{model.numberOf(w)}</span>
              {w.clue} <span className="cw__clue-len">({w.answer.length})</span>
            </button>
          </li>
        ))}
    </ol>
  );

  return (
    <div className="station cw">
      {banner}
      <h3 className="hb__title">The Scale-Up Crossword</h3>
      <p className="cw__now" aria-live="polite">
        {activeWord ? (
          <>
            <strong>{label(activeWord)}.</strong> {activeWord.clue} ({activeWord.answer.length})
          </>
        ) : (
          'Tap a square to begin.'
        )}
      </p>
      <div className="cw__layout">
        <div
          className="cw__grid"
          style={{ gridTemplateColumns: `repeat(${model.cols}, 1fr)`, ['--cw-cols' as string]: model.cols }}
          role="group"
          aria-label="Crossword grid"
        >
          {Array.from({ length: model.rows * model.cols }, (_, n) => {
            const r = Math.floor(n / model.cols);
            const c = n % model.cols;
            const k = key(r, c);
            const cell = model.cells.get(k);
            if (!cell) return <span key={k} className="cw__block" aria-hidden="true" />;
            const number = model.numbers.get(k);
            const isActive = active.r === r && active.c === c;
            return (
              <span
                key={k}
                className={`cw__cell${inActiveWord(r, c) ? ' in-word' : ''}${isActive ? ' is-active' : ''}${wrong.includes(k) ? ' is-wrong' : ''}${hinted.includes(k) ? ' is-hint' : ''}${done ? ' is-done' : ''}`}
              >
                {number && <span className="cw__no">{number}</span>}
                <input
                  ref={(el) => {
                    refs.current[k] = el;
                  }}
                  value={letters[k] ?? ''}
                  maxLength={2}
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  readOnly={done || hinted.includes(k)}
                  aria-label={`Row ${r + 1}, column ${c + 1}${number ? `, clue ${number}` : ''}`}
                  onMouseDown={() => {
                    wasActive.current = active.r === r && active.c === c;
                  }}
                  onFocus={() => {
                    if (!programmatic.current && !(active.r === r && active.c === c)) select(r, c, false);
                  }}
                  onClick={() => select(r, c, wasActive.current)}
                  onChange={(event) => typeLetter(r, c, event.target.value)}
                  onKeyDown={(event) => onKeyDown(event, r, c)}
                />
              </span>
            );
          })}
        </div>
        <div className="cw__lists">
          <h4>Across</h4>
          {clueList('A')}
          <h4>Down</h4>
          {clueList('D')}
        </div>
      </div>

      <div className="cw__bank">
        <p className="cw__bank-title">Word bank. Select a clue, then tap the word that fits.</p>
        <ul>
          {bank.map((answer) => (
            <li key={answer}>
              <button type="button" className={`cw__word${placed(answer) ? ' is-used' : ''}`} onClick={() => pick(answer)} disabled={done}>
                {answer} <span>({answer.length})</span>
              </button>
            </li>
          ))}
        </ul>
        {bankNote && (
          <p className="cw__bank-note" role="status">
            {bankNote}
          </p>
        )}
      </div>

      <div aria-live="polite" className="hb__bubble-wrap">
        {badWords.length > 0 && !done && (
          <p className="hb__bubble is-bad">
            <strong>{guideName}</strong> Not quite right yet: {badWords.map((i) => label(config.words[i])).join(', ')}. Wrong letters are red. Change them and check again.
          </p>
        )}
        {done && (
          <p className="hb__bubble is-good">
            <strong>{guideName}</strong> Every word is right. Well done.
          </p>
        )}
      </div>

      <div className="cw__actions">
        {!done && (
          <>
            <button type="button" className="btn btn--primary" onClick={check} disabled={!filled}>
              {filled ? 'Check my answers' : 'Fill every square to check'}
            </button>
            <button type="button" className="btn" onClick={hint}>
              Reveal this letter (-{HINT_COST})
            </button>
          </>
        )}
        {done && (
          <button type="button" className="btn btn--primary btn--large" onClick={() => game.finish(score(firstCorrect))}>
            See my points
          </button>
        )}
      </div>
      {!done && firstCorrect !== null && (
        <button
          type="button"
          className="cw__give-up"
          onClick={() => {
            const all: Record<string, string> = {};
            model.cells.forEach((cell, k) => {
              all[k] = cell.answer;
            });
            setLetters(all);
            setWrong([]);
            setBadWords([]);
            setDone(true);
          }}
        >
          Show me the answers
        </button>
      )}
    </div>
  );
}
