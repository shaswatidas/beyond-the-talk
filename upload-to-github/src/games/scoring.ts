/**
 * Scoring rules for the installations. Each function returns points for one station,
 * so the total of a game can never exceed its configured maximum.
 */

export const BRIEF_POINTS = 10;
export const TOOL_POINTS = 10;
export const ORDER_POINTS = 6;

export function briefScore(selected: string[], helpfulIds: string[]): number {
  return selected.filter((id) => helpfulIds.includes(id)).length * BRIEF_POINTS;
}

export function matchScore(answers: Record<string, string>, correct: Record<string, string>, pointsEach: number): number {
  return Object.entries(correct).filter(([key, value]) => answers[key] === value).length * pointsEach;
}

export function orderScore(order: string[], correctOrder: string[]): number {
  return order.filter((id, index) => correctOrder[index] === id).length * ORDER_POINTS;
}

/** Shares a maximum fairly across a number of items; all items right gives exactly the maximum. */
export function proportionalScore(correct: number, total: number, max: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(correct, total)) / total) * max);
}

/** Moves one item of a list to a new index. */
export function move<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Deterministic shuffle, so the order is stable between renders but not the answer order. */
export function stableShuffle<T>(list: T[], seed: number): T[] {
  const next = [...list];
  let value = seed;
  for (let index = next.length - 1; index > 0; index--) {
    value = (value * 9301 + 49297) % 233280;
    const swap = Math.floor((value / 233280) * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}
