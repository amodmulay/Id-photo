import { describe, expect, it } from "vitest";
import { keepMainSubject, maskToAlpha, resample } from "./background";

describe("maskToAlpha", () => {
  it("is transparent for background and opaque for person at default", () => {
    expect(maskToAlpha(0)).toBe(0);
    expect(maskToAlpha(1)).toBe(255);
    expect(maskToAlpha(0.5)).toBe(128);
  });
  it("clears more background as clearance rises", () => {
    expect(maskToAlpha(0.5, 90)).toBeLessThan(maskToAlpha(0.5, 50));
    expect(maskToAlpha(0.5, 10)).toBeGreaterThan(maskToAlpha(0.5, 50));
  });
  it("is monotonic in confidence", () => {
    for (const c of [0, 50, 100]) expect(maskToAlpha(0.4, c)).toBeLessThanOrEqual(maskToAlpha(0.6, c));
  });
});

describe("resample", () => {
  it("keeps constants and changes size", () => {
    const out = resample(new Float32Array(4).fill(0.7), 2, 2, 6, 4);
    expect(out).toHaveLength(24);
    expect(out.every((v) => Math.abs(v - 0.7) < 1e-6)).toBe(true);
  });
});

describe("keepMainSubject", () => {
  it("drops a small stray blob but keeps the main subject", () => {
    const w = 60, h = 60, g = new Float32Array(w * h);
    for (let y = 10; y < 50; y++) for (let x = 10; x < 40; x++) g[y * w + x] = 1;
    for (let y = 52; y < 55; y++) for (let x = 52; x < 55; x++) g[y * w + x] = 1;
    keepMainSubject(g, w, h);
    expect(g[30 * w + 20]).toBe(1);
    expect(g[53 * w + 53]).toBe(0);
  });
});
