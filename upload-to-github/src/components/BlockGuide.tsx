import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { GuideId } from '../museum/state';

export type GuideState = 'idle' | 'walk' | 'point' | 'wave' | 'think' | 'celebrate' | 'read';

/**
 * A full-body, three-dimensional guide built from solid blocks (CSS 3D). Each block is a real cuboid with six
 * faces, so the figure can turn, walk and gesture in depth. Limbs are jointed at the shoulder, elbow, hip and
 * knee. Each guide is dressed in their own theme so they can be told apart at a glance.
 */

interface CubProps {
  w: number;
  h: number;
  d: number;
  color: string;
  x?: number;
  y?: number;
  z?: number;
  radius?: number;
  front?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** A cuboid whose top-left-front corner sits at (x, y) and whose depth is centred on z. */
function Cub({ w, h, d, color, x = 0, y = 0, z = 0, radius = 3, front, className = '', children }: CubProps) {
  const style = {
    width: w,
    height: h,
    left: x,
    top: y,
    transform: z ? `translateZ(${z}px)` : undefined,
    ['--w' as string]: `${w}px`,
    ['--h' as string]: `${h}px`,
    ['--d' as string]: `${d}px`,
    ['--c' as string]: color,
    ['--r' as string]: `${radius}px`,
  } as CSSProperties;
  return (
    <span className={`cub ${className}`} style={style}>
      <i className="cub__f cub__front">{front}</i>
      <i className="cub__f cub__back" />
      <i className="cub__f cub__left" />
      <i className="cub__f cub__right" />
      <i className="cub__f cub__top" />
      <i className="cub__f cub__bottom" />
      {children}
    </span>
  );
}

function Joint({ x, y, className = '', children }: { x: number; y: number; className?: string; children?: ReactNode }) {
  return (
    <span className={`bgj ${className}`} style={{ left: x, top: y }}>
      {children}
    </span>
  );
}

interface Look {
  skin: string;
  hair: string;
  top: string;
  under: string;
  trousers: string;
  shoes: string;
}

const looks: Record<GuideId, Look> = {
  iris: { skin: '#E6BE9F', hair: '#C2C2BA', top: '#792F3D', under: '#EFE6D6', trousers: '#2E2C2A', shoes: '#3b2a22' },
  august: { skin: '#D9A07A', hair: '#3A2616', top: '#5E6A3C', under: '#F4EFE4', trousers: '#8E7A55', shoes: '#4a3524' },
  cleo: { skin: '#A9714F', hair: '#14110F', top: '#1E1E1F', under: '#4A4B4D', trousers: '#232324', shoes: '#111111' },
};

function Face({ guide }: { guide: GuideId }) {
  return (
    <>
      <b className="bgx bgx--eye" style={{ left: 11 }} />
      <b className="bgx bgx--eye" style={{ right: 11 }} />
      <b className="bgx bgx--brow" style={{ left: 9 }} />
      <b className="bgx bgx--brow" style={{ right: 9 }} />
      {guide === 'iris' && (
        <>
          <b className="bgx bgx--lens" style={{ left: 6 }} />
          <b className="bgx bgx--lens" style={{ right: 6 }} />
          <b className="bgx bgx--bridge" />
        </>
      )}
      {guide === 'august' && <b className="bgx bgx--beard" />}
      <b className={`bgx bgx--mouth${guide === 'august' ? ' bgx--grin' : ''}`} />
    </>
  );
}

function Hair({ guide, c }: { guide: GuideId; c: string }) {
  if (guide === 'iris') {
    return (
      <>
        <Cub w={58} h={14} d={56} color={c} x={-29} y={-6} z={0} />
        <Cub w={58} h={36} d={14} color={c} x={-29} y={-2} z={-31} />
        <Cub w={8} h={24} d={44} color={c} x={-34} y={0} z={-3} />
        <Cub w={8} h={24} d={44} color={c} x={26} y={0} z={-3} />
        <Cub w={22} h={22} d={22} color={c} x={-11} y={-18} z={-26} radius={9} />
      </>
    );
  }
  if (guide === 'august') {
    return (
      <>
        <Cub w={58} h={20} d={56} color={c} x={-29} y={-10} z={0} />
        {[-20, -4, 12].map((bx, i) => (
          <Cub key={bx} w={16} h={14} d={16} color={c} x={bx} y={-22 + (i === 1 ? -2 : 0)} z={i === 1 ? 6 : -4} radius={7} />
        ))}
        <Cub w={58} h={34} d={12} color={c} x={-29} y={-4} z={-30} />
        <Cub w={8} h={20} d={44} color={c} x={-34} y={0} z={-3} />
        <Cub w={8} h={20} d={44} color={c} x={26} y={0} z={-3} />
      </>
    );
  }
  return (
    <>
      <Cub w={60} h={16} d={58} color={c} x={-30} y={-8} z={0} />
      <Cub w={62} h={56} d={14} color={c} x={-31} y={-2} z={-31} />
      <Cub w={10} h={52} d={48} color={c} x={-36} y={0} z={-4} />
      <Cub w={10} h={52} d={48} color={c} x={26} y={0} z={-4} />
      <Cub w={56} h={14} d={8} color={c} x={-28} y={-2} z={26} />
    </>
  );
}

function TorsoFront({ guide, look }: { guide: GuideId; look: Look }) {
  if (guide === 'iris') {
    return (
      <>
        <b className="bgx bgx--blouse" style={{ background: look.under }} />
        <b className="bgx bgx--lapel bgx--lapel-l" />
        <b className="bgx bgx--lapel bgx--lapel-r" />
        <b className="bgx bgx--button" style={{ top: 30 }} />
        <b className="bgx bgx--button" style={{ top: 48 }} />
      </>
    );
  }
  if (guide === 'august') {
    return (
      <>
        <b className="bgx bgx--henley" style={{ background: look.under }} />
        <b className="bgx bgx--strap" />
        <b className="bgx bgx--pocket" />
      </>
    );
  }
  return (
    <>
      <b className="bgx bgx--blazer-v" style={{ background: look.under }} />
      <b className="bgx bgx--lapel bgx--lapel-l" />
      <b className="bgx bgx--lapel bgx--lapel-r" />
      <b className="bgx bgx--pin" />
    </>
  );
}

function Arm({ side, look, guide }: { side: 'sl' | 'sr'; look: Look; guide: GuideId }) {
  const x = side === 'sl' ? -47 : 47;
  const holds = side === 'sr';
  return (
    <Joint x={x} y={66} className={`bga bga--${side}`}>
      <Cub w={22} h={42} d={24} color={look.top} x={-11} y={0} />
      <Joint x={0} y={40} className="bga__elbow">
        <Cub w={20} h={38} d={22} color={look.top} x={-10} y={0} />
        <Cub w={18} h={16} d={18} color={look.skin} x={-9} y={36} />
        {holds && guide === 'iris' && <Cub className="bgp" w={28} h={38} d={8} color="#7a4a2a" x={-14} y={22} z={12} radius={2} />}
        {holds && guide === 'cleo' && <Cub className="bgp" w={5} h={40} d={5} color="#F2B01E" x={-3} y={22} z={12} radius={1} />}
      </Joint>
    </Joint>
  );
}

function Leg({ side, look }: { side: 'a' | 'b'; look: Look }) {
  const x = side === 'a' ? 73 : 107;
  return (
    <Joint x={x} y={146} className={`bgl bgl--${side}`}>
      <Cub w={30} h={50} d={32} color={look.trousers} x={-15} y={0} />
      <Joint x={0} y={48} className="bgl__knee">
        <Cub w={28} h={50} d={30} color={look.trousers} x={-14} y={0} />
        <Cub w={30} h={14} d={42} color={look.shoes} x={-15} y={48} z={5} radius={4} />
      </Joint>
    </Joint>
  );
}

interface Props {
  guide: GuideId;
  state?: GuideState;
  /** Direction of travel while walking: 1 to the right, -1 to the left. */
  facing?: 1 | -1;
  calm?: boolean;
  className?: string;
  shadow?: boolean;
  /** Rendered height in pixels. */
  height?: number;
}

export function BlockGuide({ guide, state = 'idle', facing = 1, calm = false, className = '', shadow = true, height = 270 }: Props) {
  const look = looks[guide];
  const ref = useRef<HTMLSpanElement>(null);
  const s = height / 270;
  const walking = state === 'walk';

  // While standing, the figure turns a little toward the cursor.
  useEffect(() => {
    if (calm) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      const el = ref.current;
      if (!el || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = el.getBoundingClientRect();
        const px = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45)));
        el.style.setProperty('--look', px.toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [calm]);

  const yaw = walking ? (facing === 1 ? 72 : -72) : 18;
  const style = { width: 180 * s, height: 270 * s, ['--yaw' as string]: `${yaw}deg` } as CSSProperties;

  return (
    <span ref={ref} className={`bgw bg--${state}${calm ? ' bg--calm' : ''} ${className}`} style={style} role="img" aria-label={`${guide} the guide`}>
      <span className="bg" style={{ transform: `scale(${s})` }}>
        {shadow && <span className="bg__shadow" />}
        <span className="bg__turn">
          <span className="bg__bob">
            <Leg side="a" look={look} />
            <Leg side="b" look={look} />
            <Joint x={90} y={0} className="bg__upper">
              <Cub w={74} h={88} d={40} color={look.top} x={-37} y={58} front={<TorsoFront guide={guide} look={look} />} />
              {guide === 'cleo' && <Cub w={34} h={14} d={30} color={look.under} x={-17} y={48} radius={6} />}
              {guide === 'august' && <Cub className="bgp" w={34} h={30} d={14} color="#7A5A34" x={-62} y={112} z={10} radius={3} />}
              <Arm side="sl" look={look} guide={guide} />
              <Arm side="sr" look={look} guide={guide} />
              <Joint x={0} y={56} className="bg__head">
                <Cub w={52} h={52} d={48} color={look.skin} x={-26} y={-52} front={<Face guide={guide} />} radius={7} />
                <span className="bg__hair">
                  <Joint x={0} y={-52}>
                    <Hair guide={guide} c={look.hair} />
                  </Joint>
                </span>
              </Joint>
            </Joint>
          </span>
        </span>
      </span>
    </span>
  );
}
