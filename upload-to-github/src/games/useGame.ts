import { useState } from 'react';
import type { Exhibition } from '../museum/exhibitions';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';
import { guides } from '../museum/guides';
import { recordScore } from '../museum/state';

/** Shared bookkeeping for an installation: start, finish with points, and guide reactions. */
export function useGame(exhibition: Exhibition) {
  const { state, dispatch, notifyAward } = useMuseum();
  const { speak, gesture } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;
  const game = exhibition.game!;
  const [result, setResult] = useState<{ score: number; gained: number; previousBest: number } | null>(null);

  return {
    result,
    best: state.highScores[game.id] ?? 0,
    start: () => {
      dispatch({ type: 'startGame', id: game.id });
      if (guide) speak(`game-start-${game.id}`, guide.dialogue.gameStart, { repeat: true });
      gesture('point', 1800);
    },
    react: (allRight: boolean) => {
      if (!guide) return;
      if (allRight) gesture('celebrate', 1800);
      else {
        gesture('think', 2200);
        speak(`retry-${Date.now()}`, guide.dialogue.gameRetry, { repeat: true });
      }
    },
    finish: (score: number) => {
      const previousBest = state.highScores[game.id] ?? 0;
      const { gained } = recordScore(state, game.id, score, game.max);
      dispatch({ type: 'finishGame', id: game.id, score, max: game.max });
      notifyAward(gained);
      setResult({ score: Math.min(game.max, score), gained, previousBest });
      if (guide) speak(`done-${Date.now()}`, guide.dialogue.gameDone, { repeat: true });
      gesture('celebrate', 2600);
    },
    collected: () => {
      if (guide) speak(`artefact-${game.id}`, guide.dialogue.artefact, { repeat: true });
      gesture('wave', 2000);
    },
    replay: () => setResult(null),
  };
}
