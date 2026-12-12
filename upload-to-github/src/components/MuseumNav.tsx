import { useEffect, useRef, useState } from 'react';
import { exhibitions } from '../museum/exhibitions';
import { guideList } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';
import type { Place } from '../museum/routes';
import { MuseumPass } from './MuseumPass';

/**
 * Discreet museum signage: a wordmark, three wayfinding signs and a menu with direct navigation
 * and guide settings. It never grows into a full-width navigation bar.
 */
export function MuseumNav({ place, passOpen, setPassOpen }: { place: Place; passOpen: boolean; setPassOpen: (open: boolean) => void }) {
  const { state, dispatch, points, award } = useMuseum();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [menuOpen]);

  useEffect(() => setMenuOpen(false), [place]);

  const onEntrance = place === 'entrance';

  return (
    <>
      <header className={`signage${onEntrance ? ' signage--outside' : ''}`}>
        <a className="signage__mark" href={hrefs.entrance}>
          <span>Beyond the Talk</span>
          <small>A Museum of Learning</small>
        </a>
        <nav className="signage__signs" aria-label="Museum">
          {!onEntrance && (
            <>
              <a className="sign" href={hrefs.gallery} aria-current={place === 'gallery' ? 'page' : undefined}>
                <span aria-hidden="true">→</span> Exhibitions
              </a>
              <a className="sign" href={hrefs.plan} aria-current={place === 'plan' ? 'page' : undefined}>
                Floor plan
              </a>
              <button type="button" className="sign sign--pass" onClick={() => setPassOpen(true)} aria-haspopup="dialog">
                Pass <span className="sign__points">{points} DP</span>
                {award && (
                  <span key={award.key} className="sign__award" aria-live="polite">
                    +{award.gained}
                  </span>
                )}
              </button>
            </>
          )}
          <button
            ref={buttonRef}
            type="button"
            className="sign sign--menu"
            aria-expanded={menuOpen}
            aria-controls="museum-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        </nav>
      </header>

      <div id="museum-menu" ref={menuRef} className={`menu${menuOpen ? ' is-open' : ''}`} hidden={!menuOpen}>
        <div className="menu__col">
          <p className="menu__label">Directory</p>
          <ul className="menu__list">
            <li><a href={hrefs.entrance}>Museum entrance</a></li>
            <li><a href={hrefs.reception}>Reception</a></li>
            <li><a href={hrefs.gallery}>Gallery corridor</a></li>
            {exhibitions.map((exhibition) => (
              <li key={exhibition.id} className="menu__room">
                <a href={hrefs.exhibition(exhibition.id)}>
                  <span>{exhibition.number}</span> {exhibition.title}
                </a>
              </li>
            ))}
            <li><a href={hrefs.plan}>Floor plan</a></li>
            <li><a href={hrefs.collection}>Your Collection</a></li>
            <li><a href={hrefs.studio}>The Curator&apos;s Studio</a></li>
            <li className="menu__soon">Archive <small>In preparation</small></li>
            <li>
              <button type="button" className="menu__link" onClick={() => { setMenuOpen(false); setPassOpen(true); }}>
                Museum pass · {points} Discovery Points
              </button>
            </li>
          </ul>
        </div>
        <div className="menu__col">
          <p className="menu__label">Your guide</p>
          <fieldset className="menu__guides">
            <legend className="visually-hidden">Choose your guide</legend>
            {guideList.map((guide) => (
              <label key={guide.id} className={state.guide === guide.id ? 'is-current' : ''}>
                <input type="radio" name="guide" value={guide.id} checked={state.guide === guide.id} onChange={() => dispatch({ type: 'chooseGuide', guide: guide.id })} />
                <span>{guide.name}</span> <small>{guide.role}</small>
              </label>
            ))}
          </fieldset>
          <p className="menu__label">Settings</p>
          <label className="toggle">
            <input type="checkbox" checked={state.prefs.guideVisible} onChange={(event) => dispatch({ type: 'prefs', prefs: { guideVisible: event.target.checked } })} />
            <span>Show the guide</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={state.prefs.dialogue} onChange={(event) => dispatch({ type: 'prefs', prefs: { dialogue: event.target.checked } })} />
            <span>Show the guide&apos;s notes</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={state.prefs.reduceMotion} onChange={(event) => dispatch({ type: 'prefs', prefs: { reduceMotion: event.target.checked } })} />
            <span>Reduce motion</span>
          </label>
          <p className="menu__note">The museum has no sound, so there is nothing to mute.</p>
          {confirmReset ? (
            <div className="menu__confirm" role="group" aria-label="Confirm reset">
              <p>Clear your guide, pass, points and artefacts from this browser?</p>
              <button type="button" className="btn btn--danger" onClick={() => { dispatch({ type: 'reset' }); setConfirmReset(false); window.location.hash = hrefs.entrance; }}>
                Yes, reset my visit
              </button>
              <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(false)}>
                Keep my progress
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(true)}>
              Reset progress
            </button>
          )}
        </div>
      </div>

      <MuseumPass open={passOpen} onClose={() => setPassOpen(false)} />
    </>
  );
}
