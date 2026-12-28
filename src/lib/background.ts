import { FilesetResolver, ImageSegmenter } from "@mediapipe/tasks-vision";

const MAX_SIDE = 1280;
let segmenter: Promise<ImageSegmenter> | null = null;

/** Lazily load the self-hosted selfie segmenter + WASM (same-origin only). */
function load(): Promise<ImageSegmenter> {
  segmenter ??= (async () => {
    const base = import.meta.env.BASE_URL + "mediapipe/";
    const fileset = await FilesetResolver.forVisionTasks(base + "wasm");
    return ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: base + "selfie_segmenter.tflite" },
      runningMode: "IMAGE",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
  })().catch((e) => { segmenter = null; throw e; });
  return segmenter;
}

export const DEFAULT_CLEARANCE = 50;

/**
 * Turn model confidence (0..1) into alpha (0..255). `clearance` is 0..100: higher
 * clears more of the background (and trims the edge), lower keeps more of the subject.
 */
export function maskToAlpha(conf: number, clearance = DEFAULT_CLEARANCE): number {
  const c = Math.min(100, Math.max(0, clearance)) / 100;
  const mid = 0.25 + 0.5 * c; // 0.25 .. 0.75
  const half = 0.15;
  const t = Math.min(1, Math.max(0, (conf - (mid - half)) / (2 * half)));
  return Math.round(t * t * (3 - 2 * t) * 255);
}

/** Bilinear sample of a w x h float grid at fractional position (x, y). */
function sample(g: Float32Array, w: number, h: number, x: number, y: number): number {
  x = Math.min(w - 1, Math.max(0, x)); y = Math.min(h - 1, Math.max(0, y));
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
  const fx = x - x0, fy = y - y0;
  const a = g[y0 * w + x0] * (1 - fx) + g[y0 * w + x1] * fx;
  const b = g[y1 * w + x0] * (1 - fx) + g[y1 * w + x1] * fx;
  return a * (1 - fy) + b * fy;
}

/** Resample a grid to a new size (bilinear, pixel-centre aligned). */
export function resample(g: Float32Array, w: number, h: number, nw: number, nh: number): Float32Array {
  const out = new Float32Array(nw * nh);
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++)
    out[y * nw + x] = sample(g, w, h, ((x + 0.5) * w) / nw - 0.5, ((y + 0.5) * h) / nh - 0.5);
  return out;
}

/**
 * Zero out confident regions that are not part of the main subject (stray blobs
 * in the background). Keeps the largest connected region and any region at least
 * a quarter of its size.
 */
export function keepMainSubject(conf: Float32Array, w: number, h: number): void {
  const label = new Int32Array(w * h), sizes: number[] = [0];
  const stack: number[] = [];
  for (let i = 0; i < conf.length; i++) {
    if (conf[i] < 0.5 || label[i]) continue;
    const id = sizes.length; let n = 0;
    stack.push(i); label[i] = id;
    while (stack.length) {
      const p = stack.pop()!; n++;
      const x = p % w, y = (p - x) / w;
      if (x > 0 && conf[p - 1] >= 0.5 && !label[p - 1]) { label[p - 1] = id; stack.push(p - 1); }
      if (x < w - 1 && conf[p + 1] >= 0.5 && !label[p + 1]) { label[p + 1] = id; stack.push(p + 1); }
      if (y > 0 && conf[p - w] >= 0.5 && !label[p - w]) { label[p - w] = id; stack.push(p - w); }
      if (y < h - 1 && conf[p + w] >= 0.5 && !label[p + w]) { label[p + w] = id; stack.push(p + w); }
    }
    sizes.push(n);
  }
  const biggest = Math.max(0, ...sizes);
  if (biggest === 0) return;
  // A weak soft fringe around a kept region is fine; only drop pixels whose
  // own region is small AND that are not adjacent to a kept one (checked by a blur-free pass).
  const keep = sizes.map((s) => s >= biggest / 4);
  const near = new Uint8Array(w * h);
  for (let i = 0; i < conf.length; i++) if (label[i] && keep[label[i]]) near[i] = 1;
  // grow kept area by a small radius so edge fringe survives
  const r = Math.max(2, Math.round(Math.max(w, h) / 200));
  const grown = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    let run = -1;
    for (let x = 0; x < w; x++) { if (near[y * w + x]) run = x; if (run >= 0 && x - run <= r) grown[y * w + x] = 1; }
    run = -1;
    for (let x = w - 1; x >= 0; x--) { if (near[y * w + x]) run = x; if (run >= 0 && run - x <= r) grown[y * w + x] = 1; }
  }
  const out = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) {
    let run = -1;
    for (let y = 0; y < h; y++) { if (grown[y * w + x]) run = y; if (run >= 0 && y - run <= r) out[y * w + x] = 1; }
    run = -1;
    for (let y = h - 1; y >= 0; y--) { if (grown[y * w + x]) run = y; if (run >= 0 && run - y <= r) out[y * w + x] = 1; }
  }
  for (let i = 0; i < conf.length; i++) if (!out[i]) conf[i] = 0;
}

