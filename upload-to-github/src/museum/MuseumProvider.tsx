import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { progressStore } from '../lib/storage';
import { gameMaxima } from './exhibitions';
import { STORAGE_KEY, reducer, sanitize, totalPoints } from './state';
import type { MuseumAction, MuseumState } from './state';

interface MuseumContextValue {
  state: MuseumState;
  dispatch: (action: MuseumAction) => void;
  points: number;
  /** True when motion should be kept to a minimum (visitor setting or operating system). */
  calm: boolean;
  /** The most recent points award, for the subtle counter feedback. */
  award: { gained: number; key: number } | null;
  notifyAward: (gained: number) => void;
}

const MuseumContext = createContext<MuseumContextValue | null>(null);

function useSystemReducedMotion(): boolean {
  const query = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined;
  const [reduced, setReduced] = useState(query?.matches ?? false);
  useEffect(() => {
    if (!query) return;
    const onChange = () => setReduced(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, [query]);
  return reduced;
}

export function MuseumProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => sanitize(progressStore.load(STORAGE_KEY)));
  const systemReduced = useSystemReducedMotion();
  const [award, setAward] = useState<MuseumContextValue['award']>(null);
  const counter = useRef(0);

  useEffect(() => {
    progressStore.save(STORAGE_KEY, state);
  }, [state]);

  const calm = systemReduced || state.prefs.reduceMotion;
  useEffect(() => {
    document.documentElement.dataset.calm = calm ? 'true' : 'false';
  }, [calm]);

  const value = useMemo<MuseumContextValue>(
    () => ({
      state,
      dispatch,
      points: totalPoints(state, gameMaxima),
      calm,
      award,
      notifyAward: (gained) => {
        if (gained > 0) setAward({ gained, key: ++counter.current });
      },
    }),
    [state, calm, award],
  );
  return <MuseumContext.Provider value={value}>{children}</MuseumContext.Provider>;
}

export function useMuseum(): MuseumContextValue {
  const value = useContext(MuseumContext);
  if (!value) throw new Error('useMuseum must be used inside MuseumProvider');
  return value;
}
