export interface Paper { id: string; name: string; widthMm: number; heightMm: number; /** Starting margin: photo paper prints to the edge, office paper does not. */ marginMm: number }

export const papers: Paper[] = [
  { id: "4x6in", name: "4 × 6 in", widthMm: 101.6, heightMm: 152.4, marginMm: 2 },
  { id: "5x7in", name: "5 × 7 in", widthMm: 127, heightMm: 177.8, marginMm: 2 },
  { id: "10x15cm", name: "10 × 15 cm", widthMm: 100, heightMm: 150, marginMm: 2 },
  { id: "a4", name: "A4", widthMm: 210, heightMm: 297, marginMm: 5 },
  { id: "letter", name: "US Letter", widthMm: 215.9, heightMm: 279.4, marginMm: 5 },
];
