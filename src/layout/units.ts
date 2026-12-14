export const MM_PER_INCH = 25.4;

/** Convert millimetres to whole pixels at the given DPI. */
export function mmToPx(mm: number, dpi: number): number {
  return Math.round((mm / MM_PER_INCH) * dpi);
}
