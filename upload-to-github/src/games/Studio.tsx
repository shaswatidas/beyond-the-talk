import type { Exhibition } from '../museum/exhibitions';
import { StationGame } from './StationGame';
import type { StationConfig } from './StationGame';
import type { PlanOption } from './stations';

/**
 * The Scale-Up Studio (Exhibition 04). A picture puzzle: three short stations, each lifting the fog from three pieces of a painting, then a jigsaw finale. The stations: put the five steps of a campaign in order,
 * match numbers to the facts they belong to, then choose the three best moves. Every point comes from the deck.
 */
const ORDER = {
  slots: [
    { id: 's1', label: 'Step 1' },
    { id: 's2', label: 'Step 2' },
    { id: 's3', label: 'Step 3' },
    { id: 's4', label: 'Step 4' },
    { id: 's5', label: 'Step 5' },
  ],
  items: [
    { id: 'plan', label: 'Plan your campaign' },
    { id: 'create', label: 'Create interactive templates' },
    { id: 'personalise', label: 'Hyper-personalise your offer' },
    { id: 'publish', label: 'Publish all campaigns' },
    { id: 'monitor', label: 'Monitor and improve key metrics' },
  ],
  solution: { plan: 's1', create: 's2', personalise: 's3', publish: 's4', monitor: 's5' },
};

const MATCH = {
  slots: [
    { id: 'manual', label: 'Less manual work in ad production, through automation' },
    { id: 'perf', label: 'Better ad performance, through stronger creative focus' },
    { id: 'time', label: 'From first contact to the money in the deal he mapped' },
    { id: 'po', label: 'The purchase order in that deal' },
    { id: 'jobs', label: 'Jobs in 5 years, at 5 times the salary' },
    { id: 'sgd', label: 'Monthly salary needed at age 25 for 10 points' },
  ],
  items: [
    { id: 'manual', label: '70 percent' },
    { id: 'perf', label: '30 percent' },
    { id: 'time', label: '12 months' },
    { id: 'po', label: '100,000$' },
    { id: 'jobs', label: '5 jobs' },
    { id: 'sgd', label: '7,010 SGD' },
  ],
  solution: { manual: 'manual', perf: 'perf', time: 'time', po: 'po', jobs: 'jobs', sgd: 'sgd' },
};

const PLAN: PlanOption[] = [
  { id: 'thin', label: 'Go where competition is thin', good: true, why: '' },
  { id: 'net', label: 'Treat your network as the asset that follows you', good: true, why: '' },
  { id: 'asia', label: 'Be in Asia while you are young', good: true, why: '' },
  { id: 'crowd', label: 'Go where the crowd already is', good: false, why: 'Going where the crowd is is not it: the advice was to go where competition is thin.' },
  { id: 'one', label: 'Keep your contacts inside one company', good: false, why: 'Keeping contacts inside one company is not it: your network is the only asset that follows you from job to job.' },
  { id: 'hand', label: 'Do every repetitive task by hand', good: false, why: 'Doing everything by hand is not it: the Cape slides show automation cutting manual ad production work by 70 percent.' },
];

const config: StationConfig = {
  banner: '/museum/plates/cape-scale.jpg',
  lamps: ['Order', 'Match', 'Choose'],
  lead: 'The studio painting is hidden under fog. Light three lamps, and each one lifts the fog from three pieces of the painting. Then you put the pieces back together.',
  steps: [
    ['Lamp 1, Order.', 'Put the five steps of a campaign in the right order.'],
    ['Lamp 2, Match.', 'Tap a number, then tap the fact it belongs to.'],
    ['Lamp 3, Choose.', 'Pick the three best moves for a young marketer in Asia.'],
    ['Finale, Restore.', 'The painting is cut into nine pieces and shuffled. Tap a piece, then tap another to swap them, until the picture is whole.'],
  ],
  puzzle: {
    image: '/museum/plates/cape-scale.jpg',
    alt: 'The Cape studio painting, cut into nine pieces',
    caption: 'The painting is whole again. Great ideas need scale to succeed: build one well, then make many versions of it.',
  },
  startLabel: 'Light the first lamp',
  stations: [
    {
      kind: 'assign',
      title: 'Lamp 1: Put the steps in order',
      task: 'Cape runs a campaign in five steps. Tap a step at the bottom, then tap its place, from Step 1 to Step 5.',
      items: ORDER.items,
      slots: ORDER.slots,
      solution: ORDER.solution,
      single: true,
      nextLabel: 'Light the second lamp',
      share: 35,
    },
    {
      kind: 'assign',
      title: 'Lamp 2: Match the numbers',
      task: 'Tap a number at the bottom, then tap the fact it belongs to.',
      items: MATCH.items,
      slots: MATCH.slots,
      solution: MATCH.solution,
      single: true,
      nextLabel: 'Light the third lamp',
      share: 35,
    },
    {
      kind: 'plan',
      title: 'Lamp 3: Choose the best moves',
      task: 'choose the 3 best moves for a young marketer who wants to build a career in Asia. Tap a move again to undo it.',
      options: PLAN,
      finishLabel: 'Reveal the painting',
      share: 30,
    },
  ],
};

export function Studio({ exhibition }: { exhibition: Exhibition }) {
  return <StationGame exhibition={exhibition} config={config} />;
}
