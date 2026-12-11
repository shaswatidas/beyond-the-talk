import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import type { Exhibition } from '../museum/exhibitions';

/**
 * The museum facade, drawn as one SVG in a 1600 x 1000 scene: a neoclassical front at dusk with an
 * attic and roofline ornaments, a carved frieze, four pairs of columns, three arched bays with
 * lattice fanlights, banners for the current exhibitions, uplighting and a broad flight of steps.
 * The central doors open for the entrance sequence; `doorway` is measured for the camera move.
 */

const STONE_DARK = '#A8987C';
const STONE_SHADE = '#C6B79C';

function Column({ cx, w = 46 }: { cx: number; w?: number }) {
  const x = cx - w / 2;
  const flutes = [0.18, 0.34, 0.5, 0.66, 0.82];
  return (
    <g>
      {/* base */}
      <rect x={x - 10} y={772} width={w + 20} height={18} fill="url(#stoneV)" />
      <rect x={x - 6} y={760} width={w + 12} height={12} rx={5} fill="url(#columnShade)" />
      {/* shaft */}
      <rect x={x} y={372} width={w} height={388} fill="url(#columnShade)" />
      {flutes.map((f) => (
        <line key={f} x1={x + w * f} y1={378} x2={x + w * f} y2={756} stroke="#8F8068" strokeOpacity={0.28} strokeWidth={1.4} />
      ))}
      {/* capital: necking, bell with leaves, volutes, abacus */}
      <rect x={x - 2} y={364} width={w + 4} height={8} fill="url(#columnShade)" />
      <path d={`M ${x - 2} 364 L ${x - 12} 338 L ${x + w + 12} 338 L ${x + w + 2} 364 Z`} fill="url(#columnShade)" />
      <path d={`M ${x + 4} 362 C ${x + 2} 350 ${x + 10} 344 ${x + 14} 350 M ${x + w - 4} 362 C ${x + w - 2} 350 ${x + w - 10} 344 ${x + w - 14} 350 M ${cx} 362 C ${cx - 6} 352 ${cx + 6} 346 ${cx} 340`} stroke="#8F8068" strokeWidth={1.6} fill="none" opacity={0.7} />
      <circle cx={x - 8} cy={340} r={5} fill="none" stroke="#8F8068" strokeWidth={1.6} />
      <circle cx={x + w + 8} cy={340} r={5} fill="none" stroke="#8F8068" strokeWidth={1.6} />
      <rect x={x - 16} y={328} width={w + 32} height={10} fill="url(#stoneV)" />
    </g>
  );
}

function Arch({ cx, r, top, bottom, children }: { cx: number; r: number; top: number; bottom: number; children?: ReactNode }) {
  const path = `M ${cx - r} ${bottom} L ${cx - r} ${top} A ${r} ${r} 0 0 1 ${cx + r} ${top} L ${cx + r} ${bottom} Z`;
  return (
    <g>
      {/* archivolt: moulded ring and keystone */}
      <path d={`M ${cx - r - 22} ${top} A ${r + 22} ${r + 22} 0 0 1 ${cx + r + 22} ${top}`} fill="none" stroke={STONE_SHADE} strokeWidth={14} />
      <path d={`M ${cx - r - 22} ${top} A ${r + 22} ${r + 22} 0 0 1 ${cx + r + 22} ${top}`} fill="none" stroke="#F3EBDA" strokeWidth={3} />
      <path d={`M ${cx - r - 8} ${top} A ${r + 8} ${r + 8} 0 0 1 ${cx + r + 8} ${top}`} fill="none" stroke={STONE_DARK} strokeWidth={2} />
      <path d={`M ${cx - 13} ${top - r - 30} L ${cx + 13} ${top - r - 30} L ${cx + 9} ${top - r + 4} L ${cx - 9} ${top - r + 4} Z`} fill="url(#stoneV)" stroke={STONE_DARK} strokeWidth={1} />
      {/* impost blocks */}
      <rect x={cx - r - 26} y={top - 4} width={34} height={12} fill="url(#stoneV)" />
      <rect x={cx + r - 8} y={top - 4} width={34} height={12} fill="url(#stoneV)" />
      <path d={path} fill="#2A2118" />
      <clipPath id={`arch-${cx}`}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#arch-${cx})`}>{children}</g>
      <path d={path} fill="none" stroke={STONE_DARK} strokeWidth={2} />
    </g>
  );
}

