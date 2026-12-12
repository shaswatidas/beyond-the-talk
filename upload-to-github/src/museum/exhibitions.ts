import { sessions } from '../content/sessions';
import type { Session } from '../content/types';

/**
 * Museum layer on top of the session content in content/sessions.ts.
 * Lecture facts live in sessions.ts; this file adds how each lecture is shown as an exhibition:
 * its colours, installation, artefact and stamp. To add an exhibition, add the session first,
 * then an entry to `museumDetails` below, then a room slot in floorplan.ts.
 */

export type GameKind = 'launch-workshop' | 'relay' | 'quiz' | 'harbour' | 'studio';

export interface Artefact {
  id: string;
  name: string;
  /** The learning it stands for, taken from the session content. */
  learning: string;
  /** The curator's interpretation of the symbol. */
  symbolism: string;
}

export interface ExhibitionGame {
  id: string;
  kind: GameKind;
  title: string;
  objective: string;
  max: number;
  /** Why this mechanic fits the lecture. */
  rationale: string;
}

export interface Exhibition {
  id: string;
  number: string;
  status: 'open' | 'preparation';
  title: string;
  organisation: string;
  speakerNames: string[];
  teaser: string;
  theme: string;
  minutes: number;
  palette: { accent: string; wall: string; deep: string; ink: string };
  session: Session | null;
  game: ExhibitionGame | null;
  artefact: Artefact | null;
  /** Why the central moment stayed with the curator, in her own words from the session content. */
  stayedWhy: string | null;
  /** Open question for the Wall of Perspectives. */
  perspectiveQuestion: string | null;
  /** Connections to other exhibitions, only where the session content supports them. */
  connections: { to: string; text: string }[];
}

interface MuseumDetail {
  stayedWhy: string;
  perspectiveQuestion: string;
  connections: { to: string; text: string }[];
  theme: string;
  minutes: number;
  palette: Exhibition['palette'];
  game: ExhibitionGame;
  artefact: Artefact;
}

const museumDetails: Record<string, MuseumDetail> = {
  launchlab: {
    stayedWhy:
      'Coming from a nontechnical background, I had assumed that building a website meant knowing how to code before I could begin.',
    perspectiveQuestion: 'If code were not the barrier, what would you build first, and who would it be for?',
    connections: [
      {
        to: 'ai-marketing-team',
        text: 'Both sessions build with Claude. LaunchLab used it to design and code a website; Exhibition 02 uses Skills and Projects to turn it into a team of roles.',
      },
    ],
    theme: 'From a clear idea to a live website, with each tool playing one part.',
    minutes: 12,
    palette: { accent: '#B0643C', wall: '#EFE3D3', deep: '#4A2B1F', ink: '#2B1A13' },
    game: {
      id: 'launchlab',
      kind: 'launch-workshop',
      title: 'The Launch Walk',
      objective: 'Walk your guide along the harbour: pick up the brief, take each task to its tool bench, then walk the launch route in order.',
      max: 100,
      rationale:
        'The session was about a process: a brief, then tools with distinct roles, then a route to launch. A walk along a harbour lets you rebuild that process in order, so the structure of the talk becomes something you do rather than read.',
    },
    artefact: {
      id: 'four-part-key',
      name: 'The Four-Part Key',
      learning: 'Design shapes the look, code makes it work, the repository keeps the source safe, and hosting makes it reachable.',
      symbolism:
        'A key with four teeth. No single tooth opens the door. The website goes live only when all four are cut, and the order in which they meet the lock matters.',
    },
  },
  'ai-marketing-team': {
    stayedWhy:
      'That single move - strategy first, then a hierarchy of messages fanning out by channel - is what made the whole “team” click for me.',
    perspectiveQuestion: 'Which part of your own work would you hand to a specialised role first, and what would it hand back?',
    connections: [
      {
        to: 'launchlab',
        text: 'Exhibition 01 began with a clear brief before any tool was used. Here, too, the chain begins with a Brief Writer and a Validator before anything is produced.',
      },
    ],
    theme: 'One big idea, handed along a chain of specialised roles.',
    minutes: 10,
    palette: { accent: '#4F6A7A', wall: '#E5E7E1', deep: '#1F2E36', ink: '#162127' },
    game: {
      id: 'ai-marketing-team',
      kind: 'relay',
      title: 'The Relay',
      objective: 'Hand each role the work it produces, so the chain from brief to sign-off holds together.',
      max: 100,
      rationale:
        'The session rebuilt a marketing team as roles with one job, one input and one output. Matching each role to what it hands on makes the handoff, the core idea of the talk, the thing you have to get right.',
    },
    artefact: {
      id: 'relay-baton',
      name: 'The Relay Baton',
      learning: 'Each role is a Skill with one job, one input and one output, and the output of one becomes the input of the next.',
      symbolism:
        'A baton marked with six bands, one for each role. The work only moves forward when it is handed on cleanly, and the Project carries the context from hand to hand.',
    },
  },
  'linkedin-influence': {
    stayedWhy:
      'The idea of the Day One list: buyers start with brands they already know, so the work happens long before anyone searches.',
    perspectiveQuestion: 'If a buyer asked an AI tool a question in your field today, would your name come up, and why?',
    connections: [
      {
        to: 'ai-marketing-team',
        text: 'Exhibition 02 built a marketing team from AI helpers. Here the question is how that work gets found, by buyers and by the AI tools they now ask.',
      },
    ],
    theme: 'Be known before the buyer starts looking.',
    minutes: 8,
    palette: { accent: '#9A6B3E', wall: '#EAE4D8', deep: '#33281D', ink: '#241B12' },
    game: {
      id: 'linkedin-influence',
      kind: 'harbour',
      title: 'The Day One Harbour',
      objective: 'Light three lanterns by sorting content, matching the numbers and choosing the best moves for a brand.',
      max: 100,
      rationale:
        'The session was full of numbers that explain how B2B buyers decide. Sorting, matching and choosing the best moves helps the key ideas stay with you.',
    },
    artefact: {
      id: 'day-one-lantern',
      name: 'The Day One Lantern',
      learning: 'Buyers choose from the brands they already know, so be useful and credible long before they start looking.',
      symbolism:
        'A lantern that stays lit in a harbour. Ships head for the lights they already know, and AI tools, like the buyers, recommend what they can find.',
    },
  },
  'cape-asean': {
    stayedWhy:
      'One line, "Great ideas need scale to succeed", tied a talk about careers and a talk about creative platforms into a single idea.',
    perspectiveQuestion: 'Where is the competition thin in your own field, and who in your network is already there?',
    connections: [
      {
        to: 'linkedin-influence',
        text: 'Exhibition 03 showed how brands become known to buyers. This room asks the same of a career: who knows you, and where?',
      },
    ],
    theme: 'Move early, go where it is thin, and scale what works.',
    minutes: 8,
    palette: { accent: '#B5532C', wall: '#EFE8DD', deep: '#3A1F14', ink: '#2A150C' },
    game: {
      id: 'cape-asean',
      kind: 'studio',
      title: 'The Scale-Up Studio',
      objective: 'Light three lamps by putting the steps in order, matching the numbers and choosing the best moves.',
      max: 100,
      rationale:
        'The talk mixed a platform workflow, a set of numbers and career advice. A different action for each keeps all three in mind.',
    },
    artefact: {
      id: 'fan-of-versions',
      name: 'The Fan of Versions',
      learning: 'Build an idea once, then adapt it for every channel and market. A career grows the same way: be in the right place and bring your network along.',
      symbolism:
        'A fan of cards, each a different version of one idea. Nothing is rebuilt from scratch; it is adapted to where it is going.',
    },
  },
};

