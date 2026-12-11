import { useCallback, useEffect, useRef, useState } from 'react';
import { exhibitions } from '../museum/exhibitions';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import { go, hrefs } from '../museum/routes';

/**
 * The first screen: the visitor stands on the plaza outside the museum.
 * "Enter the Museum" opens the doors, moves the view through the portal and fades into the reception.
 * The sequence can be skipped at any moment (button or Escape) and is replaced by a simple fade
 * when reduced motion is requested.
 */
export function Exterior() {
  const { state, calm } = useMuseum();
  const [phase, setPhase] = useState<'idle' | 'opening' | 'travelling' | 'arriving'>('idle');
  const cameraRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const destination = state.guide ? hrefs.gallery : hrefs.reception;
  const returning = state.guide ? guides[state.guide] : null;
  const showing = exhibitions.filter((exhibition) => exhibition.status === 'open');

  const arrive = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    go(destination);
  }, [destination]);

  const enter = () => {
    if (phase !== 'idle') return;
    if (calm) {
      setPhase('arriving');
      timers.current.push(window.setTimeout(arrive, 250));
      return;
    }
    const camera = cameraRef.current;
    const portal = portalRef.current;
    if (camera && portal) {
      const c = camera.getBoundingClientRect();
      const p = portal.getBoundingClientRect();
      camera.style.transformOrigin = `${p.left + p.width / 2 - c.left}px ${p.top + p.height * 0.55 - c.top}px`;
    }
    setPhase('opening');
    timers.current.push(window.setTimeout(() => setPhase('travelling'), 650));
    timers.current.push(window.setTimeout(() => setPhase('arriving'), 1500));
    timers.current.push(window.setTimeout(arrive, 2050));
  };

  useEffect(() => {
    if (phase === 'idle') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') arrive();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, arrive]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  return (
    <main className={`exterior is-${phase}`} id="main">
      <div className="ext-sky" aria-hidden="true">
        <div className="ext-sky__light" />
      </div>
      <div className="ext-camera" ref={cameraRef}>
        <div className="ext-building">
          <div className="ext-roof" aria-hidden="true">
            <span className="ext-skylight" />
          </div>
          <div className="ext-facade">
            <div className="ext-sun" aria-hidden="true" />
            <div className="ext-sign">
              <h1 className="ext-sign__name">Beyond the Talk</h1>
              <p className="ext-sign__sub">A Museum of Learning</p>
              <p className="ext-sign__tag">Conversations end. Curiosity continues.</p>
            </div>

            <div className="ext-blades ext-blades--left" aria-hidden="true">
              <span /><span /><span />
            </div>
            <div className="ext-blades ext-blades--right" aria-hidden="true">
              <span /><span /><span />
            </div>

            {showing.slice(0, 2).map((exhibition, index) => (
              <div
                key={exhibition.id}
                className={`ext-banner ext-banner--${index === 0 ? 'left' : 'right'}`}
                style={{ ['--banner' as string]: exhibition.palette.deep }}
              >
                <span className="ext-banner__rod" aria-hidden="true" />
                <span className="ext-banner__eyebrow">Now showing</span>
                <span className="ext-banner__num" aria-hidden="true">{exhibition.number}</span>
                <span className="ext-banner__title">{exhibition.title}</span>
                <span className="ext-banner__org">{exhibition.organisation}</span>
              </div>
            ))}

            <div className="ext-portal" ref={portalRef}>
              <div className="ext-portal__glow" aria-hidden="true" />
              <div className="ext-doors">
                <div className="ext-door ext-door--left" aria-hidden="true">
                  <span className="ext-door__handle" />
                </div>
                <div className="ext-door ext-door--right" aria-hidden="true">
                  <span className="ext-door__handle" />
                </div>
                <button type="button" className="ext-enter" onClick={enter} disabled={phase !== 'idle'}>
                  <span className="ext-enter__small">{returning ? `Welcome back. ${returning.name} is waiting.` : 'Admission free'}</span>
                  <span className="ext-enter__label">Enter the Museum</span>
                </button>
              </div>
            </div>
            <p className="ext-hours" aria-hidden="true">
              Open at all hours · Gallery I · Guest lectures
            </p>
          </div>
          <div className="ext-steps" aria-hidden="true">
            <span /><span /><span /><span />
          </div>
        </div>
        <div className="ext-plaza" aria-hidden="true">
          <div className="ext-plaza__paving" />
          <div className="ext-plaza__shadow" />
        </div>
      </div>

      <nav className="ext-direct" aria-label="Skip the entrance">
        <a href={hrefs.gallery}>Go straight to the exhibitions</a>
        <a href={hrefs.plan}>Open the floor plan</a>
      </nav>

      {phase !== 'idle' && (
        <button type="button" className="skip-sequence" onClick={arrive}>
          Skip <span aria-hidden="true">→</span>
        </button>
      )}
      <div className="ext-veil" aria-hidden="true" />
    </main>
  );
}
