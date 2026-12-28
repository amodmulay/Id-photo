import "@fontsource/literata/latin-400.css";
import "@fontsource/literata/latin-500.css";
import "@fontsource/literata/latin-ext-400.css";
import "@fontsource/literata/latin-ext-500.css";
import "@fontsource/literata/latin-400-italic.css";
import "./style.css";
import { countries, type CountrySpec } from "./specs";
import { papers } from "./layout/papers";
import { computeGrid } from "./layout/grid";
import { mmToPx } from "./layout/units";
import { coverRect, drawCrop, drawGuides, initialState, pan, type CropState, type Source } from "./lib/crop";
import { canvasToBlob, saveBlob } from "./lib/download";
import { drawSheet } from "./lib/sheet";
import { autoCrop, type FaceMetrics } from "./lib/autocrop";
import { detectFace } from "./lib/face";
import { cutOutPerson, DEFAULT_CLEARANCE, type Cutout } from "./lib/background";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const country = $<HTMLSelectElement>("country"), specInfo = $("specInfo"), status = $("status");
const fileIn = $<HTMLInputElement>("file"), camBtn = $("camBtn"), camBox = $("camBox");
const video = $<HTMLVideoElement>("video"), snap = $("snap"), camStop = $("camStop");
const camFrame = $<HTMLDivElement>("camFrame"), camGuide = $<HTMLCanvasElement>("camGuide");
const edit = $<HTMLCanvasElement>("edit"), zoom = $<HTMLInputElement>("zoom"), rot = $<HTMLInputElement>("rot");
const bgClear = $<HTMLInputElement>("bgClear"), bgClearOut = $("bgClearOut");
const bgOn = $<HTMLInputElement>("bgOn"), bgMsg = $("bgMsg"), bgSwatch = $("bgSwatch");
const autoBtn = $<HTMLButtonElement>("auto"), autoMsg = $("autoMsg");
const rotOut = $("rotOut"), eyeHint = $("eyeHint"), reset = $("reset");
const paperSel = $<HTMLSelectElement>("paper"), marginIn = $<HTMLInputElement>("margin");
const gapIn = $<HTMLInputElement>("gap"), maxIn = $<HTMLInputElement>("max");
const countEl = $("count"), sheet = $<HTMLCanvasElement>("sheet"), printImg = $<HTMLImageElement>("printImg");
const btns = ["dlJpg", "dlPng", "dlOne", "print"].map((i) => $<HTMLButtonElement>(i));

let spec: CountrySpec = countries[0];
let src: (Source & { close?: () => void }) | null = null;
let st: CropState = { zoom: 1, cx: 0, cy: 0, rot: 0 };
let stream: MediaStream | null = null;
let printUrl: string | null = null;
let face: FaceMetrics | null = null;
let loadId = 0;
let cutter: Cutout | null = null;
let cutout: HTMLCanvasElement | null = null; // person only, transparent elsewhere (same size as src)
let clearRaf = 0;

function rebuildCutout(): void {
  bgClearOut.textContent = bgClear.value;
  if (!cutter) return;
  cancelAnimationFrame(clearRaf);
  clearRaf = requestAnimationFrame(() => { cutout = cutter!.render(parseFloat(bgClear.value)); renderAll(); });
}

/** What to draw: the cutout when background replacement is on and ready, else the original. */
const view = (): Source | null => (bgOn.checked && cutout ? cutout : src);

async function runCutout(bmp: ImageBitmap, id: number): Promise<void> {
  cutter = null; cutout = null; bgClear.disabled = true; bgOn.disabled = true; bgOn.checked = false; bgMsg.textContent = "Preparing background removal on this device…";
  try {
    const c = await cutOutPerson(bmp);
    if (id !== loadId) return;
    cutter = c; cutout = c.render(parseFloat(bgClear.value)); bgClear.disabled = false; bgOn.disabled = false; bgOn.checked = true; bgMsg.textContent = "";
    renderAll();
  } catch {
    if (id === loadId) bgMsg.textContent = "Background removal is unavailable; the original background is kept.";
  }
}

function syncControls(): void {
  zoom.value = String(st.zoom); rot.value = String(st.rot); rotOut.textContent = `${st.rot}°`;
}

