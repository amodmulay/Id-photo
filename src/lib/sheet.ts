import type { CountrySpec } from "../specs";
import type { GridResult } from "../layout/grid";
import { mmToPx } from "../layout/units";

/** Draw the print sheet at the given dpi. photo is the already-rendered photo canvas. */
export function drawSheet(
  canvas: HTMLCanvasElement, paperW: number, paperH: number, spec: CountrySpec,
  grid: GridResult, photo: CanvasImageSource | null, dpi: number,
): void {
  const k = dpi / 25.4;
  canvas.width = mmToPx(paperW, dpi);
  canvas.height = mmToPx(paperH, dpi);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const pw = mmToPx(grid.placements[0]?.widthMm ?? 0, dpi);
  const ph = mmToPx(grid.placements[0]?.heightMm ?? 0, dpi);
  ctx.imageSmoothingQuality = "high";
  for (const p of grid.placements) {
    const x = Math.round(p.xMm * k), y = Math.round(p.yMm * k);
    if (photo) {
      if (grid.rotated) {
        ctx.save();
        ctx.translate(x + pw / 2, y + ph / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(photo, -ph / 2, -pw / 2, ph, pw);
        ctx.restore();
      } else ctx.drawImage(photo, x, y, pw, ph);
    } else {
      ctx.fillStyle = spec.background; ctx.fillRect(x, y, pw, ph);
    }
  }
  // thin grey cut lines around each photo, drawn just outside the photo edge
  ctx.strokeStyle = "#999";
  ctx.lineWidth = Math.max(1, Math.round(dpi / 300));
  for (const p of grid.placements) {
    const x = Math.round(p.xMm * k) - 0.5, y = Math.round(p.yMm * k) - 0.5;
    ctx.strokeRect(x, y, pw + 1, ph + 1);
  }
}
