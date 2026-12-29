/**
 * Kiesel, the pebble mascot shared with Tanken and Pāṭha.
 * The shapes come from https://github.com/amodmulay/kiesel-mascot. Expressions come from the face
 * alone. Kiesel only moves on the opening screen.
 */
export type KieselMood = 'content' | 'thinking' | 'happy';

export const KIESEL_INK = '#1C1C1A';
export const KIESEL_VIEW_BOX = { width: 124, height: 100 };
/** The visible pebble inside the view box, for placing it against an edge. */
export const KIESEL_BODY_BOX = { left: 13, right: 111, top: 15, bottom: 90 };
export const KIESEL_BODY = 'M16 64 C8 40 30 16 62 15 C94 14 114 36 110 60 C106 82 86 92 58 90 C30 88 22 80 16 64 Z';

/** A face shape is filled, unless it has a line width. */
export interface KieselShape {
  path: string;
  lineWidth?: number;
}

const circle = (x: number, y: number, r: number) =>
  `M${x + r} ${y}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0z`;

export const KIESEL_FACES: Record<KieselMood, KieselShape[]> = {
  content: [
    { path: circle(50, 50, 5) },
    { path: circle(74, 50, 5) },
    { path: 'M55 64 Q62 70 69 64', lineWidth: 3.5 },
  ],
  thinking: [
    { path: circle(55, 45, 5) },
    { path: circle(79, 45, 5) },
    { path: 'M57 66 L68 66', lineWidth: 3.5 },
  ],
  happy: [
    { path: 'M44 52 Q50 44 56 52 M68 52 Q74 44 80 52', lineWidth: 3.5 },
    { path: 'M52 62 Q62 73 72 62', lineWidth: 3.5 },
  ],
};
