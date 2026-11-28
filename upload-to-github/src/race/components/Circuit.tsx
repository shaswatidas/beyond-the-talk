import { useEffect, useRef, useState } from 'react';
import type { Racer } from '../characters';
import { sortedSessions } from '../../content/sessions';
import { hrefs } from '../../lib/router';
import { raceCircuit } from '../content';
import { clamp, easeOutCubic, pinProgress, range } from '../engine/math';
import { onFrame } from '../engine/scroll';

/**
 * The circuit, drawn as you scroll. The section pins while the legs of the track
 * ink themselves one after another, a kart riding the leg being drawn; the distance
 * ticks up during the race. Ported from SELENE's Trajectory, re-skinned as a track.
 * Checkpoints are the sessions and click through to their pages. Geometry is fixed
 * for the current two sessions + a finish (extend NODES/LEGS to add a checkpoint).
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;
const DISTANCE = 2026;

const START = { x: 90, y: 470 };
const CP = [
  { x: 430, y: 250 },
  { x: 770, y: 430 },
];
const FINISH = { x: 1110, y: 235 };

const LEGS = [
  `M90 470 C 170 360, 300 300, 430 250`,
  `M430 250 C 560 210, 650 360, 770 430`,
  `M770 430 C 900 490, 1000 320, 1110 235`,
];

export function Circuit({ racer }: { racer: Racer }) {
  const rootRef = useRef<HTMLElement>(null);
  const legRefs = useRef<SVGPathElement[]>([]);
  const kartRef = useRef<SVGGElement>(null);
  const kmRef = useRef<HTMLSpanElement>(null);
  const [leg, setLeg] = useState(0);

  useEffect(() => {
    let lastP = -1;
    let current = 0;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const total = range(p, WINDOW[0], WINDOW[1]);
      const u = total * LEGS.length;
      const s = clamp(Math.floor(u), 0, LEGS.length - 1);
      if (s !== current) {
        current = s;
        setLeg(s);
      }
      legRefs.current.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === s && kartRef.current) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          kartRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });
      kmRef.current!.textContent = Math.round(total * DISTANCE).toLocaleString('en-US');
    });
  }, []);

  const sessionForLeg = sortedSessions[leg];
  const caption =
    leg < sortedSessions.length
      ? {
          tag: `Lap ${leg + 1} · ${sessionForLeg.navLabel}`,
          title: sessionForLeg.title,
          body: sessionForLeg.previewSummary,
        }
      : {
          tag: 'Chequered flag',
          title: 'That is the season — so far.',
          body: 'Two sessions down, and their mini-games are waiting. The next guest rolls onto the grid soon.',
        };

  const flag = (node: { x: number; y: number }, i: number) => {
    const session = sortedSessions[i];
    if (!session) return null;
    const number = String(i + 1).padStart(2, '0');
    return (
      <a key={session.id} href={hrefs.session(session.id)} className="gp-checkpoint" aria-label={`Open session ${number}: ${session.title}`}>
        <line x1={node.x} y1={node.y} x2={node.x} y2={node.y - 64} stroke="#fff7e6" strokeWidth="3" />
        <g transform={`translate(${node.x} ${node.y - 64})`}>
          <rect width="46" height="30" fill="#fff" stroke="#15151d" strokeWidth="2" />
          <g fill="#15151d">
            <rect x="0" y="0" width="11.5" height="7.5" /><rect x="23" y="0" width="11.5" height="7.5" />
            <rect x="11.5" y="7.5" width="11.5" height="7.5" /><rect x="34.5" y="7.5" width="11.5" height="7.5" />
            <rect x="0" y="15" width="11.5" height="7.5" /><rect x="23" y="15" width="11.5" height="7.5" />
            <rect x="11.5" y="22.5" width="11.5" height="7.5" /><rect x="34.5" y="22.5" width="11.5" height="7.5" />
          </g>
        </g>
        <circle cx={node.x} cy={node.y} r="11" fill="#ffd23f" stroke="#15151d" strokeWidth="3" />
        <text x={node.x} y={node.y + 34} textAnchor="middle">{number} · {session.navLabel} →</text>
      </a>
    );
  };

  return (
    <section ref={rootRef} id="circuit" aria-labelledby="circuit-title" className="gp-circuit" style={{ height: `${SECTION_VH}svh` }}>
      <div className="gp-circuit__sticky">
        <div className="gp-head">
          <div>
            <p className="eyebrow">{raceCircuit.eyebrow}</p>
            <h2 id="circuit-title" className="chunk">{raceCircuit.heading}</h2>
          </div>
          <p className="gp-dist">{raceCircuit.distanceLabel} <b><span ref={kmRef}>0</span> m</b></p>
        </div>

        <div className="gp-track">
          <svg viewBox="0 0 1200 600" role="img" aria-label="The season circuit, drawn in legs from the start line to the chequered flag.">
            {/* ghost route */}
            {LEGS.map((d, i) => (
              <path key={`g${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="10" strokeLinecap="round" />
            ))}
            {LEGS.map((d, i) => (
              <path key={`g2${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.06" strokeWidth="2" strokeDasharray="4 8" />
            ))}
            {/* inked legs (rainbow) */}
            {LEGS.map((d, i) => (
              <path
                key={i}
                ref={(el) => {
                  if (el) legRefs.current[i] = el;
                }}
                d={d}
                pathLength={1}
                fill="none"
                stroke={['#e52521', '#fbd000', '#43b047'][i % 3]}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            {/* start line */}
            <g transform={`translate(${START.x} ${START.y})`}>
              <circle r="9" fill="#fff7e6" stroke="#15151d" strokeWidth="3" />
              <text x="0" y="34" textAnchor="middle" fill="#15151d" fontFamily="'Share Tech Mono', monospace" fontSize="20">START</text>
            </g>
            {/* finish */}
            <g transform={`translate(${FINISH.x} ${FINISH.y})`}>
              <line x1="0" y1="0" x2="0" y2="-64" stroke="#fff7e6" strokeWidth="3" />
              <g transform="translate(0 -64)">
                <rect width="46" height="30" fill="#fff" stroke="#15151d" strokeWidth="2" />
                <g fill="#15151d">
                  <rect x="0" y="0" width="11.5" height="7.5" /><rect x="23" y="0" width="11.5" height="7.5" />
                  <rect x="11.5" y="7.5" width="11.5" height="7.5" /><rect x="34.5" y="7.5" width="11.5" height="7.5" />
                  <rect x="0" y="15" width="11.5" height="7.5" /><rect x="23" y="15" width="11.5" height="7.5" />
                  <rect x="11.5" y="22.5" width="11.5" height="7.5" /><rect x="34.5" y="22.5" width="11.5" height="7.5" />
                </g>
              </g>
              <circle r="9" fill="#ffd23f" stroke="#15151d" strokeWidth="3" />
              <text x="0" y="34" textAnchor="middle" fill="#15151d" fontFamily="'Share Tech Mono', monospace" fontSize="20">FINISH</text>
            </g>

            {/* checkpoints = sessions */}
            {CP.map((node, i) => flag(node, i))}

            {/* the kart riding the live leg */}
            <g ref={kartRef} transform={`translate(${START.x} ${START.y})`}>
              <circle r="16" fill={racer.accent} opacity="0.3" />
              <g transform="translate(-13 -9)">
                <rect x="0" y="6" width="26" height="9" rx="4" fill={racer.helmet} stroke="#15151d" strokeWidth="1.5" />
                <circle cx="6" cy="16" r="4.5" fill="#15151d" />
                <circle cx="20" cy="16" r="4.5" fill="#15151d" />
                <circle cx="13" cy="4" r="5" fill={racer.accent} stroke="#15151d" strokeWidth="1.5" />
              </g>
            </g>
          </svg>
        </div>

        <div className="gp-leg">
          <p className="eyebrow" style={{ color: 'var(--yellow)' }}>{caption.tag} · {leg + 1}/{LEGS.length}</p>
          <div key={leg} className="gp-leg__anim" aria-live="polite">
            <h3>{caption.title}</h3>
            <p>{caption.body}</p>
          </div>
          <div className="gp-dots" aria-hidden="true">
            {LEGS.map((_, i) => (
              <span key={i} className={i <= leg ? 'on' : ''} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
