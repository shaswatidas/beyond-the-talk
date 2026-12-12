import type { ReactNode } from 'react';
import { ArtefactArt } from '../components/Artefacts';
import type { Exhibition } from '../museum/exhibitions';
import { useMuseum } from '../museum/MuseumProvider';

/** The shared end of every installation: score, points earned, what it taught, and the artefact. */
export function GameResult({
  exhibition,
  score,
  gained,
  previousBest,
  onReplay,
  onCollect,
  children,
}: {
  exhibition: Exhibition;
  score: number;
  gained: number;
  previousBest: number;
  onReplay: () => void;
  onCollect?: () => void;
  children?: ReactNode;
}) {
  const { state, dispatch } = useMuseum();
  const game = exhibition.game!;
  const artefact = exhibition.artefact;
  const collected = artefact ? state.artefacts.includes(artefact.id) : false;
  return (
    <div className="result">
      <div className="result__score">
        <p className="eyebrow">Installation complete</p>
        <p className="result__number">
          {score}
          <span> / {game.max}</span>
        </p>
        <p className="result__note">
          {gained > 0
            ? `${gained} Discovery Points added to your pass.`
            : previousBest >= score && previousBest > 0
              ? `Your best here is still ${previousBest}. Points are only added when you improve on it.`
              : 'No new points this time.'}
        </p>
        <button type="button" className="btn btn--quiet" onClick={onReplay}>
          Play again
        </button>
      </div>
      <div className="result__why">
        <p className="eyebrow">Why this installation</p>
        <p>{game.rationale}</p>
        {children}
      </div>
      {artefact && (
        <div className="take">
          <p className="eyebrow">Take something with you</p>
          <div className="take__case">
            <ArtefactArt id={artefact.id} className={`take__art${collected ? ' is-collected' : ''}`} />
          </div>
          <h4 className="take__name">{artefact.name}</h4>
          <p className="take__learning">
            <span className="tag tag--speaker">From the session</span> {artefact.learning}
          </p>
          <p className="take__symbol">
            <span className="tag tag--curator">Curator&apos;s interpretation</span> {artefact.symbolism}
          </p>
          {collected ? (
            <p className="take__done">
              In your collection. <a href="#collection">Visit Your Collection</a>
            </p>
          ) : (
            <button type="button" className="btn btn--primary" onClick={() => {
                dispatch({ type: 'collect', artefactId: artefact.id });
                onCollect?.();
              }}>
              Add {artefact.name} to your collection
            </button>
          )}
        </div>
      )}
    </div>
  );
}
