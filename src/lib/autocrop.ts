import type { CountrySpec } from "../specs";
import { guideGeometry, baseScale, type CropState } from "./crop";

export interface Pt { x: number; y: number }
/** Face measurements in source-image pixels. */
export interface FaceMetrics {
  eyeMid: Pt;
  /** Angle (degrees) of the eye line; 0 when level, positive when the right eye is lower. */
  rollDeg: number;
  /** Chin to estimated crown distance, along the face axis. */
  headPx: number;
}

/** Hairline landmark (10) sits below the true crown; extend upward by this fraction of chin-to-landmark distance. */
export const CROWN_EXTRA = 0.15;
export const MAX_ROT = 15;
export const MAX_ZOOM = 5;

/** Compute metrics from MediaPipe face landmarks (normalised coords). */
export function metricsFromLandmarks(lm: Pt[], imgW: number, imgH: number): FaceMetrics {
  const P = (i: number): Pt => ({ x: lm[i].x * imgW, y: lm[i].y * imgH });
  // 468 / 473 are iris centres (subject's right / left); fall back to eye corners.
  const hasIris = lm.length >= 478;
  const a = hasIris ? P(468) : { x: (P(33).x + P(133).x) / 2, y: (P(33).y + P(133).y) / 2 };
  const b = hasIris ? P(473) : { x: (P(362).x + P(263).x) / 2, y: (P(362).y + P(263).y) / 2 };
  const top = P(10), chin = P(152);
  const d = Math.hypot(top.x - chin.x, top.y - chin.y);
  return {
    eyeMid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    rollDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    headPx: d * (1 + CROWN_EXTRA),
  };
}

export interface AutoCropResult { state: CropState; warning?: string }

/** Place the crop so head size is mid-spec and the eyes sit on the spec's eye line. */
export function autoCrop(face: FaceMetrics, spec: CountrySpec, imgW: number, imgH: number, outW: number, outH: number): AutoCropResult {
  const g = guideGeometry(spec);
  const k = outW / spec.widthMm;
  const eyeY = (g.crown + g.head * 0.45) * k;
  const warnings: string[] = [];

  let rot = -face.rollDeg;
  if (Math.abs(rot) > MAX_ROT) { warnings.push("Head tilt is large; please retake with a level head."); rot = Math.sign(rot) * MAX_ROT; }
  rot = Math.round(rot * 10) / 10;

  const src = { width: imgW, height: imgH } as { width: number; height: number } & CanvasImageSource;
  const base = baseScale(src, outW, outH);
  let s = (g.head * k) / face.headPx;
  let zoom = s / base;
  if (zoom < 1) { warnings.push("Face is too large in frame for this size; step back from the camera."); zoom = 1; }
  else if (zoom > MAX_ZOOM) { warnings.push("Face is small in the photo; quality may be low. Move closer."); zoom = MAX_ZOOM; }
  s = base * zoom;

  // Choose centre c so that eyeMid maps to (outW/2, eyeY): R(rot)*s*(eye - c) = (0, eyeY - outH/2).
  const r = (rot * Math.PI) / 180, dy = (eyeY - outH / 2) / s;
  const cx = face.eyeMid.x - Math.sin(r) * dy;
  const cy = face.eyeMid.y - Math.cos(r) * dy;
  return { state: { zoom, cx, cy, rot }, warning: warnings.join(" ") || undefined };
}
