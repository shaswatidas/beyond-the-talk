import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { guides } from '../museum/guides';
import type { GuideId } from '../museum/state';

/**
 * An articulated guide figure.
 *
 * The rig is real: head, torso, two arms with shoulder, elbow and wrist pivots, two legs with hip, knee
 * and ankle pivots, and a coat hem that follows the legs. Every animation state below drives those joints.
 *
 * The ARTWORK is a placeholder. Each body part is drawn as a flat silhouette in the guide's palette,
 * in the manner of an architect's scale figure, until the commissioned hand-painted layers arrive.
 * To swap in final art, replace the contents of each <Part> with an <image> whose pivot sits at (0, 0),
 * following docs/guide artwork specification.md. Pivots, segment lengths and states stay the same.
 */

export type GuideState = 'idle' | 'walk' | 'point' | 'wave' | 'think' | 'celebrate' | 'read';

interface Props {
  guide: GuideId;
  state?: GuideState;
  /** Walk phase in radians, supplied by a scroll-driven parent. When absent, walking advances on its own. */
  phaseRef?: MutableRefObject<number>;
  facing?: 1 | -1;
  calm?: boolean;
  className?: string;
  /** Draw the floor contact shadow. */
  shadow?: boolean;
}

// Segment lengths, in drawing units. Hip pivot sits at (100, 222); the floor is at y = 417.
const THIGH = 95;
const SHIN = 90;
const UPPER_ARM = 68;
const FOREARM = 60;
const SHOULDER_Y = -112;

type Pose = {
  bob: number;
  torso: number;
  head: number;
  nearHip: number;
  nearKnee: number;
  nearAnkle: number;
  farHip: number;
  farKnee: number;
  farAnkle: number;
  nearShoulder: number;
  nearElbow: number;
  farShoulder: number;
  farElbow: number;
  hem: number;
  blink: number;
};

const keys: (keyof Pose)[] = [
  'bob', 'torso', 'head', 'nearHip', 'nearKnee', 'nearAnkle', 'farHip', 'farKnee', 'farAnkle',
  'nearShoulder', 'nearElbow', 'farShoulder', 'farElbow', 'hem', 'blink',
];

function targetPose(state: GuideState, t: number, phase: number, calm: boolean): Pose {
  const breathe = calm ? 0 : Math.sin(t * 1.6) * 0.6;
  const sway = calm ? 0 : Math.sin(t * 0.7);
  const blinkCycle = (t % 4.2) / 4.2;
  const blink = !calm && blinkCycle > 0.965 ? 0.1 : 1;
  const idle: Pose = {
    bob: breathe,
    torso: 0.6 * sway,
    head: 1.5 * Math.sin(t * 0.5),
    nearHip: -2,
    nearKnee: 3,
    nearAnkle: -1,
    farHip: 3,
    farKnee: 2,
    farAnkle: -4,
    nearShoulder: 4 + 1.2 * sway,
    nearElbow: -9,
    farShoulder: -3 - 1.2 * sway,
    farElbow: -11,
    hem: 0,
    blink,
  };
  switch (state) {
    case 'walk': {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const nearHip = -24 * s;
      const farHip = 24 * s;
      const nearKnee = 5 + 34 * Math.max(0, c);
      const farKnee = 5 + 34 * Math.max(0, -c);
      return {
        ...idle,
        bob: -3.2 * Math.cos(2 * phase),
        torso: 3,
        head: -2,
        nearHip,
        nearKnee,
        nearAnkle: -(nearHip + nearKnee) * 0.55,
        farHip,
        farKnee,
        farAnkle: -(farHip + farKnee) * 0.55,
        nearShoulder: 20 * s,
        nearElbow: -12 - 16 * Math.max(0, -s),
        farShoulder: -20 * s,
        farElbow: -12 - 16 * Math.max(0, s),
        hem: (nearHip + farHip) * 0.25 + 4 * s,
      };
    }
    case 'point':
      return { ...idle, torso: 2, head: 3, nearShoulder: -82, nearElbow: -6 };
    case 'wave':
      return { ...idle, head: -3, nearShoulder: -150, nearElbow: calm ? -20 : -18 + 24 * Math.sin(t * 7) };
    case 'think':
      return { ...idle, head: -6, nearShoulder: -30, nearElbow: -128, farShoulder: -8, farElbow: -70 };
    case 'read':
      return { ...idle, head: 12, torso: 2, nearShoulder: -22, nearElbow: -78, farShoulder: -14, farElbow: -84 };
    case 'celebrate':
      return {
        ...idle,
        bob: calm ? 0 : -1.5 - 1.5 * Math.sin(t * 5),
        head: -5,
        nearShoulder: -118,
        nearElbow: -34 + (calm ? 0 : 6 * Math.sin(t * 5)),
        farShoulder: -24,
        farElbow: -40,
      };
    default:
      return idle;
  }
}

