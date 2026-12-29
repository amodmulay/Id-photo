import { describe, expect, it } from "vitest";
import { countries } from ".";

describe("presets", () => {
  it("have unique ids and a head that fits the photo", () => {
    expect(new Set(countries.map((c) => c.id)).size).toBe(countries.length);
    for (const c of countries) {
      expect(c.headMinMm).toBeLessThanOrEqual(c.headMaxMm);
      expect(c.headMaxMm).toBeLessThan(c.heightMm);
    }
  });
  // Home-made photos are not accepted for these since May 2025 (issue 14).
  it("never offer a German passport, ID card or residence permit photo", () => {
    for (const c of countries) expect(c.name).not.toMatch(/German(y)? (passport|ID)|Reisepass|Personalausweis|Passbild|eAT|Aufenthaltstitel/i);
    for (const id of ["schengen", "licence"]) expect(countries.find((c) => c.id === id)?.note).toMatch(/Not for a German passport/);
  });
});
