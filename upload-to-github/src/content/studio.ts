/**
 * Everything written in the About the creator page, in one place so it is easy to edit.
 *
 * The studio is about Shaswati herself. Rule for this file: only facts and photos she has supplied.
 * Anything she has not written yet is `null` and shows as a clearly labelled gap.
 */

export interface StudioLink {
  label: string;
  href: string;
}

export interface StudioPhoto {
  src: string;
  /** Describes only what is in the photo. Shown to screen readers, not as a caption. */
  alt: string;
}

const photo = (file: string, alt: string): StudioPhoto => ({ src: `/museum/curator/${file}.jpg`, alt });

export const curator = {
  name: 'Shaswati Das',
  role: 'Founder and curator',
  /** Her own words, from her profile on her blog "Under the quiet skies". */
  quote: 'I am someone who thinks a little too much and observes a little too deeply.',
  /** The short factual line about her studies and interests (supplied earlier). */
  summary:
    'I am studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore, and I am drawn to advertising, storytelling, brand strategy and analytics.',
  /** Lines from her December 2025 post "The Art of Being Unfinished". Only short, public, first-person lines. */
  becoming: ['Who am I becoming?', 'Maybe I am still becoming.'],
  blog: { label: 'Under the quiet skies', href: 'https://under-quiet-skies.blogspot.com/' },
  /** One line in her own words for each love. Null until she writes it. */
  loveLines: { food: null as string | null, places: null as string | null, sunsets: null as string | null },
  facts: [
    { label: 'Studying', value: 'MSc in Marketing Management and Digital, ESSEC Business School, Singapore' },
    { label: 'Drawn to', value: 'Advertising, storytelling, brand strategy and analytics' },
  ],
  /** Things she loves, shown as chips on the About me card. */
  loves: ['Exploring new food', 'Beautiful places', 'Sunsets'],
  /** Portraits of her. */
  portraits: [
    photo('me-essec', 'Shaswati standing in front of the ESSEC Business School sign in Singapore'),
    photo('me-red-dress', 'Shaswati in a red dress on a lawn at night, with lit buildings behind her'),
    photo('me-pink-restaurant', 'Shaswati smiling at a table in a pink restaurant'),
  ],
  food: [
    photo('food-croque-monsieur', 'A croque monsieur with an iced coffee'),
    photo('food-takoyaki', 'Takoyaki topped with bonito flakes, spring onion and seaweed'),
    photo('food-pizza', 'Two slices of pizza on paper plates'),
    photo('food-grilled-eel', 'Grilled eel with sesame and seaweed on a stone plate'),
    photo('food-seafood-roll', 'A seafood roll with tater tots'),
  ],
  places: [
    photo('place-sunset', 'An orange sunset over calm water, with ships on the horizon'),
    photo('place-beach', 'A quiet beach under a wide sky, with ships far out at sea'),
    photo('place-vine-skylight', 'Looking up through a round opening edged with vines, to trees and sky'),
  ],
  /** Her approach to learning. Paragraphs, in her words. */
  approachToLearning: null as string[] | null,
  links: {
    linkedin: null as StudioLink | null,
    portfolio: null as StudioLink | null,
    email: null as string | null,
  },
};