export interface Cutout {
  /** Person kept, everything else transparent, same size as the source. */
  render(clearance: number): HTMLCanvasElement;
}

function segment(seg: ImageSegmenter, canvas: HTMLCanvasElement): { conf: Float32Array; w: number; h: number } {
  const res = seg.segment(canvas);
  const mask = res.confidenceMasks?.[0];
  if (!mask) { res.close(); throw new Error("no mask"); }
  const out = { conf: mask.getAsFloat32Array().slice(), w: mask.width, h: mask.height };
  res.close();
  return out;
}

/**
 * Segment the person on this device. Pass 1 finds the subject; pass 2 re-runs the
 * model on a tight crop around it so the mask has far more detail at hair and
 * shoulder edges. The result can be re-rendered at any clearance without re-running the model.
 */
export async function cutOutPerson(img: ImageBitmap): Promise<Cutout> {
  const seg = await load();
  const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const W = Math.max(1, Math.round(img.width * k)), H = Math.max(1, Math.round(img.height * k));
  const work = document.createElement("canvas");
  work.width = W; work.height = H;
  work.getContext("2d")!.drawImage(img, 0, 0, W, H);

  const p1 = segment(seg, work);
  let conf = resample(p1.conf, p1.w, p1.h, W, H);

  // bounding box of the subject, padded
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (conf[y * W + x] > 0.5) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 > x0 && y1 > y0) {
    const pad = 0.08 * Math.max(x1 - x0, y1 - y0);
    x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad));
    x1 = Math.min(W, Math.ceil(x1 + pad)); y1 = Math.min(H, Math.ceil(y1 + pad));
    const cw = x1 - x0, ch = y1 - y0;
    if (cw * ch < 0.8 * W * H) {
      const crop = document.createElement("canvas");
      crop.width = cw; crop.height = ch;
      crop.getContext("2d")!.drawImage(work, x0, y0, cw, ch, 0, 0, cw, ch);
      const p2 = segment(seg, crop);
      const c2 = resample(p2.conf, p2.w, p2.h, cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) conf[(y + y0) * W + x + x0] = c2[y * cw + x];
    }
  }
  keepMainSubject(conf, W, H);

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = W; maskCanvas.height = H;
  const mctx = maskCanvas.getContext("2d")!;
  const data = mctx.createImageData(W, H);
  return {
    render(clearance: number): HTMLCanvasElement {
      for (let i = 0; i < conf.length; i++) data.data[i * 4 + 3] = maskToAlpha(conf[i], clearance);
      mctx.putImageData(data, 0, 0);
      const out = document.createElement("canvas");
      out.width = img.width; out.height = img.height;
      const ctx = out.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      ctx.globalCompositeOperation = "destination-in";
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(maskCanvas, 0, 0, img.width, img.height);
      return out;
    },
  };
}
