import type { CountrySpec } from "../specs";

export interface CropState { zoom: number; cx: number; cy: number; rot: number }
export type Source = CanvasImageSource & { width: number; height: number };

export function initialState(src: Source): CropState {
  return { zoom: 1, cx: src.width / 2, cy: src.height / 2, rot: 0 };
}

/** Scale (image px -> output px) that makes the image cover the output at zoom 1. */
export function baseScale(src: Source, w: number, h: number): number {
  return Math.max(w / src.width, h / src.height);
}

/** Draw the cropped photo into ctx at size w x h (works for preview and final render). */
export function drawCrop(ctx: CanvasRenderingContext2D, src: Source, st: CropState, w: number, h: number, bg: string): void {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const s = baseScale(src, w, h) * st.zoom;
  ctx.translate(w / 2, h / 2);
  ctx.rotate((st.rot * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.translate(-st.cx, -st.cy);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0);
  ctx.restore();
}

/** Pan by a screen-space delta (in output pixels of the w x h canvas). */
export function pan(st: CropState, src: Source, w: number, h: number, dx: number, dy: number): void {
  const s = baseScale(src, w, h) * st.zoom;
  const a = (-st.rot * Math.PI) / 180;
  const ix = (dx * Math.cos(a) - dy * Math.sin(a)) / s;
  const iy = (dx * Math.sin(a) + dy * Math.cos(a)) / s;
  st.cx -= ix;
  st.cy -= iy;
}

export function guideGeometry(spec: CountrySpec) {
  const head = (spec.headMinMm + spec.headMaxMm) / 2;
  let crown: number; // mm from top
  if (spec.eyeLineFromBottomMm) {
    const eyeFromTop = spec.heightMm - (spec.eyeLineFromBottomMm[0] + spec.eyeLineFromBottomMm[1]) / 2;
    crown = eyeFromTop - head * 0.45; // eyes sit ~45% down the head
  } else {
    crown = (spec.heightMm - head) * 0.4;
  }
  return { head, crown, chin: crown + head };
}

export function drawGuides(ctx: CanvasRenderingContext2D, spec: CountrySpec, w: number, h: number): void {
  const k = w / spec.widthMm; // px per mm
  const g = guideGeometry(spec);
  ctx.save();
  if (spec.eyeLineFromBottomMm) {
    const [lo, hi] = spec.eyeLineFromBottomMm;
    const y0 = (spec.heightMm - hi) * k, y1 = (spec.heightMm - lo) * k;
    ctx.fillStyle = "rgba(47,91,255,.14)";
    ctx.fillRect(0, y0, w, y1 - y0);
  }
  const lw = Math.max(1, w / 220);
  // a light underlay first, then the accent line, so guides read on any photo
  for (const [width, colour] of [[lw * 2.5, "rgba(255,255,255,.6)"], [lw, "rgba(47,91,255,.95)"]] as const) {
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.ellipse(w / 2, ((g.crown + g.chin) / 2) * k, g.head * 0.38 * k, (g.head / 2) * k, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([w / 55, w / 85]);
    for (const y of [g.crown, g.chin]) {
      ctx.beginPath(); ctx.moveTo(0, y * k); ctx.lineTo(w, y * k); ctx.stroke();
    }
  }
  ctx.restore();
  void h;
}

/** Centered source rect that object-fit:cover shows for a vw x vh video in an ar (w/h) frame. */
export function coverRect(vw: number, vh: number, ar: number): { sx: number; sy: number; sw: number; sh: number } {
  let sw: number, sh: number;
  if (vw / vh > ar) { sh = vh; sw = Math.round(vh * ar); }
  else { sw = vw; sh = Math.round(vw / ar); }
  return { sx: Math.round((vw - sw) / 2), sy: Math.round((vh - sh) / 2), sw, sh };
}
