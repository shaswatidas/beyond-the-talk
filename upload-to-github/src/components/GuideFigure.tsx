import type { CSSProperties } from 'react';
import { guides } from '../museum/guides';
import type { GuideId } from '../museum/state';

export type GuideState = 'idle' | 'walk' | 'point' | 'wave' | 'think' | 'celebrate' | 'read';

type Pose = 'still' | 'wave' | 'walk';

const poseFor = (state: GuideState): Pose =>
  state === 'walk' ? 'walk' : state === 'wave' || state === 'point' || state === 'celebrate' ? 'wave' : 'still';

const srcFor = (guide: GuideId, pose: Pose) => `/museum/guides/${guide}${pose === 'still' ? '' : `-${pose}`}.webp`;

/**
 * The guide as a full-body illustrated character. Three drawn poses (standing, waving, walking) are
 * stacked and cross-faded, and CSS gives each state its motion: a stepping bob while walking, a small
 * sway while greeting, a hop to celebrate and slow breathing at rest. The walking pose is drawn facing
 * right and mirrored for leftward travel.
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
  const pose = poseFor(state);
  const style = { width: Math.round(height * (2 / 3)), height } as CSSProperties;
  const left = state === 'walk' && facing === -1;
  return (
    <span
      className={`tg tg--${state}${left ? ' tg--left' : ''}${calm ? ' tg--calm' : ''} ${className}`}
      style={style}
      role="img"
      aria-label={`${guides[guide].name}, your guide`}
    >
      {shadow && <span className="tg__shadow" aria-hidden="true" />}
      <span className="tg__flip">
        <span className="tg__body">
          {(['still', 'wave', 'walk'] as Pose[]).map((p) => (
            <img key={p} className={`tg__img${p === pose ? ' is-on' : ''}`} src={srcFor(guide, p)} alt="" draggable={false} decoding="async" />
          ))}
        </span>
      </span>
    </span>
  );
}
