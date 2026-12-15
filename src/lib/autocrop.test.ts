import { describe, expect, it } from "vitest";
import { autoCrop, metricsFromLandmarks, type FaceMetrics } from "./autocrop";
import { countries } from "../specs";

const us = countries.find((c) => c.id === "us")!;

/** Where does a source point land in the output? (mirrors drawCrop) */
function project(p: { x: number; y: number }, st: { zoom: number; cx: number; cy: number; rot: number }, base: number, w: number, h: number) {
  const s = base * st.zoom, r = (st.rot * Math.PI) / 180;
  const dx = (p.x - st.cx) * s, dy = (p.y - st.cy) * s;
  return { x: w / 2 + dx * Math.cos(r) - dy * Math.sin(r), y: h / 2 + dx * Math.sin(r) + dy * Math.cos(r) };
}

describe("autoCrop", () => {
  const W = 3000, H = 4000, out = 340;
  const face: FaceMetrics = { eyeMid: { x: 1400, y: 1500 }, rollDeg: 0, headPx: 1500 };

  it("sizes the head to mid-spec and centres eyes horizontally", () => {
    const { state, warning } = autoCrop(face, us, W, H, out, out);
    expect(warning).toBeUndefined();
    const base = Math.max(out / W, out / H);
    expect(state.zoom * base * face.headPx).toBeCloseTo((30 / us.widthMm) * out, 3);
    const e = project(face.eyeMid, state, base, out, out);
    expect(e.x).toBeCloseTo(out / 2, 3);
    // eye line for US is 28-35 mm from bottom: centre 31.5 mm
    expect(e.y).toBeGreaterThan(out * (1 - 35 / 50.8) - 5);
    expect(e.y).toBeLessThan(out * (1 - 28 / 50.8) + 5);
  });

  it("levels a tilted head", () => {
    const tilted = { ...face, rollDeg: 8 };
    const { state } = autoCrop(tilted, us, W, H, out, out);
    expect(state.rot).toBeCloseTo(-8, 1);
  });

  it("warns when the face is too large or tilt exceeds range", () => {
    expect(autoCrop({ ...face, headPx: 6000 }, us, W, H, out, out).warning).toMatch(/too large/);
    expect(autoCrop({ ...face, rollDeg: 30 }, us, W, H, out, out).warning).toMatch(/tilt/);
  });
});

describe("metricsFromLandmarks", () => {
  it("uses iris centres and measures head height", () => {
    const lm = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    lm[468] = { x: 0.4, y: 0.4 }; lm[473] = { x: 0.6, y: 0.4 };
    lm[10] = { x: 0.5, y: 0.2 }; lm[152] = { x: 0.5, y: 0.8 };
    const m = metricsFromLandmarks(lm, 1000, 1000);
    expect(m.eyeMid).toEqual({ x: 500, y: 400 });
    expect(m.rollDeg).toBeCloseTo(0);
    expect(m.headPx).toBeCloseTo(600 * 1.15);
  });
});
