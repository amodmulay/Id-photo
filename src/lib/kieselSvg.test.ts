import { describe, expect, it } from "vitest";
import html from "../../index.html?raw";
import { KIESEL_BODY } from "./kiesel";
import { kieselSvg, placeKiesel } from "./kieselSvg";

describe("Kiesel", () => {
  it("is always hidden from screen readers and uses the one pebble shape", () => {
    for (const mood of ["content", "thinking", "happy"] as const) {
      expect(kieselSvg(mood)).toContain('aria-hidden="true"');
      expect(kieselSvg(mood)).toContain(KIESEL_BODY);
    }
  });

  it("fills every place in the page", () => {
    const page = placeKiesel(html);
    expect(page).not.toContain("<!--kiesel:");
    expect(page).toContain('data-kiesel="happy"');
    expect(page).toContain('data-kiesel="thinking"');
  });

  it("rejects a mood the source artwork does not have", () => {
    expect(() => placeKiesel("<!--kiesel:sleepy-->")).toThrow("sleepy");
  });
});
