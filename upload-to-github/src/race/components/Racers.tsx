import { sortedSessions, sessionNumber } from '../../content/sessions';
import { hrefs } from '../../lib/router';
import { raceRacers } from '../content';
import { useReveals } from '../engine/hooks';

const gameLabel: Record<string, string> = {
  'idea-to-launch': 'Two-minute challenge inside',
  flashcards: 'Flip-card deck inside',
};

/** Pixelated (retro) versions of covers and speaker faces, keyed by the original path. */
const pxCover: Record<string, string> = {
  launchlab: '/race/px/cover-launchlab.png',
  'ai-marketing-team': '/race/px/cover-ai-marketing.png',
};
const pxFace: Record<string, string> = {
  '/images/yibo-yang.jpg': '/race/px/yibo.png',
  '/images/nick-goh.jpg': '/race/px/nick.png',
};

/** The starting grid: one card per session, clickable into its page (where its game lives). */
export function Racers() {
  const ref = useReveals<HTMLElement>();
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
          const lead = session.speakers[0];
          const names =
            session.speakers.length > 1
              ? `${lead.name} +${session.speakers.length - 1}`
              : lead.name;
          const game = gameLabel[session.activity.type] ?? 'Mini-game inside';
          return (
            <li key={session.id} data-reveal style={{ transitionDelay: `${i * 120}ms` }}>
              <a className="gp-card" href={hrefs.session(session.id)} aria-label={`Enter ${session.title}`}>
                <div className="gp-card__cover">
                  {session.coverImage && <img src={pxCover[session.id] ?? session.coverImage} alt="" loading="lazy" decoding="async" />}
                  <svg className="gp-card__rings" viewBox="0 0 200 200" aria-hidden="true">
                    {[0, 1, 2].map((k) => (
                      <circle key={k} cx="150" cy="50" r={30 + k * 20} fill="none" stroke="currentColor" strokeWidth="3" />
                    ))}
                  </svg>
                  <span className="gp-card__pos">{number}</span>
                </div>
                <div className="gp-card__body">
                  <p className="eyebrow">{session.collectionContext}</p>
                  <h3>{session.title}</h3>
                  <div className="gp-card__speaker">
                    {lead.image ? (
                      <img src={(lead.image && pxFace[lead.image]) ?? lead.image} alt="" loading="lazy" />
                    ) : (
                      <span aria-hidden="true" style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: '#ffd23f', border: '2px solid #15151d', display: 'grid', placeItems: 'center', fontFamily: 'var(--display)', fontSize: '0.8rem', color: '#15151d' }}>
                        {lead.initials}
                      </span>
                    )}
                    <span>{names}</span>
                  </div>
                  <p>{session.previewSummary}</p>
                  <span className="gp-card__game" aria-hidden="true">
                    <Controller /> {game}
                  </span>
                  <span className="gp-card__go">
                    <span className="pill pill--blue">Enter the session →</span>
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Controller() {
  return (
    <svg width="16" height="12" viewBox="0 0 24 18" aria-hidden="true">
      <rect x="1" y="4" width="22" height="12" rx="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <line x1="7" y1="10" x2="7" y2="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="5" y1="10" x2="9" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="7" y1="8" x2="7" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="9" r="1.4" fill="currentColor" />
      <circle cx="19" cy="11" r="1.4" fill="currentColor" />
    </svg>
  );
}
