import { useEffect, useState } from 'react';
import { SlideViewer } from '../components/SlideViewer';
import type { Speaker } from '../content/types';
import { LaunchWorkshop } from '../games/LaunchWorkshop';
import { Relay } from '../games/Relay';
import { exhibitions, findExhibition } from '../museum/exhibitions';
import type { Exhibition as ExhibitionData } from '../museum/exhibitions';
import { guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';

/**
 * One exhibition room, built from the exhibition data. The same structure serves every lecture;
 * the palette, artwork and installation make each room its own.
 */
/** Each open room's photograph and where its central canvas sits in it (percent of the photo). */
type Rect = { left: string; top: string; width: string; height: string };
/** Each open room's photograph and where its three hung plates sit in it (percent of the photo). The plates restate the session's own structure. */
const ROOM_PHOTOS: Record<string, { src: string; plates: { src: string; rect: Rect }[] }> = {
  launchlab: {
    src: '/museum/room-01.jpg',
    plates: [
      { src: '/museum/plates/launchlab-left.jpg', rect: { left: '20.8%', top: '38.6%', width: '7.6%', height: '15.9%' } },
      { src: '/museum/plates/launchlab-centre.jpg', rect: { left: '40.6%', top: '32.5%', width: '18.9%', height: '24.1%' } },
      { src: '/museum/plates/launchlab-right.jpg', rect: { left: '71.7%', top: '38.8%', width: '7.8%', height: '15.6%' } },
    ],
  },
  'ai-marketing-team': {
    src: '/museum/room-02.jpg',
    plates: [
      { src: '/museum/plates/marketing-left.jpg', rect: { left: '17.5%', top: '36.4%', width: '8.7%', height: '15%' } },
      { src: '/museum/plates/marketing-centre.jpg', rect: { left: '39.2%', top: '27.3%', width: '21.5%', height: '27.4%' } },
      { src: '/museum/plates/marketing-right.jpg', rect: { left: '74%', top: '36.4%', width: '8.3%', height: '15%' } },
    ],
  },
};
const roomPhoto = (id: string) => ROOM_PHOTOS[id] ?? ROOM_PHOTOS.launchlab;

export function Exhibition({ id }: { id: string }) {
  const exhibition = findExhibition(id)!;
  const { state, dispatch } = useMuseum();
  const { speak } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (exhibition.status === 'open') dispatch({ type: 'visit', id: exhibition.id });
  }, [exhibition, dispatch]);

  useEffect(() => {
    if (guide) speak(`exhibition-${exhibition.id}`, exhibition.status === 'open' ? guide.dialogue.exhibition : 'Nothing hangs here yet. This room is waiting for the next conversation.');
  }, [guide, exhibition, speak]);

  const style = {
    ['--accent' as string]: exhibition.palette.accent,
    ['--room' as string]: exhibition.palette.wall,
    ['--deep' as string]: exhibition.palette.deep,
    ['--ink' as string]: exhibition.palette.ink,
  };

  if (exhibition.status !== 'open' || !exhibition.session) {
    return (
      <main id="main" className="room room--preparation" style={style}>
        <ReturnBar />
        <div className="room__inner">
          <p className="room__num" aria-hidden="true">{exhibition.number}</p>
          <p className="eyebrow">Exhibition {exhibition.number} · In preparation</p>
          <h1 className="room__title">{exhibition.title}</h1>
          <p className="room__lede">{exhibition.teaser}</p>
          <div className="unfinished" aria-hidden="true">
            <span className="unfinished__frame" />
            <span className="unfinished__frame unfinished__frame--tall" />
            <span className="unfinished__frame" />
          </div>
          <p className="room__lede">
            In the meantime, the open rooms are{' '}
            {exhibitions
              .filter((item) => item.status === 'open')
              .map((item, index, list) => (
                <span key={item.id}>
                  <a href={hrefs.exhibition(item.id)}>
                    {item.number} {item.title}
                  </a>
                  {index < list.length - 1 ? ' and ' : '.'}
                </span>
              ))}
          </p>
        </div>
      </main>
    );
  }

  const session = exhibition.session;
  const others = exhibitions.filter((item) => item.status === 'open');
  const index = others.findIndex((item) => item.id === exhibition.id);
  const nextRoom = others[index + 1];

  return (
    <main id="main" className="room" style={style}>
      {/* The room itself: a photographed gallery with the exhibition image hung in the central frame. */}
      <div className="room__view" aria-hidden="true">
        <div className="photo-stage">
          <img className="photo-stage__img" src={roomPhoto(exhibition.id).src} alt="" decoding="async" fetchPriority="high" />
          {roomPhoto(exhibition.id).plates.map((plate) => (
            <span key={plate.src} className="room__canvas" style={plate.rect}>
              <img src={plate.src} alt="" decoding="async" />
            </span>
          ))}
        </div>
      </div>
      <ReturnBar />

      {/* A. Exhibition introduction */}
      <header className="room__intro">
        <div className="room__intro-text">
          <p className="room__num" aria-hidden="true">{exhibition.number}</p>
          <p className="eyebrow">
            Exhibition {exhibition.number} · {exhibition.organisation}
          </p>
          <h1 className="room__title">{exhibition.title}</h1>
          <p className="room__topic">{session.topicLabel}</p>
          <dl className="room__facts">
            <div>
              <dt>{session.speakers.length > 1 ? 'Speakers' : 'Speaker'}</dt>
              <dd>{session.speakers.map((speaker) => speaker.name).join(', ')}</dd>
            </div>
            <div>
              <dt>Organisation</dt>
              <dd>{exhibition.organisation}</dd>
            </div>
            <div>
              <dt>Lecture date</dt>
              <dd>{session.date ? new Date(`${session.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'To be confirmed'}</dd>
            </div>
            <div>
              <dt>Central theme</dt>
              <dd>{exhibition.theme}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="room__body">
        {/* B. Meet the contributors */}
        <section className="room__section" aria-labelledby="contributors">
          <SectionHead id="contributors" letter="B" title={session.speakers.length > 1 ? 'The speakers' : 'The speaker'} />
          <ul className="contributors">
            {session.speakers.map((speaker) => (
              <Contributor key={speaker.name} speaker={speaker} organisation={exhibition.organisation} />
            ))}
          </ul>
        </section>

        {/* C. My notes */}
        <section className="room__section curator-note" aria-labelledby="curator-note">
          <SectionHead id="curator-note" letter="C" title="My notes" />
          <p className="tag tag--curator">In Shaswati&apos;s words</p>
          {session.reflection.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="curator-note__text">
              {paragraph}
            </p>
          ))}
        </section>

        {/* D. The lecture in brief */}
        {session.summary && (
          <section className="room__section" aria-labelledby="brief">
            <SectionHead id="brief" letter="D" title="The lecture in brief" />
            <p className="tag tag--speaker">From the session</p>
            <p className="room__lede">{session.summary.intro}</p>
            <ol className="brief-panels">
              {session.summary.parts.map((part, partIndex) => (
                <li key={part.title}>
                  <span className="brief-panels__num" aria-hidden="true">{partIndex + 1}</span>
                  <h3>{part.title}</h3>
                  <p>{part.text}</p>
                </li>
              ))}
            </ol>
            {session.summary.closing && (
              <p className="brief-callout">
                <span>{session.summary.calloutLabel ?? 'The task'}</span>
                {session.summary.closing}
              </p>
            )}
          </section>
        )}

        {/* E. The collection of learnings */}
        <section className="room__section" aria-labelledby="learnings">
          <SectionHead id="learnings" letter="E" title="The collection of learnings" />
          <ul className="cases">
            {session.learningPoints.map((point, pointIndex) => (
              <LearningCase key={point.title} number={pointIndex + 1} title={point.title} summary={point.summary} detail={point.detail} />
            ))}
          </ul>
        </section>
      </div>

      {/* F. The moment that stayed with me */}
      <section className="moment" aria-labelledby="moment">
        <div className="moment__beam" aria-hidden="true" />
        <p className="eyebrow moment__eyebrow" id="moment">
          F · The moment that stayed with me
        </p>
        <blockquote className="moment__quote">
          <p>{session.takeaway}</p>
        </blockquote>
        {exhibition.stayedWhy && (
          <p className="moment__why">
            <span className="tag tag--curator">Why it stayed</span> {exhibition.stayedWhy}
          </p>
        )}
      </section>

      <div className="room__body">
        {/* G. Beyond the exhibition */}
        <section className="room__section" aria-labelledby="beyond">
          <SectionHead id="beyond" letter="G" title="Beyond the exhibition" />
          {exhibition.connections.length > 0 && (
            <div className="connections">
              {exhibition.connections.map((connection) => {
                const target = findExhibition(connection.to);
                return (
                  <p key={connection.to} className="connection">
                    <span className="tag">Connection</span> {connection.text}{' '}
                    {target && <a href={hrefs.exhibition(target.id)}>Visit Exhibition {target.number}</a>}
                  </p>
                );
              })}
            </div>
          )}
          <p className="placeholder-note">
            <strong>Curator&apos;s placeholder.</strong> Additional research, real-world examples, practical applications and open questions
            for this room will be added by Shaswati. Nothing has been written here on her behalf.
          </p>
          {session.slides && <Slides deck={session.slides} />}
        </section>

        {/* H. The interactive installation, and I. Take something with you */}
        {exhibition.game && (
          <section className="room__section installation" aria-labelledby="installation">
            <SectionHead id="installation" letter="H" title={`Installation: ${exhibition.game.title}`} />
            <p className="room__lede">{exhibition.game.objective}</p>
            {exhibition.game.kind === 'launch-workshop' && <LaunchWorkshop exhibition={exhibition} />}
            {exhibition.game.kind === 'relay' && <Relay exhibition={exhibition} />}
          </section>
        )}

        {exhibition.perspectiveQuestion && <Perspective exhibition={exhibition} />}

        <nav className="room__exit" aria-label="Leave the room">
          <a className="btn btn--primary btn--large" href={hrefs.gallery}>
            <span aria-hidden="true">←</span> Return to Gallery
          </a>
          {nextRoom && (
            <a className="btn btn--quiet" href={hrefs.exhibition(nextRoom.id)}>
              Next room: {nextRoom.number} {nextRoom.title}
            </a>
          )}
          <a className="btn btn--quiet" href={hrefs.plan}>
            Floor plan
          </a>
        </nav>
      </div>
    </main>
  );
}

function ReturnBar() {
  return (
    <div className="return-bar">
      <a href={hrefs.gallery}>
        <span aria-hidden="true">←</span> Return to Gallery
      </a>
    </div>
  );
}

function SectionHead({ id, letter, title }: { id: string; letter: string; title: string }) {
  return (
    <h2 className="section-head" id={id}>
      <span aria-hidden="true">{letter}</span>
      {title}
    </h2>
  );
}

function Contributor({ speaker, organisation }: { speaker: Speaker; organisation: string }) {
  const portrait = speaker.image ? (
    <img src={speaker.image} alt={`Portrait of ${speaker.name}`} style={{ objectPosition: speaker.imagePosition }} loading="lazy" decoding="async" />
  ) : (
    <span className="contributor__initial" aria-hidden="true">
      {speaker.initials}
    </span>
  );
  return (
    <li className="contributor">
      {speaker.linkedin ? (
        <a
          className="contributor__portrait contributor__portrait--link"
          href={speaker.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${speaker.name} on LinkedIn (opens in a new tab)`}
          title={`${speaker.name} on LinkedIn`}
        >
          {portrait}
        </a>
      ) : (
        <div className="contributor__portrait">{portrait}</div>
      )}
      <div className="contributor__plaque">
        <p className="contributor__name">{speaker.name}</p>
        <p className="contributor__org">{organisation}</p>
        <p className="contributor__bio">Biography to be added from verified information.</p>
      </div>
    </li>
  );
}

