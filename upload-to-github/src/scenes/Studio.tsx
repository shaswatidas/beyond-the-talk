import { useEffect, useRef, useState, type ReactNode } from 'react';
import { curator, type StudioPhoto } from '../content/studio';
import { useMuseum } from '../museum/MuseumProvider';

/**
 * About the creator: a space for getting to know Shaswati. It opens on one scene, About me, with
 * photo cards that keep moving through her portraits and the things she loves. Below it: the food
 * she loves exploring, beautiful places and sunsets, how she learns and how to reach her. Text and
 * photos live in content/studio.ts; anything she has not written yet shows as a labelled gap.
 */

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

/** A card of photos that dissolve into one another, each drifting slowly. Still when motion is reduced. */
function MovingPhotos({ photos, delay = 0, every = 4200 }: { photos: StudioPhoto[]; delay?: number; every?: number }) {
  const { calm } = useMuseum();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (calm || photos.length < 2) return;
    let timer = 0;
    const start = window.setTimeout(() => {
      setIndex((i) => (i + 1) % photos.length);
      timer = window.setInterval(() => setIndex((i) => (i + 1) % photos.length), every);
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [calm, photos.length, delay, every]);
  return (
    <div className="moving">
      {photos.map((item, i) => (
        <img
          key={item.src}
          className={`moving__img${i === index ? ' is-current' : ''}`}
          src={item.src}
          alt={item.alt}
          aria-hidden={i !== index}
          decoding="async"
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
    </div>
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
  // Three moving cards: the food she explores, the curator herself, and the places she loves.
  const placesCard = [...curator.places, ...curator.food.slice(0, 2)];

  return (
    <main id="main" className="studio">
      {/* 01 About me: one scene of glass cards over the blurred studio. The photo cards keep moving. */}
      <section className="hall" id="studio-about" aria-labelledby="studio-about-title">
        <nav className="hall__nav" aria-label="Sections of the studio">
          <h1>About the creator</h1>
          <button type="button" onClick={() => goTo('about', calm)} aria-current="true">About</button>
          <button type="button" onClick={() => goTo('food', calm)}>Food</button>
          <button type="button" onClick={() => goTo('places', calm)}>Places</button>
          <button type="button" onClick={() => goTo('letters', calm)}>Say hello</button>
        </nav>
        <div className="hall__stage">
          <div className="gcard gcard--photo gcard--far-left">
            <MovingPhotos photos={curator.food} delay={1400} />
          </div>
          <article className="gcard gcard--text gcard--focus">
            <p className="gcard__kicker">01 · About me</p>
            <h2 className="gcard__name" id="studio-about-title">{curator.name}</h2>
            <p className="gcard__lede">{curator.introduction[0]}</p>
            {curator.introduction.slice(1).map((paragraph) => (
              <p key={paragraph} className="gcard__more">{paragraph}</p>
            ))}
            <dl className="gcard__facts">
              {curator.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="gcard__kicker gcard__kicker--loves">Things I love</p>
            <ul className="gcard__loves">
              {curator.loves.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <div className="gcard gcard--photo gcard--focus-photo">
            <MovingPhotos photos={curator.portraits} />
          </div>
          <div className="gcard gcard--photo gcard--far-right">
            <MovingPhotos photos={placesCard} delay={2800} />
          </div>
        </div>
        <div className="hall__bar">
          <span>{curator.name} · {curator.role}</span>
          <button type="button" onClick={() => goTo('food', calm)} aria-label="Go on to the food board">
            ↓
          </button>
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
          </figure>
          {otherPlaces.map((item) => (
            <figure key={item.src} className="golden__frame">
              <img src={item.src} alt={item.alt} decoding="async" loading="lazy" />
            </figure>
          ))}
        </div>
      </section>

      {/* 04 Learning, and 05 contact */}
      <div className="studio__chapters">
        <section className="studio__chapter" id="studio-learning" aria-labelledby="studio-learning-title">
          <p className="studio__chapter-num" aria-hidden="true">04</p>
          <div>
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
