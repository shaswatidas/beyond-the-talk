import { useEffect, useRef } from 'react';
import { useMuseum } from '../museum/MuseumProvider';
import { guides } from '../museum/guides';
import type { GuideId } from '../museum/state';
import type { GuideState } from './GuideFigure';

/**
 * The guide as a realistic portrait, in an arched gilt frame. It shows the standing photograph, and
 * the greeting photograph while the guide is waving, pointing or celebrating.
 */
export function GuidePhoto({
  guide,
  state = 'idle',
  className = '',
  variant = 'frame',
}: {
  guide: GuideId;
  state?: GuideState;
  className?: string;
  /** `frame`: an arched gilt portrait. `stand`: a free-standing figure with depth that turns toward the cursor. */
  variant?: 'frame' | 'stand';
}) {
  const g = guides[guide];
  const { calm } = useMuseum();
  const ref = useRef<HTMLSpanElement>(null);
  const greeting = state === 'wave' || state === 'celebrate' || state === 'point';

  // The standing figure turns a few degrees toward the cursor, like a person glancing across the room.
  useEffect(() => {
    if (variant !== 'stand' || calm) return;
    let frame = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (event: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5)));
      ty = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 3)) / (window.innerHeight * 0.5)));
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          el.style.setProperty('--px', tx.toFixed(3));
          el.style.setProperty('--py', ty.toFixed(3));
        });
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [variant, calm]);

  const src = `/museum/guides/${guide}${variant === 'stand' && greeting ? '-wave' : ''}.webp`;
  if (variant === 'stand') {
    return (
      <span ref={ref} className={`gstand ${className}`}>
        <span className="gstand__floor" aria-hidden="true" />
        <span className="gstand__body">
          <img className="gstand__shadow" src={src} alt="" aria-hidden="true" />
          <img className="gstand__img" src={src} alt="" decoding="async" />
        </span>
      </span>
    );
  }
  return (
    <span
      className={`gphoto${greeting ? ' is-greeting' : ''} ${className}`}
      style={{ ['--ground' as string]: g.colours.ground, ['--ground-deep' as string]: g.colours.groundDeep }}
    >
      <img className="gphoto__img gphoto__img--still" src={`/museum/guides/${guide}-portrait.webp`} alt="" decoding="async" />
      <img className="gphoto__img gphoto__img--wave" src={`/museum/guides/${guide}-portrait-wave.webp`} alt="" decoding="async" />
    </span>
  );
}
