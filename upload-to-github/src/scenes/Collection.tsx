import { useEffect } from 'react';
import { ArtefactArt } from '../components/Artefacts';
import { exhibitions, maxPoints } from '../museum/exhibitions';
import { guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { hrefs } from '../museum/routes';

/** Your Collection: a display cabinet of the artefacts the visitor has earned, with empty cases for the rest. */
export function Collection() {
  const { state, points } = useMuseum();
  const { speak } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;
  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide) speak('collection', guide.dialogue.collection);
  }, [guide, speak]);

  const withArtefacts = exhibitions.filter((exhibition) => exhibition.artefact);
  const collected = withArtefacts.filter((exhibition) => state.artefacts.includes(exhibition.artefact!.id));

  return (
    <main id="main" className="collection-page">
      <header className="collection-page__head">
        <p className="eyebrow">A room of your own</p>
        <h1 className="collection-page__title">Your Collection</h1>
        <p className="collection-page__summary">
          {state.visitorName ? `${state.visitorName}, you` : 'You'} have visited {state.visited.length} of {exhibitions.filter((e) => e.status === 'open').length} open
          exhibitions, completed {state.completed.length} installation{state.completed.length === 1 ? '' : 's'}, earned {points} of {maxPoints} Discovery Points and
          collected {collected.length} of {withArtefacts.length} artefacts.
        </p>
      </header>
      <ul className="cabinet">
        {withArtefacts.map((exhibition) => {
          const artefact = exhibition.artefact!;
          const has = state.artefacts.includes(artefact.id);
          return (
            <li key={artefact.id} className={`vitrine${has ? ' is-full' : ' is-empty'}`} style={{ ['--accent' as string]: exhibition.palette.accent }}>
              <div className="vitrine__glass">
                {has ? <ArtefactArt id={artefact.id} className="vitrine__art" /> : <span className="vitrine__silhouette" aria-hidden="true" />}
              </div>
              <div className="vitrine__plinth">
                <p className="eyebrow">Exhibition {exhibition.number}</p>
                <h2 className="vitrine__name">{has ? artefact.name : 'An empty case'}</h2>
                {has ? (
                  <>
                    <p><span className="tag tag--speaker">Learning</span> {artefact.learning}</p>
                    <p><span className="tag tag--curator">Symbol</span> {artefact.symbolism}</p>
                    <p className="vitrine__score">Your best score: {state.highScores[exhibition.id] ?? 0} of {exhibition.game?.max ?? 100}</p>
                  </>
                ) : (
                  <p>Complete the installation in “{exhibition.title}” to place its artefact here.</p>
                )}
                <a href={hrefs.exhibition(exhibition.id)}>{has ? 'Revisit the exhibition' : 'Go to the exhibition'}</a>
              </div>
            </li>
          );
        })}
      </ul>
      {Object.keys(state.reflections).length > 0 && (
        <section className="my-wall" aria-labelledby="my-wall">
          <h2 id="my-wall" className="section-head">Your wall of perspectives</h2>
          <p className="placeholder-note">Kept in this browser only.</p>
          <ul>
            {Object.entries(state.reflections)
              .filter(([, text]) => text.trim())
              .map(([id, text]) => (
                <li key={id}>
                  <p className="eyebrow">{exhibitions.find((exhibition) => exhibition.id === id)?.title}</p>
                  <p>{text}</p>
                </li>
              ))}
          </ul>
        </section>
      )}
    </main>
  );
}
