import type { Exhibition } from '../museum/exhibitions';
import { Crossword } from './Crossword';
import type { CrosswordConfig } from './Crossword';

/**
 * The Scale-Up Crossword (Exhibition 04). Ten words, every answer and clue taken from the speaker's slides.
 * Layout (row, column, direction) was generated once and checked so that every crossing letter agrees.
 */
const config: CrosswordConfig = {
  banner: '/museum/plates/cape-scale.jpg',
  lead: 'The speaker covered careers and campaigns in one talk. Ten clues, taken straight from the slides, make a crossword out of it.',
  steps: [
    ['Tap a square.', 'Its clue appears above the grid. Tap the same square again to switch between across and down.'],
    ['Choose the word.', 'Pick it from the word bank under the grid, or type the letters yourself.'],
    ['Check.', 'When the grid is full, press Check my answers. Fix anything shown in red and check again.'],
    ['Stuck?', 'Reveal this letter fills the selected square, for a small cost in points.'],
  ],
  startLabel: 'Start the crossword',
  words: [
    { answer: 'SCALE', row: 0, col: 2, dir: 'A', clue: 'Great ideas need ___ to succeed.' },
    { answer: 'CAMPAIGN', row: 0, col: 3, dir: 'D', clue: 'Plan your ___: the first step in Cape\'s five-step flow.' },
    { answer: 'MONITOR', row: 2, col: 3, dir: 'A', clue: 'The last Cape step: ___ and improve key metrics.' },
    { answer: 'CROWD', row: 1, col: 9, dir: 'D', clue: 'Go where competition is thin, not where the ___ already is.' },
    { answer: 'NETWORK', row: 3, col: 1, dir: 'D', clue: 'The only asset that follows you from job to job.' },
    { answer: 'THIN', row: 5, col: 1, dir: 'A', clue: 'Go where competition is ___.' },
    { answer: 'YOUNG', row: 7, col: 0, dir: 'A', clue: 'When you are ___, you need to be in Asia.' },
    { answer: 'TEMPLATES', row: 2, col: 7, dir: 'D', clue: 'Cape step two: create interactive ___.' },
    { answer: 'ASIA', row: 7, col: 7, dir: 'A', clue: 'Singapore, in the salary slide, is in this continent.' },
    { answer: 'COFFEE', row: 9, col: 3, dir: 'A', clue: 'How many ___ meetings? asked the slide about your network.' },
  ],
};

export function Studio({ exhibition }: { exhibition: Exhibition }) {
  return <Crossword exhibition={exhibition} config={config} />;
}
