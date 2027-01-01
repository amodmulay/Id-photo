import "./style.css";
import { countries, type CountrySpec } from "./specs";
import { papers } from "./layout/papers";
import { computeGrid } from "./layout/grid";
import { mmToPx } from "./layout/units";
import { coverRect, drawCrop, drawGuides, initialState, pan, type CropState, type Source } from "./lib/crop";
import { canvasToBlob, jpegWithin, shareOrSave } from "./lib/download";
import { sampleSvg } from "./lib/sample";
import { drawSheet } from "./lib/sheet";
import { autoCrop, type FaceMetrics } from "./lib/autocrop";
import { detectFace } from "./lib/face";
import { cutOutPerson, DEFAULT_CLEARANCE, type Cutout } from "./lib/background";
import { count } from "./lib/analytics";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const country = $<HTMLSelectElement>("country"), specInfo = $("specInfo"), specNote = $("specNote"), status = $("status");
const fileIn = $<HTMLInputElement>("file"), camBtn = $("camBtn"), camBox = $<HTMLDialogElement>("camBox");
const video = $<HTMLVideoElement>("video"), snap = $("snap"), camStop = $("camStop");
const sample = $("sample"), fileType = $<HTMLSelectElement>("fileType");
const camFrame = $<HTMLDivElement>("camFrame"), camGuide = $<HTMLCanvasElement>("camGuide");
const edit = $<HTMLCanvasElement>("edit"), zoom = $<HTMLInputElement>("zoom"), rot = $<HTMLInputElement>("rot");
const bgClear = $<HTMLInputElement>("bgClear"), bgClearOut = $("bgClearOut");
const bgOn = $<HTMLInputElement>("bgOn"), bgMsg = $("bgMsg"), bgSwatch = $("bgSwatch");
const autoBtn = $<HTMLButtonElement>("auto"), autoMsg = $("autoMsg");
const zoomOut = $("zoomOut"), busy = $("busy"), busyText = $("busyText"), toastEl = $("toast");
const rotOut = $("rotOut"), eyeHint = $("eyeHint"), reset = $("reset");
const paperSel = $<HTMLSelectElement>("paper"), marginIn = $<HTMLInputElement>("margin");
const gapIn = $<HTMLInputElement>("gap"), maxIn = $<HTMLInputElement>("max");
const countEl = $("count"), sheet = $<HTMLCanvasElement>("sheet"), printImg = $<HTMLImageElement>("printImg");
const btns = ["dlSheet", "dlOne", "print"].map((i) => $<HTMLButtonElement>(i));
const splash = $<HTMLDialogElement>("splash"), splashGo = $("splashGo");

let spec: CountrySpec = countries[0];
let src: ImageBitmap | null = null;
let st: CropState = { zoom: 1, cx: 0, cy: 0, rot: 0 };
let stream: MediaStream | null = null;
let printUrl: string | null = null;
let face: FaceMetrics | null = null;
let loadId = 0;
let cutter: Cutout | null = null;
let cutout: HTMLCanvasElement | null = null; // person only, transparent elsewhere (same size as src)
let clearRaf = 0;
let cutting = 0; // loadId of the photo being cut out, 0 when idle
let shown: CropState | null = null; // what the preview shows while it glides to `st`; exports always use `st`
let glideRaf = 0;

/** Fill a slider's track from `origin` to its value. */
function fillTrack(el: HTMLInputElement, origin = parseFloat(el.min)): void {
  const min = parseFloat(el.min), pct = (v: number) => (100 * (v - min)) / (parseFloat(el.max) - min);
  const a = pct(origin), b = pct(parseFloat(el.value));
  el.style.setProperty("--from", `${Math.min(a, b)}%`);
  el.style.setProperty("--to", `${Math.max(a, b)}%`);
}

