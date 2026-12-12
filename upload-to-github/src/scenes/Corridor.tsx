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
/** Painted artwork hung in the frame beside each doorway, made from the same scenes as the exhibition rooms. */
const CORRIDOR_PAINTINGS: Record<string, string> = {
  launchlab: '/museum/plates/corridor-launchlab.jpg',
  'ai-marketing-team': '/museum/plates/corridor-marketing.jpg',
  'linkedin-influence': '/museum/plates/corridor-linkedin.jpg',
};
const BAY = 1600; // each photographed bay is 16:9, shown 900 units tall
const END_W = 1800; // the end wall photograph is 2:1
const STEP = BAY - 220; // neighbouring photographs overlap and cross-fade by 220 units
const GUIDE_SCREEN = 0.3;

/** Where things sit inside each photograph, as fractions of its width and height. Tuned to the images in public/museum. */
export const PHOTO = {
  doorArch: { x: 0.355, y: 0.22, w: 0.29, h: 0.58 },
  frameCanvas: { x: 0.427, y: 0.318, w: 0.148, h: 0.362 },
  floorY: 0.93,
  endArches: [
    { x: 0.075, y: 0.3, w: 0.105, h: 0.38 },
    { x: 0.815, y: 0.3, w: 0.11, h: 0.38 },
  ],
  /** The seven frames on the end wall, each hung with a painting from one of the two sessions. Fractions of the photograph. */
  endFrames: [
    { src: 'launchlab-right', x: 0.2405, y: 0.386, w: 0.0365, h: 0.094 },
    { src: 'launchlab-centre', x: 0.2345, y: 0.522, w: 0.0485, h: 0.082 },
    { src: 'launchlab-left', x: 0.3135, y: 0.424, w: 0.066, h: 0.134 },
    { src: 'marketing-centre', x: 0.4435, y: 0.376, w: 0.115, h: 0.192 },
    { src: 'marketing-left', x: 0.6215, y: 0.424, w: 0.065, h: 0.134 },
    { src: 'corridor-marketing', x: 0.7235, y: 0.386, w: 0.0355, h: 0.094 },
    { src: 'marketing-right', x: 0.7185, y: 0.522, w: 0.0485, h: 0.082 },
  ],
};

// Layout: an introduction bay, then for each exhibition its doorway and a bay hung with its image, then the end wall.
const doorX = (index: number) => STEP + index * 2 * STEP;
const pictureX = (index: number) => doorX(index) + STEP;
const END_X = STEP * (1 + 2 * exhibitions.length);
const WORLD_W = END_X + END_W;

const rect = (r: { x: number; y: number; w: number; h: number }, width: number) => ({
  left: `${r.x * width}px`,
  top: `${r.y * WORLD_H}px`,
  width: `${r.w * width}px`,
  height: `${r.h * WORLD_H}px`,
});