/** Position the crop from the detected face; keeps manual state if no face is known. */
function applyAuto(): void {
  if (!src || !face) return;
  const r = autoCrop(face, spec, src.width, src.height, edit.width, edit.height);
  st = r.state; syncControls();
  autoMsg.textContent = r.warning ?? "Aligned automatically. Adjust if needed.";
  renderAll();
}

async function runDetect(bmp: ImageBitmap, id: number): Promise<void> {
  face = null; autoBtn.disabled = true; autoMsg.textContent = "Detecting face on this device…";
  try {
    const r = await detectFace(bmp);
    if (id !== loadId) return;
    if (r.ok) { face = r.face; autoBtn.disabled = false; applyAuto(); }
    else autoMsg.textContent = r.reason === "multiple" ? "More than one face found; align manually or use a photo with one person." : "No face found; align manually.";
  } catch {
    if (id === loadId) autoMsg.textContent = "Automatic detection is unavailable; align manually.";
  }
}

countries.forEach((c) => country.add(new Option(c.name, c.id)));
papers.forEach((p) => paperSel.add(new Option(p.name, p.id)));
paperSel.value = "a4";

const PREVIEW_W = 340;
const previewH = () => Math.round((PREVIEW_W * spec.heightMm) / spec.widthMm);

function setSpec(): void {
  spec = countries.find((c) => c.id === country.value) ?? countries[0];
  const eye = spec.eyeLineFromBottomMm ? `, eye line ${spec.eyeLineFromBottomMm[0]}-${spec.eyeLineFromBottomMm[1]} mm from bottom` : "";
  specInfo.textContent = `${spec.widthMm} × ${spec.heightMm} mm, head ${spec.headMinMm}-${spec.headMaxMm} mm${eye}, ${spec.dpi} DPI (${mmToPx(spec.widthMm, spec.dpi)} × ${mmToPx(spec.heightMm, spec.dpi)} px).`;
  eyeHint.textContent = spec.eyeLineFromBottomMm ? " and eyes in the blue band" : "";
  bgSwatch.style.background = spec.background;
  bgSwatch.title = spec.background === "#ffffff" ? "White" : "Light grey";
  $("bgName").textContent = spec.background === "#ffffff" ? "white" : "light grey";
  edit.width = PREVIEW_W; edit.height = previewH();
  renderAll();
}

function renderEdit(): void {
  const ctx = edit.getContext("2d")!;
  if (src) drawCrop(ctx, view()!, st, edit.width, edit.height, spec.background);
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
  btns.forEach((b) => (b.disabled = !src || grid.count === 0 && b.id !== "dlOne"));
}

function renderAll(): void { renderEdit(); renderSheet(); }

async function loadBitmap(blob: Blob): Promise<void> {
  try {
    const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
    src?.close?.();
    src = bmp;
    st = initialState(bmp);
    zoom.value = "1"; rot.value = "0"; rotOut.textContent = "0°";
    status.textContent = `Loaded photo (${bmp.width} × ${bmp.height}).`;
    renderAll();
    const id = ++loadId;
    void runDetect(bmp, id);
    void runCutout(bmp, id);
  } catch {
    status.textContent = "Could not read that image.";
  }
}

fileIn.addEventListener("change", () => { const f = fileIn.files?.[0]; if (f) void loadBitmap(f); });

/** Shape the live viewfinder and its guides like the selected country's photo. */
function syncCamFrame(): void {
  camFrame.style.setProperty("--ar", `${spec.widthMm} / ${spec.heightMm}`);
  camGuide.width = 340; camGuide.height = Math.round((340 * spec.heightMm) / spec.widthMm);
  const ctx = camGuide.getContext("2d")!;
  ctx.clearRect(0, 0, camGuide.width, camGuide.height);
  drawGuides(ctx, spec, camGuide.width, camGuide.height);
}

