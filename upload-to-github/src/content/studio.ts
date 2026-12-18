/**
 * Everything written in the Curator's Studio, in one place so it is easy to edit.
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
  alt: string;
  /** Short museum-label caption. Describes only what is in the photo. */
  caption: string;
}

const photo = (file: string, alt: string, caption = alt): StudioPhoto => ({ src: `/museum/curator/${file}.jpg`, alt, caption });

export const curator = {
  name: 'Shaswati Das',
  role: 'Founder and curator',
  introduction: [
    'Some ideas stay with you long after a talk ends. I am Shaswati Das, studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore, and I am drawn to the places where creativity meets evidence: advertising, storytelling, brand strategy, and analytics. Guest speakers have a way of opening doors into those worlds, sometimes with a single remark I keep turning over for days.',
    'Beyond the Talk is where I follow those ideas further. It is a record of what each speaker shared, what I took from it, and how, little by little, it is shaping the marketer I am becoming.',
  ],
  facts: [
    { label: 'Studying', value: 'MSc in Marketing Management and Digital, ESSEC Business School, Singapore' },
    { label: 'Drawn to', value: 'Advertising, storytelling, brand strategy and analytics' },
    { label: 'Loves', value: 'Exploring new food, beautiful places and sunsets' },
  ],
  /** The slideshow beside "About me". */
  portraits: [
    photo('me-essec', 'Shaswati standing in front of the ESSEC Business School sign in Singapore', 'At ESSEC Business School, Singapore'),
    photo('me-red-dress', 'Shaswati in a red dress on a lawn at night, with lit buildings behind her', 'An evening out'),
    photo('me-pink-restaurant', 'Shaswati smiling at a table in a pink restaurant', 'Dinner in a pink room'),
  ],
  food: [
    photo('food-croque-monsieur', 'A croque monsieur with an iced coffee', 'Croque monsieur and iced coffee'),
    photo('food-takoyaki', 'Takoyaki topped with bonito flakes, spring onion and seaweed', 'Takoyaki'),
    photo('food-pizza', 'Two slices of pizza on paper plates', 'Pizza by the slice'),
    photo('food-grilled-eel', 'Grilled eel with sesame and seaweed on a stone plate', 'Grilled eel'),
    photo('food-seafood-roll', 'A seafood roll with tater tots', 'Seafood roll and tots'),
  ],
  places: [
    photo('place-sunset', 'An orange sunset over calm water, with ships on the horizon', 'Sunset over the water'),
    photo('place-beach', 'A quiet beach under a wide sky, with ships far out at sea', 'A beach at dusk'),
    photo('place-vine-skylight', 'Looking up through a round opening edged with vines, to trees and sky', 'Looking up'),
  ],
  /** Her approach to learning. Paragraphs, in her words. */
  approachToLearning: null as string[] | null,
  links: {
    linkedin: null as StudioLink | null,
    portfolio: null as StudioLink | null,
    email: null as string | null,
  },
};