/** Kiesel's note over the preview while the on-device models run. */
const pending = { face: false, background: false };
function setBusy(task: keyof typeof pending, on: boolean): void {
  pending[task] = on;
  busy.hidden = !pending.face && !pending.background;
  busyText.textContent = pending.face ? "Finding your face…" : pending.background ? "Clearing the background…" : "";
}

let toastTimer = 0;
function toast(text: string): void {
  toastEl.textContent = text;
  toastEl.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("on"), 5000);
}

function syncClearance(): void { bgClearOut.textContent = bgClear.value; fillTrack(bgClear); }

function rebuildCutout(): void {
  syncClearance();
  if (!cutter) return;
  cancelAnimationFrame(clearRaf);
  clearRaf = requestAnimationFrame(() => { cutout = cutter!.render(parseFloat(bgClear.value)); renderAll(); });
}

/** What to draw: the cutout when background replacement is on and ready, else the original. */
const view = (): Source | null => (bgOn.checked && cutout ? cutout : src);

/** Background replacement is opt-in: every new photo starts with it off and nothing is segmented. */
function resetCutout(): void {
  cancelAnimationFrame(clearRaf);
  cutter = null; cutout = null; cutting = 0;
  bgOn.checked = false; bgOn.disabled = false; bgClear.disabled = true; bgMsg.textContent = "";
  setBusy("background", false);
}

/** True while the user has asked for a new background that is not ready yet. */
const cutoutPending = (): boolean => bgOn.checked && !cutout;

function syncBackground(): void {
  bgClear.disabled = !bgOn.checked || !cutout;
  bgMsg.textContent = "";
  setBusy("background", cutoutPending());
  renderAll();
}

/** Segment the photo the first time the switch is turned on; later toggles reuse the result. */
async function runCutout(): Promise<void> {
  if (!src || cutter || cutting) return;
  const id = cutting = loadId;
  let failed = false;
  try {
    const c = await cutOutPerson(src);
    if (id !== loadId) return;
    cutter = c; cutout = c.render(parseFloat(bgClear.value));
  } catch {
    if (id !== loadId) return;
    failed = true; bgOn.checked = false;
  }
  cutting = 0;
  syncBackground();
  if (failed) bgMsg.textContent = "Background removal is unavailable; the original background is kept.";
}

function syncControls(): void {
  zoom.value = String(st.zoom); zoomOut.textContent = `${st.zoom.toFixed(1)}×`; fillTrack(zoom);
  rot.value = String(st.rot); rotOut.textContent = `${st.rot}°`; fillTrack(rot, 0);
}

/** Ease the preview from an earlier crop to the current one. Any other render ends it. */
function glideFrom(from: CropState): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / 420)), k = 1 - (1 - t) ** 3;
    const mix = (key: keyof CropState) => from[key] + (st[key] - from[key]) * k;
    shown = t < 1 ? { zoom: mix("zoom"), cx: mix("cx"), cy: mix("cy"), rot: mix("rot") } : null;
    renderEdit();
    if (shown) glideRaf = requestAnimationFrame(step);
  };
  step(start);
}

/** Position the crop from the detected face; keeps manual state if no face is known. */
function applyAuto(): void {
  if (!src || !face) return;
  const r = autoCrop(face, spec, src.width, src.height, edit.width, edit.height);
  const from = st;
  st = r.state; syncControls();
  autoMsg.textContent = r.warning ?? "Lined up for you. Adjust if needed.";
  renderAll();
  glideFrom(from);
}

async function runDetect(bmp: ImageBitmap, id: number): Promise<void> {
  face = null; autoBtn.disabled = true; autoMsg.textContent = "";
  setBusy("face", true);
  try {
    const r = await detectFace(bmp);
    if (id !== loadId) return;
    if (r.ok) { face = r.face; autoBtn.disabled = false; applyAuto(); }
    else autoMsg.textContent = r.reason === "multiple" ? "More than one face found; align manually or use a photo with one person." : "No face found; align manually.";
  } catch {
    if (id === loadId) autoMsg.textContent = "Automatic detection is unavailable; align manually.";
  } finally {
    if (id === loadId) setBusy("face", false);
  }
}