function stopCam(): void {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null; video.srcObject = null; camBox.hidden = true;
}
camBtn.addEventListener("click", async () => {
  if (!navigator.mediaDevices?.getUserMedia) { status.textContent = "Webcam is not available in this browser."; return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1920 } }, audio: false });
    video.srcObject = stream;
    video.classList.toggle("mirror", stream.getVideoTracks()[0]?.getSettings().facingMode !== "environment");
    syncCamFrame(); camBox.hidden = false;
    status.textContent = "Camera on. Line your face up with the oval, then press Take snapshot.";
  } catch { status.textContent = "Camera permission denied or unavailable."; }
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

// pan / zoom / rotate
let drag: { x: number; y: number } | null = null;
const scaleOf = () => edit.width / edit.getBoundingClientRect().width;
edit.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; edit.setPointerCapture(e.pointerId); edit.style.cursor = "grabbing"; });
edit.addEventListener("pointermove", (e) => {
  if (!drag || !src) return;
  const k = scaleOf();
  pan(st, src, edit.width, edit.height, (e.clientX - drag.x) * k, (e.clientY - drag.y) * k);
  drag = { x: e.clientX, y: e.clientY };
  renderAll();
});
const endDrag = () => { drag = null; edit.style.cursor = "grab"; };
edit.addEventListener("pointerup", endDrag);
edit.addEventListener("pointercancel", endDrag);
function setZoom(z: number): void {
  st.zoom = Math.min(5, Math.max(1, z)); zoom.value = String(st.zoom); renderAll();
}
edit.addEventListener("wheel", (e) => { e.preventDefault(); setZoom(st.zoom * (e.deltaY < 0 ? 1.05 : 1 / 1.05)); }, { passive: false });
edit.addEventListener("keydown", (e) => {
  if (!src) return;
  const step = 6, m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (m[e.key]) { e.preventDefault(); pan(st, src, edit.width, edit.height, ...m[e.key]); renderAll(); }
  else if (e.key === "+" || e.key === "=") setZoom(st.zoom * 1.05);
  else if (e.key === "-") setZoom(st.zoom / 1.05);
});
zoom.addEventListener("input", () => setZoom(parseFloat(zoom.value)));
rot.addEventListener("input", () => { st.rot = parseFloat(rot.value); rotOut.textContent = `${st.rot}°`; renderAll(); });
reset.addEventListener("click", () => {
  if (!src) return;
  st = initialState(src); syncControls(); autoMsg.textContent = ""; renderAll();
});
autoBtn.addEventListener("click", applyAuto);
bgOn.addEventListener("change", renderAll);
bgClear.addEventListener("input", () => { bgOn.checked = true; rebuildCutout(); });
bgClear.value = String(DEFAULT_CLEARANCE); bgClearOut.textContent = bgClear.value;

country.addEventListener("change", () => { setSpec(); syncCamFrame(); applyAuto(); });
[paperSel, marginIn, gapIn, maxIn].forEach((el) => el.addEventListener("input", renderSheet));

// exports
function fullSheet(): HTMLCanvasElement {
  const paper = currentPaper();
  const grid = computeGrid({
    paperWidthMm: paper.widthMm, paperHeightMm: paper.heightMm, photoWidthMm: spec.widthMm, photoHeightMm: spec.heightMm,
    marginMm: Math.max(0, parseFloat(marginIn.value) || 0), gapMm: Math.max(0, parseFloat(gapIn.value) || 0),
    maxCopies: parseInt(maxIn.value, 10) > 0 ? parseInt(maxIn.value, 10) : undefined,
  });
  const c = document.createElement("canvas");
  drawSheet(c, paper.widthMm, paper.heightMm, spec, grid, renderPhoto(), spec.dpi);
  return c;
}
$("dlJpg").addEventListener("click", async () => saveBlob(await canvasToBlob(fullSheet(), "image/jpeg", 0.95), `sheet-${spec.id}-${paperSel.value}.jpg`));
$("dlPng").addEventListener("click", async () => saveBlob(await canvasToBlob(fullSheet(), "image/png"), `sheet-${spec.id}-${paperSel.value}.png`));
$("dlOne").addEventListener("click", async () => {
  const c = renderPhoto(); if (c) saveBlob(await canvasToBlob(c, "image/png"), `photo-${spec.id}.png`);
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
  printImg.onload = () => window.print();
  printImg.src = printUrl;
});

window.addEventListener("pagehide", stopCam);
setSpec();