function Fanlight({ cx, r, top }: { cx: number; r: number; top: number }) {
  const spokes = [15, 35, 55, 75, 90, 105, 125, 145, 165];
  return (
    <g>
      <path d={`M ${cx - r} ${top} A ${r} ${r} 0 0 1 ${cx + r} ${top} Z`} fill="url(#windowGlow)" />
      {spokes.map((a) => {
        const rad = (a * Math.PI) / 180;
        return <line key={a} x1={cx} y1={top} x2={cx + Math.cos(rad) * r} y2={top - Math.sin(rad) * r} stroke="#2A2118" strokeWidth={3} />;
      })}
      {[0.35, 0.68].map((k) => (
        <path key={k} d={`M ${cx - r * k} ${top} A ${r * k} ${r * k} 0 0 1 ${cx + r * k} ${top}`} fill="none" stroke="#2A2118" strokeWidth={3} />
      ))}
      <line x1={cx - r} y1={top} x2={cx + r} y2={top} stroke="#2A2118" strokeWidth={8} />
    </g>
  );
}

interface FacadeProps {
  banners: Exhibition[];
  narrow: boolean;
  enter: ReactNode;
}

export const Facade = forwardRef<SVGRectElement, FacadeProps>(function Facade({ banners, narrow, enter }, doorway) {
  const viewBox = narrow ? '450 60 700 940' : '0 0 1600 1000';
  const urns = Array.from({ length: 19 }, (_, index) => 80 + index * 80);
  const dentils = Array.from({ length: 140 }, (_, index) => 66 + index * 10.5);
  return (
    <svg className="facade" viewBox={viewBox} preserveAspectRatio="xMidYMax slice" aria-hidden="false" role="img" aria-label="The museum facade at dusk">
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2538" />
          <stop offset="0.45" stopColor="#36486A" />
          <stop offset="0.8" stopColor="#7C7F8E" />
          <stop offset="1" stopColor="#B39A86" />
        </linearGradient>
        <linearGradient id="stoneV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EFE6D2" />
          <stop offset="1" stopColor={STONE_SHADE} />
        </linearGradient>
        <linearGradient id="facadeLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B9AC95" />
          <stop offset="0.45" stopColor="#D9CCB2" />
          <stop offset="1" stopColor="#F2E4C6" />
        </linearGradient>
        <linearGradient id="columnShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A6977C" />
          <stop offset="0.3" stopColor="#F6EEDC" />
          <stop offset="0.55" stopColor="#E3D6BC" />
          <stop offset="1" stopColor="#8E7F66" />
        </linearGradient>
        <radialGradient id="windowGlow" cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor="#FFE2A8" />
          <stop offset="0.6" stopColor="#D79E57" />
          <stop offset="1" stopColor="#7A4E26" />
        </radialGradient>
        <radialGradient id="uplight" cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor="#FFE9BF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFE9BF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hall" cx="0.5" cy="0.75" r="0.75">
          <stop offset="0" stopColor="#FFF8E8" />
          <stop offset="0.5" stopColor="#F3D9A8" />
          <stop offset="1" stopColor="#A9763E" />
        </radialGradient>
        <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3B2A1C" />
          <stop offset="0.5" stopColor="#5C4029" />
          <stop offset="1" stopColor="#3A291B" />
        </linearGradient>
        <linearGradient id="duskShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2538" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#1B2538" stopOpacity="0.18" />
          <stop offset="1" stopColor="#1B2538" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="underCornice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E241A" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2E241A" stopOpacity="0" />
        </linearGradient>
        <filter id="grain" x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0.35 0 0 0 0 0.3 0 0 0 0 0.24 0 0 0 0.12 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      {/* Sky and distant glow */}
      <rect x="-400" y="-200" width="2400" height="1300" fill="url(#dusk)" />
      <circle cx="1330" cy="70" r="2" fill="#F6F1E2" opacity="0.8" />
      <circle cx="240" cy="40" r="1.6" fill="#F6F1E2" opacity="0.6" />

      {/* Roofline ornaments and attic */}
      {urns.map((x) => (
        <g key={x} transform={`translate(${x} 118)`}>
          <path d="M -7 30 L 7 30 L 5 24 C 12 18 10 6 3 3 L 3 -2 L -3 -2 L -3 3 C -10 6 -12 18 -5 24 Z" fill={STONE_SHADE} />
        </g>
      ))}
      <rect x="40" y="148" width="1520" height="12" fill="url(#stoneV)" />
      <rect x="56" y="160" width="1488" height="72" fill="url(#facadeLight)" />
      {[0, 1, 5, 6].map((i) => (
        <rect key={i} x={110 + i * 205} y="172" width="150" height="48" fill="none" stroke={STONE_DARK} strokeOpacity="0.55" strokeWidth="2" />
      ))}
      <rect x="520" y="172" width="560" height="48" fill="none" stroke={STONE_DARK} strokeOpacity="0.55" strokeWidth="2" />
      <text x="800" y="205" textAnchor="middle" className="facade__attic">
        A MUSEUM OF LEARNING
      </text>

      {/* Entablature: cornice with dentils, frieze with the carved name, architrave */}
      <rect x="30" y="232" width="1540" height="20" fill="url(#stoneV)" />
      <rect x="44" y="252" width="1512" height="10" fill={STONE_SHADE} />
      {dentils.map((x) => (
        <rect key={x} x={x} y="252" width="6" height="9" fill={STONE_DARK} opacity="0.65" />
      ))}
      <rect x="56" y="262" width="1488" height="52" fill="url(#facadeLight)" />
      <text x="800" y={narrow ? 302 : 306} textAnchor="middle" className={`facade__name${narrow ? ' facade__name--narrow' : ''}`}>
        BEYOND THE TALK
      </text>
      <rect x="56" y="314" width="1488" height="14" fill="url(#stoneV)" />
      <line x1="56" y1="321" x2="1544" y2="321" stroke={STONE_DARK} strokeOpacity="0.5" />

      {/* Wall of the facade */}
      <rect x="56" y="328" width="1488" height="462" fill="url(#facadeLight)" />
      <rect x="56" y="328" width="1488" height="462" fill="#000" filter="url(#grain)" opacity="0.6" />
      {[420, 520, 620, 720].map((y) => (
        <line key={y} x1="56" y1={y} x2="1544" y2={y} stroke={STONE_DARK} strokeOpacity="0.18" />
      ))}

      {/* Side bays: fanlights over tall windows */}
      {[352.5, 1247.5].map((cx) => (
        <g key={cx}>
          <circle cx={cx - 118} cy="392" r="20" fill="none" stroke={STONE_DARK} strokeWidth="3" opacity="0.6" />
          <circle cx={cx + 118} cy="392" r="20" fill="none" stroke={STONE_DARK} strokeWidth="3" opacity="0.6" />
          <Arch cx={cx} r={112} top={520} bottom={760}>
            <Fanlight cx={cx} r={112} top={520} />
            <rect x={cx - 112} y="528" width="224" height="232" fill="#3A2B1E" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={cx - 96 + i * 66} y="542" width="60" height="206" fill="url(#windowGlow)" opacity="0.55" />
            ))}
          </Arch>
        </g>
      ))}

      {/* Central bay: fanlight, transom and the great doors */}
      <Arch cx={800} r={100} top={520} bottom={790}>
        <Fanlight cx={800} r={100} top={520} />
        <rect x="700" y="528" width="200" height="262" fill="url(#hall)" />
        <path d="M 700 790 L 770 640 L 830 640 L 900 790 Z" fill="#E8C792" opacity="0.6" />
        <rect x="770" y="580" width="60" height="60" fill="#B47A3F" opacity="0.35" />
        <rect ref={doorway} x="700" y="528" width="200" height="262" fill="transparent" />
        <g className="facade__door facade__door--left">
          <rect x="700" y="528" width="100" height="262" fill="url(#doorWood)" />
          {[548, 640].map((y) => (
            <rect key={y} x="712" y={y} width="76" height={y === 548 ? 80 : 136} fill="none" stroke="#2A1D12" strokeWidth="3" />
          ))}
          <rect x="786" y="650" width="5" height="44" fill="#D9B56A" />
        </g>
        <g className="facade__door facade__door--right">
          <rect x="800" y="528" width="100" height="262" fill="url(#doorWood)" />
          {[548, 640].map((y) => (
            <rect key={y} x="812" y={y} width="76" height={y === 548 ? 80 : 136} fill="none" stroke="#2A1D12" strokeWidth="3" />
          ))}
          <rect x="809" y="650" width="5" height="44" fill="#D9B56A" />
        </g>
      </Arch>

      {/* Soft shadows cast by the columns onto the wall, and under the cornice */}
      {[110, 175, 530, 660, 940, 1070, 1425, 1490].map((cx) => (
        <path key={`s${cx}`} d={`M ${cx + 20} 372 L ${cx + 52} 372 L ${cx + 70} 772 L ${cx + 22} 772 Z`} fill="#3B2F22" opacity="0.16" />
      ))}
      <rect x="56" y="328" width="1488" height="26" fill="url(#underCornice)" />
      {/* Paired columns */}
      {[110, 175, 530, 660, 940, 1070, 1425, 1490].map((cx) => (
        <Column key={cx} cx={cx} />
      ))}

      {/* Banners for the exhibitions now showing, hung between the inner column pairs */}
      {banners.slice(0, 2).map((exhibition, index) => {
        const cx = index === 0 ? 595 : 1005;
        return (
          <g key={exhibition.id} className="facade__banner">
            <rect x={cx - 34} y="380" width="68" height="300" fill={index === 0 ? '#792F3D' : '#6E2433'} />
            <rect x={cx - 34} y="380" width="68" height="300" fill="#000" opacity="0.08" />
            <rect x={cx - 38} y="374" width="76" height="6" fill="#2B2118" />
            <text x={cx} y="420" textAnchor="middle" className="facade__banner-num">{exhibition.number}</text>
            <text transform={`translate(${cx + 5} 446) rotate(90)`} className="facade__banner-text">
              NOW SHOWING · {(exhibition.session?.navLabel ?? exhibition.organisation).toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* Dusk: the upper facade falls into shade, the uplights warm the base */}
      <clipPath id="buildingClip">
        <rect x="28" y="148" width="1544" height="642" />
      </clipPath>
      <g clipPath="url(#buildingClip)">
      <rect x="28" y="148" width="1544" height="642" fill="url(#duskShade)" />
      {/* Uplighting along the base */}
      {[142, 595, 800, 1005, 1458, 352, 1248].map((cx) => (
        <ellipse key={cx} cx={cx} cy="790" rx={cx === 800 ? 220 : 110} ry="330" fill="url(#uplight)" opacity={cx === 800 ? 0.45 : 0.6} style={{ mixBlendMode: 'screen' }} />
      ))}
      </g>

      {/* Podium with the tagline, then the steps and plaza */}
      <rect x="40" y="790" width="1520" height="40" fill="url(#stoneV)" />
      <text x="800" y="817" textAnchor="middle" className="facade__tag">
        CONVERSATIONS END · CURIOSITY CONTINUES
      </text>
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <rect x={30 - i * 40} y={830 + i * 15} width={1540 + i * 80} height="15" fill={i % 2 ? '#CDBFA4' : '#D8CBB1'} />
          <rect x={30 - i * 40} y={830 + i * 15} width={1540 + i * 80} height="3" fill="#F1E6CF" opacity="0.7" />
        </g>
      ))}
      <rect x="-400" y="935" width="2400" height="200" fill="#5A5143" />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1={800 + (i - 12) * 70} y1="935" x2={800 + (i - 12) * 160} y2="1010" stroke="#463E33" strokeWidth="1.5" />
      ))}
      <line x1="-400" y1="960" x2="2000" y2="960" stroke="#463E33" strokeWidth="1.5" />
      <ellipse cx="800" cy="945" rx="560" ry="55" fill="#F5D8A0" opacity="0.2" />

      {/* The real button sits over the doors */}
      <foreignObject x="690" y="600" width="220" height="120">
        {enter}
      </foreignObject>
    </svg>
  );
});
