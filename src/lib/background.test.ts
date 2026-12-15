import { describe, expect, it } from "vitest";
import { maskToAlpha } from "./background";

describe("maskToAlpha", () => {
  it("is transparent for background and opaque for person", () => {
    expect(maskToAlpha(0)).toBe(0);
    expect(maskToAlpha(0.3)).toBe(0);
    expect(maskToAlpha(0.7)).toBe(255);
    expect(maskToAlpha(1)).toBe(255);
  });
  it("is monotonic and half at 0.5", () => {
    expect(maskToAlpha(0.5)).toBe(128);
    expect(maskToAlpha(0.4)).toBeLessThan(maskToAlpha(0.6));
  });
});
