import type { Emblem, Racer } from '../characters';

/** Small original racer mascot (a helmeted head), drawn blocky for the 16-bit look. */
export function RacerFace({ racer, size = 64, className }: { racer: Racer; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} role="img" aria-label={`${racer.name}, a racer`} shapeRendering="geometricPrecision">
      {/* helmet */}
      <rect x="6" y="9" width="52" height="48" rx="15" fill={racer.helmet} stroke="#15151d" strokeWidth="3" />
      {/* side vents */}
      <rect x="4" y="30" width="6" height="12" rx="3" fill={racer.accent} stroke="#15151d" strokeWidth="2" />
      <rect x="54" y="30" width="6" height="12" rx="3" fill={racer.accent} stroke="#15151d" strokeWidth="2" />
      {/* cream chin */}
      <path d="M16 40 h32 v6 a16 16 0 0 1 -32 0 z" fill="#fff3e0" stroke="#15151d" strokeWidth="2.5" />
      {/* smile */}
      <path d="M26 46 q6 5 12 0" fill="none" stroke="#15151d" strokeWidth="2.5" strokeLinecap="round" />
      {/* visor */}
      <rect x="12" y="24" width="40" height="15" rx="7" fill="#15151d" />
      <rect x="15" y="27" width="34" height="5" rx="2.5" fill={racer.accent} opacity="0.85" />
      {/* eyes glint */}
      <circle cx="25" cy="31.5" r="2.4" fill="#fff" />
      <circle cx="39" cy="31.5" r="2.4" fill="#fff" />
      {/* emblem badge */}
      <circle cx="32" cy="17" r="8" fill="#fff" stroke="#15151d" strokeWidth="2.5" />
      <g transform="translate(32 17)">
        <Glyph emblem={racer.emblem} color={racer.helmet} />
      </g>
    </svg>
  );
}

function Glyph({ emblem, color }: { emblem: Emblem; color: string }) {
  switch (emblem) {
    case 'star':
      return <path d="M0 -6 l1.8 3.7 4 0.4 -3 2.7 0.9 4 -3.7 -2.1 -3.7 2.1 0.9 -4 -3 -2.7 4 -0.4 z" fill={color} />;
    case 'bolt':
      return <path d="M1 -6 l-4 7 3 0 -1 5 4 -7 -3 0 z" fill={color} />;
    case 'leaf':
      return <path d="M-5 5 C -5 -4 4 -6 5 -5 C 6 4 -4 6 -5 5 Z M-3 3 L3 -3" fill={color} stroke={color} strokeWidth="0.6" />;
    case 'sun':
      return (
        <g fill={color}>
          <circle r="3" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x="-0.7" y="-6" width="1.4" height="2.4" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'heart':
      return <path d="M0 5 C -6 0 -5 -5 -2.4 -5 C -1 -5 0 -3.8 0 -3 C 0 -3.8 1 -5 2.4 -5 C 5 -5 6 0 0 5 Z" fill={color} />;
    case 'flame':
      return <path d="M0 -6 C 3 -2 5 0 2 4 C 1 5 -1 5 -2 4 C -4 1 -2 -1 0 -6 Z" fill={color} />;
    default:
      return null;
  }
}
