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
  introduction: [
    'Some ideas stay with you long after a talk ends. I am Shaswati Das, studying for an MSc in Marketing Management and Digital at ESSEC Business School in Singapore, and I am drawn to the places where creativity meets evidence: advertising, storytelling, brand strategy, and analytics. Guest speakers have a way of opening doors into those worlds, sometimes with a single remark I keep turning over for days.',
    'Beyond the Talk is where I follow those ideas further. It is a record of what each speaker shared, what I took from it, and how, little by little, it is shaping the marketer I am becoming.',
  ],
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
