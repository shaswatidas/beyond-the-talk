import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { GuideState } from '../components/GuideFigure';

/**
 * What the guide is saying and doing right now. Rooms call `speak` with a context key; a line is shown
 * once per key per visit, so the guide does not repeat itself, and the visitor can dismiss it.
 */
interface Line {
  key: string;
  text: string;
}

interface VoiceValue {
  line: Line | null;
  pose: GuideState;
  speak: (key: string, text: string, options?: { repeat?: boolean }) => void;
  dismiss: () => void;
  gesture: (pose: GuideState, ms?: number) => void;
}

const VoiceContext = createContext<VoiceValue | null>(null);

export function GuideVoiceProvider({ children }: { children: ReactNode }) {
  const [line, setLine] = useState<Line | null>(null);
  const [pose, setPose] = useState<GuideState>('idle');
  const seen = useRef(new Set<string>());
  const timer = useRef<number>();

  const speak = useCallback((key: string, text: string, options?: { repeat?: boolean }) => {
    if (!options?.repeat && seen.current.has(key)) return;
    seen.current.add(key);
    setLine({ key, text });
  }, []);
  const dismiss = useCallback(() => setLine(null), []);
  const gesture = useCallback((next: GuideState, ms = 2200) => {
    window.clearTimeout(timer.current);
    setPose(next);
    if (next !== 'idle') timer.current = window.setTimeout(() => setPose('idle'), ms);
  }, []);

  const value = useMemo(() => ({ line, pose, speak, dismiss, gesture }), [line, pose, speak, dismiss, gesture]);
  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useGuideVoice(): VoiceValue {
  const value = useContext(VoiceContext);
  if (!value) throw new Error('useGuideVoice must be used inside GuideVoiceProvider');
  return value;
}
