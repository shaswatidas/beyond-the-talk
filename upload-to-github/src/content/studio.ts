/**
 * Everything written in the Curator's Studio, in one place so it is easy to edit.
 *
 * Rule for this file: only facts Shaswati has supplied, or facts that the site's own build history
 * shows. Anything she has not written yet is `null` and shows as a clearly labelled gap.
 */

export interface StudioLink {
  label: string;
  href: string;
}

export const curator = {
  name: 'Shaswati Das',
  role: 'Founder and curator',
  portrait: '/images/shaswati-das.jpg',
  introduction: [
    'Some ideas stay with you long after a talk ends. I am Shaswati Das, studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore, and I am drawn to the places where creativity meets evidence: advertising, storytelling, brand strategy, and analytics. Guest speakers have a way of opening doors into those worlds, sometimes with a single remark I keep turning over for days.',
    'Beyond the Talk is where I follow those ideas further. It is a record of what each speaker shared, what I took from it, and how, little by little, it is shaping the marketer I am becoming.',
  ],
  facts: [
    { label: 'Academic background', value: 'MSc in Marketing Management and Digital, ESSEC Business School, Singapore' },
    { label: 'Interests', value: 'Advertising, storytelling, brand strategy and analytics' },
  ],
  /** Her approach to learning. Paragraphs, in her words. */
  approachToLearning: null as string[] | null,
  /** Her creative philosophy, and her interest in understanding people, ideas and brands. */
  creativePhilosophy: null as string[] | null,
  links: {
    linkedin: null as StudioLink | null,
    portfolio: null as StudioLink | null,
    email: null as string | null,
  },
};

/** The museum development journal: dated entries taken from the site's build history. */
export const journal: { date: string; title: string; text: string }[] = [
  {
    date: '9 October 2026',
    title: 'The brief',
    text: 'The LaunchLab session ended with a task: build a website with a tab for each guest speaker session, using the tools it introduced. Beyond the Talk began as the answer to that task.',
  },
  {
    date: '21 October 2026',
    title: 'First files',
    text: 'The first version of the site went up on GitHub: a page for the LaunchLab session, with its slides, speakers and an activity.',
  },
  {
    date: '13 November 2026',
    title: 'An editorial magazine',
    text: 'The site was restyled as an editorial magazine, with session cards side by side, and the second session (YP Academy) was added.',
  },
  {
    date: '7 to 11 December 2026',
    title: 'Looking for a new form',
    text: 'Two playful, game-style prototypes were built and set aside. They were fun, but they did not feel like a place you could learn in. The idea that stuck was a museum: each lecture an exhibition, each learning an artefact.',
  },
  {
    date: '11 December 2026',
    title: 'The museum brief',
    text: 'The full creative brief for "Beyond the Talk: A Museum of Learning" was written: the visitor journey from the street to the Curator\'s Studio, the palette, the typography, the guides, Discovery Points and the floor plan.',
  },
  {
    date: '12 December 2026',
    title: 'The museum opens',
    text: 'The first iteration went live with photographed rooms made in Canva: the facade, the reception, the gallery corridor and three exhibition rooms. Exhibition 04 (Cape) opened the same day, followed by bolder room numbers and a clearer floor plan.',
  },
  {
    date: '13 December 2026',
    title: 'The guides come to life',
    text: 'The guards at the door began greeting visitors by their local time of day. The first guides were replaced by Hazel, Asha and Ren, and their walk went through several rounds: a three-frame cycle, then smooth in-betweens, then walks drawn pose by pose.',
  },
  {
    date: '18 December 2026',
    title: 'Asha\'s walk, and this room',
    text: 'Asha\'s walk was refined, and the Curator\'s Studio was rebuilt as a room you can explore.',
  },
];

/** Why each installation takes the form it does. Mirrors the rationale written for each game. */
export const gameReasoning: { exhibition: string; game: string; text: string }[] = [
  {
    exhibition: '01 LaunchLab',
    game: 'The Launch Walk',
    text: 'The session was about a process: a brief, then tools with distinct roles, then a route to launch. Walking it in order turns the structure of the talk into something you do.',
  },
  {
    exhibition: '02 YP Academy',
    game: 'The Relay',
    text: 'The talk rebuilt a marketing team as roles with one input and one output each, so the game is about getting every handoff right.',
  },
  {
    exhibition: '03 LinkedIn',
    game: 'The Day One Harbour',
    text: 'The session was full of numbers about how B2B buyers decide. Sorting, matching and choosing moves helps them stay with you.',
  },
  {
    exhibition: '04 Cape',
    game: 'The Scale-Up Studio',
    text: 'A crossword built from the speaker\'s slides, so each word is something the talk actually said.',
  },
];

/** Gaps in "Behind the museum" that only Shaswati can fill. Nothing here is reported until she supplies it. */
export const processGaps = [
  'Creative research and visual inspiration (references, sites and museums that shaped the look).',
  'Early sketches and wireframes.',
  'User testing. None has been carried out yet, so none is reported.',
  'Future improvements she plans.',
];
