export function canvasToBlob(c: HTMLCanvasElement, type: string, q?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Export failed"))), type, q));
}

/** JPEG at the best quality that stays within maxKb (if given). */
export async function jpegWithin(c: HTMLCanvasElement, maxKb?: number): Promise<Blob> {
  let blob = await canvasToBlob(c, "image/jpeg", 0.95);
  for (let q = 0.9; maxKb && blob.size > maxKb * 1000 && q > 0.3; q -= 0.05) blob = await canvasToBlob(c, "image/jpeg", q);
  return blob;
}

export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** On touch devices offer the system share sheet (e.g. "Save image"); otherwise download. False if the user cancelled. */
export async function shareOrSave(blob: Blob, name: string): Promise<boolean> {
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return true;
      } catch (e) {
        if ((e as Error).name === "AbortError") return false; // user cancelled
      }
    }
  }
  saveBlob(blob, name);
  return true;
}
