/**
 * Original kart racers (not based on any existing characters). The player picks
 * one on the character-select screen; the choice tints the kart and becomes the
 * on-page guide. Persisted per-viewer in localStorage.
 */

export type Emblem = 'star' | 'bolt' | 'leaf' | 'sun' | 'heart' | 'flame';

export interface Racer {
  id: string;
  name: string;
  helmet: string; // primary colour (tints the kart)
  accent: string; // secondary colour
  emblem: Emblem;
  tagline: string;
}

export const racers: Racer[] = [
  { id: 'pip', name: 'Pip', helmet: '#e52521', accent: '#ffd23f', emblem: 'star', tagline: 'All gas, no brakes.' },
  { id: 'dash', name: 'Dash', helmet: '#2b7fff', accent: '#bfe3ff', emblem: 'bolt', tagline: 'Fastest off the line.' },
  { id: 'fern', name: 'Fern', helmet: '#2fae4a', accent: '#d7ff8f', emblem: 'leaf', tagline: 'Smooth through every corner.' },
  { id: 'sunny', name: 'Sunny', helmet: '#ffb703', accent: '#fff3b0', emblem: 'sun', tagline: 'Chief coin collector.' },
  { id: 'berry', name: 'Berry', helmet: '#b5179e', accent: '#ff8ae0', emblem: 'heart', tagline: 'Drifts in style.' },
  { id: 'ember', name: 'Ember', helmet: '#ff6a2b', accent: '#ffd23f', emblem: 'flame', tagline: 'Turns up the heat.' },
];

export const defaultRacer = racers[0];

export function racerById(id: string | null | undefined): Racer {
  return racers.find((r) => r.id === id) ?? defaultRacer;
}

const KEY = 'btt:racer:v1';

export function loadRacerId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveRacerId(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode / blocked storage — selection just won't persist */
  }
}