countries.forEach((c) => country.add(new Option(c.name, c.id)));
papers.forEach((p) => paperSel.add(new Option(p.name, p.id)));
paperSel.value = "a4";
// landing pages link here with the format already chosen, e.g. /?for=schengen
const wanted = new URLSearchParams(location.search).get("for");
if (countries.some((c) => c.id === wanted)) country.value = wanted!;

const PREVIEW_W = 680;
const previewH = () => Math.round((PREVIEW_W * spec.heightMm) / spec.widthMm);

function setSpec(): void {
  spec = countries.find((c) => c.id === country.value) ?? countries[0];
  const eyes = spec.eyeLineFromBottomMm;
  const facts: [string, string][] = [["Size", `${spec.widthMm} × ${spec.heightMm} mm`], ["Head height", `${spec.headMinMm}–${spec.headMaxMm} mm`]];
  if (eyes) facts.push(["Eyes from bottom", `${eyes[0]}–${eyes[1]} mm`]);
  facts.push([spec.dpi === 300 ? "At 300 DPI" : "Digital size", `${mmToPx(spec.widthMm, spec.dpi)} × ${mmToPx(spec.heightMm, spec.dpi)} px`]);
  specInfo.replaceChildren(...facts.map(([name, value]) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = name; dd.textContent = value;
    row.append(dt, dd);
    return row;
  }));
  specNote.textContent = spec.note ?? "";
  eyeHint.textContent = spec.eyeLineFromBottomMm ? " and eyes in the blue band" : "";
  bgSwatch.style.background = spec.background;
  $("bgName").textContent = spec.background === "#ffffff" ? "White" : "Light grey";
  edit.width = PREVIEW_W; edit.height = previewH();
  sample.innerHTML = sampleSvg(spec); // numbers from our own presets only
  renderAll();
}

function renderEdit(): void {
  const ctx = edit.getContext("2d")!;
  if (src) drawCrop(ctx, view()!, shown ?? st, edit.width, edit.height, spec.background);
  else { ctx.fillStyle = "#ccc"; ctx.fillRect(0, 0, edit.width, edit.height); }
  drawGuides(ctx, spec, edit.width, edit.height);
}

function renderPhoto(): HTMLCanvasElement | null {
  if (!src) return null;
  const c = document.createElement("canvas");
  c.width = mmToPx(spec.widthMm, spec.dpi);
  c.height = mmToPx(spec.heightMm, spec.dpi);
  drawCrop(c.getContext("2d")!, view()!, st, c.width, c.height, spec.background);
  return c;
}

function currentPaper() { return papers.find((p) => p.id === paperSel.value)!; }

function renderSheet(): void {
  const paper = currentPaper();
  const margin = Math.max(0, parseFloat(marginIn.value) || 0);
  const gap = Math.max(0, parseFloat(gapIn.value) || 0);
  const mx = parseInt(maxIn.value, 10);
  const grid = computeGrid({
    paperWidthMm: paper.widthMm, paperHeightMm: paper.heightMm, photoWidthMm: spec.widthMm,
    photoHeightMm: spec.heightMm, marginMm: margin, gapMm: gap, maxCopies: mx > 0 ? mx : undefined,
  });
  countEl.textContent = `${grid.count} cop${grid.count === 1 ? "y" : "ies"} of ${spec.widthMm}×${spec.heightMm} mm on ${paper.name}` +
    (grid.rotated ? " (rotated)" : "") + (grid.count === 0 ? " - photo does not fit" : "");
  // preview at 100 dpi for speed
  drawSheet(sheet, paper.widthMm, paper.heightMm, spec, grid, renderPhoto(), 100);
  btns.forEach((b) => (b.disabled = !src || cutoutPending() || grid.count === 0 && b.id !== "dlOne"));
}

function renderAll(): void { cancelAnimationFrame(glideRaf); shown = null; renderEdit(); renderSheet(); }

