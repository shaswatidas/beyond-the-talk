import { useEffect, useRef, useState } from 'react';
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
  const [flipped, setFlipped] = useState<GuideId | null>(null);
  
  const [issued, setIssued] = useState(Boolean(state.admittedOn));
  const passRef = useRef<HTMLDivElement>(null);
  const chosen = state.guide;

  useEffect(() => {
    if (chosen && state.admittedOn) speak('reception-return', `${guides[chosen].name} is with you. Change guide here at any time, or walk on into the gallery.`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: GuideId) => {
    setFlipped(null);
    dispatch({ type: 'chooseGuide', guide: id });
    window.setTimeout(() => {
      gesture('wave', 2400);
      if (!state.admittedOn) {
        dispatch({ type: 'admit', date: new Date().toISOString().slice(0, 10) });
        window.setTimeout(() => {
          setIssued(true);
          passRef.current?.focus({ preventScroll: true });
        }, calm ? 0 : 500);
      }
      speak(`reception-${id}`, guides[id].dialogue.reception, { repeat: true });
      // Move down to the pass automatically.
      window.setTimeout(() => document.getElementById('atrium-floor')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }), calm ? 0 : 750);
    }, calm ? 0 : 500);
  };

  const picked = (id: GuideId) => choose(id);

  const renderGuide = (guide: (typeof guideList)[number], index: number, framed: boolean) => {
    const isChosen = chosen === guide.id;
    const open = hovered === guide.id;
    const isFlipped = framed && flipped === guide.id;
    const cls = `stand stand--${index + 1}${open ? ' is-open' : ''}${isFlipped ? ' is-flipped' : ''}${isChosen ? ' is-chosen' : ''}${chosen && !isChosen ? ' is-other' : ''}`;
    const ground = { ['--ground' as string]: guide.colours.ground, ['--ground-deep' as string]: guide.colours.groundDeep };
    const about = (
      <>
        <p className="stand__num">Guide {guide.number}</p>
        <h2 className="stand__name">{guide.name}</h2>
        <p className="stand__role">{guide.role}</p>
        <p className="stand__quote">“{guide.introduction}”</p>
        <p className="stand__meta">{guide.personality}</p>
        <p className="stand__meta">
          <em>Moves with</em> {guide.movement.toLowerCase()}
        </p>
      </>
    );
    const photos = (
      <>
        <img className="stand__img stand__img--still" src={`/museum/guides/${guide.id}-portrait.webp`} alt="" decoding="async" />
        <img className="stand__img stand__img--wave" src={`/museum/guides/${guide.id}-portrait-wave.webp`} alt="" decoding="async" />
      </>
    );
    if (framed) {
      return (
        <li
          key={guide.id}
          className={cls}
          style={ground}
          onMouseEnter={() => setHovered(guide.id)}
          onMouseLeave={(event) => {
            setHovered(null);
            event.currentTarget.style.setProperty('--px', '0');
            event.currentTarget.style.setProperty('--py', '0');
          }}
          onMouseMove={(event) => {
            const r = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty('--px', (((event.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
            event.currentTarget.style.setProperty('--py', (((event.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
          }}
        >
          <div className="stand__card">
            <button
              type="button"
              className="stand__figure stand__face stand__face--front"
              aria-label={`Read about ${guide.name}, ${guide.role}`}
              aria-expanded={isFlipped}
              tabIndex={isFlipped ? -1 : 0}
              onClick={() => setFlipped(guide.id)}
              onFocus={() => setHovered(guide.id)}
              onBlur={() => setHovered(null)}
            >
              {photos}
              <span className="stand__flip" aria-hidden="true">Tap to read</span>
            </button>
            <div className="stand__face stand__face--back" role="group" aria-label={`About ${guide.name}`} aria-hidden={!isFlipped}>
              {about}
              <div className="stand__actions">
                <button type="button" className="stand__go" tabIndex={isFlipped ? 0 : -1} aria-pressed={isChosen} onClick={() => choose(guide.id)}>
                  {isChosen ? `${guide.name} is your guide` : `Walk with ${guide.name}`}
                </button>
                <button type="button" className="stand__back" tabIndex={isFlipped ? 0 : -1} onClick={() => setFlipped(null)}>
                  Turn back
                </button>
              </div>
            </div>
          </div>
          <p className="stand__plate" aria-hidden="true">
            {guide.name} <span>{guide.role}</span>
          </p>
        </li>
      );
    }
    return (
      <li key={guide.id} className={cls} style={ground}>
        <div className="stand__about" aria-hidden="true">{about}</div>
        <button
          type="button"
          className="stand__figure"
          aria-pressed={isChosen}
          aria-label={`${isChosen ? `${guide.name} is your guide` : `Walk with ${guide.name}`}, ${guide.role}. ${guide.personality}`}
          onClick={() => picked(guide.id)}
        >
          {photos}
        </button>
      </li>
    );
  };

  return (
    <main className="atrium" id="main">
      <section className="salon" aria-label="The Gallery of Guides">
        <div className="photo-stage salon__stage">
          <img className="photo-stage__img" src="/museum/reception.jpg" alt="" decoding="async" fetchPriority="high" />
          <ul className="stands stands--framed">{guideList.map((g, i) => renderGuide(g, i, true))}</ul>
        </div>
        <header className="salon__head">
          <p className="eyebrow">Reception · The Gallery of Guides</p>
          <h1 className="atrium__title">Who will walk with you?</h1>
          <p className="atrium__lede">Select a portrait to read about a guide, then choose who walks with you.</p>
        </header>
        <ul className="stands stands--mobile">{guideList.map((g, i) => renderGuide(g, i, false))}</ul>
      </section>

      <div className="atrium__floor" id="atrium-floor">
        {chosen && (
          <div className="stepped" key={chosen}>
            <img className="stepped__img" src={`/museum/guides/${chosen}-portrait-wave.webp`} alt={`${guides[chosen].name}, your guide`} />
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