export function Corridor() {
  const { state, dispatch, calm } = useMuseum();
  const { speak, line } = useGuideVoice();
  const sectionRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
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
  // Once the camera reaches the end wall, the guide keeps walking right until it stands at the Curator's Studio arch.
  const studioCentre = END_X + (PHOTO.endArches[1].x + PHOTO.endArches[1].w / 2) * END_W;
  const extra = Math.max(0, studioCentre - (WORLD_W - size.vw / size.s) - (size.vw / size.s) * GUIDE_SCREEN);
  const [guideOff, setGuideOff] = useState(0);
  const [atEnd, setAtEnd] = useState<'collection' | 'studio' | null>(null);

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
    let lastOff = -1;
    let endNow: 'collection' | 'studio' | null = null;
    let lastMove = 0;
    let moving = false;
    let facing: 1 | -1 = 1;
    let nearIndex: number | null = null;
    const tick = (now: number) => {
      const section = sectionRef.current;
      if (section) {
        const local = window.scrollY - section.offsetTop;
        const travel = Math.min(distance + extra * size.s, Math.max(0, local));
        const cam = Math.min(distance, travel) / size.s;
        const off = Math.max(0, travel - distance) / size.s;
        if (off !== lastOff) {
          lastOff = off;
          setGuideOff(off);
        }
        const total = cam + off;
        if (lastCam < 0) lastCam = total;
        const delta = total - lastCam;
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
        lastCam = total;
        wallRef.current?.style.setProperty('transform', `translate3d(${-cam}px,0,0)`);
        const guideX = cam + (size.vw / size.s) * GUIDE_SCREEN + off;
        const archAt = (i: number) => END_X + (PHOTO.endArches[i].x + PHOTO.endArches[i].w / 2) * END_W;
        const nowEnd = Math.abs(guideX - archAt(0)) < 230 ? 'collection' : Math.abs(guideX - archAt(1)) < 230 ? 'studio' : null;
        if (nowEnd !== endNow) {
          endNow = nowEnd;
          setAtEnd(nowEnd);
        }
        let found: number | null = null;
        exhibitions.forEach((_, index) => {
          const dx = doorX(index) + BAY / 2 - guideX;
          if (dx > -420 && dx < 520) found = index;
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
  }, [distance, extra, size.s, size.vw]);

  // Arrow keys (and W A S D) walk the guide forward and back along the corridor.
  useEffect(() => {
    const held = new Set<string>();
    let frame = 0;
    let last = 0;
    const forward = new Set(['ArrowUp', 'ArrowRight', 'w', 'd']);
    const backward = new Set(['ArrowDown', 'ArrowLeft', 's', 'a']);
    const inCorridor = () => {
      const section = sectionRef.current;
      if (!section) return false;
      return window.scrollY < section.offsetTop + section.offsetHeight - window.innerHeight + 4;
    };
    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      let dir = 0;
      held.forEach((k) => {
        if (forward.has(k)) dir += 1;
        if (backward.has(k)) dir -= 1;
      });
      if (dir !== 0) window.scrollBy(0, dir * dt * 0.62);
      frame = held.size ? requestAnimationFrame(step) : 0;
    };
    const textEntry = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    const onDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || textEntry(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (!forward.has(key) && !backward.has(key)) return;
      if (!inCorridor()) return;
      event.preventDefault();
      held.add(key);
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const onUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      held.delete(key);
    };
    const onBlur = () => held.clear();
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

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
    const cam = doorX(index) + BAY / 2 - (size.vw / size.s) * 0.5;
    window.scrollTo({ top: section.offsetTop + Math.max(0, cam * size.s), behavior: calm ? 'auto' : 'smooth' });
  };

  const guideState: GuideState = walk.moving && !calm ? 'walk' : near !== null ? 'point' : 'idle';
  const nearExhibition = near !== null ? exhibitions[near] : null;
  const flipBubble = (size.vw / size.s) * GUIDE_SCREEN + guideOff > (size.vw / size.s) * 0.6;
  const bubbleText =
    atEnd === 'collection'
      ? 'This is Your Collection, where the artefacts you earn are kept. Click the archway to go in.'
      : atEnd === 'studio'
        ? "This is the Curator's Studio, where the museum began on Shaswati's desk. Click the archway to go in."
        : nearExhibition && nearExhibition.status === 'open'
          ? 'Click the archway to enter the gallery.'
          : null;

  return (
    <main id="main" className="gallery-page">
      <h1 className="visually-hidden">Gallery I: the guest lecture exhibitions</h1>
      <section ref={sectionRef} className="corridor" style={{ height: `${distance + extra * size.s + size.vh}px` }} aria-label="Gallery corridor. Scroll to walk; use Tab to move between entrances.">
        <div className="corridor__stage">
          <div className="corridor__world" style={{ width: `${WORLD_W}px`, height: `${WORLD_H}px`, transform: `scale(${size.s})` }}>
            <div className="corridor__wall" ref={wallRef}>
              <div className="bay" style={{ left: 0 }}>
                <img className="bay__photo" src="/museum/corridor-frame.jpg" alt="" decoding="async" />
                <div className="bay__canvas wall-text" style={rect(PHOTO.frameCanvas, BAY)}>
                  <p className="wall-text__eyebrow">Gallery I · Guest Lectures</p>
                  <p className="wall-text__title">
                    Voices from <em>the room</em>
                  </p>
                  <span className="wall-text__rule" aria-hidden="true"><i /></span>
                  <p className="wall-text__body">
                    Every guest left something behind. Walk the hall, step through an archway and find what stayed.
                  </p>
                  <ol className="wall-text__rooms" aria-label="The rooms in this gallery">
                    {exhibitions
                      .filter((item) => item.status === 'open' && item.session)
                      .map((item) => (
                        <li key={item.id}>
                          <b>{item.number}</b>
                          <span>{item.session?.navLabel ?? item.title}</span>
                          <em>
                            {item.session?.date
                              ? new Date(`${item.session.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                              : ''}
                          </em>
                        </li>
                      ))}
                  </ol>
                </div>
              </div>

              {exhibitions.map((exhibition, index) => (
                <Entrance
                  key={exhibition.id}
                  exhibition={exhibition}
                  index={index}
                  near={near === index}
                  visited={state.visited.includes(exhibition.id)}
                  completed={state.completed.includes(exhibition.id)}
                  earned={state.highScores[exhibition.id] ?? 0}
                  onFocus={() => focusDoor(index)}
                  onEnter={remember}
                />
              ))}

              <div className="bay bay--end" style={{ left: `${END_X}px`, width: `${END_W}px` }}>
                <img className="bay__photo" src="/museum/corridor-end.jpg" alt="" decoding="async" />
                <a className="end-door" style={rect(PHOTO.endArches[0], END_W)} href={hrefs.collection} onClick={remember}>
                  <span className="end-door__label">Your Collection</span>
                </a>
                <a className="end-door" style={rect(PHOTO.endArches[1], END_W)} href={hrefs.studio} onClick={remember}>
                  <span className="end-door__label">The Curator&apos;s Studio</span>
                </a>
                {PHOTO.endFrames.map((frame) => (
                  <div key={frame.src} className="bay__canvas bay__painting" style={rect(frame, END_W)} aria-hidden="true">
                    <img src={`/museum/plates/${frame.src}.jpg`} alt="" decoding="async" />
                  </div>
                ))}
              </div>
            </div>

            {guide && state.prefs.guideVisible && (
              <div className="corridor__guide" style={{ left: `${(size.vw / size.s) * GUIDE_SCREEN - 63 + guideOff}px`, top: `${PHOTO.floorY * WORLD_H - 186}px` }}>
                <GuideFigure guide={guide.id} state={guideState} facing={walk.facing} calm={calm} height={190} />
              </div>
            )}
            {guide && state.prefs.guideVisible && bubbleText && (
              <p
                className={`corridor__bubble${flipBubble ? ' corridor__bubble--left' : ''}`}
                role="status"
                style={{ left: `${(size.vw / size.s) * GUIDE_SCREEN + (flipBubble ? -70 : 70) + guideOff}px`, top: `${PHOTO.floorY * WORLD_H - 250}px` }}
              >
                <strong>{guide.name}</strong>
                {bubbleText}
              </p>
            )}
          </div>
          {nearExhibition && (
            <div className="nearby" aria-hidden="true">
              <span>{nearExhibition.number}</span> {nearExhibition.title}
            </div>
          )}
          {!line && <p className="corridor__scrollcue" aria-hidden="true">Scroll or use the arrow keys to walk · Tab to visit entrances</p>}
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
  index,
  near,
  visited,
  completed,
  earned,
  onFocus,
  onEnter,
}: {
  exhibition: Exhibition;
  index: number;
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
    ['--accent' as string]: exhibition.palette.accent,
    ['--room' as string]: exhibition.palette.wall,
    ['--deep' as string]: exhibition.palette.deep,
  };
  const cover = CORRIDOR_PAINTINGS[exhibition.id] ?? exhibition.session?.coverImage;
  return (
    <>
      <div className={`bay entrance${near ? ' is-near' : ''}${open ? '' : ' entrance--closed'}`} style={{ left: `${doorX(index)}px`, ...style }}>
        <img className="bay__photo" src="/museum/corridor-door.jpg" alt="" decoding="async" />
        <a
          className="entrance__door"
          style={rect(PHOTO.doorArch, BAY)}
          href={hrefs.exhibition(exhibition.id)}
          onFocus={onFocus}
          onClick={onEnter}
          aria-describedby={`plaque-${exhibition.id}`}
        >
          <span className="entrance__glow" aria-hidden="true" />
          {!open && <span className="entrance__rope" aria-hidden="true" />}
          <span className="entrance__sign">
            <span className="entrance__number">{exhibition.number}</span>
            <span className="entrance__name">
              <span className="visually-hidden">Exhibition {exhibition.number}: </span>
              {exhibition.title}
            </span>
          </span>
        </a>
        <div className="entrance__plaque" id={`plaque-${exhibition.id}`}>
          <p className="entrance__eyebrow">Exhibition {exhibition.number}{exhibition.organisation ? ` · ${exhibition.organisation}` : ''}</p>
          <p className="entrance__title">{exhibition.title}</p>
          {exhibition.speakerNames.length > 0 && <p className="entrance__speakers">{exhibition.speakerNames.join(', ')}</p>}
          <p className="entrance__desc">{exhibition.teaser}</p>
          <dl className="entrance__facts">
            {open && exhibition.session?.date && (
              <div><dt>Lecture</dt><dd>{new Date(`${exhibition.session.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
            )}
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
      <div className="bay" style={{ left: `${pictureX(index)}px` }} aria-hidden="true">
        <img className="bay__photo" src="/museum/corridor-frame.jpg" alt="" decoding="async" />
        <div className="bay__canvas bay__painting" style={rect(PHOTO.frameCanvas, BAY)}>
          {cover ? <img src={cover} alt="" decoding="async" /> : <span className="bay__blank">Exhibition {exhibition.number}<br />In preparation</span>}
        </div>
      </div>
    </>
  );
}