async function loadBitmap(blob: Blob): Promise<void> {
  try {
    const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
    src?.close();
    src = bmp;
    st = initialState(bmp);
    resetCutout();
    syncControls();
    status.textContent = "";
    document.body.classList.add("has-photo");
    renderAll();
    go("adjust");
    count("photo", { size: spec.id });
    const id = ++loadId;
    void runDetect(bmp, id);
  } catch {
    status.textContent = "Could not read that image.";
  }
}

fileIn.addEventListener("change", () => {
  const f = fileIn.files?.[0];
  fileIn.value = ""; // so the same file can be chosen again
  if (f) void loadBitmap(f);
});

// drop an image anywhere on the page
const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes("Files");
const dragging = (on: boolean) => document.body.classList.toggle("dragging", on);
document.addEventListener("dragover", (e) => { if (hasFiles(e)) { e.preventDefault(); dragging(!splash.open); } });
document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) dragging(false); });
document.addEventListener("drop", (e) => {
  dragging(false);
  if (!hasFiles(e)) return;
  e.preventDefault();
  const f = [...e.dataTransfer!.files].find((x) => x.type.startsWith("image/"));
  if (!f) { status.textContent = "That file is not an image."; return; }
  stopCam();
  if (splash.open) return; // only Start leaves the opening screen
  void loadBitmap(f);
});

// screens (phones show one section at a time; wide screens show the whole page)
type Screen = "start" | "adjust" | "sheet";
const screens: Screen[] = ["start", "adjust", "sheet"];
const headings: Record<Screen, string> = { start: "startH", adjust: "adjustH", sheet: "sheetH" };
const phone = matchMedia("(max-width: 760px)");

function show(name: Screen): void {
  const from = document.body.dataset.screen as Screen;
  if (from === name) return;
  document.body.dataset.dir = screens.indexOf(name) > screens.indexOf(from) ? "forward" : "back";
  document.body.dataset.screen = name;
  if (phone.matches) $(headings[name]).focus({ preventScroll: true });
}

/** Move forward to a screen. History entries are only added on phones. */
function go(name: Screen): void {
  if (!phone.matches || document.body.dataset.screen === name) return;
  history.pushState({ screen: name, depth: (history.state?.depth ?? 0) + 1 }, "");
  show(name);
}

/** The screen the current history entry stands for; without a photo only start is valid. */
const historyScreen = (): Screen => (src && screens.includes(history.state?.screen) ? history.state.screen : "start");

window.addEventListener("popstate", () => { stopCam(); show(historyScreen()); });
phone.addEventListener("change", () => { show(historyScreen()); delete document.body.dataset.dir; });
document.querySelectorAll<HTMLElement>("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go as Screen)));
document.querySelectorAll(".back").forEach((b) => b.addEventListener("click", () => history.back()));
// after a reload there is no photo: rewind any screens left over in history
if (history.state?.depth > 0) history.go(-history.state.depth);

// phone-only switch between the two control groups
const tabs = document.querySelectorAll<HTMLButtonElement>(".segmented button");
tabs.forEach((b) => b.addEventListener("click", () => {
  b.closest<HTMLElement>(".panel")!.dataset.tab = b.dataset.tab;
  tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === b)));
}));

/** Shape the live viewfinder and its guides like the selected country's photo. */
function syncCamFrame(): void {
  camFrame.style.setProperty("--ar", `${spec.widthMm} / ${spec.heightMm}`);
  camGuide.width = PREVIEW_W; camGuide.height = previewH();
  const ctx = camGuide.getContext("2d")!;
  ctx.clearRect(0, 0, camGuide.width, camGuide.height);
  drawGuides(ctx, spec, camGuide.width, camGuide.height);
}

let camRequest = 0;

