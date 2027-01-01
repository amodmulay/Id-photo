// Copies the MediaPipe WASM runtime from node_modules into public/ so it is served
// from our own origin (no CDN requests). Run automatically before dev/build.
// Also copies the licence texts of everything we redistribute into public/licenses/,
// so every build ships them (Apache-2.0 section 4 requires this).
import { cpSync, mkdirSync } from "node:fs";
const nm = new URL("../node_modules/", import.meta.url);
const pub = new URL("../public/", import.meta.url);

const wasmTo = new URL("mediapipe/wasm/", pub);
mkdirSync(wasmTo, { recursive: true });
cpSync(new URL("@mediapipe/tasks-vision/wasm/", nm), wasmTo, { recursive: true });

const lic = new URL("licenses/", pub);
mkdirSync(lic, { recursive: true });
cpSync(new URL("@mediapipe/tasks-vision/LICENSE", nm), new URL("mediapipe-tasks-vision-LICENSE.txt", lic));
cpSync(new URL("@mediapipe/tasks-vision/NOTICE", nm), new URL("mediapipe-tasks-vision-NOTICE.txt", lic));
cpSync(new URL("@supabase/supabase-js/LICENSE", nm), new URL("supabase-js-LICENSE.txt", lic));
cpSync(new URL("@supabase/phoenix/LICENSE.md", nm), new URL("phoenix-LICENSE.txt", lic));
