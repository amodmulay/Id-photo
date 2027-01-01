import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { metricsFromLandmarks, type FaceMetrics } from "./autocrop";

export type DetectResult = { ok: true; face: FaceMetrics } | { ok: false; reason: "none" | "multiple" };

let landmarker: Promise<FaceLandmarker> | null = null;

/** Lazily load the self-hosted model + WASM (same-origin only). */
function load(): Promise<FaceLandmarker> {
  landmarker ??= (async () => {
    const base = import.meta.env.BASE_URL + "mediapipe/";
    const fileset = await FilesetResolver.forVisionTasks(base + "wasm");
    return FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: base + "face_landmarker.task" },
      runningMode: "IMAGE",
      numFaces: 2,
    });
  })().catch((e) => { landmarker = null; throw e; });
  return landmarker;
}

export async function detectFace(img: ImageBitmap): Promise<DetectResult> {
  const lm = await load();
  // replaced by another photo while the model loaded: a closed bitmap would break the detector for every later photo
  if (!img.width) throw new Error("image was closed");
  let res;
  try { res = lm.detect(img); } catch (e) { landmarker = null; throw e; } // a failed graph stays failed, so start a new one next time
  if (res.faceLandmarks.length === 0) return { ok: false, reason: "none" };
  if (res.faceLandmarks.length > 1) return { ok: false, reason: "multiple" };
  return { ok: true, face: metricsFromLandmarks(res.faceLandmarks[0], img.width, img.height) };
}