function stopStream(): void {
  camRequest++; // a pending getUserMedia is now stale
  stream?.getTracks().forEach((t) => t.stop());
  stream = null; video.srcObject = null;
}
function stopCam(): void {
  stopStream();
  if (camBox.open) camBox.close();
}
camBox.addEventListener("close", () => { if (!camBox.open) stopStream(); }); // Escape, back gesture
camBtn.addEventListener("click", async () => {
  if (!navigator.mediaDevices?.getUserMedia) { status.textContent = "Camera is not available in this browser."; return; }
  stopStream();
  const request = camRequest;
  syncCamFrame(); camBox.showModal();
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1920 } }, audio: false });
    if (request !== camRequest || !camBox.open) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s;
    video.srcObject = s;
    video.classList.toggle("mirror", s.getVideoTracks()[0]?.getSettings().facingMode !== "environment");
    status.textContent = "";
  } catch {
    if (request !== camRequest) return;
    stopCam();
    status.textContent = "Camera permission denied or unavailable.";
  }
});
camStop.addEventListener("click", stopCam);
snap.addEventListener("click", async () => {
  if (!video.videoWidth) return;
  // Capture exactly the region object-fit:cover shows; unmirrored on purpose.
  const { sx, sy, sw, sh } = coverRect(video.videoWidth, video.videoHeight, spec.widthMm / spec.heightMm);
  const c = document.createElement("canvas");
  c.width = sw; c.height = sh;
  c.getContext("2d")!.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
  const blob = await canvasToBlob(c, "image/png");
  stopCam();
  await loadBitmap(blob);
});

// pan / pinch / zoom / rotate
const pointers = new Map<number, { x: number; y: number }>();
const scaleOf = () => edit.width / edit.getBoundingClientRect().width;
const clampZoom = (z: number) => Math.min(5, Math.max(1, z));
/** Midpoint and spread of the first two pointers (or the single one). */
function gesture() {
  const [a, b = a] = [...pointers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
}
edit.addEventListener("pointerdown", (e) => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  edit.setPointerCapture(e.pointerId); edit.style.cursor = "grabbing";
});
edit.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId) || !src) return;
  const before = gesture();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const after = gesture();
  if (before.d > 0 && after.d > 0) { st.zoom = clampZoom((st.zoom * after.d) / before.d); syncControls(); }
  const k = scaleOf();
  pan(st, src, edit.width, edit.height, (after.x - before.x) * k, (after.y - before.y) * k);
  renderAll();
});
const endDrag = (e: PointerEvent) => { pointers.delete(e.pointerId); if (!pointers.size) edit.style.cursor = "grab"; };
edit.addEventListener("pointerup", endDrag);
edit.addEventListener("pointercancel", endDrag);
edit.addEventListener("lostpointercapture", endDrag);
function setZoom(z: number): void {
  st.zoom = clampZoom(z); syncControls(); renderAll();
}
edit.addEventListener("wheel", (e) => { e.preventDefault(); setZoom(st.zoom * (e.deltaY < 0 ? 1.05 : 1 / 1.05)); }, { passive: false });
edit.addEventListener("keydown", (e) => {
  if (!src) return;
  const step = 12, m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (m[e.key]) { e.preventDefault(); pan(st, src, edit.width, edit.height, ...m[e.key]); renderAll(); }
  else if (e.key === "+" || e.key === "=") setZoom(st.zoom * 1.05);
  else if (e.key === "-") setZoom(st.zoom / 1.05);
});
zoom.addEventListener("input", () => setZoom(parseFloat(zoom.value)));
rot.addEventListener("input", () => { st.rot = parseFloat(rot.value); syncControls(); renderAll(); });
reset.addEventListener("click", () => {
  if (!src) return;
  st = initialState(src); syncControls(); autoMsg.textContent = ""; renderAll();
});
autoBtn.addEventListener("click", applyAuto);
bgOn.addEventListener("change", () => { syncBackground(); if (bgOn.checked) void runCutout(); });
bgClear.addEventListener("input", rebuildCutout);
bgClear.value = String(DEFAULT_CLEARANCE); syncClearance();

