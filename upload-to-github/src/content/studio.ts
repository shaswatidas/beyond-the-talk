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

export interface AboutSlide {
  id: string;
  kicker: string;
  title: string;
  quote?: string;
  source?: string;
  body: string[];
  link?: StudioLink;
  /** Shown as a labelled gap until she writes it. */
  gap?: string;
}

export const curator = {
  name: 'Shaswati Das',
  role: 'Founder and curator',
  blog: { label: 'Under the quiet skies', href: 'https://under-quiet-skies.blogspot.com/' },
  /** One line in her own words for each love. Null until she writes it. */
  loveLines: { food: null as string | null, places: null as string | null, sunsets: null as string | null },
  /** The About me slides. Only her own words (blog and profile) and the facts she supplied. `gap` marks what she still has to write. */
  slides: [
    {
      id: 'hello',
      kicker: 'Hello',
      title: 'I am Shaswati.',
      quote: 'I am someone who thinks a little too much and observes a little too deeply.',
      source: 'From my blog profile',
      body: ['I am studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore.'],
    },
    {
      id: 'becoming',
      kicker: 'Still becoming',
      title: 'Who am I becoming?',
      quote: 'I don\'t fully know myself yet, but for the first time, I understand who I want to grow into.',
      source: 'From "The Art of Being Unfinished"',
      body: ['Maybe I am still becoming.'],
    },
    {
      id: 'drawn',
      kicker: 'Drawn to',
      title: 'Advertising, storytelling, brand strategy and analytics.',
      body: ['Beyond the Talk is my museum of what I learn from guest lectures.', 'Conversations end. Curiosity continues.'],
      gap: 'What first pulled you towards these, in your own words.',
    },
    {
      id: 'quiet',
      kicker: 'How I see things',
      title: 'About the world, life and people, exactly the way I see it.',
      body: ['That is what I write about, gently and sometimes chaotically.'],
      link: { label: 'Read Under the quiet skies', href: 'https://under-quiet-skies.blogspot.com/' },
    },
    {
      id: 'love',
      kicker: 'Things I love',
      title: 'Exploring new food, beautiful places and sunsets.',
      body: [],
      gap: 'One line on each: why you love them.',
    },
    {
      id: 'know',
      kicker: 'If you remember one thing',
      title: 'What I would like you to know about me.',
      body: [],
      gap: 'Your own words, as long or as short as you like.',
    },
  ] as AboutSlide[],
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
