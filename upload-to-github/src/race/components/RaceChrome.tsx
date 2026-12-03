import { useState, type MouseEvent } from 'react';
import { raceBrand, raceNav } from '../content';
import { scrollToId } from '../engine/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const target = e.currentTarget.getAttribute('href');
  if (!target?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToId(target);
}

/** A checkered-flag-on-a-kart mark. */
export function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="22" fill="#ff4d57" stroke="#15151d" strokeWidth="3" />
      <g>
        <rect x="14" y="12" width="20" height="14" fill="#fff" />
        <g fill="#15151d">
          <rect x="14" y="12" width="5" height="3.5" />
          <rect x="24" y="12" width="5" height="3.5" />
          <rect x="19" y="15.5" width="5" height="3.5" />
          <rect x="29" y="15.5" width="5" height="3.5" />
          <rect x="14" y="19" width="5" height="3.5" />
          <rect x="24" y="19" width="5" height="3.5" />
          <rect x="19" y="22.5" width="5" height="3.5" />
          <rect x="29" y="22.5" width="5" height="3.5" />
        </g>
        <rect x="12" y="11" width="2.6" height="26" rx="1.3" fill="#15151d" />
      </g>
    </svg>
  );
}

export function RaceHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="gp-header">
      <a className="gp-badge" href="#top" onClick={(e) => go(e)} aria-label={`${raceBrand.wordmark} — back to the start line`}>
        <Mark className="gp-badge__mark" />
        <span className="gp-badge__word">{raceBrand.wordmark}</span>
      </a>
      <nav className="gp-nav" aria-label="Primary">
        {raceNav.map((item) => (
          <a key={item.target} href={item.target} onClick={(e) => go(e)}>
            {item.label}
          </a>
        ))}
        <a className="pill pill--yellow" href="#sessions" onClick={(e) => go(e)} style={{ padding: '0.45rem 1rem', boxShadow: '0 4px 0 #15151d' }}>
          Start the race
        </a>
      </nav>
      <button type="button" className="gp-menu-btn" aria-expanded={open} aria-controls="gp-menu" onClick={() => setOpen((v) => !v)}>
        {open ? 'Close' : 'Menu'}
      </button>
      {open && (
        <div id="gp-menu" className="gp-menu">
          {raceNav.map((item, i) => (
            <a key={item.target} href={item.target} onClick={(e) => go(e, () => setOpen(false))}>
              <span>0{i + 1}</span>
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
