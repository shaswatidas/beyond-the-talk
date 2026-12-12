import type { Exhibition } from '../museum/exhibitions';
import { StationGame } from './StationGame';
import type { StationConfig } from './StationGame';
import type { Item, PlanOption, Slot } from './stations';

/**
 * The Day One Harbour (Exhibition 03). Three short stations, each with a different action:
 * sort cards into two bins, match numbers to facts, then choose the three best moves.
 */
const SORT: { items: Item[]; slots: Slot[]; solution: Record<string, string> } = {
  slots: [
    { id: 'post', label: 'Posts', sub: 'for people' },
    { id: 'article', label: 'Articles', sub: 'for AI tools' },
  ],
  items: [
    { id: 's1', label: 'Short form' },
    { id: 's2', label: 'Written for humans' },
    { id: 's3', label: 'Quick and easy to read' },
    { id: 'a1', label: 'Long form with data' },
    { id: 'a2', label: 'Written for AI tools (LLMs)' },
    { id: 'a3', label: 'Full of facts and figures' },
  ],
  solution: { s1: 'post', s2: 'post', s3: 'post', a1: 'article', a2: 'article', a3: 'article' },
};

const MATCH: { items: Item[]; slots: Slot[]; solution: Record<string, string> } = {
  slots: [
    { id: 'journey', label: 'The average B2B buying journey lasts' },
    { id: 'group', label: 'People in the buying group of a large enterprise' },
    { id: 'today', label: 'Buyers willing to buy today (the 95:5 rule)' },
    { id: 'known', label: 'A vendor known by the whole buying group is this much more likely to be bought' },
    { id: 'rhythm', label: 'How often to post educational content' },
    { id: 'members', label: 'LinkedIn members worldwide' },
  ],
  items: [
    { id: 'journey', label: '10.1 months' },
    { id: 'group', label: '20 or more' },
    { id: 'today', label: '5 percent' },
    { id: 'known', label: '20 times' },
    { id: 'rhythm', label: '2 to 3 times a week' },
    { id: 'members', label: '1.3 billion' },
  ],
  solution: { journey: 'journey', group: 'group', today: 'today', known: 'known', rhythm: 'rhythm', members: 'members' },
};

const PLAN: PlanOption[] = [
  { id: 'q', label: 'Own the questions buyers ask', good: true, why: '' },
  { id: 'x', label: 'Activate credible experts', good: true, why: '' },
  { id: 'r', label: 'Turn winning topics into a repeatable system', good: true, why: '' },
  { id: 'g', label: 'Hide your content behind forms', good: false, why: 'Hiding content behind forms is not it: digital natives expect ungated content.' },
  { id: 'o', label: 'Post once a year', good: false, why: 'Posting once a year is not it: the advice is 2 to 3 times a week.' },
  { id: 't', label: 'Only talk to buyers ready to buy today', good: false, why: 'Talking only to ready buyers is not it: only 5 percent are ready, so be known to the other 95 percent.' },
];


const config: StationConfig = {
  banner: '/museum/plates/linkedin-eco.jpg',
  lamps: ['Sort', 'Match', 'Plan'],
  lead: 'A harbour is full of ships. Ships steer for the lanterns they already know. In three short stations you light the three lanterns of the Day One list.',
  steps: [
    ['Sort.', 'Put cards into the right bin.'],
    ['Match.', 'Tap a number, then tap the fact it belongs to.'],
    ['Plan.', 'Choose the three best moves for a brand.'],
  ],
  startLabel: 'Light the first lantern',
  stations: [
    {
      kind: 'assign',
      title: 'Lantern 1: Sort the content',
      task: 'Tap a card, then tap the bin it belongs in. Posts are for people. Articles are for AI tools.',
      items: SORT.items,
      slots: SORT.slots,
      solution: SORT.solution,
      single: false,
      nextLabel: 'Light the second lantern',
      share: 35,
    },
    {
      kind: 'assign',
      title: 'Lantern 2: Match the numbers',
      task: 'Tap a number at the bottom, then tap the fact it belongs to.',
      items: MATCH.items,
      slots: MATCH.slots,
      solution: MATCH.solution,
      single: true,
      nextLabel: 'Light the third lantern',
      share: 35,
    },
    {
      kind: 'plan',
      title: 'Lantern 3: Plan the best moves',
      task: 'choose the 3 best moves for a brand that wants to be found by buyers and by AI. Tap a move again to undo it.',
      options: PLAN,
      finishLabel: 'Finish and see my points',
      share: 30,
    },
  ],
};

export function Harbour({ exhibition }: { exhibition: Exhibition }) {
  return <StationGame exhibition={exhibition} config={config} />;
}
