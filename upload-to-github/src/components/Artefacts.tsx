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
