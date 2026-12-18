import { useEffect, useRef, useState, type ReactNode } from 'react';
import { curator, gameReasoning, journal, processGaps } from '../content/studio';
import { exhibitions } from '../museum/exhibitions';
import { guideList, guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';

/**
 * The Curator's Studio (About). A photographed studio with objects you can pick up: each one opens a
 * chapter about the curator or about how the museum was made. The same chapters are printed below the
 * room for visitors who would rather read straight through. Text lives in content/studio.ts; only
 * supplied facts are used, and anything not yet written shows as a labelled gap.
 */

type Rect = { left: string; top: string; width: string; height: string };

interface StudioObject {
  id: string;
  /** What the object is, as on a museum label. */
  object: string;
  /** The chapter it opens. */
  title: string;
  rect: Rect;
  /** Where the label sits relative to the object. */
  label?: 'above' | 'below';
}

/** Hotspots, as percentages of the studio photograph (2720 x 1530). */
const OBJECTS: StudioObject[] = [
  { id: 'curator', object: 'Framed photograph', title: 'The curator', rect: { left: '61.3%', top: '52.6%', width: '4.6%', height: '9.6%' }, label: 'above' },
  { id: 'journal', object: 'Development journal', title: 'Behind the museum', rect: { left: '39.4%', top: '57.4%', width: '9.6%', height: '6.4%' }, label: 'below' },
  { id: 'sketchbook', object: 'Sketchbooks', title: 'Drawing the guides', rect: { left: '51.8%', top: '54.6%', width: '8.2%', height: '8.6%' }, label: 'below' },
  { id: 'moodboard', object: 'Moodboard', title: 'The look of the museum', rect: { left: '32.3%', top: '24.1%', width: '22.5%', height: '27.2%' }, label: 'above' },
  { id: 'plan', object: 'Architectural drawing', title: 'Planning the building', rect: { left: '56.4%', top: '25.9%', width: '13.6%', height: '24.2%' }, label: 'above' },
  { id: 'shelf', object: 'Bookshelf', title: 'How I learn', rect: { left: '79.4%', top: '4%', width: '20%', height: '58%' }, label: 'below' },
  { id: 'letters', object: 'Letter tray', title: 'Write to the curator', rect: { left: '84.6%', top: '62.2%', width: '12.4%', height: '10.4%' }, label: 'below' },
];

function Gap({ children }: { children: ReactNode }) {
  return (
    <p className="placeholder-note">
      <strong>To be written by Shaswati.</strong> {children}
    </p>
  );
}

function ChapterBody({ id }: { id: string }) {
  switch (id) {
    case 'curator':
      return (
        <div className="chapter chapter--curator">
          <figure className="chapter__portrait">
            <img src={curator.portrait} alt={`Portrait of ${curator.name}`} decoding="async" loading="lazy" />
          </figure>
          <div>
            <p className="studio__lede">{curator.introduction[0]}</p>
            {curator.introduction.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <dl className="studio__facts">
              {curator.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      );
    case 'journal':
      return (
        <div className="chapter">
          <ol className="journal">
            {journal.map((entry) => (
              <li key={entry.date + entry.title}>
                <p className="journal__date">{entry.date}</p>
                <h4 className="journal__title">{entry.title}</h4>
                <p>{entry.text}</p>
              </li>
            ))}
          </ol>
          <h4 className="chapter__h">Why each game looks the way it does</h4>
          <ul className="reasoning">
            {gameReasoning.map((item) => (
              <li key={item.game}>
                <span className="reasoning__room">{item.exhibition}</span>
                <strong>{item.game}.</strong> {item.text}
              </li>
            ))}
          </ul>
          <h4 className="chapter__h">Still to add</h4>
          <Gap>
            {processGaps.join(' ')}
          </Gap>
        </div>
      );
    case 'sketchbook':
      return (
        <div className="chapter">
          <p>
            Every visitor chooses a guide at reception. The first three guides were replaced by Hazel, Asha and Ren, drawn in an animated-film style,
            each with a standing pose, a wave and a walk.
          </p>
          <div className="sketch-sheet">
            {guideList.map((item) => (
              <figure key={item.id} className="sketch-card">
                <img src={`/museum/guides/${item.id}-portrait.webp`} alt={`${item.name}, ${item.role}`} decoding="async" loading="lazy" />
                <figcaption>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <h4 className="chapter__h">The walk, frame by frame</h4>
          <p>
            The walk took the most rounds. A three-frame cycle looked stiff, and blending between poses left ghosting, so the final walks are
            built from poses drawn one by one.
          </p>
          <div className="walk-strips">
            {guideList.map((item) => (
              <div key={item.id} className="walk-strip" role="img" aria-label={`${item.name}'s walk cycle, every frame side by side`}>
                <img src={`/museum/guides/${item.id}-walk-loop.webp`} alt="" decoding="async" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      );
    case 'moodboard':
      return (
        <div className="chapter">
          <p>
            The brief asked for a contemporary European museum: limestone and travertine, high ceilings, framed paintings, refined signage and
            soft natural light. Warm and welcoming, never a corporate site or a children&apos;s game.
          </p>
          <ul className="palette">
            {[
              ['Limestone', '#F1EEE6'],
              ['Charcoal', '#262724'],
              ['Oxblood', '#792F3D'],
              ['Muted olive', '#777D68'],
              ['Warm sand', '#C4B8A5'],
              ['Soft white', '#FAF8F3'],
            ].map(([name, hex]) => (
              <li key={hex}>
                <span className="palette__chip" style={{ background: hex }} />
                <strong>{name}</strong>
                <code>{hex}</code>
              </li>
            ))}
          </ul>
          <div className="type-specimens">
            <p className="type-specimen type-specimen--serif">
              <span>Bodoni Moda</span>Exhibition titles and signage
            </p>
            <p className="type-specimen type-specimen--sans">
              <span>Manrope</span>Body text, labels and navigation
            </p>
          </div>
          <p>Each exhibition then adds its own accent colour, so the rooms feel related but never identical.</p>
          <ul className="accent-row" aria-label="Exhibition accent colours">
            {exhibitions
              .filter((item) => item.status === 'open')
              .map((item) => (
                <li key={item.id}>
                  <span className="palette__chip" style={{ background: item.palette.accent }} />
                  {item.number}
                </li>
              ))}
          </ul>
        </div>
      );
    case 'plan':
      return (
        <div className="chapter">
          <p>
            The museum is laid out like a real building, so the floor plan can be a map rather than a menu: the entrance and its guards,
            the reception where you choose a guide, a long gallery corridor, a numbered room for each lecture, a room kept for the next one,
            this studio, and your collection.
          </p>
          <p>
            Rooms can be visited in any order, and new exhibitions are added as room definitions, so the plan grows without being redrawn.
          </p>
          <p>
            <a className="studio__link" href={hrefs.plan}>
              Open the floor plan <span aria-hidden="true">→</span>
            </a>
          </p>
        </div>
      );
    case 'shelf':
      return (
        <div className="chapter">
          {curator.approachToLearning ? (
            curator.approachToLearning.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <Gap>Her approach to learning.</Gap>
          )}
          <h4 className="chapter__h">Creative philosophy</h4>
          {curator.creativePhilosophy ? (
            curator.creativePhilosophy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <Gap>Her creative philosophy, and her interest in understanding people, ideas and brands.</Gap>
          )}
        </div>
      );
    case 'letters': {
      const { linkedin, portfolio, email } = curator.links;
      const any = linkedin || portfolio || email;
      return (
        <div className="chapter">
          {any && (
            <ul className="letters">
              {linkedin && (
                <li>
                  <a href={linkedin.href} target="_blank" rel="noreferrer">{linkedin.label}</a>
                </li>
              )}
              {portfolio && (
                <li>
                  <a href={portfolio.href} target="_blank" rel="noreferrer">{portfolio.label}</a>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
            </ul>
          )}
          {(!linkedin || !portfolio || !email) && (
            <Gap>
              {[!linkedin && 'LinkedIn link', !portfolio && 'portfolio link', !email && 'contact email'].filter(Boolean).join(', ')}.
            </Gap>
          )}
        </div>
      );
    }
    default:
      return null;
  }
}

function ObjectDialog({ object, onClose }: { object: StudioObject | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (object && !dialog.open) dialog.showModal();
    if (!object && dialog.open) dialog.close();
  }, [object]);
  return (
    <dialog
      ref={ref}
      className="object-dialog"
      onClose={onClose}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby="object-dialog-title"
    >
      {object && (
        <article className="object-card">
          <header className="object-card__head">
            <p className="eyebrow">{object.object}</p>
            <h2 id="object-dialog-title">{object.title}</h2>
            <button type="button" className="object-card__close" onClick={onClose} aria-label="Put it back">
              ×
            </button>
          </header>
          <ChapterBody id={object.id} />
        </article>
      )}
    </dialog>
  );
}

export function Studio() {
  const { state } = useMuseum();
  const { speak } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;
  const [open, setOpen] = useState<StudioObject | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide) speak('studio', guide.dialogue.studio);
  }, [guide, speak]);

  return (
    <main id="main" className="studio">
      <section className="studio__view" aria-label="The curator's studio. Choose an object to look closer.">
        <div className="photo-stage">
          <img className="photo-stage__img" src="/museum/studio.jpg" alt="" decoding="async" fetchPriority="high" />
          {OBJECTS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`studio-object studio-object--${item.label ?? 'above'}`}
              style={item.rect}
              onClick={() => setOpen(item)}
              aria-haspopup="dialog"
            >
              <span className="studio-object__dot" aria-hidden="true">{index + 1}</span>
              <span className="studio-object__label">
                <span>{item.object}</span>
                {item.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      <header className="studio__intro">
        <p className="eyebrow">{curator.role}</p>
        <h1 className="studio__title">The Curator&apos;s Studio</h1>
        <p className="studio__name">{curator.name}</p>
        <p className="studio__hint">
          This is where the museum is made. Pick up anything on the desk or the walls to look closer, or read the studio straight through
          below.
        </p>
        <ul className="studio__index">
          {OBJECTS.map((item, index) => (
            <li key={item.id}>
              <button type="button" onClick={() => setOpen(item)} aria-haspopup="dialog">
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <strong>{item.title}</strong>
                <em>{item.object}</em>
              </button>
            </li>
          ))}
        </ul>
      </header>

      <div className="studio__chapters">
        {OBJECTS.map((item, index) => (
          <section key={item.id} className="studio__chapter" id={`studio-${item.id}`} aria-labelledby={`studio-${item.id}-title`}>
            <p className="studio__chapter-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
            <div>
              <p className="eyebrow">{item.object}</p>
              <h2 className="studio__h" id={`studio-${item.id}-title`}>{item.title}</h2>
              <ChapterBody id={item.id} />
            </div>
          </section>
        ))}
      </div>

      <ObjectDialog object={open} onClose={() => setOpen(null)} />
    </main>
  );
}
