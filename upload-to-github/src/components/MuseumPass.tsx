import { useEffect, useRef } from 'react';
import { exhibitions, maxPoints } from '../museum/exhibitions';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import { ExhibitionStamp } from './Artefacts';

function formatDate(iso: string | null): string {
  if (!iso) return 'Not yet admitted';
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** The visitor's admission pass, shown as a museum ticket in a modal dialog. */
export function MuseumPass({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { state, dispatch, points } = useMuseum();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const openRooms = exhibitions.filter((exhibition) => exhibition.status === 'open');
  const progressParts = openRooms.length * 2;
  const progressDone = openRooms.reduce(
    (sum, exhibition) => sum + (state.visited.includes(exhibition.id) ? 1 : 0) + (state.completed.includes(exhibition.id) ? 1 : 0),
    0,
  );
  const progress = progressParts ? Math.round((progressDone / progressParts) * 100) : 0;
  const guide = state.guide ? guides[state.guide] : null;

  return (
    <dialog ref={ref} className="pass-dialog" onClose={onClose} onCancel={onClose} aria-labelledby="pass-title">
      <div className="ticket">
        <div className="ticket__stub">
          <p className="ticket__eyebrow">Admission</p>
          <p className="ticket__number">No. {(state.admittedOn ?? '0000-00-00').replace(/-/g, '')}</p>
          <p className="ticket__points">
            <span>{points}</span> / {maxPoints}
            <small>Discovery Points</small>
          </p>
          <div className="ticket__progress" aria-label={`Museum progress ${progress} percent`}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className="ticket__small">{progress}% of the open museum explored</p>
        </div>
        <div className="ticket__main">
          <p className="ticket__eyebrow">Beyond the Talk · A Museum of Learning</p>
          <h2 id="pass-title" className="ticket__title">Museum Pass</h2>
          <dl className="ticket__facts">
            <div>
              <dt>Admitted</dt>
              <dd>{formatDate(state.admittedOn)}</dd>
            </div>
            <div>
              <dt>Guide</dt>
              <dd>{guide ? `${guide.name}, ${guide.role}` : 'Not chosen yet'}</dd>
            </div>
            <div>
              <dt>
                <label htmlFor="visitor-name">Visitor</label>
              </dt>
              <dd>
                <input
                  id="visitor-name"
                  className="ticket__name"
                  value={state.visitorName}
                  placeholder="Your name (optional)"
                  maxLength={60}
                  autoComplete="off"
                  onChange={(event) => dispatch({ type: 'setName', name: event.target.value })}
                />
              </dd>
            </div>
          </dl>
          <ul className="ticket__stamps">
            {openRooms.map((exhibition) => {
              const visited = state.visited.includes(exhibition.id);
              const done = state.completed.includes(exhibition.id);
              return (
                <li key={exhibition.id} className={visited ? 'is-stamped' : 'is-empty'}>
                  {visited ? (
                    <ExhibitionStamp number={exhibition.number} motif={exhibition.artefact?.id ?? ''} accent={exhibition.palette.accent} done={done} />
                  ) : (
                    <span className="stamp-empty">
                      {exhibition.number}
                      <small>Not visited</small>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="ticket__small">Your pass is kept in this browser only. Nothing is sent anywhere.</p>
        </div>
        <button type="button" className="ticket__close" onClick={onClose}>
          Close pass
        </button>
      </div>
    </dialog>
  );
}
