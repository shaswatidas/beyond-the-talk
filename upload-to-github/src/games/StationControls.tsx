/** Shared controls at the foot of a station: hint, live score, and the check / next buttons. */
export function StationControls({
  hint,
  showHint,
  onHint,
  checked,
  canCheck,
  checkLabel,
  onCheck,
  score,
  max,
  onNext,
  nextLabel = 'Next station',
}: {
  hint: string;
  showHint: boolean;
  onHint: () => void;
  checked: boolean;
  canCheck: boolean;
  checkLabel: string;
  onCheck: () => void;
  score: number;
  max: number;
  onNext: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="station__controls">
      {showHint ? (
        <p className="station__hint" role="note">
          <span>Hint</span> {hint}
        </p>
      ) : (
        !checked && (
          <button type="button" className="btn btn--quiet" onClick={onHint}>
            Show a hint
          </button>
        )
      )}
      <div aria-live="polite" className="station__live">
        {checked && (
          <p className="station__score">
            {score === max ? 'All correct.' : 'Not all were right. The list and corrections above show what to change next time.'} <strong>{score} of {max}</strong> points at this station.
          </p>
        )}
      </div>
      {checked ? (
        <button type="button" className="btn btn--primary" onClick={onNext}>
          {nextLabel} <span aria-hidden="true">→</span>
        </button>
      ) : (
        <button type="button" className="btn btn--primary" onClick={onCheck} disabled={!canCheck}>
          {checkLabel}
        </button>
      )}
    </div>
  );
}
