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

/** Soften the model's confidence into an alpha value: crisp edge, no halo. */
export function maskToAlpha(conf: number): number {
  const lo = 0.3, hi = 0.7;
  const t = Math.min(1, Math.max(0, (conf - lo) / (hi - lo)));
  return Math.round(t * t * (3 - 2 * t) * 255);
}

/**
 * Returns a canvas the size of the source with the person kept and everything
 * else transparent. Runs entirely on this device.
 */
export async function cutOutPerson(img: ImageBitmap): Promise<HTMLCanvasElement> {
  const seg = await load();
  const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
  const small = document.createElement("canvas");
  small.width = w; small.height = h;
  small.getContext("2d")!.drawImage(img, 0, 0, w, h);

  const res = seg.segment(small);
  const mask = res.confidenceMasks?.[0];
  if (!mask) throw new Error("no mask");
  const conf = mask.getAsFloat32Array();
  const mw = mask.width, mh = mask.height;
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = mw; maskCanvas.height = mh;
  const mctx = maskCanvas.getContext("2d")!;
  const data = mctx.createImageData(mw, mh);
  for (let i = 0; i < conf.length; i++) data.data[i * 4 + 3] = maskToAlpha(conf[i]);
  mctx.putImageData(data, 0, 0);
  res.close();

  const out = document.createElement("canvas");
  out.width = img.width; out.height = img.height;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(maskCanvas, 0, 0, img.width, img.height);
  return out;
}
