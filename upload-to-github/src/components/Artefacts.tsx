/**
 * Original artefact drawings and exhibition stamps, drawn as SVG so they stay crisp and light.
 */

export function ArtefactArt({ id, className }: { id: string; className?: string }) {
  if (id === 'four-part-key') {
    return (
      <svg className={className} viewBox="0 0 240 240" role="img" aria-label="A brass key with four differently cut teeth">
        <defs>
          <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E3C27E" />
            <stop offset="0.5" stopColor="#B58A45" />
            <stop offset="1" stopColor="#7C5A2A" />
          </linearGradient>
        </defs>
        <g transform="rotate(-35 120 120)">
          <circle cx="62" cy="120" r="34" fill="none" stroke="url(#brass)" strokeWidth="13" />
          <circle cx="62" cy="120" r="14" fill="none" stroke="#7C5A2A" strokeWidth="2" opacity="0.6" />
          <rect x="92" y="112" width="122" height="16" rx="3" fill="url(#brass)" />
          <path d="M 140 128 h 14 v 18 h -14 Z M 160 128 h 12 v 28 h -12 Z M 178 128 h 12 v 12 h -12 Z M 196 128 h 14 v 22 h -14 Z" fill="url(#brass)" />
          <path d="M 96 116 H 210" stroke="#F4E1B0" strokeWidth="2" opacity="0.7" />
          <text x="147" y="166" fontSize="7" fill="#7C5A2A" fontFamily="Manrope, sans-serif" letterSpacing="1">D C G H</text>
        </g>
      </svg>
    );
  }
  if (id === 'relay-baton') {
    return (
      <svg className={className} viewBox="0 0 240 240" role="img" aria-label="A wooden relay baton with six coloured bands">
        <defs>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#D8B68A" />
            <stop offset="0.55" stopColor="#A87A4C" />
            <stop offset="1" stopColor="#6E4A2A" />
          </linearGradient>
        </defs>
        <g transform="rotate(-28 120 120)">
          <rect x="28" y="104" width="184" height="32" rx="16" fill="url(#wood)" />
          {['#4F6A7A', '#6F8796', '#8FA3B8', '#792F3D', '#9C5A4E', '#C4B8A5'].map((colour, index) => (
            <rect key={colour} x={52 + index * 24} y="104" width="10" height="32" fill={colour} />
          ))}
          <path d="M 44 110 H 196" stroke="#F2DDBA" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
        </g>
      </svg>
    );
  }
  if (id === 'day-one-lantern') {
    return (
      <svg className={className} viewBox="0 0 240 240" role="img" aria-label="A brass lantern with a warm light">
        <defs>
          <linearGradient id="lamp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E3C27E" />
            <stop offset="0.5" stopColor="#B58A45" />
            <stop offset="1" stopColor="#7C5A2A" />
          </linearGradient>
          <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFF1C2" />
            <stop offset="1" stopColor="#F2C46B" />
          </radialGradient>
        </defs>
        <path d="M 120 30 a 16 16 0 0 1 16 16 M 120 30 a 16 16 0 0 0 -16 16" fill="none" stroke="url(#lamp)" strokeWidth="6" />
        <path d="M 86 70 L 120 48 L 154 70 Z" fill="url(#lamp)" />
        <rect x="88" y="70" width="64" height="104" rx="6" fill="url(#glow)" stroke="url(#lamp)" strokeWidth="7" />
        <path d="M 120 70 V 174 M 88 122 H 152" stroke="#7C5A2A" strokeWidth="3" />
        <ellipse cx="120" cy="122" rx="12" ry="18" fill="#FFF8DD" opacity="0.9" />
        <path d="M 80 174 H 160 L 152 196 H 88 Z" fill="url(#lamp)" />
      </svg>
    );
  }
  if (id === 'fan-of-versions') {
    return (
      <svg className={className} viewBox="0 0 240 240" role="img" aria-label="A fan of five cards in different colours">
        <g transform="translate(120 200)">
          {['#4F6A7A', '#9A6B3E', '#B5532C', '#792F3D', '#777D68'].map((colour, index) => (
            <rect key={colour} x="-34" y="-150" width="68" height="128" rx="8" fill={colour} stroke="#FAF8F3" strokeWidth="3" transform={`rotate(${(index - 2) * 17} 0 0)`} />
          ))}
          <circle r="9" fill="#E3C27E" stroke="#7C5A2A" strokeWidth="2" />
        </g>
      </svg>
    );
  }
  return null;
}

export function ExhibitionStamp({ number, motif, accent, done }: { number: string; motif: string; accent: string; done: boolean }) {
  return (
    <svg className="stamp" viewBox="0 0 120 120" role="img" aria-label={`Exhibition ${number} stamp${done ? ', installation completed' : ''}`}>
      <defs>
        <path id={`ring-${number}`} d="M 60 60 m -42 0 a 42 42 0 1 1 84 0 a 42 42 0 1 1 -84 0" />
      </defs>
      <g fill="none" stroke={accent} opacity="0.92">
        <circle cx="60" cy="60" r="54" strokeWidth="3" />
        <circle cx="60" cy="60" r="33" strokeWidth="1.5" />
      </g>
      <text fontSize="9.5" letterSpacing="2.4" fill={accent} fontFamily="Manrope, sans-serif" fontWeight="700">
        <textPath href={`#ring-${number}`}>BEYOND THE TALK · EXHIBITION {number} ·</textPath>
      </text>
      {motif === 'four-part-key' && <path d="M 44 62 a 7 7 0 1 1 0.1 0 M 51 60 H 78 M 66 60 v 6 M 71 60 v 8 M 76 60 v 5" fill="none" stroke={accent} strokeWidth="2.6" />}
      {motif === 'relay-baton' && (
        <g transform="rotate(-25 60 60)">
          <rect x="38" y="54" width="44" height="12" rx="6" fill="none" stroke={accent} strokeWidth="2.6" />
          <path d="M 50 54 v 12 M 60 54 v 12 M 70 54 v 12" stroke={accent} strokeWidth="2" />
        </g>
      )}
      {motif === 'day-one-lantern' && (
        <g fill="none" stroke={accent} strokeWidth="2.6">
          <path d="M 50 46 L 60 38 L 70 46 M 49 46 H 71 V 78 H 49 Z M 46 78 H 74" />
          <path d="M 60 52 V 74 M 49 62 H 71" strokeWidth="1.6" />
        </g>
      )}
      {motif === 'fan-of-versions' && (
        <g fill="none" stroke={accent} strokeWidth="2.4" transform="translate(60 80)">
          {[-24, -12, 0, 12, 24].map((deg) => (
            <rect key={deg} x="-7" y="-34" width="14" height="30" rx="2" transform={`rotate(${deg})`} />
          ))}
        </g>
      )}
      {done && (
        <g transform="rotate(-14 60 60)">
          <rect x="16" y="76" width="88" height="20" fill="#FAF8F3" stroke="#792F3D" strokeWidth="2" />
          <text x="60" y="90.5" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="2" fill="#792F3D" fontFamily="Manrope, sans-serif">
            COMPLETED
          </text>
        </g>
      )}
    </svg>
  );
}
