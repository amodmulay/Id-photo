export interface Paper { id: string; name: string; widthMm: number; heightMm: number }

export const papers: Paper[] = [
  { id: "4x6in", name: "4 × 6 in", widthMm: 101.6, heightMm: 152.4 },
  { id: "5x7in", name: "5 × 7 in", widthMm: 127, heightMm: 177.8 },
  { id: "10x15cm", name: "10 × 15 cm", widthMm: 100, heightMm: 150 },
  { id: "a4", name: "A4", widthMm: 210, heightMm: 297 },
  { id: "letter", name: "US Letter", widthMm: 215.9, heightMm: 279.4 },
];
