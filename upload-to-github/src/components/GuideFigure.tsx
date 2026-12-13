import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { guides } from '../museum/guides';
import type { GuideId } from '../museum/state';

export type GuideState = 'idle' | 'walk' | 'point' | 'wave' | 'think' | 'celebrate' | 'read';

type Pose = 'still' | 'wave' | 'walk';

const poseFor = (state: GuideState): Pose =>
  state === 'walk' ? 'walk' : state === 'wave' || state === 'point' || state === 'celebrate' ? 'wave' : 'still';

/** Drawings in one step of each guide's walk sheet (contact, in-between, down, passing, up). */
const WALK_FRAMES: Record<GuideId, number> = { hazel: 5, asha: 16, ren: 5 };
/** Steps in one walk sheet: the posed sheets cover one step, the rigged sheet a full two-step stride. */
const WALK_CYCLE: Record<GuideId, number> = { hazel: 1, asha: 2, ren: 1 };

const TURN_MS = 260;

/**
 * The guide as a full-body illustrated character. Drawn poses are stacked and cross-faded:
 * standing, waving, and a walk sheet (the drawn poses of one step) that CSS plays as a
 * sprite sheet in time with a small bob. Walking frames are drawn facing right and mirrored for
 * leftward travel; when the direction changes the guide briefly turns through the front-facing pose.
 */
export function GuideFigure({
  guide,
  state = 'idle',
  facing = 1,
  calm = false,
  className = '',
  shadow = true,
  height = 270,
}: {
  guide: GuideId;
  state?: GuideState;
  /** Direction of travel while walking: 1 to the right, -1 to the left. */
  facing?: 1 | -1;
  calm?: boolean;
  className?: string;
  shadow?: boolean;
  /** Rendered height in pixels. */
  height?: number;
}) {
  const [shown, setShown] = useState(facing);
  const [turning, setTurning] = useState(false);
  const [loopReady, setLoopReady] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    if (facing === shown) return;
    if (calm) {
      setShown(facing);
      return;
    }
    setTurning(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setShown(facing);
      setTurning(false);
    }, TURN_MS);
  }, [facing, shown, calm]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    // Fetch and decode the walk sheet up front so the guide never blinks out when the first step starts.
    setLoopReady(false);
    const im = new Image();
    im.src = `/museum/guides/${guide}-walk-loop.webp`;
    const done = () => setLoopReady(true);
    if (im.decode) im.decode().then(done, done);
    else im.onload = done;
  }, [guide]);

  const wanted = poseFor(state);
  const pose: Pose = turning ? 'still' : wanted === 'walk' && !loopReady ? 'still' : wanted;
  const style = { ['--h' as string]: `${height}px`, ['--n' as string]: WALK_FRAMES[guide], ['--cyc' as string]: WALK_CYCLE[guide] } as CSSProperties;
  const left = pose === 'walk' && shown === -1;
  const src = (file: string) => `/museum/guides/${guide}${file ? `-${file}` : ''}.webp`;
  const img = (key: string, file: string, on: boolean, extra = '') => (
    <img key={key} className={`tg__img${on ? ' is-on' : ''}${extra}`} src={src(file)} alt="" draggable={false} decoding="async" />
  );

  return (
    <span
      className={`tg tg--${turning ? 'turn' : state}${left ? ' tg--left' : ''}${calm ? ' tg--calm' : ''} ${className}`}
      style={style}
      role="img"
      aria-label={`${guides[guide].name}, your guide`}
    >
      {shadow && <span className="tg__shadow" aria-hidden="true" />}
      <span className="tg__flip">
        <span className="tg__body">
          {img('still', '', pose === 'still')}
          {img('wave', 'wave', pose === 'wave')}
          <span className={`tg__walk${pose === 'walk' ? ' is-on' : ''}`}>
            <img className="tg__sprite" src={src('walk-loop')} alt="" draggable={false} decoding="async" />
          </span>
        </span>
      </span>
    </span>
  );
}
