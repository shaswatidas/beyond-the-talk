import { useEffect, useRef } from 'react';
import type { Racer } from '../characters';
import { raceHero } from '../content';
import { clamp, easeOutCubic, lerp, pinProgress, range } from '../engine/math';
import { onFrame } from '../engine/scroll';
import { useReducedMotion } from '../engine/hooks';

/**
 * The Start Line. Six layers cut into a kart world, stacked and pinned; one scroll
 * range drives each at its own rate — ported from SELENE's Earthrise:
 *   0.00–0.18  a cloud of exhaust smoke clears off the lens
 *   0.04–0.50  the sun climbs out from behind the hills
 *   0.08–0.50  BEYOND THE TALK resolves between the hills and the arch
 *   0.28–0.58  the rainbow arch closes in overhead
 *   0.36–0.62  the kart and the checkered start line rise into frame
 *   0.70–1.00  everything tilts up and the tarmac swallows to the night circuit
 */

const STAGE_VH = 440;
type LayerName = 'sky' | 'sun' | 'hills' | 'arch' | 'kart' | 'ground';
const ORDER: LayerName[] = ['sky', 'sun', 'hills', 'arch', 'kart', 'ground'];
type Mote = { x: number; y: number; r: number; s: number; a: number };

export function StartLine({ racer }: { racer: Racer }) {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const veilRef = useRef<HTMLDivElement>(null);
  const smokeRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const lapRef = useRef<HTMLSpanElement>(null);
  const spdRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    const c = smokeRef.current!;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = smokeRef.current!;
    const ctx = canvas.getContext('2d')!;
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const motes: Mote[] = Array.from({ length: 130 }, () => ({ x: rand(), y: rand(), r: 0.6 + rand() * 2.2, s: 0.3 + rand(), a: 0.2 + rand() * 0.55 }));
    let lastP = -1;
    let lastTime = 0;

    const set = (name: LayerName, y: number, scale = 1, opacity = 1) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    return onFrame((time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const root = rootRef.current;
      if (!root) return;
      const { p, rect } = pinProgress(root);
      if (rect.bottom < 0) return;

      const veil = 1 - range(p, 0, 0.18);
      if (veil > 0.001) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#e9edf5';
        for (const m of motes) {
          if (!reducedRef.current) {
            m.x += 0.008 * m.s * dt;
            m.y -= 0.004 * m.s * dt;
            if (m.x > 1) m.x -= 1;
            if (m.y < 0) m.y += 1;
          }
          ctx.globalAlpha = m.a * veil;
          ctx.beginPath();
          ctx.arc(m.x * w, (m.y - p * 0.6) * h, m.r * (1 + p * 5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const exit = range(p, 0.7, 1);
      const settle = easeOutCubic(range(p, 0, 0.5));

      veilRef.current!.style.opacity = String(veil);
      veilRef.current!.style.transform = `translate3d(0, ${-range(p, 0, 0.18) * 24}vh, 0) scale(${1 + range(p, 0, 0.18) * 0.25})`;
      canvas.style.opacity = String(veil);

      set('sky', lerp(0, -6, p), lerp(1.14, 1, settle));
      const rise = easeOutCubic(range(p, 0.04, 0.5));
      set('sun', lerp(42, 0, rise) - exit * 12, lerp(0.9, 1, rise));
      set('hills', lerp(9, 0, settle) - exit * 26);
      const rim = easeOutCubic(range(p, 0.28, 0.58));
      set('arch', -exit * 40, lerp(1.5, 1, rim), rim);
      const up = easeOutCubic(range(p, 0.36, 0.62));
      set('kart', lerp(30, 0, up) - exit * 58, 1, clamp(up * 2));
      const ground = easeOutCubic(range(p, 0.34, 0.6));
      set('ground', lerp(36, 0, ground) - exit * 80);

      const tIn = easeOutCubic(range(p, 0.08, 0.24));
      const tOut = range(p, 0.42, 0.52);
      const title = titleRef.current!;
      title.style.opacity = String(tIn * (1 - tOut));
      title.style.letterSpacing = `${lerp(0.3, 0.02, tIn)}em`;
      title.style.transform = `translate3d(0, ${-p * 6}vh, 0)`;
      title.style.filter = tIn < 0.99 ? `blur(${(1 - tIn) * 10}px)` : '';

      hudRef.current!.style.opacity = String(range(p, 0.02, 0.1) * (1 - range(p, 0.62, 0.72)));
      const secs = Math.floor(p * 96);
      lapRef.current!.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      spdRef.current!.textContent = String(Math.round(rise * 180)).padStart(3, '0');
    });
  }, []);

  const layer = (name: LayerName) => (
    <div
      key={name}
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className="gp-layer"
    >
      <img src={`/race/${name}.svg`} alt="" aria-hidden="true" decoding="async" loading={name === 'sky' ? 'eager' : 'lazy'} />
      {name === 'ground' && <div className="gp-apron" />}
    </div>
  );

  return (
    <section id="top" ref={rootRef} aria-label="Start line" className="gp-hero" style={{ height: `${STAGE_VH}svh` }}>
      <div className="gp-hero__sticky">
        {ORDER.slice(0, 3).map(layer)}

        <div ref={titleRef} className="gp-title" style={{ opacity: 0 }}>
          <div className="gp-title__plate">
            <h1 className="chunk">{raceHero.title}</h1>
            <p className="kicker">{raceHero.kicker}</p>
            <p className="gp-title__start">▶ Push start · scroll</p>
          </div>
        </div>

        {ORDER.slice(3).map(layer)}

        {/* decorative sprites to fill the sky */}
        <div className="gp-props" aria-hidden="true">
          <ItemBox className="gp-prop gp-prop--a" accent={racer.accent} />
          <Coin className="gp-prop gp-prop--b" />
          <ItemBox className="gp-prop gp-prop--c" accent={racer.accent} />
          <Coin className="gp-prop gp-prop--d" />
          <Coin className="gp-prop gp-prop--e" />
        </div>

        <div ref={veilRef} aria-hidden="true" className="gp-veil">
          <div className="gp-veil__inner">
            <p className="mono" style={{ fontSize: '0.7rem' }}>{raceHero.kicker}</p>
            <p className="big">{raceHero.prompt}</p>
            <span aria-hidden="true" className="gp-bounce">↓</span>
          </div>
        </div>
        <canvas ref={smokeRef} aria-hidden="true" className="gp-layer" style={{ width: '100%', height: '100%' }} />

        <div ref={hudRef} aria-hidden="true" className="gp-hud" style={{ opacity: 0 }}>
          <div className="pos tl">
            <b><span ref={lapRef}>0:00</span></b>
            <div className="dim">Lap</div>
          </div>
          <div className="pos tr">
            <b><span ref={spdRef}>000</span></b>
            <div className="dim">km/h</div>
          </div>
          <div className="pos bl">{raceHero.line}</div>
          <div className="pos br">P1 <span className="gp-bounce" style={{ marginTop: 0 }}>↓</span></div>
        </div>
      </div>
    </section>
  );
}

/** An original glowing item cube (not a ? block) with a star. */
function ItemBox({ className, accent }: { className?: string; accent: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="7" fill={accent} stroke="#15151d" strokeWidth="3" />
      <rect x="6" y="6" width="36" height="12" rx="7" fill="#ffffff" opacity="0.35" />
      <path d="M24 15 l3 6.5 7 0.6 -5.2 4.7 1.6 7 -6.4 -3.7 -6.4 3.7 1.6 -7 -5.2 -4.7 7 -0.6 z" fill="#15151d" />
    </svg>
  );
}

/** A spinning gold coin. */
function Coin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#ffd23f" stroke="#15151d" strokeWidth="3" />
      <circle cx="20" cy="20" r="10" fill="none" stroke="#b8860b" strokeWidth="2" />
      <rect x="18" y="13" width="4" height="14" rx="1" fill="#b8860b" />
    </svg>
  );
}
