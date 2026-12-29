import { describe, expect, it } from "vitest";
import { countryName, csvCell, funnel, heatGrid, languageName, rangeFor, sizeName, summaryText, toCsv, type Stats } from "./format";

const stats: Stats = {
  overview: { visits: 200, photos: 80, finishes: 50, sheets: 30, singles: 15, prints: 9, last7: 60, last30: 200 },
  daily: [{ day: "2026-12-01", visits: 200, photos: 80, finishes: 50 }],
  sizes: [{ k: "schengen", photos: 40, finishes: 20 }],
  hours: [{ dow: 0, hour: 9, visits: 7 }],
  countries: [{ k: "DE", n: 120 }], languages: [{ k: "de", n: 110 }], devices: [{ k: "mobile", n: 150 }], papers: [{ k: "a4", n: 12 }],
};

describe("rangeFor", () => {
  const now = Date.parse("2026-12-29T10:20:00Z");
  it("rolls 24 hours to the next full hour", () => {
    expect(rangeFor(1, now, true)).toEqual({ from: "2026-12-28T11:00:00.000Z", to: "2026-12-29T11:00:00.000Z" });
  });
  it("uses UTC midnights", () => {
    expect(rangeFor(7, now, true)).toEqual({ from: "2026-12-23T00:00:00.000Z", to: "2026-12-30T00:00:00.000Z" });
  });
  it("uses local midnights, also across DST", () => {
    const { from, to } = rangeFor(30, new Date(2026, 2, 31, 12).getTime(), false);
    expect([new Date(from).getHours(), new Date(to).getHours()]).toEqual([0, 0]);
    expect(new Date(from).getDate()).toBe(2);
  });
});

it("computes funnel shares and survives zero", () => {
  expect(funnel(stats.overview)[2]).toMatchObject({ ofFirst: 0.25, ofPrev: 0.625 });
  expect(funnel({ ...stats.overview, visits: 0 })[1].ofFirst).toBeNull();
});

it("builds the heat grid and ignores bad cells", () => {
  const g = heatGrid([...stats.hours, { dow: 9, hour: 1, visits: 1 }, { dow: 1, hour: 24, visits: 1 }]);
  expect(g[0][9]).toBe(7);
  expect(g.flat().reduce((a, b) => a + b)).toBe(7);
});

it("names codes and falls back to the raw value", () => {
  expect([countryName("DE"), countryName("?"), countryName("not a code"), languageName("de")]).toEqual(["Germany", "Unknown", "not a code", "German"]);
  expect([sizeName("schengen"), sizeName("zzz")]).toEqual(["Schengen / Germany", "zzz"]);
});

it("writes a summary with totals and the counting method", () => {
  const t = summaryText(stats, 30, "UTC");
  expect(t).toContain("ID Photo usage, last 30 days");
  expect(t).toContain("finished 50 (25% of visits)");
  expect(t).toContain("no unique visitors");
});

it("escapes CSV cells and defuses formulas", () => {
  expect(csvCell('a,"b"')).toBe('"a,""b"""');
  expect(["=1+1", "+1", "-1", "@x"].map(csvCell)).toEqual(["'=1+1", "'+1", "'-1", "'@x"]);
  expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
  expect(toCsv(stats)).toContain("countries,DE,count,120\n");
});
