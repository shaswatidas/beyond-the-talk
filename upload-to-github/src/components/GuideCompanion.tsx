import { useEffect, useState } from 'react';
import { guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { GuideFigure } from './GuideFigure';

/**
 * The selected guide in its companion position: standing in the left gutter of a room, with a
 * museum-style caption panel beside it. It never sits over text or controls; rooms keep that gutter free.
 * `inScene` hides the figure (the corridor draws its own) but keeps the captions.
 */
export function GuideCompanion({ inScene = false }: { inScene?: boolean }) {
  const { state, calm } = useMuseum();
  const { line, dismiss, pose } = useGuideVoice();
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setArrived(true), calm ? 0 : 900);
    return () => window.clearTimeout(id);
  }, [calm]);

  // Captions fade after a while so they never linger over the room.
  useEffect(() => {
    if (!line) return;
    const id = window.setTimeout(dismiss, 14000);
    return () => window.clearTimeout(id);
  }, [line, dismiss]);

  if (!state.guide) return null;
  const guide = guides[state.guide];
  const showFigure = !inScene && state.prefs.guideVisible;
  const showLine = state.prefs.dialogue && line;

  return (
    <aside className={`companion${inScene ? ' companion--scene' : ''}`} aria-label={`Your guide, ${guide.name}`}>
      {showFigure && (
        <div className={`companion__figure${arrived ? '' : ' companion__figure--arriving'}`}>
          <GuideFigure guide={guide.id} state={arrived ? pose : 'walk'} calm={calm} height={236} />
        </div>
      )}
      {showLine && (
        <div className="caption" role="status" aria-live="polite" key={line.key}>
          <p className="caption__who">
            {guide.name} <span>{guide.role}</span>
          </p>
          <p className="caption__text">{line.text}</p>
          <button type="button" className="caption__close" onClick={dismiss} aria-label="Dismiss the guide's note">
            ×
          </button>
        </div>
      )}
    </aside>
  );
}
