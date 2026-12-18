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
      kicker: '1 · Hello',
      title: 'Hello, I am Shaswati.',
      body: [
        'I go by Shashu. I am the person behind Beyond the Talk, and this is the room where you get to know me.',
        'I am someone who thinks a little too much and observes a little too deeply.',
      ],
    },
    {
      id: 'study',
      kicker: '2 · What I do',
      title: 'I am a marketing student in Singapore.',
      body: [
        'I am studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore.',
        'I am drawn to advertising, storytelling, brand strategy and analytics.',
      ],
    },
    {
      id: 'see',
      kicker: '3 · How I see things',
      title: 'I notice the small things.',
      body: [
        'I observe a little too deeply, and writing is where all of that goes.',
        'My blog, Under the quiet skies, is about the world, life and people exactly the way I see it.',
      ],
      link: { label: 'Read Under the quiet skies', href: 'https://under-quiet-skies.blogspot.com/' },
    },
    {
      id: 'becoming',
      kicker: '4 · Who I am becoming',
      title: 'I am still becoming.',
      quote: 'I don\'t fully know myself yet, but for the first time, I understand who I want to grow into.',
      source: 'From "The Art of Being Unfinished"',
      body: ['I do not need to have it all figured out. I only need to keep growing towards who I want to be.'],
    },
    {
      id: 'love',
      kicker: '5 · What I love',
      title: 'New food, beautiful places and sunsets.',
      body: [
        'I love trying food I have never had before, finding places that are beautiful to be in, and stopping for a sunset.',
        'Scroll down to see them, in my own photos.',
      ],
    },
    {
      id: 'why',
      kicker: '6 · Why this museum',
      title: 'Conversations end. Curiosity continues.',
      body: [
        'Beyond the Talk is where I keep what I learn from guest lectures, so that a good conversation does not end when the room empties.',
        'Thank you for visiting. I hope you leave a little curious.',
      ],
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
