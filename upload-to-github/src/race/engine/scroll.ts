import Lenis from 'lenis';

/**
 * One rAF loop for the whole race page. Lenis advances first, then every
 * scroll-driven component reads its own rect and writes styles directly — nothing
 * here goes through React state, so scrolling never re-renders. Ported from SELENE.
 */

type Tick = (time: number) => void;

const subscribers = new Set<Tick>();
let lenis: Lenis | null = null;

export function startScroll(reducedMotion: boolean): () => void {
  if (!reducedMotion) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/**
 * Smooth-scrolls to an in-page target like `#circuit`, or to the top for `#top`.
 * Uses history.replaceState (not location.hash) so the app's hash router is NOT
 * triggered — these are in-page jumps within the race home, not route changes.
 */
export function scrollToId(hash: string) {
  const target = hash === '#top' ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  if (lenis) {
    lenis.scrollTo(target as HTMLElement | number, { duration: 1.4 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth' });
  }
  try {
    history.replaceState(null, '', hash === '#top' ? ' ' : hash);
  } catch {
    /* replaceState can throw in rare sandboxed contexts; the scroll already happened. */
  }
}
