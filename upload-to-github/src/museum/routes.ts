import { useEffect, useState } from 'react';

/**
 * Hash routes, so the museum works on any static host without rewrite rules,
 * and the browser's back and forward buttons move between rooms predictably.
 * Links from the earlier journal (#session/<id>, #sessions, #about) still land in the right room.
 */
export type Route =
  | { name: 'entrance' }
  | { name: 'reception' }
  | { name: 'gallery' }
  | { name: 'exhibition'; id: string }
  | { name: 'plan' }
  | { name: 'collection' }
  | { name: 'studio' }
  | { name: 'notFound'; requested: string };

export type Place = Route['name'];

export const hrefs = {
  entrance: '#entrance',
  reception: '#reception',
  gallery: '#gallery',
  plan: '#plan',
  collection: '#collection',
  studio: '#studio',
  exhibition: (id: string) => `#exhibition/${id}`,
};

export function parseHash(hash: string, knownIds: string[]): Route {
  const value = decodeURIComponent(hash.replace(/^#\/?/, '')).trim().replace(/\/$/, '');
  const lower = value.toLowerCase();
  if (lower === '' || lower === 'entrance' || lower === 'home') return { name: 'entrance' };
  if (lower === 'reception') return { name: 'reception' };
  if (lower === 'gallery' || lower === 'sessions') return { name: 'gallery' };
  if (lower === 'plan') return { name: 'plan' };
  if (lower === 'collection') return { name: 'collection' };
  if (lower === 'studio' || lower === 'about') return { name: 'studio' };
  const match = /^(?:exhibition|session)\/([a-z0-9-]+)$/.exec(lower);
  if (match && knownIds.includes(match[1])) return { name: 'exhibition', id: match[1] };
  return { name: 'notFound', requested: value };
}

export function useRoute(knownIds: string[]): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash, knownIds));
  useEffect(() => {
    const update = () => setRoute(parseHash(window.location.hash, knownIds));
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [knownIds]);
  return route;
}

export function go(href: string): void {
  if (window.location.hash === href) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = href;
}