/** React 18's types predate the inert attribute; pass it through as a plain attribute. */
const inertWhen = (on: boolean) => (on ? ({ inert: '' } as Record<string, string>) : {});

function LearningCase({ number, title, summary, detail }: { number: number; title: string; summary: string; detail?: string[] }) {
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(detail && detail.length > 0);
  return (
    <li className={`case${open ? ' is-open' : ''}`}>
      <div className="case__card">
        <div className="case__glass case__face case__face--front" aria-hidden={open || undefined} {...inertWhen(open)}>
          <p className="case__num">Artefact {String(number).padStart(2, '0')}</p>
          <h3 className="case__title">{title}</h3>
          <p className="case__summary">{summary}</p>
          {hasDetail && (
            <button type="button" className="case__toggle" aria-expanded={open} onClick={() => setOpen(true)}>
              Open the case
            </button>
          )}
        </div>
        {hasDetail && (
          <div className="case__glass case__face case__face--back" aria-hidden={!open || undefined} {...inertWhen(!open)}>
            <p className="case__num">Artefact {String(number).padStart(2, '0')} · the detail</p>
            <div className="case__detail" tabIndex={0} role="region" aria-label="Artefact detail">
              {detail!.map((paragraph) => (
                <p key={paragraph.slice(0, 30)}>{paragraph}</p>
              ))}
            </div>
            <button type="button" className="case__toggle" onClick={() => setOpen(false)}>
              Close the case
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

function Slides({ deck }: { deck: NonNullable<ExhibitionData['session']>['slides'] & object }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <div className="archive-drawer">
      <button type="button" className="archive-drawer__toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>From the archive</span> The session slides · {deck.slides.length} slides
      </button>
      {open && <SlideViewer deck={deck} index={index} onChange={setIndex} />}
    </div>
  );
}

function Perspective({ exhibition }: { exhibition: ExhibitionData }) {
  const { state, dispatch } = useMuseum();
  const saved = state.reflections[exhibition.id] ?? '';
  const [text, setText] = useState(saved);
  const [justSaved, setJustSaved] = useState(false);
  return (
    <section className="room__section perspective" aria-labelledby={`perspective-${exhibition.id}`}>
      <h2 className="section-head" id={`perspective-${exhibition.id}`}>
        <span aria-hidden="true">+</span>The wall of perspectives
      </h2>
      <label className="perspective__q" htmlFor={`perspective-text-${exhibition.id}`}>
        {exhibition.perspectiveQuestion}
      </label>
      <textarea id={`perspective-text-${exhibition.id}`} value={text} maxLength={2000} rows={4} onChange={(event) => { setText(event.target.value); setJustSaved(false); }} />
      <div className="perspective__row">
        <button
          type="button"
          className="btn btn--quiet"
          disabled={text.trim() === saved.trim()}
          onClick={() => {
            dispatch({ type: 'reflect', id: exhibition.id, text });
            setJustSaved(true);
          }}
        >
          Pin it to your wall
        </button>
        <p className="perspective__note" aria-live="polite">
          {justSaved ? 'Saved. ' : ''}Your reflection is saved in this browser only. It is not shared or published.
        </p>
      </div>
    </section>
  );
}
