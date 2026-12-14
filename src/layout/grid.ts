export interface Placement { xMm: number; yMm: number; widthMm: number; heightMm: number }

export interface GridOptions {
  paperWidthMm: number;
  paperHeightMm: number;
  photoWidthMm: number;
  photoHeightMm: number;
  marginMm?: number; // default 5
  gapMm?: number; // default 2
  maxCopies?: number;
}

export interface GridResult {
  cols: number;
  rows: number;
  count: number;
  rotated: boolean; // photo rotated 90 degrees
  placements: Placement[];
}

// Tolerance (mm) so nominal sizes like 51 mm still fit paper sized in inches (2 in = 50.8 mm).
const EPS = 0.75;

function fit(avail: number, size: number, gap: number): number {
  if (size <= 0 || avail + EPS < size) return 0;
  return Math.floor((avail + gap + EPS) / (size + gap));
}

function tryOrientation(o: GridOptions, pw: number, ph: number, rotated: boolean): GridResult {
  const margin = o.marginMm ?? 5;
  const gap = o.gapMm ?? 2;
  const availW = o.paperWidthMm - 2 * margin;
  const availH = o.paperHeightMm - 2 * margin;
  const cols = fit(availW, pw, gap);
  const rows = fit(availH, ph, gap);
  let count = cols * rows;
  if (o.maxCopies !== undefined) count = Math.min(count, Math.max(0, Math.floor(o.maxCopies)));
  // centre the block
  const usedW = cols * pw + Math.max(0, cols - 1) * gap;
  const usedH = rows * ph + Math.max(0, rows - 1) * gap;
  const x0 = margin + (availW - usedW) / 2;
  const y0 = margin + (availH - usedH) / 2;
  const placements: Placement[] = [];
  for (let r = 0; r < rows && placements.length < count; r++) {
    for (let c = 0; c < cols && placements.length < count; c++) {
      placements.push({ xMm: x0 + c * (pw + gap), yMm: y0 + r * (ph + gap), widthMm: pw, heightMm: ph });
    }
  }
  return { cols, rows, count, rotated, placements };
}

/** Try both photo orientations and return the layout with the most copies. */
export function computeGrid(o: GridOptions): GridResult {
  const a = tryOrientation(o, o.photoWidthMm, o.photoHeightMm, false);
  const b = tryOrientation(o, o.photoHeightMm, o.photoWidthMm, true);
  return b.count > a.count ? b : a;
}
