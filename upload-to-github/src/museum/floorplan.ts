/**
 * Architectural floor plan, in a 1000 by 720 drawing. Rooms are configured here rather than drawn by hand,
 * so adding an exhibition means adding a slot. The north gallery has four exhibition rooms; later
 * exhibitions go to the north wing slots behind them, which are drawn dashed until they are used.
 */
export interface PlanRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlanSpace extends PlanRect {
  id: string;
  label: string;
  /** Route to open, or null for a space that is not open yet. */
  href: string | null;
  note?: string;
}

/** Fixed spaces of the building. */
export const planSpaces: PlanSpace[] = [
  { id: 'entrance', label: 'Entrance', x: 450, y: 650, w: 100, h: 50, href: '#entrance' },
  { id: 'reception', label: 'Reception', x: 380, y: 540, w: 240, h: 110, href: '#reception' },
  { id: 'gallery', label: 'Gallery corridor', x: 90, y: 370, w: 820, h: 80, href: '#gallery' },
  { id: 'studio', label: 'About the creator', x: 90, y: 450, w: 230, h: 150, href: '#studio' },
  { id: 'collection', label: 'Your Collection', x: 680, y: 450, w: 230, h: 120, href: '#collection' },
  { id: 'archive', label: 'Archive', x: 680, y: 570, w: 230, h: 90, href: null, note: 'In preparation' },
];

/** Exhibition room slots: four along the north side of the corridor, then a second row behind them for future rooms. */
export const exhibitionSlots: PlanRect[] = [
  { x: 90, y: 200, w: 205, h: 170 },
  { x: 295, y: 200, w: 205, h: 170 },
  { x: 500, y: 200, w: 205, h: 170 },
  { x: 705, y: 200, w: 205, h: 170 },
];

/** The north wing: a second row of rooms, drawn dashed until they are used. Each is tall enough for a number, a title and a status. */
export const eastWingSlots: PlanRect[] = [
  { x: 90, y: 40, w: 205, h: 160 },
  { x: 295, y: 40, w: 205, h: 160 },
  { x: 500, y: 40, w: 205, h: 160 },
  { x: 705, y: 40, w: 205, h: 160 },
];

/** Where the corridor's north wall sits: rooms that touch it get a door. */
export const CORRIDOR_NORTH = 370;

/** Splits a room title into at most three short lines, breaking between words. */
export function wrapTitle(title: string, max = 21): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of title.split(' ')) {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function slotFor(index: number): PlanRect | null {
  if (index < exhibitionSlots.length) return exhibitionSlots[index];
  return eastWingSlots[index - exhibitionSlots.length] ?? null;
}
