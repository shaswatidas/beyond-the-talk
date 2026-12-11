/**
 * Architectural floor plan, in a 1000 by 720 drawing. Rooms are configured here rather than drawn by hand,
 * so adding an exhibition means adding a slot. The north gallery has three exhibition rooms; later
 * exhibitions go to the East Wing slots, which are drawn dashed until they are used.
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
  { id: 'studio', label: "Curator's Studio", x: 90, y: 450, w: 230, h: 150, href: '#studio' },
  { id: 'collection', label: 'Your Collection', x: 680, y: 450, w: 230, h: 120, href: '#collection' },
  { id: 'archive', label: 'Archive', x: 680, y: 570, w: 230, h: 90, href: null, note: 'In preparation' },
];

/** Exhibition room slots along the north side of the corridor, then the East Wing for future rooms. */
export const exhibitionSlots: PlanRect[] = [
  { x: 90, y: 200, w: 200, h: 170 },
  { x: 290, y: 200, w: 200, h: 170 },
  { x: 490, y: 200, w: 200, h: 170 },
];

export const eastWingSlots: PlanRect[] = [
  { x: 720, y: 60, w: 190, h: 100 },
  { x: 720, y: 160, w: 190, h: 100 },
  { x: 720, y: 260, w: 190, h: 110 },
];

export function slotFor(index: number): PlanRect | null {
  if (index < exhibitionSlots.length) return exhibitionSlots[index];
  return eastWingSlots[index - exhibitionSlots.length] ?? null;
}
