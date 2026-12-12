import { useEffect, useState } from 'react';
import { exhibitions } from '../museum/exhibitions';
import { CORRIDOR_NORTH, eastWingSlots, planSpaces, slotFor, wrapTitle } from '../museum/floorplan';
import type { PlanRect } from '../museum/floorplan';
import { guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';

/**
 * The architectural floor plan: a working map. Every configured exhibition has a numbered room;
 * rooms show their state, and any room can be opened directly. "You are here" marks where the
 * visitor came from.
 */
export function FloorPlan({ here }: { here: string }) {
  const { state } = useMuseum();
  const { speak } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;
  const [selected, setSelected] = useState<string>(here.startsWith('exhibition:') ? here.slice(11) : exhibitions[0].id);

  useEffect(() => {
    if (guide) speak('plan', guide.dialogue.plan);
  }, [guide, speak]);

  const rooms = exhibitions.map((exhibition, index) => ({ exhibition, rect: slotFor(index) }));
  const hereRect: PlanRect | undefined = here.startsWith('exhibition:')
    ? rooms.find((room) => room.exhibition.id === here.slice(11))?.rect ?? undefined
    : planSpaces.find((space) => space.id === here);
  const chosen = exhibitions.find((exhibition) => exhibition.id === selected) ?? exhibitions[0];
  const status = (id: string) => (state.completed.includes(id) ? 'completed' : state.visited.includes(id) ? 'visited' : 'unvisited');

  return (
    <main id="main" className="plan-page">
      <header className="plan-page__head">
        <p className="eyebrow">Wayfinding</p>
        <h1 className="plan-page__title">Floor plan</h1>
        <p className="plan-page__lede">Select any room to go straight there. Exhibition rooms open off the north side of the gallery corridor.</p>
      </header>
      <div className="plan-layout">
        <div className="plan-sheet">
          <svg viewBox="55 0 890 720" className="plan" role="group" aria-label="Museum floor plan">
            <defs>
              <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="10" stroke="#C4B8A5" strokeWidth="2" />
              </pattern>
            </defs>
            <rect x="70" y="10" width="860" height="670" fill="none" stroke="#262724" strokeWidth="1" strokeDasharray="2 6" opacity="0.4" />
            <text x="920" y="32" textAnchor="end" className="plan__north">N ↑</text>

            {/* North wing: a second row of rooms, reserved for future exhibitions. */}
            <g className="plan__wing" aria-label="North wing, reserved for future exhibitions" role="img">
              {eastWingSlots.map((slot) => (
                <rect key={slot.x} x={slot.x} y={slot.y} width={slot.w} height={slot.h} />
              ))}
              <text x="90" y="32" className="plan__note">North wing · future exhibitions</text>
            </g>

            {planSpaces.map((space) => {
              const body = (
                <>
                  <rect x={space.x} y={space.y} width={space.w} height={space.h} className={`plan__space plan__space--${space.id}${space.href ? '' : ' is-closed'}`} />
                  <text x={space.x + space.w / 2} y={space.y + space.h / 2 + (space.note ? -4 : 5)} textAnchor="middle" className="plan__label">
                    {space.label}
                  </text>
                  {space.note && (
                    <text x={space.x + space.w / 2} y={space.y + space.h / 2 + 16} textAnchor="middle" className="plan__note">
                      {space.note}
                    </text>
                  )}
                </>
              );
              return space.href ? (
                <a key={space.id} href={space.href} className="plan__link" aria-label={space.label}>
                  {body}
                </a>
              ) : (
                <g key={space.id} aria-label={`${space.label}, ${space.note}`} role="img">
                  {body}
                </g>
              );
            })}

            {rooms.map(({ exhibition, rect }) => {
              if (!rect) return null;
              const roomStatus = exhibition.status === 'open' ? status(exhibition.id) : 'preparation';
              return (
                <a
                  key={exhibition.id}
                  href={hrefs.exhibition(exhibition.id)}
                  className={`plan__link plan__room is-${roomStatus}${selected === exhibition.id ? ' is-selected' : ''}`}
                  onMouseEnter={() => setSelected(exhibition.id)}
                  onFocus={() => setSelected(exhibition.id)}
                  aria-label={`Room ${exhibition.number}: ${exhibition.title}. ${roomStatus === 'preparation' ? 'In preparation' : roomStatus}.`}
                >
                  <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} className="plan__room-fill" />
                  {roomStatus === 'unvisited' && <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill="url(#hatch)" opacity="0.5" />}
                  <text x={rect.x + 16} y={rect.y + 46} className="plan__room-num">{exhibition.number}</text>
                  <text x={rect.x + 16} y={rect.y + 76} className="plan__room-title">
                    {wrapTitle(exhibition.title).map((line, i) => (
                      <tspan key={line} x={rect.x + 16} dy={i === 0 ? 0 : 19}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                  <text x={rect.x + 16} y={rect.y + rect.h - 18} className="plan__room-state">
                    {roomStatus === 'preparation' ? 'In preparation' : roomStatus === 'completed' ? `Completed · ${state.highScores[exhibition.id] ?? 0} DP` : roomStatus === 'visited' ? 'Visited' : 'Not visited'}
                  </text>
                  {/* Door into the corridor, only for rooms that touch it */}
                  {rect.y + rect.h === CORRIDOR_NORTH && <line x1={rect.x + rect.w / 2 - 22} y1={rect.y + rect.h} x2={rect.x + rect.w / 2 + 22} y2={rect.y + rect.h} stroke="#F1EEE6" strokeWidth="6" />}
                </a>
              );
            })}

            {/* Doors from the corridor to the south rooms and reception */}
            <g stroke="#F1EEE6" strokeWidth="6">
              <line x1="180" y1="450" x2="230" y2="450" />
              <line x1="770" y1="450" x2="820" y2="450" />
              <line x1="470" y1="540" x2="530" y2="540" />
              <line x1="480" y1="650" x2="520" y2="650" />
            </g>

            {hereRect && (
              <g className="plan__here" transform={here.startsWith('exhibition:') ? `translate(${hereRect.x + hereRect.w - 26} ${hereRect.y + 26})` : here === 'gallery' ? `translate(${hereRect.x + 40} ${hereRect.y + hereRect.h / 2})` : here === 'entrance' ? `translate(${hereRect.x + hereRect.w + 16} ${hereRect.y + hereRect.h / 2})` : `translate(${hereRect.x + hereRect.w / 2} ${hereRect.y + hereRect.h / 2 - 34})`}>
                <circle r="14" className="plan__here-pulse" />
                <circle r="7" />
                <text x={here === 'gallery' || here === 'entrance' ? 20 : -16} y="5" textAnchor={here === 'gallery' || here === 'entrance' ? 'start' : 'end'} className="plan__here-label">You are here</text>
              </g>
            )}
          </svg>
          <p className="plan-sheet__hint">Swipe sideways to see the whole plan.</p>
          <ul className="plan-key" aria-label="Key">
            <li><span className="plan-key__swatch is-unvisited" /> Not visited</li>
            <li><span className="plan-key__swatch is-visited" /> Visited</li>
            <li><span className="plan-key__swatch is-completed" /> Installation completed</li>
            <li><span className="plan-key__swatch is-here" /> You are here</li>
          </ul>
        </div>

        <aside className="plan-detail" aria-live="polite">
          <p className="plan-detail__num">{chosen.number}</p>
          <p className="eyebrow">Room {chosen.number}{chosen.organisation ? ` · ${chosen.organisation}` : ''}</p>
          <h2 className="plan-detail__title">{chosen.title}</h2>
          {chosen.speakerNames.length > 0 && <p className="plan-detail__speakers">{chosen.speakerNames.join(', ')}</p>}
          <p className="plan-detail__text">{chosen.teaser}</p>
          {chosen.status === 'open' && (
            <dl className="plan-detail__facts">
              <div><dt>Visit</dt><dd>{state.visited.includes(chosen.id) ? 'Visited' : 'Not yet visited'}</dd></div>
              <div><dt>Installation</dt><dd>{state.completed.includes(chosen.id) ? 'Completed' : 'Not completed'}</dd></div>
              <div><dt>Points</dt><dd>{chosen.game ? `${state.highScores[chosen.id] ?? 0} of ${chosen.game.max}` : 'None'}</dd></div>
            </dl>
          )}
          <a className="btn btn--primary" href={hrefs.exhibition(chosen.id)}>
            Go to room {chosen.number} <span aria-hidden="true">→</span>
          </a>
        </aside>
      </div>
    </main>
  );
}