country.addEventListener("change", () => { setSpec(); syncCamFrame(); applyAuto(); });
// each paper brings its own margin until the user sets one
let ownMargin = false;
marginIn.addEventListener("input", () => { ownMargin = true; });
paperSel.addEventListener("input", () => { if (!ownMargin) marginIn.value = String(currentPaper().marginMm); });
[paperSel, marginIn, gapIn, maxIn].forEach((el) => el.addEventListener("input", renderSheet));

// exports
function countExport(kind: "sheet" | "single" | "print", paper?: string): void {
  count("finish", { size: spec.id });
  count(kind, { size: spec.id, paper });
}
function fullSheet(): HTMLCanvasElement {
  const paper = currentPaper();
  const grid = computeGrid({
    paperWidthMm: paper.widthMm, paperHeightMm: paper.heightMm, photoWidthMm: spec.widthMm, photoHeightMm: spec.heightMm,
    marginMm: Math.max(0, parseFloat(marginIn.value) || 0), gapMm: Math.max(0, parseFloat(gapIn.value) || 0),
    maxCopies: parseInt(maxIn.value, 10) > 0 ? parseInt(maxIn.value, 10) : undefined,
  });
  const c = document.createElement("canvas");
  drawSheet(c, paper.widthMm, paper.heightMm, spec, grid, renderPhoto(), Math.min(spec.dpi, 300));
  return c;
}
/** Save a file, then say so. */
async function save(make: () => Promise<Blob>, name: string, done: string, saved: () => void): Promise<void> {
  try {
    if (await shareOrSave(await make(), name)) { toast(done); saved(); }
  } catch {
    toast("That could not be saved. Please try again.");
  }
}
$("dlSheet").addEventListener("click", () => {
  const ext = fileType.value === "png" ? "png" : "jpg";
  const paper = paperSel.value;
  void save(() => canvasToBlob(fullSheet(), ext === "png" ? "image/png" : "image/jpeg", 0.95),
    `sheet-${spec.id}-${paper}.${ext}`, "Your sheet is ready. Print it at 100% scale to keep the true size.",
    () => countExport("sheet", paper));
});
$("dlOne").addEventListener("click", () => {
  const c = renderPhoto(), png = fileType.value === "png";
  if (c) void save(() => (png ? canvasToBlob(c, "image/png") : jpegWithin(c, spec.maxKb)), `photo-${spec.id}.${png ? "png" : "jpg"}`, "Your photo is ready.", () => countExport("single"));
});
$("print").addEventListener("click", async () => {
  const paper = currentPaper();
  const blob = await canvasToBlob(fullSheet(), "image/png");
  if (printUrl) URL.revokeObjectURL(printUrl);
  printUrl = URL.createObjectURL(blob);
  printImg.style.width = `${paper.widthMm}mm`;
  printImg.style.height = `${paper.heightMm}mm`;
  let style = document.getElementById("pageStyle") as HTMLStyleElement | null;
  if (!style) { style = document.createElement("style"); style.id = "pageStyle"; document.head.appendChild(style); }
  style.textContent = `@page{size:${paper.widthMm}mm ${paper.heightMm}mm;margin:0}`;
  printImg.onload = () => { countExport("print", paper.id); window.print(); };
  printImg.src = printUrl;
});

window.addEventListener("pagehide", stopCam);
setSpec();
syncControls();
count("visit");

// Opening screen, on every load (nothing remembers it). The page arrives with it open, so it is there from
// the first paint; only a modal dialog also keeps the keyboard and screen readers out of the app behind it.
let started = false;
splash.addEventListener("cancel", (e) => e.preventDefault());
splash.addEventListener("close", () => { if (!started) splash.showModal(); }); // browsers let a repeated Escape through
splashGo.addEventListener("click", () => { started = true; splash.close(); });
splash.removeAttribute("open");
splash.showModal();
splash.focus();
