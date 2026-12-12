import { useMemo, useState } from 'react';

const N = 3;
const COUNT = N * N;

/** A shuffled order that is never already solved. Swapping two pieces always keeps the puzzle solvable. */
function shuffled(seed: number): number[] {
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const order = Array.from({ length: COUNT }, (_, i) => i);
  do {
    for (let i = COUNT - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((piece, index) => piece === index));
  return order;
}

/**
 * The finale of a puzzle installation: the nine pieces of the painting, swapped back into place.
 * Tap a piece, then tap the piece to swap it with. No score is at stake, so there is no pressure.
 */
export function Jigsaw({
  image,
  alt,
  caption,
  seed,
  onDone,
}: {
  image: string;
  alt: string;
  caption: string;
  seed: number;
  onDone: () => void;
}) {
  const start = useMemo(() => shuffled(seed), [seed]);
  const [order, setOrder] = useState(start);
  const [picked, setPicked] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const solved = order.every((piece, index) => piece === index);
  const inPlace = order.filter((piece, index) => piece === index).length;

  const tap = (position: number) => {
    if (solved) return;
    if (picked === null) {
      setPicked(position);
      return;
    }
    if (picked === position) {
      setPicked(null);
      return;
    }
    setOrder((current) => {
      const next = current.slice();
      [next[picked], next[position]] = [next[position], next[picked]];
      return next;
    });
    setMoves((value) => value + 1);
    setPicked(null);
  };

  return (
    <div className="jig">
      <h3 className="hb__title">The finale: restore the painting</h3>
      <p className="station__lead">
        {solved
          ? caption
          : 'The pieces of the studio painting have been shuffled. Tap one piece, then tap another to swap them. Put every piece back where it belongs.'}
      </p>
      <div className={`jig__board${solved ? ' is-solved' : ''}`} role="group" aria-label={alt}>
        {order.map((piece, position) => {
          const row = Math.floor(piece / N);
          const col = piece % N;
          const right = piece === position;
          return (
            <button
              key={position}
              type="button"
              className={`jig__piece${picked === position ? ' is-picked' : ''}${right ? ' is-right' : ''}`}
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: `${N * 100}% ${N * 100}%`,
                backgroundPosition: `${(col / (N - 1)) * 100}% ${(row / (N - 1)) * 100}%`,
              }}
              onClick={() => tap(position)}
              disabled={solved}
              aria-label={`Piece in row ${Math.floor(position / N) + 1}, column ${(position % N) + 1}${right ? ', in place' : ''}${picked === position ? ', selected' : ''}`}
              aria-pressed={picked === position}
            />
          );
        })}
      </div>
      <p className="jig__status" role="status" aria-live="polite">
        {solved ? `Restored in ${moves} swaps.` : `${inPlace} of ${COUNT} pieces in place. Swaps so far: ${moves}.`}
      </p>
      <div className="jig__actions">
        <button type="button" className="btn btn--primary btn--large" onClick={onDone}>
          {solved ? 'See my points' : 'Skip the puzzle and see my points'}
        </button>
      </div>
    </div>
  );
}
