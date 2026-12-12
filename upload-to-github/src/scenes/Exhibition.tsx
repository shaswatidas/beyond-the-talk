import { useEffect, useState } from 'react';
import { SlideViewer } from '../components/SlideViewer';
import type { Speaker } from '../content/types';
import { LaunchWalk } from '../games/LaunchWalk';
import { Relay } from '../games/Relay';
import { Harbour } from '../games/Harbour';
import { Studio } from '../games/Studio';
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
  'linkedin-influence': {
    src: '/museum/room-03.jpg',
    plates: [
      { src: '/museum/plates/linkedin-buy.jpg', rect: { left: '17.7%', top: '41.7%', width: '8%', height: '26%' } },
      { src: '/museum/plates/linkedin-eco.jpg', rect: { left: '38.3%', top: '44.6%', width: '23.6%', height: '22.4%' } },
      { src: '/museum/plates/linkedin-ai.jpg', rect: { left: '74.3%', top: '41.6%', width: '7.9%', height: '26.1%' } },
    ],
  },
  'cape-asean': {
    src: '/museum/room-04.jpg',
    plates: [
      { src: '/museum/plates/cape-network.jpg', rect: { left: '21.2%', top: '36.2%', width: '7.7%', height: '22.6%' } },
      { src: '/museum/plates/cape-scale.jpg', rect: { left: '38.3%', top: '35.8%', width: '23.2%', height: '23%' } },
      { src: '/museum/plates/cape-career.jpg', rect: { left: '71.1%', top: '36.2%', width: '7.7%', height: '22.6%' } },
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

      <div className="room__body">
        {/* F. The lecture slides */}
        {session.slides && (
          <section className="room__section" aria-labelledby="slides">
            <SectionHead id="slides" letter="F" title="The lecture slides" />
            <p className="tag tag--speaker">From the session</p>
            <LectureSlides deck={session.slides} />
          </section>
        )}

        {/* G. The interactive installation, then taking something with you */}
        {exhibition.game && (
          <section className="room__section installation" aria-labelledby="installation">
            <SectionHead id="installation" letter="G" title="The installation" />
            <p className="game-name">{exhibition.game.title}</p>
            <p className="room__lede">{exhibition.game.objective}</p>
            {exhibition.game.kind === 'launch-workshop' && <LaunchWalk exhibition={exhibition} />}
            {exhibition.game.kind === 'relay' && <Relay exhibition={exhibition} />}
            {exhibition.game.kind === 'harbour' && <Harbour exhibition={exhibition} />}
            {exhibition.game.kind === 'studio' && <Studio exhibition={exhibition} />}
          </section>
        )}

        <Keepsake exhibition={exhibition} />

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
        {speaker.role && <p className="contributor__bio">{speaker.role}</p>}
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

function LectureSlides({ deck }: { deck: NonNullable<ExhibitionData['session']>['slides'] & object }) {
  const [index, setIndex] = useState(0);
  return <SlideViewer deck={deck} index={index} onChange={setIndex} />;
}

/** The room's one-line lesson, drawn as a postcard that can be copied or saved. Uses only the session's own takeaway. */
function Keepsake({ exhibition }: { exhibition: ExhibitionData }) {
  const [note, setNote] = useState('');
  const learning = exhibition.artefact?.learning ?? exhibition.theme;
  const speakers = exhibition.session?.speakers.map((speaker) => speaker.name).join(', ') ?? '';
  const eyebrow = `Beyond the Talk · Exhibition ${exhibition.number} · ${exhibition.organisation}`;

  const copy = async () => {
    const text = `${exhibition.title}: ${learning} (${eyebrow})`;
    try {
      await navigator.clipboard.writeText(text);
      setNote('Copied. Paste it wherever you like.');
    } catch {
      setNote('Copying is not available in this browser. You can select the text on the postcard instead.');
    }
  };

  const download = () => {
    const width = 1200;
    const height = 800;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { wall, deep, accent, ink } = exhibition.palette;
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = deep;
    ctx.fillRect(0, 0, width, 150);
    ctx.fillStyle = '#f5f0e6';
    ctx.font = '700 26px Manrope, Helvetica, Arial, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(eyebrow.toUpperCase(), 70, 88);
    ctx.fillStyle = accent;
    ctx.fillRect(70, 215, 90, 6);
    ctx.fillStyle = ink;
    ctx.font = '600 64px "Bodoni Moda Variable", "Bodoni Moda", Georgia, serif';
    wrap(ctx, exhibition.title, 70, 300, width - 140, 74);
    ctx.font = '500 38px Manrope, Helvetica, Arial, sans-serif';
    wrap(ctx, learning, 70, 460, width - 140, 56);
    ctx.fillStyle = accent;
    ctx.font = '700 24px Manrope, Helvetica, Arial, sans-serif';
    ctx.fillText(speakers ? `From a session with ${speakers}` : 'From the session', 70, height - 70);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Beyond the Talk ${exhibition.title} postcard.png`;
      link.click();
      URL.revokeObjectURL(url);
      setNote('Saved as a picture.');
    }, 'image/png');
  };

  return (
    <section className="room__section keepsake" aria-labelledby={`keepsake-${exhibition.id}`}>
      <h2 className="section-head" id={`keepsake-${exhibition.id}`}>
        <span aria-hidden="true">H</span>Take the lesson with you
      </h2>
      <figure className="postcard">
        <figcaption className="postcard__band">{eyebrow}</figcaption>
        <div className="postcard__body">
          <h3 className="postcard__title">{exhibition.title}</h3>
          <p className="postcard__learning">{learning}</p>
          {speakers && <p className="postcard__from">From a session with {speakers}</p>}
        </div>
      </figure>
      <div className="keepsake__row">
        <button type="button" className="btn btn--primary" onClick={copy}>
          Copy the takeaway
        </button>
        <button type="button" className="btn btn--quiet" onClick={download}>
          Save as a postcard
        </button>
        <p className="keepsake__note" aria-live="polite">
          {note}
        </p>
      </div>
    </section>
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  let line = '';
  let cursor = y;
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cursor);
      line = word;
      cursor += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cursor);
}
