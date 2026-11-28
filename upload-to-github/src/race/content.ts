/**
 * Static copy for the Mario Kart-style race home. Session-specific data (titles,
 * speakers, covers) is read live from content/sessions.ts inside the components,
 * so adding a session automatically adds a lap, a card, and a reel still.
 */

export const raceBrand = {
  wordmark: 'BEYOND THE TALK',
  short: 'BTT',
};

export const raceNav = [
  { label: 'Circuit', target: '#circuit' },
  { label: 'Highlights', target: '#grid' },
  { label: 'Sessions', target: '#sessions' },
  { label: 'Driver', target: '#about' },
];

export const raceHero = {
  title: 'BEYOND THE TALK',
  kicker: 'A guest-speaker learning journal',
  line: 'Grand Prix · Singapore · 2026',
  prompt: 'Push Start',
};

export const raceCircuit = {
  eyebrow: 'The circuit',
  heading: 'The season, drawn lap by lap.',
  distanceLabel: 'Distance',
};

export const raceGrid = {
  eyebrow: 'Race highlights',
  heading: 'Moments from the track.',
  body: 'A reel from the sessions so far — rooms, slides, and the people who ran them. It slides as you scroll.',
};

export const raceRacers = {
  eyebrow: 'Starting grid',
  heading: 'Pick a session. Take the wheel.',
  note: 'Each session keeps its own mini-game inside.',
};

export const raceFinish = {
  eyebrow: 'Finish line',
  heading: 'Meet the driver.',
  body: 'Beyond the Talk is my learning journal — I turn guest-speaker sessions into something I can actually race back through later. I am Shaswati Das, an MSc Marketing Management & Digital student at ESSEC in Singapore.',
  signoff: 'See you at the next race.',
};
