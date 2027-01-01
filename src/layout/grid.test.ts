import { describe, it, expect } from "vitest";
import { computeGrid } from "./grid";
import { papers } from "./papers";
import { mmToPx } from "./units";

describe("computeGrid", () => {
  it("fits 30 of 35x45 on A4 with 5mm margin, 2mm gap", () => {
    const r = computeGrid({ paperWidthMm: 210, paperHeightMm: 297, photoWidthMm: 35, photoHeightMm: 45 });
    expect(r.count).toBe(30);
    expect(r.placements).toHaveLength(30);
  });
  it("fits 6 of 51x51 on 4x6in with 0 margin", () => {
    const r = computeGrid({ paperWidthMm: 101.6, paperHeightMm: 152.4, photoWidthMm: 50.8, photoHeightMm: 50.8, marginMm: 0, gapMm: 0 });
    expect(r.count).toBe(6);
  });
  it("fits 8 of 35x45 on 10x15 cm and 4x6 in with the paper's own margin", () => {
    for (const id of ["10x15cm", "4x6in"]) {
      const p = papers.find((x) => x.id === id)!;
      const r = computeGrid({ paperWidthMm: p.widthMm, paperHeightMm: p.heightMm, photoWidthMm: 35, photoHeightMm: 45, marginMm: p.marginMm });
      expect(r.count).toBe(8);
    }
  });
  it("respects maxCopies", () => {
    const r = computeGrid({ paperWidthMm: 210, paperHeightMm: 297, photoWidthMm: 35, photoHeightMm: 45, maxCopies: 4 });
    expect(r.count).toBe(4);
    expect(r.placements).toHaveLength(4);
  });
  it("returns 0 when photo is too large", () => {
    expect(computeGrid({ paperWidthMm: 50, paperHeightMm: 50, photoWidthMm: 60, photoHeightMm: 60 }).count).toBe(0);
  });
  it("picks the rotated orientation when better", () => {
    const r = computeGrid({ paperWidthMm: 100, paperHeightMm: 50, photoWidthMm: 20, photoHeightMm: 45, marginMm: 0, gapMm: 0 });
    expect(r.count).toBe(5);
    expect(r.rotated).toBe(false);
    const r2 = computeGrid({ paperWidthMm: 50, paperHeightMm: 100, photoWidthMm: 45, photoHeightMm: 20, marginMm: 0, gapMm: 0 });
    expect(r2.count).toBe(5);
  });
});

describe("mmToPx", () => {
  it("converts at 300 dpi", () => {
    expect(mmToPx(35, 300)).toBe(413);
    expect(mmToPx(45, 300)).toBe(531);
    expect(mmToPx(50.8, 300)).toBe(600);
    expect(mmToPx(25.4, 300)).toBe(300);
  });
});
