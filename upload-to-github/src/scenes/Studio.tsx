import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { curator, type StudioPhoto } from '../content/studio';
import { useMuseum } from '../museum/MuseumProvider';

/**
 * The Curator's Studio: a room for getting to know Shaswati. A photographed studio opens the visit;
 * the objects in it lead to her portrait slideshow and About me, the food she loves exploring, the
 * places and sunsets she loves, and how to reach her. Text and photos live in content/studio.ts;
 * anything she has not written yet shows as a labelled gap.
 */

type Rect = { left: string; top: string; width: string; height: string };

interface StudioObject {
  id: string;
  object: string;
  title: string;
  rect: Rect;
  label?: 'above' | 'below';
}

/** Hotspots, as percentages of the studio photograph (2720 x 1530). */
const OBJECTS: StudioObject[] = [
  { id: 'about', object: 'Framed photograph', title: 'About me', rect: { left: '61.3%', top: '52.6%', width: '4.6%', height: '9.6%' }, label: 'above' },
  { id: 'food', object: 'Moodboard', title: 'Exploring new food', rect: { left: '32.3%', top: '24.1%', width: '22.5%', height: '27.2%' }, label: 'above' },
  { id: 'places', object: 'The window', title: 'Places and sunsets', rect: { left: '1.6%', top: '4%', width: '9.2%', height: '74%' }, label: 'below' },
  { id: 'learning', object: 'Bookshelf', title: 'How I learn', rect: { left: '79.4%', top: '4%', width: '20%', height: '58%' }, label: 'below' },
  { id: 'letters', object: 'Letter tray', title: 'Say hello', rect: { left: '84.6%', top: '62.2%', width: '12.4%', height: '10.4%' }, label: 'below' },
];

function Gap({ children }: { children: ReactNode }) {
  return (
    <p className="placeholder-note">
      <strong>To be written by Shaswati.</strong> {children}
    </p>
  );
}

function goTo(id: string, calm: boolean) {
  document.getElementById(`studio-${id}`)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

/** Portrait slideshow in a gilt frame. Advances on its own unless the visitor prefers calm motion or is hovering. */
function Slideshow({ photos }: { photos: StudioPhoto[] }) {
  const { calm } = useMuseum();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const step = useCallback((by: number) => setIndex((i) => (i + by + photos.length) % photos.length), [photos.length]);

  useEffect(() => {
    if (calm || paused) return;
    const id = window.setInterval(() => step(1), 4500);
    return () => window.clearInterval(id);
  }, [calm, paused, step]);

  return (
    <figure
      className="slideshow"
      aria-roledescription="carousel"
      aria-label="Photos of Shaswati"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="slideshow__frame">
        {photos.map((item, i) => (
          <img
            key={item.src}
            className={`slideshow__img${i === index ? ' is-current' : ''}`}
            src={item.src}
            alt={item.alt}
            aria-hidden={i !== index}
            decoding="async"
          />
        ))}
      </div>
      <figcaption className="slideshow__bar">
        <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
          ←
        </button>
        <span className="slideshow__caption" aria-live="polite">
          {photos[index].caption}
        </span>
        <span className="slideshow__dots" aria-hidden="true">
          {photos.map((item, i) => (
            <span key={item.src} className={i === index ? 'is-current' : ''} />
          ))}
        </span>
        <button type="button" onClick={() => step(1)} aria-label="Next photo">
          →
        </button>
      </figcaption>
    </figure>
  );
}

export function Studio() {
  const { calm } = useMuseum();
  const placesRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // The golden-hour room warms from dusk blue to sunset orange as you scroll through it.
  useEffect(() => {
    const el = placesRef.current;
    if (!el) return;
    if (calm) {
      el.style.setProperty('--glow', '0.7');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (r.height + window.innerHeight * 0.6)));
      el.style.setProperty('--glow', t.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [calm]);

  const { linkedin, portfolio, email } = curator.links;
  const [sunset, ...otherPlaces] = curator.places;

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
              onClick={() => goTo(item.id, calm)}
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
        <p className="studio__hint">
          This is my corner of the museum, a place to get to know me. Pick up anything in the room, or wander down the page.
        </p>
        <ul className="studio__index">
          {OBJECTS.map((item, index) => (
            <li key={item.id}>
              <button type="button" onClick={() => goTo(item.id, calm)}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <strong>{item.title}</strong>
                <em>{item.object}</em>
              </button>
            </li>
          ))}
        </ul>
      </header>

      {/* 01 About me, beside a slideshow of photos */}
      <section className="meet" id="studio-about" aria-labelledby="studio-about-title">
        <Slideshow photos={curator.portraits} />
        <div className="meet__text">
          <p className="eyebrow">01 · About me</p>
          <h2 className="meet__name" id="studio-about-title">
            {curator.name}
          </h2>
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
      </section>

      {/* 02 Food, as a pinned moodboard */}
      <section className="tasting" id="studio-food" aria-labelledby="studio-food-title">
        <div className="tasting__head">
          <p className="eyebrow">02 · Things I love</p>
          <h2 className="tasting__title" id="studio-food-title">
            Exploring new food
          </h2>
          <p>I love trying dishes I haven&apos;t had before. This is my tasting board.</p>
        </div>
        <ul className="tasting__board">
          {curator.food.map((item, i) => (
            <li key={item.src} className={`pin pin--${i + 1}`}>
              <figure>
                <img src={item.src} alt={item.alt} decoding="async" loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* 03 Places and sunsets, a room that turns golden as you scroll */}
      <section className="golden" id="studio-places" ref={placesRef} aria-labelledby="studio-places-title">
        <div className="golden__head">
          <p className="eyebrow">03 · Things I love</p>
          <h2 className="golden__title" id="studio-places-title">
            Beautiful places, <em>and sunsets</em>
          </h2>
        </div>
        <div className="golden__wall">
          <figure className="golden__hero">
            <img src={sunset.src} alt={sunset.alt} decoding="async" loading="lazy" />
            <figcaption>{sunset.caption}</figcaption>
          </figure>
          {otherPlaces.map((item) => (
            <figure key={item.src} className="golden__frame">
              <img src={item.src} alt={item.alt} decoding="async" loading="lazy" />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 04 Learning, and 05 contact */}
      <div className="studio__chapters">
        <section className="studio__chapter" id="studio-learning" aria-labelledby="studio-learning-title">
          <p className="studio__chapter-num" aria-hidden="true">04</p>
          <div>
            <p className="eyebrow">Bookshelf</p>
            <h2 className="studio__h" id="studio-learning-title">How I learn</h2>
            {curator.approachToLearning ? (
              curator.approachToLearning.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
            ) : (
              <Gap>How she approaches learning, and what she reads or follows.</Gap>
            )}
          </div>
        </section>
        <section className="studio__chapter" id="studio-letters" aria-labelledby="studio-letters-title">
          <p className="studio__chapter-num" aria-hidden="true">05</p>
          <div>
            <p className="eyebrow">Letter tray</p>
            <h2 className="studio__h" id="studio-letters-title">Say hello</h2>
            {(linkedin || portfolio || email) && (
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
              <Gap>{[!linkedin && 'LinkedIn link', !portfolio && 'portfolio link', !email && 'contact email'].filter(Boolean).join(', ')}.</Gap>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
