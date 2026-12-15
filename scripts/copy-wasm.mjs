// Copies the MediaPipe WASM runtime from node_modules into public/ so it is served
// from our own origin (no CDN requests). Run automatically before dev/build.
import { cpSync, mkdirSync } from "node:fs";
const from = new URL("../node_modules/@mediapipe/tasks-vision/wasm/", import.meta.url);
const to = new URL("../public/mediapipe/wasm/", import.meta.url);
mkdirSync(to, { recursive: true });
cpSync(from, to, { recursive: true });
