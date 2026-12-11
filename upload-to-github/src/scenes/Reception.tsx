import { useEffect, useRef, useState } from 'react';
import { GuideFigure } from '../components/GuideFigure';
import type { GuideState } from '../components/GuideFigure';
import { guideList, guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';
import type { GuideId } from '../museum/state';

/**
 * The reception atrium and the Gallery of Guides: three living portraits. Choosing one makes that
 * guide step out of the painting onto the atrium floor, and the visitor's museum pass is issued.
 */
export function Reception() {
  const { state, dispatch, calm } = useMuseum();
  const { speak, gesture } = useGuideVoice();
  const [hovered, setHovered] = useState<GuideId | null>(null);
  const [stepping, setStepping] = useState(false);
  const [issued, setIssued] = useState(Boolean(state.admittedOn));
  const passRef = useRef<HTMLDivElement>(null);
  const chosen = state.guide;

  useEffect(() => {
    if (chosen && state.admittedOn) speak('reception-return', `${guides[chosen].name} is with you. Change guide here at any time, or walk on into the gallery.`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: GuideId) => {
    dispatch({ type: 'chooseGuide', guide: id });
    setStepping(true);
    window.setTimeout(() => {
      setStepping(false);
      gesture('wave', 2400);
      if (!state.admittedOn) {
        dispatch({ type: 'admit', date: new Date().toISOString().slice(0, 10) });
        window.setTimeout(() => {
          setIssued(true);
          passRef.current?.focus();
        }, calm ? 0 : 500);
      }
      speak(`reception-${id}`, guides[id].dialogue.reception, { repeat: true });
    }, calm ? 0 : 1300);
  };

  const portraitState = (id: GuideId): GuideState => (hovered === id ? 'wave' : 'idle');

  return (
    <main className="atrium" id="main">
      <section className="salon" aria-label="The Gallery of Guides">
        <div className="photo-stage salon__stage">
          <img className="photo-stage__img" src="/museum/reception.jpg" alt="" decoding="async" fetchPriority="high" />
          {guideList.map((guide, index) => {
            const isChosen = chosen === guide.id;
            const emptied = isChosen && (stepping || Boolean(state.admittedOn) || issued);
            return (
              <div
                key={guide.id}
                className={`salon__canvas salon__canvas--${index + 1}${hovered === guide.id ? ' is-hovered' : ''}${chosen && !isChosen ? ' is-other' : ''}`}
                style={{ ['--ground' as string]: guide.colours.ground, ['--ground-deep' as string]: guide.colours.groundDeep }}
                onMouseEnter={() => setHovered(guide.id)}
                onMouseLeave={() => setHovered(null)}
                aria-hidden="true"
              >
                <div className="portrait__paint" />
                <div className={`portrait__sitter${emptied ? ' is-gone' : ''}`}>
                  <GuideFigure guide={guide.id} state={portraitState(guide.id)} calm={calm} shadow={false} />
                </div>
                {emptied && <p className="portrait__absent">{guide.name} is walking with you</p>}
              </div>
            );
          })}
        </div>
        <header className="salon__head">
          <p className="eyebrow">Reception · The Gallery of Guides</p>
          <h1 className="atrium__title">Who will walk with you?</h1>
          <p className="atrium__lede">
            Three portraits hang in the atrium. Each is a guide who belongs to the museum. Choose one, and they will step out of the
            frame and stay with you for the rest of your visit.
          </p>
        </header>
      </section>

      <div className="atrium__wall">
        <p className="portrait__tag">The guide figures are placeholders while the illustrated portraits are commissioned.</p>
        <ul className="portraits">
          {guideList.map((guide) => {
            const isChosen = chosen === guide.id;
            return (
              <li
                key={guide.id}
                className={`portrait${isChosen ? ' is-chosen' : ''}${chosen && !isChosen ? ' is-other' : ''}`}
                onMouseEnter={() => setHovered(guide.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="plaque">
                  <p className="plaque__num">Guide {guide.number}</p>
                  <h2 className="plaque__name">
                    {guide.name} <span>- {guide.role}</span>
                  </h2>
                  <p className="plaque__quote">“{guide.introduction}”</p>
                  <p className="plaque__meta">{guide.personality}</p>
                  <p className="plaque__meta">
                    <em>Moves with</em> {guide.movement.toLowerCase()}
                  </p>
                  <button
                    type="button"
                    className={`btn ${isChosen ? 'btn--chosen' : 'btn--primary'}`}
                    onClick={() => choose(guide.id)}
                    onFocus={() => setHovered(guide.id)}
                    onBlur={() => setHovered(null)}
                    aria-pressed={isChosen}
                  >
                    {isChosen ? `${guide.name} is your guide` : `Walk with ${guide.name}`}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="atrium__floor">
        {chosen && (
          <div className={`stepped${stepping ? ' is-stepping' : ''}`} key={chosen}>
            <GuideFigure guide={chosen} state={stepping ? 'walk' : 'idle'} calm={calm} />
          </div>
        )}
        {chosen && issued && (
          <div className="issue" ref={passRef} tabIndex={-1} aria-labelledby="issue-title">
            <div className="issue__ticket">
              <p className="eyebrow">Your museum pass</p>
              <h2 id="issue-title" className="issue__title">Admitted</h2>
              <p className="issue__line">
                Guide: <strong>{guides[chosen].name}</strong> · {new Date(`${state.admittedOn ?? new Date().toISOString().slice(0, 10)}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <label className="issue__name">
                <span>Name on the pass (optional)</span>
                <input value={state.visitorName} maxLength={60} autoComplete="off" onChange={(event) => dispatch({ type: 'setName', name: event.target.value })} />
              </label>
              <span className="issue__stamp" aria-hidden="true">Admitted</span>
            </div>
            <a className="btn btn--primary btn--large" href={hrefs.gallery}>
              Begin your visit <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
