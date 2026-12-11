import { useCallback, useEffect, useRef, useState } from 'react';
import { guides } from '../museum/guides';
import { useMuseum } from '../museum/MuseumProvider';
import { go, hrefs } from '../museum/routes';

/** The two guards standing in the facade photograph, as percentages of the photo, with what each says. */
const GUARDS = [
  { id: 'left', side: 'left', line: 'Good evening, and welcome to Beyond the Talk.', rect: { left: '40.5%', top: '57.5%', width: '2.8%', height: '12%' } },
  { id: 'right', side: 'right', line: 'Welcome in. The galleries are open, take your time.', rect: { left: '56.3%', top: '57.5%', width: '2.8%', height: '12%' } },
];

/**
 * The first screen: the visitor stands at the foot of the museum steps at dusk.
 * "Enter the Museum" opens the great doors, moves the view through the central arch and fades
 * into the reception. Skippable at any moment (button or Escape); a simple fade with reduced motion.
 */
export function Exterior() {
  const { state, calm } = useMuseum();
  const [phase, setPhase] = useState<'idle' | 'opening' | 'travelling' | 'arriving'>('idle');
  const cameraRef = useRef<HTMLDivElement>(null);
  const doorwayRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const destination = state.guide ? hrefs.gallery : hrefs.reception;
  const returning = state.guide ? guides[state.guide] : null;
  const [greeting, setGreeting] = useState<string | null>(null);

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
    const door = doorwayRef.current;
    if (camera && door) {
      const c = camera.getBoundingClientRect();
      const d = door.getBoundingClientRect();
      camera.style.transformOrigin = `${d.left + d.width / 2 - c.left}px ${d.top + d.height * 0.6 - c.top}px`;
    }
    setPhase('opening');
    timers.current.push(window.setTimeout(() => setPhase('travelling'), 700));
    timers.current.push(window.setTimeout(() => setPhase('arriving'), 1550));
    timers.current.push(window.setTimeout(arrive, 2100));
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
      <h1 className="visually-hidden">Beyond the Talk. A Museum of Learning. Conversations end. Curiosity continues.</h1>
      <div className="ext-camera" ref={cameraRef}>
        <div className="photo-stage">
          <img className="photo-stage__img" src="/museum/facade.jpg" alt="" decoding="async" fetchPriority="high" />
          <span className="ext-doorway" ref={doorwayRef} aria-hidden="true" />
          <span className="ext-sign" aria-hidden="true">
            <span className="ext-title__name">Beyond the Talk</span>
            <span className="ext-title__sub">A Museum of Learning</span>
          </span>
          <span className="ext-inscription" aria-hidden="true">Conversations end. Curiosity continues.</span>
          {GUARDS.map((guard) => (
            <button
              key={guard.id}
              type="button"
              className={`ext-guard${greeting === guard.id ? ' is-greeting' : ''}`}
              style={guard.rect}
              aria-label={`Museum guard. ${guard.line}`}
              onMouseEnter={() => setGreeting(guard.id)}
              onMouseLeave={() => setGreeting((current) => (current === guard.id ? null : current))}
              onFocus={() => setGreeting(guard.id)}
              onBlur={() => setGreeting((current) => (current === guard.id ? null : current))}
              onClick={() => setGreeting(guard.id)}
            >
              <span className={`ext-guard__bubble ext-guard__bubble--${guard.side}`} aria-hidden="true">{guard.line}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="ext-enter-wrap">
        <button type="button" className="ext-enter" onClick={enter} disabled={phase !== 'idle'}>
          <span className="ext-enter__small">{returning ? `${returning.name} is waiting` : 'Admission free'}</span>
          <span className="ext-enter__label">Enter the Museum</span>
        </button>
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
