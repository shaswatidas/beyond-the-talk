import { describe, expect, it } from 'vitest';
import { initialState, recordScore, reducer, sanitize, totalPoints } from './state';
import { exhibitions, gameMaxima, maxPoints } from './exhibitions';
import { briefScore, matchScore, move, orderScore, proportionalScore } from '../games/scoring';
import { launchLabActivity } from '../content/launchlab-activity';

describe('Discovery Points', () => {
  it('only adds the improvement on the best score when a game is replayed', () => {
    let state = initialState();
    let result = recordScore(state, 'launchlab', 60, 100);
    expect(result.gained).toBe(60);
    state = result.state;
    result = recordScore(state, 'launchlab', 40, 100);
    expect(result.gained).toBe(0);
    expect(result.state.highScores.launchlab).toBe(60);
    result = recordScore(result.state, 'launchlab', 90, 100);
    expect(result.gained).toBe(30);
    expect(totalPoints(result.state)).toBe(90);
  });

  it('never exceeds the configured maximum and never goes negative', () => {
    const state = initialState();
    expect(recordScore(state, 'g', 250, 100).best).toBe(100);
    expect(recordScore(state, 'g', -5, 100).best).toBe(0);
    expect(recordScore(state, 'g', Number.NaN, 100).best).toBe(0);
  });

  it('calculates the total from high scores, capped by each game maximum', () => {
    const state = { ...initialState(), highScores: { launchlab: 100, 'ai-marketing-team': 500 } };
    expect(totalPoints(state, gameMaxima)).toBe(200);
    expect(maxPoints).toBe(400);
  });

  it('marks a game completed through the reducer, once', () => {
    let state = reducer(initialState(), { type: 'finishGame', id: 'launchlab', score: 70, max: 100 });
    state = reducer(state, { type: 'finishGame', id: 'launchlab', score: 50, max: 100 });
    expect(state.completed).toEqual(['launchlab']);
    expect(state.highScores.launchlab).toBe(70);
  });
});

describe('stored state', () => {
  it('falls back safely on missing, outdated or invalid data', () => {
    expect(sanitize(null)).toEqual(initialState());
    expect(sanitize({ v: 0, guide: 'hazel' })).toEqual(initialState());
    const cleaned = sanitize({ v: 1, guide: 'nobody', visited: ['a', 'a', 3], highScores: { a: 'x', b: 40, c: -2 }, prefs: { dialogue: 'yes' } });
    expect(cleaned.guide).toBeNull();
    expect(cleaned.visited).toEqual(['a']);
    expect(cleaned.highScores).toEqual({ b: 40 });
    expect(cleaned.prefs.dialogue).toBe(true);
  });

  it('keeps a guide for visitors who chose one of the original three', () => {
    expect(sanitize({ ...initialState(), guide: 'iris' }).guide).toBe('hazel');
    expect(sanitize({ ...initialState(), guide: 'august' }).guide).toBe('asha');
    expect(sanitize({ ...initialState(), guide: 'cleo' }).guide).toBe('ren');
  });

  it('round-trips a real state and resets completely', () => {
    let state = reducer(initialState(), { type: 'chooseGuide', guide: 'ren' });
    state = reducer(state, { type: 'visit', id: 'launchlab' });
    state = reducer(state, { type: 'collect', artefactId: 'four-part-key' });
    expect(sanitize(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(reducer(state, { type: 'reset' })).toEqual(initialState());
  });
});

describe('installation scoring', () => {
  it('scores the Launch Walk to exactly 100 when everything is right', () => {
    const helpful = launchLabActivity.brief.choices.filter((c) => c.helpful).map((c) => c.id);
    const tools = Object.fromEntries(launchLabActivity.tools.tasks.map((t) => [t.id, t.answer]));
    const order = launchLabActivity.launch.steps.map((s) => s.id);
    expect(briefScore(helpful, helpful) + matchScore(tools, tools, 10) + orderScore(order, order)).toBe(100);
    expect(briefScore(['praise', 'accounts', 'audience'], helpful)).toBe(10);
    expect(orderScore(launchLabActivity.launch.initialOrder, order)).toBeLessThan(30);
  });

  it('shares points fairly and moves list items', () => {
    expect(proportionalScore(6, 6, 100)).toBe(100);
    expect(proportionalScore(3, 6, 100)).toBe(50);
    expect(proportionalScore(9, 6, 100)).toBe(100);
    expect(move(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(move(['a', 'b'], 0, 5)).toEqual(['a', 'b']);
  });

  it('gives every open exhibition a game and an artefact', () => {
    for (const exhibition of exhibitions.filter((e) => e.status === 'open')) {
      expect(exhibition.game?.max).toBe(100);
      expect(exhibition.artefact).not.toBeNull();
    }
  });
});
