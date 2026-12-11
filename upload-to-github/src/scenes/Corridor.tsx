import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GuideFigure } from '../components/GuideFigure';
import type { GuideState } from '../components/GuideFigure';
import { exhibitions } from '../museum/exhibitions';
import type { Exhibition } from '../museum/exhibitions';
import { guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';

/**
 * The gallery corridor: a 2.5D architectural walk driven by ordinary page scrolling.
 * The page scrolls normally (no hijacking); a sticky stage converts the vertical scroll into the
 * camera moving along the corridor. The guide walks while the visitor scrolls, faces the direction
 * of travel, and stops when scrolling stops. Every entrance is a real link, reachable by keyboard,
 * and a plain directory follows the corridor for direct navigation.
 */

const WORLD_H = 900;
const DOOR_START = 1650;
const DOOR_GAP = 1050;
const END_X = DOOR_START + DOOR_GAP * exhibitions.length + 150;
const WORLD_W = END_X + 1000;
const GUIDE_SCREEN = 0.3;
const FOREGROUND = 1.32;

const doorX = (index: number) => DOOR_START + index * DOOR_GAP;

export function Corridor() {
  const { state, dispatch, calm } = useMuseum();
  const { speak, line } = useGuideVoice();
  const sectionRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const foreRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(0);
  const [size, setSize] = useState({ s: 1, vw: 1200, vh: 900 });
  const [walk, setWalk] = useState<{ moving: boolean; facing: 1 | -1 }>({ moving: false, facing: 1 });
  const [near, setNear] = useState<number | null>(null);
  const guide = state.guide ? guides[state.guide] : null;

  // Scale the 900-unit-high world to the viewport.
  useLayoutEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      const vw = document.documentElement.clientWidth;
      setSize({ s: Math.max(0.55, vh / WORLD_H), vw, vh });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const distance = Math.max(0, WORLD_W * size.s - size.vw);

  // Restore the corridor position when returning from a room.
  useLayoutEffect(() => {
    if (state.corridorY > 0) window.scrollTo(0, state.corridorY);
    else window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (guide) speak('gallery', guide.dialogue.gallery);
  }, [guide, speak]);

  // Scroll-linked camera, guide walk phase and entrance proximity.
  useEffect(() => {
    let frame = 0;
    let lastCam = -1;
    let lastMove = 0;
    let moving = false;
    let facing: 1 | -1 = 1;
    let nearIndex: number | null = null;
    const tick = (now: number) => {
      const section = sectionRef.current;
      if (section) {
        const local = window.scrollY - section.offsetTop;
        const cam = Math.min(distance, Math.max(0, local)) / size.s;
        if (lastCam < 0) lastCam = cam;
        const delta = cam - lastCam;
        if (Math.abs(delta) > 0.2) {
          phaseRef.current += Math.min(Math.abs(delta), 60) * 0.045;
          lastMove = now;
          const nextFacing: 1 | -1 = delta > 0 ? 1 : -1;
          if (nextFacing !== facing || !moving) {
            facing = nextFacing;
            moving = true;
            setWalk({ moving: true, facing });
          }
        } else if (moving && now - lastMove > 140) {
          moving = false;
          setWalk({ moving: false, facing });
        }
        lastCam = cam;
        wallRef.current?.style.setProperty('transform', `translate3d(${-cam}px,0,0)`);
        floorRef.current?.style.setProperty('background-position', `${-cam}px 0`);
        foreRef.current?.style.setProperty('transform', `translate3d(${-cam * FOREGROUND}px,0,0)`);
        const guideX = cam + (size.vw / size.s) * GUIDE_SCREEN;
        let found: number | null = null;
        exhibitions.forEach((_, index) => {
          const dx = doorX(index) + 150 - guideX;
          if (dx > -220 && dx < 380) found = index;
        });
        if (found !== nearIndex) {
          nearIndex = found;
          setNear(found);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [distance, size.s, size.vw]);

  useEffect(() => {
    if (near === null || !guide) return;
    const exhibition = exhibitions[near];
    if (exhibition.status === 'open') speak(`approach-${exhibition.id}`, guide.dialogue.approach.replace('{title}', `“${exhibition.title}”`));
    else speak('approach-next', 'This room is still being prepared. The next conversation will hang here.');
  }, [near, guide, speak]);

  const remember = () => dispatch({ type: 'corridor', y: window.scrollY });

  const focusDoor = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const cam = doorX(index) + 130 - (size.vw / size.s) * 0.55;
    window.scrollTo({ top: section.offsetTop + Math.max(0, cam * size.s), behavior: calm ? 'auto' : 'smooth' });
  };

  const guideState: GuideState = walk.moving && !calm ? 'walk' : near !== null ? 'point' : 'idle';
  const nearExhibition = near !== null ? exhibitions[near] : null;

  return (
    <main id="main" className="gallery-page">
      <h1 className="visually-hidden">Gallery I: the guest lecture exhibitions</h1>
      <section ref={sectionRef} className="corridor" style={{ height: `${distance + size.vh}px` }} aria-label="Gallery corridor. Scroll to walk; use Tab to move between entrances.">
        <div className="corridor__stage">
          <div className="corridor__world" style={{ width: `${WORLD_W}px`, height: `${WORLD_H}px`, transform: `scale(${size.s})` }}>
            <div className="corridor__floor" ref={floorRef} aria-hidden="true" />
            <div className="corridor__wall" ref={wallRef}>
              <div className="corridor__ceiling" aria-hidden="true">
                {Array.from({ length: Math.ceil(WORLD_W / 350) }, (_, index) => (
                  <span key={index} className="spot" style={{ left: `${index * 350 + 170}px` }} />
                ))}
              </div>

              <div className="wall-text" style={{ left: '620px' }}>
                <p className="wall-text__eyebrow">Gallery I</p>
                <p className="wall-text__title">Guest Lectures</p>
                <p className="wall-text__body">
                  Each room off this corridor holds one conversation: what a speaker shared, what the curator took from it, and an
                  installation to try for yourself.
                </p>
                <p className="wall-text__hint" aria-hidden="true">Scroll to walk the corridor</p>
              </div>

              {exhibitions.map((exhibition, index) => (
                <Entrance
                  key={exhibition.id}
                  exhibition={exhibition}
                  x={doorX(index)}
                  near={near === index}
                  visited={state.visited.includes(exhibition.id)}
                  completed={state.completed.includes(exhibition.id)}
                  earned={state.highScores[exhibition.id] ?? 0}
                  onFocus={() => focusDoor(index)}
                  onEnter={remember}
                />
              ))}

              <div className="end-wall" style={{ left: `${END_X}px` }}>
                <p className="end-wall__sign">Continue</p>
                <a className="end-door" href={hrefs.collection} onClick={remember}>
                  <span className="end-door__opening" aria-hidden="true" />
                  <span className="end-door__label">Your Collection</span>
                </a>
                <a className="end-door end-door--studio" href={hrefs.studio} onClick={remember}>
                  <span className="end-door__opening" aria-hidden="true" />
                  <span className="end-door__label">The Curator&apos;s Studio</span>
                </a>
                <a className="end-plan" href={hrefs.plan} onClick={remember}>
                  <span className="end-plan__drawing" aria-hidden="true" />
                  Floor plan
                </a>
              </div>
            </div>

            {guide && state.prefs.guideVisible && (
              <div className="corridor__guide" style={{ left: `${(size.vw / size.s) * GUIDE_SCREEN - 70}px` }}>
                <GuideFigure guide={guide.id} state={guideState} phaseRef={phaseRef} facing={walk.facing} calm={calm} />
              </div>
            )}

            <div className="corridor__fore" ref={foreRef} aria-hidden="true">
              {Array.from({ length: Math.ceil((WORLD_W * FOREGROUND) / 1050) }, (_, index) => (
                <span key={index} className="column" style={{ left: `${index * 1050 + 1220}px` }}>
                  <span className="column__capital" />
                  <span className="column__base" />
                </span>
              ))}
              {exhibitions.map((exhibition, index) => (
                <span key={exhibition.id} className="bench" style={{ left: `${doorX(index) * FOREGROUND - 420}px` }} />
              ))}
            </div>
          </div>
          {nearExhibition && (
            <div className="nearby" aria-hidden="true">
              <span>{nearExhibition.number}</span> {nearExhibition.title}
            </div>
          )}
          {!line && <p className="corridor__scrollcue" aria-hidden="true">Scroll to walk · Tab to visit entrances</p>}
        </div>
      </section>

      <section className="directory" aria-labelledby="directory-title">
        <h2 id="directory-title" className="directory__title">Directory</h2>
        <p className="directory__lede">Prefer to go straight to a room? Every exhibition and space is listed here.</p>
        <ol className="directory__list">
          {exhibitions.map((exhibition) => (
            <li key={exhibition.id}>
              <a href={hrefs.exhibition(exhibition.id)} onClick={remember}>
                <span className="directory__num">{exhibition.number}</span>
                <span className="directory__name">{exhibition.title}</span>
                <span className="directory__meta">
                  {exhibition.status === 'open'
                    ? `${exhibition.speakerNames.join(', ')} · ${exhibition.organisation}`
                    : 'In preparation'}
                </span>
              </a>
            </li>
          ))}
        </ol>
        <p className="directory__more">
          <a href={hrefs.plan}>Floor plan</a> · <a href={hrefs.collection}>Your Collection</a> · <a href={hrefs.studio}>The Curator&apos;s Studio</a>
        </p>
      </section>
    </main>
  );
}

function Entrance({
  exhibition,
  x,
  near,
  visited,
  completed,
  earned,
  onFocus,
  onEnter,
}: {
  exhibition: Exhibition;
  x: number;
  near: boolean;
  visited: boolean;
  completed: boolean;
  earned: number;
  onFocus: () => void;
  onEnter: () => void;
}) {
  const open = exhibition.status === 'open';
  const status = completed ? 'Installation completed' : visited ? 'Visited' : open ? 'Not yet visited' : 'In preparation';
  const style = {
    left: `${x}px`,
    ['--accent' as string]: exhibition.palette.accent,
    ['--room' as string]: exhibition.palette.wall,
    ['--deep' as string]: exhibition.palette.deep,
  };
  const cover = exhibition.session?.coverImage;
  return (
    <div className={`entrance${near ? ' is-near' : ''}${open ? '' : ' entrance--closed'}`} style={style}>
      <div className="entrance__painting" aria-hidden="true">
        <span className="entrance__light" />
        <span className="entrance__frame">{cover ? <img src={cover} alt="" decoding="async" /> : <span className="entrance__empty" />}</span>
      </div>
      <span className="entrance__col entrance__col--left" aria-hidden="true" />
      <span className="entrance__col entrance__col--right" aria-hidden="true" />
      <span className="entrance__lintel" aria-hidden="true" />
      <p className="entrance__number" aria-hidden="true">{exhibition.number}</p>
      <span className="entrance__pool" aria-hidden="true" />
      <a className="entrance__door" href={hrefs.exhibition(exhibition.id)} onFocus={onFocus} onClick={onEnter} aria-describedby={`plaque-${exhibition.id}`}>
        <span className="entrance__opening" aria-hidden="true">
          <span className="proom">
            <span className="proom__face proom__back">
              {cover ? <span className="proom__painting"><img src={cover} alt="" decoding="async" /></span> : <span className="proom__painting proom__painting--empty" />}
            </span>
            <span className="proom__face proom__left">
              <span className="proom__frame" />
              <span className="proom__frame" />
            </span>
            <span className="proom__face proom__right">
              <span className="proom__frame" />
              <span className="proom__frame" />
            </span>
            <span className="proom__face proom__ceiling" />
            <span className="proom__face proom__floor" />
          </span>
          {!open && <span className="entrance__drape" />}
        </span>
        <span className="entrance__sign">
          <span className="visually-hidden">Exhibition {exhibition.number}: </span>
          {exhibition.title}
        </span>
      </a>
      <div className="entrance__plaque" id={`plaque-${exhibition.id}`}>
        <p className="entrance__eyebrow">Exhibition {exhibition.number}{exhibition.organisation ? ` · ${exhibition.organisation}` : ''}</p>
        <p className="entrance__title">{exhibition.title}</p>
        {exhibition.speakerNames.length > 0 && <p className="entrance__speakers">{exhibition.speakerNames.join(', ')}</p>}
        <p className="entrance__desc">{exhibition.teaser}</p>
        <dl className="entrance__facts">
          {open && (
            <>
              <div><dt>Time</dt><dd>About {exhibition.minutes} min</dd></div>
              <div><dt>Points</dt><dd>{exhibition.game ? `${earned} of ${exhibition.game.max}` : 'None'}</dd></div>
            </>
          )}
          <div><dt>Status</dt><dd>{status}</dd></div>
        </dl>
      </div>
    </div>
  );
}
