import type { GuideId } from './state';

/**
 * The three museum guides. Their words are predefined and editable here; no external AI service is used.
 * Artwork: illustrated characters in public/museum/guides (standing, waving and walking poses, plus
 * portrait crops for the reception frames). See components/GuideFigure.tsx.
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
  /** The painted ground behind the guide's portrait. */
  colours: { ground: string; groundDeep: string };
  dialogue: GuideDialogue;
}

export const guides: Record<GuideId, Guide> = {
  hazel: {
    id: 'hazel',
    number: '01',
    name: 'Hazel',
    role: 'The Storyteller',
    introduction: 'Every talk is a story with a beginning, a turning point and something to carry home. Let me tell you this one.',
    personality: 'Warm, bright and endlessly curious about people. Hazel turns every idea into a story you remember.',
    movement: 'A light, unhurried step, her storybook held close.',
    guidingStyle: 'Frames each room as a story, with the people behind the ideas.',
    colours: { ground: '#C9A58C', groundDeep: '#6E2F3A' },
    dialogue: {
      reception: 'Hello, and welcome. Take your pass. Every room you visit becomes a chapter in your story here.',
      gallery: 'Each door along this corridor opens onto one conversation. Pick the one that calls to you first.',
      approach: '{title} is just through here. Every good story has a turning point; see if you can spot this one.',
      exhibition: 'Read the plaques like pages. The speaker\'s words and the curator\'s notes are marked differently, and both are worth hearing.',
      gameStart: 'Your turn to tell it. Take your time, and use the hints whenever you would like a nudge.',
      gameRetry: 'Almost. Read it again as a story: what has to happen first for the rest to make sense?',
      gameDone: 'Beautifully done. That is exactly how the story goes.',
      artefact: 'A keepsake from this chapter. It will wait for you in your collection.',
      plan: 'Here is the whole building. The marked room is where you are standing right now.',
      studio: 'This is where the museum began, on Shaswati\'s desk. Every sketch here is the start of a story.',
      collection: 'Your collection. Each case is a chapter, and the empty ones are stories still to come.',
    },
  },
  asha: {
    id: 'asha',
    number: '02',
    name: 'Asha',
    role: 'The Navigator',
    introduction: 'I always know where we are and where we could go next. Stick with me and we will not miss a thing.',
    personality: 'Quick, upbeat and organised. Asha has the map, the route and a shortcut for everything.',
    movement: 'A brisk, confident stride, map in hand and pencil ready.',
    guidingStyle: 'Keeps you oriented and points out the best route through each idea.',
    colours: { ground: '#A9AE98', groundDeep: '#4F5644' },
    dialogue: {
      reception: 'Great, you made it. Grab your pass and I will show you the way in.',
      gallery: 'Scroll and I will lead. Any door that catches your eye, step right in. I have marked them all on my map.',
      approach: '{title} is right here. I have a good feeling about the installation inside.',
      exhibition: 'Here is the plan: open the cases, try the installation, then head back to the corridor whenever you like.',
      gameStart: 'Let us plot a route. Nothing breaks if you take a wrong turn, so try things.',
      gameRetry: 'Small detour. Swap a couple of pieces and check the route again.',
      gameDone: 'Spot on. You found the way through.',
      artefact: 'Something to carry with you. I will mark it on your map and in your collection.',
      plan: 'My favourite thing: the map. Pick any room and I will meet you there.',
      studio: 'The curator\'s studio. This is where every route in the museum was first drawn.',
      collection: 'Look at that. Your own exhibition, growing room by room. Where to next?',
    },
  },
  ren: {
    id: 'ren',
    number: '03',
    name: 'Ren',
    role: 'The Thinker',
    introduction: 'I like to slow down and ask why. The best ideas usually connect to something you already know.',
    personality: 'Calm, thoughtful and quietly witty. Ren looks for how ideas connect and what sits underneath them.',
    movement: 'An easy, measured walk, notebook tucked under one arm.',
    guidingStyle: 'Encourages reflection, interpretation and careful problem-solving.',
    colours: { ground: '#C4B8A5', groundDeep: '#3A3B36' },
    dialogue: {
      reception: 'Hello. Your pass will keep track of the connections you make. Shall we start collecting them?',
      gallery: 'Notice how the rooms talk to each other. One conversation often answers a question from another.',
      approach: '{title}. Think about how it connects to the room you saw before.',
      exhibition: 'Each learning here is one piece of a larger picture. Take a moment with each before moving on.',
      gameStart: 'This one is a small system. Work out how the parts depend on each other.',
      gameRetry: 'Close. Trace it again: what has to exist before the next step can happen?',
      gameDone: 'Neatly reasoned. Everything holds together now.',
      artefact: 'A symbol rather than a summary. Worth keeping both in mind.',
      plan: 'The plan of the building. Notice which rooms sit next to each other.',
      studio: 'Shaswati\'s studio. You can see the museum being thought through on paper.',
      collection: 'Your collection. Place the artefacts side by side and see what they say together.',
    },
  },
};

export const guideList = [guides.hazel, guides.asha, guides.ren];