function capsule(top: number, bottom: number, length: number): string {
  const a = top / 2;
  const b = bottom / 2;
  return `M ${-a} 0 A ${a} ${a} 0 0 1 ${a} 0 L ${b} ${length} A ${b} ${b} 0 0 1 ${-b} ${length} Z`;
}

const HEAD_PATH =
  'M -10 2 C -22 -10 -26 -40 -10 -54 C 2 -62 18 -58 22 -44 L 23 -36 L 28 -29 L 23 -27 L 24 -21 L 21 -18 L 21 -12 C 19 -6 12 -2 6 0 Z';

export function GuideFigure({ guide, state = 'idle', phaseRef, facing = 1, calm = false, className, shadow = true }: Props) {
  const c = guides[guide].colours;
  const refs = useRef<Record<string, SVGGElement | null>>({});
  const set = (name: string) => (el: SVGGElement | null) => {
    refs.current[name] = el;
  };
  const stateRef = useRef(state);
  stateRef.current = state;
  const calmRef = useRef(calm);
  calmRef.current = calm;

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let ownPhase = 0;
    const current = targetPose(stateRef.current, 0, 0, calmRef.current);
    const r = refs.current;
    const apply = (pose: Pose) => {
      r.root?.setAttribute('transform', `translate(100 ${222 + pose.bob})`);
      r.torso?.setAttribute('transform', `rotate(${pose.torso})`);
      r.head?.setAttribute('transform', `translate(2 -124) rotate(${pose.head})`);
      r.eye?.setAttribute('transform', `translate(15 -37) scale(1 ${pose.blink})`);
      r.nearShoulder?.setAttribute('transform', `translate(4 ${SHOULDER_Y}) rotate(${pose.nearShoulder})`);
      r.nearElbow?.setAttribute('transform', `translate(0 ${UPPER_ARM}) rotate(${pose.nearElbow})`);
      r.farShoulder?.setAttribute('transform', `translate(-2 ${SHOULDER_Y + 2}) rotate(${pose.farShoulder})`);
      r.farElbow?.setAttribute('transform', `translate(0 ${UPPER_ARM}) rotate(${pose.farElbow})`);
      r.nearHip?.setAttribute('transform', `translate(3 0) rotate(${pose.nearHip})`);
      r.nearKnee?.setAttribute('transform', `translate(0 ${THIGH}) rotate(${pose.nearKnee})`);
      r.nearAnkle?.setAttribute('transform', `translate(0 ${SHIN}) rotate(${pose.nearAnkle})`);
      r.farHip?.setAttribute('transform', `translate(-3 0) rotate(${pose.farHip})`);
      r.farKnee?.setAttribute('transform', `translate(0 ${THIGH}) rotate(${pose.farKnee})`);
      r.farAnkle?.setAttribute('transform', `translate(0 ${SHIN}) rotate(${pose.farAnkle})`);
      r.hem?.setAttribute('transform', `rotate(${pose.hem})`);
      r.shadow?.setAttribute('transform', `translate(100 418) scale(${1 + pose.bob * 0.015} 1)`);
    };
    apply(current);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stateRef.current;
      if (st === 'walk' && !phaseRef) ownPhase += dt * 6.5;
      const phase = phaseRef ? phaseRef.current : ownPhase;
      const target = targetPose(st, now / 1000, phase, calmRef.current);
      const rate = st === 'walk' ? 22 : 9;
      const k = calmRef.current ? 1 : 1 - Math.exp(-dt * rate);
      for (const key of keys) current[key] += (target[key] - current[key]) * (key === 'blink' ? 1 : k);
      apply(current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phaseRef]);

  const leg = (side: 'near' | 'far') => (
    <g ref={set(`${side}Hip`)}>
      <path d={capsule(guide === 'iris' ? 30 : 27, guide === 'iris' ? 25 : 22, THIGH + 4)} fill={c.trousers} />
      <g ref={set(`${side}Knee`)}>
        <path d={capsule(guide === 'iris' ? 25 : 21, guide === 'iris' ? 27 : 17, SHIN + 2)} fill={c.trousers} />
        <g ref={set(`${side}Ankle`)}>
          <path
            d={guide === 'august' ? 'M -11 -4 L 12 -4 C 24 -3 32 2 33 9 L -12 9 Z' : 'M -10 -4 L 10 -4 C 22 -2 30 3 31 8 L -11 8 Z'}
            fill={guide === 'august' ? '#6B5A45' : '#1E1B19'}
          />
        </g>
      </g>
    </g>
  );

  const sleeve = c.coat;
  const arm = (side: 'near' | 'far') => (
    <g ref={set(`${side}Shoulder`)}>
      <path d={capsule(guide === 'cleo' ? 24 : 20, 17, UPPER_ARM + 3)} fill={sleeve} />
      <g ref={set(`${side}Elbow`)}>
        <path d={capsule(17, 14, FOREARM)} fill={sleeve} />
        <path d={capsule(11, 9, 20)} transform={`translate(0 ${FOREARM - 2})`} fill={c.skin} />
        {side === 'near' && (state === 'read' || state === 'think') && (
          <g transform={`translate(4 ${FOREARM + 10}) rotate(${state === 'read' ? 80 : 0})`}>
            <rect x={-4} y={-16} width={guide === 'cleo' ? 34 : 26} height={guide === 'cleo' ? 26 : 32} rx={2} fill={guide === 'iris' ? '#3A1E24' : guide === 'august' ? '#8A7A5C' : '#E8E1D2'} />
          </g>
        )}
      </g>
    </g>
  );

  const torsoShape =
    guide === 'cleo'
      ? 'M -21 0 L -25 -106 C -24 -118 -8 -122 6 -121 C 22 -120 28 -112 27 -98 L 22 -40 L 21 0 Z'
      : 'M -17 0 L -20 -108 C -19 -118 -6 -121 6 -120 C 18 -118 22 -108 21 -94 L 15 -40 L 17 0 Z';

  return (
    <svg className={className} viewBox="0 0 200 430" aria-hidden="true" focusable="false" overflow="visible">
      {shadow && (
        <g ref={set('shadow')}>
          <ellipse cx={0} cy={0} rx={52} ry={7} fill="#262724" opacity={0.22} />
        </g>
      )}
      <g transform={facing === -1 ? 'translate(200 0) scale(-1 1)' : undefined}>
        <g ref={set('root')}>
          <g className="rig-far">
            {leg('far')}
          </g>
          {leg('near')}
          <g ref={set('torso')}>
            <g className="rig-far">{arm('far')}</g>
            {guide === 'august' && <rect x={-34} y={-14} width={22} height={30} rx={4} fill="#B9A47F" />}
            <path d={torsoShape} fill={c.under} />
            <path d="M -6 -128 L 8 -128 L 9 -112 L -5 -112 Z" fill={c.skin} />
            {/* Outer garment: coat, jacket or blazer, with its hem following the legs. */}
            <path
              d={guide === 'cleo' ? 'M -25 -104 C -24 -118 -8 -122 2 -121 L 4 -96 L 14 -60 L 26 -86 C 28 -100 26 -112 18 -118 L 28 -100 L 25 0 L -23 0 Z' : 'M -20 -106 C -19 -118 -6 -121 0 -120 L 2 -98 L 12 -64 L 20 -92 C 22 -104 20 -114 12 -118 L 22 -96 L 18 0 L -19 0 Z'}
              fill={c.coat}
            />
            <g ref={set('hem')}>
              {guide === 'iris' && <path d="M -20 -2 L 19 -2 L 28 96 L -26 96 Z" fill={c.coat} />}
              {guide === 'august' && <path d="M -19 -2 L 18 -2 L 21 14 L -21 14 Z" fill={c.coat} />}
              {guide === 'cleo' && <path d="M -23 -2 L 25 -2 L 29 40 L -26 40 Z" fill={c.coat} />}
            </g>
            {guide === 'august' && <path d="M 12 -114 L -26 -6" stroke="#8C7550" strokeWidth={4} strokeLinecap="round" />}
            <g ref={set('head')}>
              <path d={HEAD_PATH} fill={c.skin} />
              <ellipse cx={-2} cy={-30} rx={4} ry={6} fill={c.skin} stroke="#00000022" />
              <g ref={set('eye')}>
                <ellipse cx={0} cy={0} rx={1.8} ry={2.2} fill="#1B1412" />
              </g>
              {guide === 'iris' && (
                <>
                  <path d="M -16 -50 C -10 -64 14 -64 22 -46 C 12 -52 -2 -50 -8 -40 L -14 -26 C -22 -30 -22 -44 -16 -50 Z" fill={c.hair} />
                  <circle cx={-20} cy={-50} r={9} fill={c.hair} />
                  <circle cx={16} cy={-37} r={5} fill="none" stroke="#2A1E1A" strokeWidth={1.6} />
                  <path d="M 11 -38 L -2 -36" stroke="#2A1E1A" strokeWidth={1.4} />
                </>
              )}
              {guide === 'august' && (
                <path d="M -20 -20 C -28 -40 -20 -60 0 -62 L 6 -68 L 10 -60 L 18 -64 L 18 -56 L 26 -54 C 24 -48 20 -46 16 -46 C 8 -50 -2 -46 -6 -36 L -10 -20 Z" fill={c.hair} />
              )}
              {guide === 'cleo' && (
                <path d="M -24 -8 C -30 -36 -24 -62 2 -62 C 18 -62 26 -52 24 -42 L 10 -46 C 4 -42 0 -38 -2 -30 L -4 -8 Z" fill={c.hair} />
              )}
            </g>
            {arm('near')}
          </g>
        </g>
      </g>
    </svg>
  );
}
