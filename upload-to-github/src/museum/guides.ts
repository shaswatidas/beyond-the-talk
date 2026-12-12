import type { GuideId } from './state';

/**
 * The three museum guides. Their words are predefined and editable here; no external AI service is used.
 * Artwork: the figures currently use placeholder silhouettes (see components/GuideFigure.tsx and
 * docs/guide artwork specification.md). Swap in the commissioned layers without changing this file.
 */
export interface GuideDialogue {
  reception: string;
  gallery: string;
  /** Said when the visitor approaches an exhibition entrance; {title} is replaced. */
  approach: string;
  exhibition: string;
  gameStart: string;
  gameRetry: string;
  gameDone: string;
  artefact: string;
  plan: string;
  studio: string;
  collection: string;
}

export interface Guide {
  id: GuideId;
  number: string;
  name: string;
  role: string;
  introduction: string;
  personality: string;
  movement: string;
  guidingStyle: string;
  /** Placeholder colours for the silhouette and the portrait ground. */
  colours: { coat: string; under: string; trousers: string; skin: string; hair: string; ground: string; groundDeep: string };
  dialogue: GuideDialogue;
}

export const guides: Record<GuideId, Guide> = {
  iris: {
    id: 'iris',
    number: '01',
    name: 'Iris',
    role: 'The Observer',
    introduction: 'Every detail has a story. Sometimes, all we need to do is look a little closer.',
    personality: 'Thoughtful, perceptive and composed. Iris notices what others overlook.',
    movement: 'Graceful steps, thoughtful pauses, a notebook always close at hand.',
    guidingStyle: 'Highlights subtle insights and deeper interpretations.',
    colours: { coat: '#792F3D', under: '#EFE6D6', trousers: '#2E2C2A', skin: '#C99A7A', hair: '#2A1E1A', ground: '#B9A48E', groundDeep: '#6E3A3F' },
    dialogue: {
      reception: 'Welcome. Before we walk on, take your pass. It will remember everything you notice.',
      gallery: 'Walk at your own pace. The rooms open off this corridor, and each one holds a single conversation.',
      approach: 'Look closely at {title}. The small decisions in it carry most of the meaning.',
      exhibition: 'Read the plaques slowly. The speaker\'s words and the curator\'s notes are marked differently, and the difference matters.',
      gameStart: 'Take your time with this installation. The hints are there if you want a second look.',
      gameRetry: 'Not quite. Look again at what each piece is for, not only what it is called.',
      gameDone: 'Well observed. Every piece is where it belongs.',
      artefact: 'This artefact is yours now. Its shape is a small reminder of what this room taught.',
      plan: 'Here is the whole building. The marked room is where you are standing.',
      studio: 'This is where the museum began, on Shaswati\'s desk. The sketches are worth a closer look.',
      collection: 'Your cabinet. Empty cases are simply rooms you have not finished yet.',
    },
  },
  august: {
    id: 'august',
    number: '02',
    name: 'August',
    role: 'The Wanderer',
    introduction: 'There is always something unexpected waiting around the next corner. Shall we find out what it is?',
    personality: 'Adventurous, approachable and open-minded. August loves unfamiliar rooms.',
    movement: 'An easy, energetic stride, turning back to invite you forward.',
    guidingStyle: 'Encourages exploration, experimentation and discovery.',
    colours: { coat: '#777D68', under: '#EDE4D2', trousers: '#5E5648', skin: '#A87556', hair: '#3B2A1E', ground: '#A9AE98', groundDeep: '#4F5644' },
    dialogue: {
      reception: 'Good, you are here. Grab your pass and let us see what is down the corridor.',
      gallery: 'Keep scrolling and I will keep walking. Any door that catches your eye, just go in.',
      approach: '{title} is right here. I have a feeling you will like the installation inside.',
      exhibition: 'Have a wander. Open the cases, try the installation, and come back to the corridor whenever you like.',
      gameStart: 'Let us try it. Nothing breaks if you get it wrong, so experiment.',
      gameRetry: 'Interesting attempt. Swap a couple of pieces and see what changes.',
      gameDone: 'That is it. You found the route.',
      artefact: 'Something to carry with you. I will make sure it ends up in your collection.',
      plan: 'The map. Pick any room and I will meet you there.',
      studio: 'The curator\'s studio. It is a bit of a mess in the best way.',
      collection: 'Look at that. Your own little exhibition, growing room by room.',
    },
  },
  cleo: {
    id: 'cleo',
    number: '03',
    name: 'Cleo',
    role: 'The Thinker',
    introduction: 'I like finding connections between things that seem unrelated. There is usually more to discover than we first imagine.',
    personality: 'Creative, imaginative and analytical. Cleo looks for how ideas connect.',
    movement: 'Unhurried, sketching along the way, pausing to point out a connection.',
    guidingStyle: 'Encourages interpretation and problem-solving.',
    colours: { coat: '#262724', under: '#8FA3B8', trousers: '#3A3B36', skin: '#8C5B40', hair: '#17120F', ground: '#9DA7AE', groundDeep: '#2F3436' },
    dialogue: {
      reception: 'Hello. Your pass is a record of the connections you make. Shall we start collecting them?',
      gallery: 'Notice how the rooms talk to each other. One conversation often answers a question from another.',
      approach: '{title}. Think about how it connects to the room you saw before.',
      exhibition: 'Each learning here is one piece of a larger diagram. See if you can sketch it in your head.',
      gameStart: 'This one is a small system. Work out how the parts depend on each other.',
      gameRetry: 'Close. Trace the dependencies again: what has to exist before the next step can happen?',
      gameDone: 'Neatly reasoned. The whole system holds together now.',
      artefact: 'A symbol rather than a summary. It is worth keeping both in mind.',
      plan: 'The plan of the building. Notice which rooms sit next to each other.',
      studio: 'Shaswati\'s studio. You can see the museum being thought through on paper.',
      collection: 'Your collection. Place the artefacts side by side and see what they say together.',
    },
  },
};

export const guideList = [guides.iris, guides.august, guides.cleo];
