/**
 * The visitor's museum state: chosen guide, pass, visits, scores and artefacts.
 * Pure functions live here so they can be tested; the React provider is in MuseumProvider.tsx.
 *
 * Rule from the brief: total Discovery Points are always calculated from the recorded
 * highest score of each game. There is no separately stored total that could drift.
 */

export type GuideId = 'hazel' | 'asha' | 'ren';
export const guideIds: GuideId[] = ['hazel', 'asha', 'ren'];

/** The first three guides were replaced in December 2026; a visitor who chose one keeps a guide. */
const renamedGuides: Record<string, GuideId> = { iris: 'hazel', august: 'asha', cleo: 'ren' };

export interface MuseumPrefs {
  /** Show the guide's caption panels. */
  dialogue: boolean;
  /** Show the guide figure at all. */
  guideVisible: boolean;
  /** Visitor asked for less motion (the operating-system setting is respected as well). */
  reduceMotion: boolean;
}

export interface MuseumState {
  v: 1;
  guide: GuideId | null;
  visitorName: string;
  /** ISO date of admission, set when the pass is issued. */
  admittedOn: string | null;
  visited: string[];
  started: string[];
  completed: string[];
  highScores: Record<string, number>;
  artefacts: string[];
  reflections: Record<string, string>;
  prefs: MuseumPrefs;
  /** Scroll position inside the gallery corridor, restored when returning from a room. */
  corridorY: number;
}

export const STORAGE_KEY = 'btt:museum:v1';

export function initialState(): MuseumState {
  return {
    v: 1,
    guide: null,
    visitorName: '',
    admittedOn: null,
    visited: [],
    started: [],
    completed: [],
    highScores: {},
    artefacts: [],
    reflections: {},
    prefs: { dialogue: true, guideVisible: true, reduceMotion: false },
    corridorY: 0,
  };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string'))] : [];

/** Accepts anything read from storage and returns a valid state. Unknown, outdated or broken data falls back to defaults. */
export function sanitize(raw: unknown): MuseumState {
  const base = initialState();
  if (!isObject(raw) || raw.v !== 1) return base;
  const rawGuide = typeof raw.guide === 'string' ? (renamedGuides[raw.guide] ?? raw.guide) : null;
  const guide = guideIds.includes(rawGuide as GuideId) ? (rawGuide as GuideId) : null;
  const highScores: Record<string, number> = {};
  if (isObject(raw.highScores)) {
    for (const [key, value] of Object.entries(raw.highScores)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) highScores[key] = Math.round(value);
    }
  }
  const reflections: Record<string, string> = {};
  if (isObject(raw.reflections)) {
    for (const [key, value] of Object.entries(raw.reflections)) {
      if (typeof value === 'string') reflections[key] = value.slice(0, 2000);
    }
  }
  const prefs = isObject(raw.prefs) ? raw.prefs : {};
  return {
    v: 1,
    guide,
    visitorName: typeof raw.visitorName === 'string' ? raw.visitorName.slice(0, 60) : '',
    admittedOn: typeof raw.admittedOn === 'string' ? raw.admittedOn : null,
    visited: stringList(raw.visited),
    started: stringList(raw.started),
    completed: stringList(raw.completed),
    highScores,
    artefacts: stringList(raw.artefacts),
    reflections,
    prefs: {
      dialogue: typeof prefs.dialogue === 'boolean' ? prefs.dialogue : base.prefs.dialogue,
      guideVisible: typeof prefs.guideVisible === 'boolean' ? prefs.guideVisible : base.prefs.guideVisible,
      reduceMotion: typeof prefs.reduceMotion === 'boolean' ? prefs.reduceMotion : base.prefs.reduceMotion,
    },
    corridorY: typeof raw.corridorY === 'number' && raw.corridorY >= 0 ? raw.corridorY : 0,
  };
}

/** Sum of the highest recorded score of every game, each capped at that game's maximum when one is known. */
export function totalPoints(state: MuseumState, maxima: Record<string, number> = {}): number {
  return Object.entries(state.highScores).reduce((sum, [id, score]) => {
    const cap = maxima[id];
    return sum + (cap === undefined ? score : Math.min(score, cap));
  }, 0);
}

export interface ScoreResult {
  state: MuseumState;
  /** Points newly earned: only the improvement over the previous best. */
  gained: number;
  best: number;
}

/** Records a finished game. Only an improvement on the best score adds points, so replays cannot inflate the total. */
export function recordScore(state: MuseumState, gameId: string, score: number, max: number): ScoreResult {
  const clean = Math.max(0, Math.min(max, Math.round(Number.isFinite(score) ? score : 0)));
  const previous = state.highScores[gameId] ?? 0;
  const best = Math.max(previous, clean);
  const completed = state.completed.includes(gameId) ? state.completed : [...state.completed, gameId];
  return {
    state: { ...state, completed, highScores: best > 0 ? { ...state.highScores, [gameId]: best } : state.highScores },
    gained: best - previous,
    best,
  };
}

const addOnce = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

export type MuseumAction =
  | { type: 'chooseGuide'; guide: GuideId }
  | { type: 'admit'; date: string }
  | { type: 'setName'; name: string }
  | { type: 'visit'; id: string }
  | { type: 'startGame'; id: string }
  | { type: 'finishGame'; id: string; score: number; max: number }
  | { type: 'collect'; artefactId: string }
  | { type: 'reflect'; id: string; text: string }
  | { type: 'prefs'; prefs: Partial<MuseumPrefs> }
  | { type: 'corridor'; y: number }
  | { type: 'reset' };

export function reducer(state: MuseumState, action: MuseumAction): MuseumState {
  switch (action.type) {
    case 'chooseGuide':
      return { ...state, guide: action.guide };
    case 'admit':
      return state.admittedOn ? state : { ...state, admittedOn: action.date };
    case 'setName':
      return { ...state, visitorName: action.name.slice(0, 60) };
    case 'visit':
      return { ...state, visited: addOnce(state.visited, action.id) };
    case 'startGame':
      return { ...state, started: addOnce(state.started, action.id) };
    case 'finishGame':
      return recordScore(state, action.id, action.score, action.max).state;
    case 'collect':
      return { ...state, artefacts: addOnce(state.artefacts, action.artefactId) };
    case 'reflect':
      return { ...state, reflections: { ...state.reflections, [action.id]: action.text.slice(0, 2000) } };
    case 'prefs':
      return { ...state, prefs: { ...state.prefs, ...action.prefs } };
    case 'corridor':
      return { ...state, corridorY: Math.max(0, action.y) };
    case 'reset':
      return initialState();
    default:
      return state;
  }
}
