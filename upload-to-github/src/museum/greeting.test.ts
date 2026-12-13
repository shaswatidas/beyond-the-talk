import { afterEach, describe, expect, it, vi } from 'vitest';
import { dayPartFor, guardLines } from './greeting';

const at = (hour: number, minute = 0) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 13, hour, minute));
};

describe('guard greeting follows the visitor local time', () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    [5, 0, 'Good morning, and welcome to Beyond the Talk.'],
    [9, 30, 'Good morning, and welcome to Beyond the Talk.'],
    [11, 59, 'Good morning, and welcome to Beyond the Talk.'],
    [12, 0, 'Good afternoon, and welcome to Beyond the Talk.'],
    [16, 59, 'Good afternoon, and welcome to Beyond the Talk.'],
    [17, 0, 'Good evening, and welcome to Beyond the Talk.'],
    [20, 59, 'Good evening, and welcome to Beyond the Talk.'],
    [21, 0, 'Welcome, night owl, to Beyond the Talk.'],
    [0, 0, 'Welcome, night owl, to Beyond the Talk.'],
    [4, 59, 'Welcome, night owl, to Beyond the Talk.'],
  ])('at %i:%i the left guard says the right thing', (hour, minute, line) => {
    at(hour, minute);
    expect(guardLines().left).toBe(line);
  });

  it('the right guard changes only at night', () => {
    at(10);
    expect(guardLines().right).toContain('galleries are open');
    at(23);
    expect(guardLines().right).toContain('never close');
  });

  it('no greeting uses an em dash', () => {
    for (const h of [6, 13, 18, 22]) {
      const { left, right } = guardLines(new Date(2026, 0, 1, h));
      expect(left + right).not.toMatch(/—/);
    }
    expect(dayPartFor(new Date(2026, 0, 1, 3))).toBe('night');
  });
});
