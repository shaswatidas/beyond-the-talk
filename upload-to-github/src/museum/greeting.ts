/**
 * Time-of-day greetings for the guards at the museum steps.
 * Read from the visitor's own device clock, so a visitor in the morning hears "Good morning"
 * wherever they are in the world.
 */
export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

/** Morning 5am-12pm, afternoon 12pm-5pm, evening 5pm-9pm, night 9pm-5am (visitor's local time). */
export function dayPartFor(date: Date = new Date()): DayPart {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

const LEFT_GUARD: Record<DayPart, string> = {
  morning: 'Good morning, and welcome to Beyond the Talk.',
  afternoon: 'Good afternoon, and welcome to Beyond the Talk.',
  evening: 'Good evening, and welcome to Beyond the Talk.',
  night: 'Welcome, night owl, to Beyond the Talk.',
};

const RIGHT_GUARD: Record<DayPart, string> = {
  morning: 'Welcome in. The galleries are open, take your time.',
  afternoon: 'Welcome in. The galleries are open, take your time.',
  evening: 'Welcome in. The galleries are open, take your time.',
  night: 'Come in. The galleries never close, take your time.',
};

export function guardLines(date: Date = new Date()): { left: string; right: string } {
  const part = dayPartFor(date);
  return { left: LEFT_GUARD[part], right: RIGHT_GUARD[part] };
}
