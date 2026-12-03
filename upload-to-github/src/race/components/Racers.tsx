import { useState } from 'react';
import { sortedSessions, sessionNumber } from '../../content/sessions';
import { hrefs } from '../../lib/router';
import { raceRacers } from '../content';
import { useReveals } from '../engine/hooks';

const gameLabel: Record<string, string> = {
  'idea-to-launch': 'Two-minute challenge inside',
  flashcards: 'Flip-card deck inside',
};

/** Pixelated (retro) versions of covers and speaker faces. */
const pxCover: Record<string, string> = {
  launchlab: '/race/px/cover-launchlab.png',
  'ai-marketing-team': '/race/px/cover-ai-marketing.png',
};
const pxFace: Record<string, string> = {
  '/images/yibo-yang.jpg': '/race/px/yibo.png',
  '/images/nick-goh.jpg': '/race/px/nick.png',
};

/**
 * The starting grid: each session is a COVER cartridge. Click a cover and the
 * session unfolds open (accordion) to reveal the details; "Enter the session"
 * opens the full page, where its mini-game lives.
 */
export function Racers() {
  const ref = useReveals<HTMLElement>();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section ref={ref} id="sessions" aria-labelledby="sessions-title" className="gp-racers">
      <div className="gp-head" data-reveal>
        <div>
          <p className="eyebrow">{raceRacers.eyebrow}</p>
          <h2 id="sessions-title" className="chunk" style={{ fontSize: 'clamp(1.7rem,4.5vw,3.4rem)' }}>{raceRacers.heading}</h2>
        </div>
        <p className="gp-dist">{raceRacers.note}</p>
      </div>

      <ol className="gp-cards">
        {sortedSessions.map((session, i) => {
          const number = sessionNumber(session);
          const isOpen = open === session.id;
          const lead = session.speakers[0];
          const names =
            session.speakers.length > 1 ? `${lead.name} +${session.speakers.length - 1}` : lead.name;
          const game = gameLabel[session.activity.type] ?? 'Mini-game inside';
          const panelId = `race-panel-${session.id}`;
          return (
            <li key={session.id} className={`gp-cart${isOpen ? ' is-open' : ''}`} data-reveal style={{ transitionDelay: `${i * 100}ms` }}>
              <button
                type="button"
                className="gp-cart__cover"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : session.id)}
              >
                {session.coverImage && <img src={pxCover[session.id] ?? session.coverImage} alt="" loading="lazy" decoding="async" />}
                <span className="gp-cart__scrim" aria-hidden="true" />
                <span className="gp-card__pos">{number}</span>
                <span className="gp-cart__cap">
                  <span className="gp-cart__title">{session.title}</span>
                  <span className="gp-cart__hint">{isOpen ? '▲ Close' : '▶ Press to open'}</span>
                </span>
              </button>

              <div className="gp-cart__fold" id={panelId} role="region" aria-label={session.title}>
                <div className="gp-cart__inner">
                  <div className="gp-cart__pad">
                    <p className="eyebrow">{session.collectionContext}</p>
                    <div className="gp-card__speaker">
                      {lead.image ? (
                        <img src={(lead.image && pxFace[lead.image]) ?? lead.image} alt="" loading="lazy" />
                      ) : (
                        <span aria-hidden="true" className="gp-cart__face">{lead.initials}</span>
                      )}
                      <span>{names}</span>
                    </div>
                    <p className="gp-cart__takeaway">“{session.takeaway}”</p>
                    <p className="gp-cart__sub">In this session</p>
                    <ul className="gp-cart__list">
                      {session.learningPoints.map((pt) => (
                        <li key={pt.title}><span aria-hidden="true">▸</span> {pt.title}</li>
                      ))}
                    </ul>
                    <div className="gp-cart__foot">
                      <a className="pill pill--red" href={hrefs.session(session.id)}>Enter the session →</a>
                      <span className="gp-card__game">{game}</span>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