const open: Exhibition[] = [...sessions]
  .sort((a, b) => a.order - b.order)
  .map((session) => {
    const detail = museumDetails[session.id];
    return {
      id: session.id,
      number: String(session.order).padStart(2, '0'),
      status: 'open' as const,
      title: session.title,
      organisation: session.speakerContext ?? '',
      speakerNames: session.speakers.map((speaker) => speaker.name),
      teaser: session.previewSummary,
      theme: detail?.theme ?? session.topicLabel,
      minutes: detail?.minutes ?? 10,
      palette: detail?.palette ?? { accent: '#792F3D', wall: '#F1EEE6', deep: '#262724', ink: '#262724' },
      session,
      game: detail?.game ?? null,
      artefact: detail?.artefact ?? null,
      stayedWhy: detail?.stayedWhy ?? null,
      perspectiveQuestion: detail?.perspectiveQuestion ?? null,
      connections: detail?.connections ?? [],
    };
  });

/** A room that is clearly marked as being prepared. It holds no lecture content until real materials arrive. */
const inPreparation: Exhibition = {
  id: 'next',
  number: String(open.length + 1).padStart(2, '0'),
  status: 'preparation',
  title: 'The next exhibition',
  organisation: 'In preparation',
  speakerNames: [],
  teaser: 'This room is being prepared for the next guest lecture. It will open once the session has taken place and its materials have been studied.',
  theme: 'Learning is an ongoing process.',
  minutes: 1,
  palette: { accent: '#777D68', wall: '#ECE9E1', deep: '#3C3F35', ink: '#262724' },
  session: null,
  game: null,
  artefact: null,
  stayedWhy: null,
  perspectiveQuestion: null,
  connections: [],
};

export const exhibitions: Exhibition[] = [...open, inPreparation];
export const exhibitionIds = exhibitions.map((exhibition) => exhibition.id);
export const findExhibition = (id: string) => exhibitions.find((exhibition) => exhibition.id === id);
export const games = exhibitions.flatMap((exhibition) => (exhibition.game ? [exhibition.game] : []));
export const gameMaxima: Record<string, number> = Object.fromEntries(games.map((game) => [game.id, game.max]));
export const maxPoints = games.reduce((sum, game) => sum + game.max, 0);
