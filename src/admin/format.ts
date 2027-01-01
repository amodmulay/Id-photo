// Pure helpers for the admin dashboard: ranges, rates, names, summary text and CSV. No DOM, no I/O.
import { papers } from "../layout/papers";
import { countries } from "../specs";

export type Count = { k: string; n: number };
export type Day = { day: string; visits: number; photos: number; finishes: number };
export type Size = { k: string; photos: number; finishes: number };
export type HourCell = { dow: number; hour: number; visits: number };
export type Overview = {
  visits: number; photos: number; finishes: number; sheets: number;
  singles: number; prints: number; last7: number; last30: number;
};
export type Stats = {
  overview: Overview; daily: Day[]; sizes: Size[]; hours: HourCell[];
  countries: Count[]; languages: Count[]; devices: Count[]; papers: Count[];
};

const nf = (d: number) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: d });
export const fmtInt = (n: number | null | undefined) => (n == null || !Number.isFinite(n) ? "–" : nf(0).format(Math.round(n)));
export const fmtNum = (n: number | null | undefined, d = 1) => (n == null || !Number.isFinite(n) ? "–" : nf(d).format(n));
export const fmtPct = (n: number | null | undefined) => (n == null || !Number.isFinite(n) ? "–" : `${nf(0).format(n * 100)}%`);

export const RANGES = [1, 7, 30, 90, 365];
export const rangeLabel = (days: number) => (days === 1 ? "24 hours" : `${days} days`);

/** Half-open [from, to). 1 day: rolling 24 h to the next full hour (times are stored by the hour).
 * Longer: whole days to the next midnight, stepped by calendar date so DST days stay whole. */
export function rangeFor(days: number, now: number, utc: boolean): { from: string; to: string } {
  const end = new Date(now);
  if (days === 1) {
    end.setUTCMinutes(60, 0, 0);
    return { from: new Date(end.getTime() - 24 * 3_600_000).toISOString(), to: end.toISOString() };
  }
  if (utc) end.setUTCHours(24, 0, 0, 0); else end.setHours(24, 0, 0, 0);
  const start = new Date(end);
  if (utc) start.setUTCDate(start.getUTCDate() - days); else start.setDate(start.getDate() - days);
  return { from: start.toISOString(), to: end.toISOString() };
}

export const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

export function funnel(o: Overview) {
  const steps = [{ step: "Visited", n: o.visits }, { step: "Added a photo", n: o.photos }, { step: "Saved or printed", n: o.finishes }];
  return steps.map((s, i) => ({ ...s, ofFirst: ratio(s.n, o.visits), ofPrev: i ? ratio(s.n, steps[i - 1].n) : null }));
}

export const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** 7 x 24 grid (rows Monday..Sunday) of visit counts. */
export function heatGrid(cells: HourCell[]): number[][] {
  const g = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const c of cells) if (g[c.dow] && c.hour >= 0 && c.hour < 24) g[c.dow][c.hour] += c.visits;
  return g;
}

export function peak(g: number[][]) {
  let best = { dow: -1, hour: -1, n: 0 };
  g.forEach((row, dow) => row.forEach((n, hour) => { if (n > best.n) best = { dow, hour, n }; }));
  return best;
}

// DisplayNames throws on codes it cannot parse.
function display(type: "region" | "language", k: string): string {
  if (k === "?") return "Unknown";
  try { return new Intl.DisplayNames("en", { type }).of(k) ?? k; } catch { return k; }
}
export const countryName = (k: string) => display("region", k);
export const languageName = (k: string) => display("language", k);
export const deviceName = (k: string) => (k === "?" ? "Unknown" : k.charAt(0).toUpperCase() + k.slice(1));
export const paperName = (k: string) => (k === "?" ? "Unknown" : papers.find((p) => p.id === k)?.name ?? k);
export const sizeName = (k: string) => (k === "?" ? "Unknown" : countries.find((c) => c.id === k)?.name ?? k);

export function summaryText(d: Stats, days: number, tz: string): string {
  const o = d.overview;
  const lines = [
    `Kiesel Snap usage, last ${rangeLabel(days)}`,
    `Visits ${fmtInt(o.visits)} (${fmtNum(o.visits / days)} per day).`,
    `Photos added ${fmtInt(o.photos)}, finished ${fmtInt(o.finishes)} (${fmtPct(ratio(o.finishes, o.visits))} of visits).`,
    `Sheets saved ${fmtInt(o.sheets)}, single photos saved ${fmtInt(o.singles)}, prints ${fmtInt(o.prints)}.`,
  ];
  const top = (label: string, list: Count[], name: (k: string) => string) => {
    if (list.length) lines.push(`${label}: ${list.slice(0, 3).map((x) => `${name(x.k)} (${fmtInt(x.n)})`).join(", ")}.`);
  };
  top("Top countries", d.countries, countryName);
  top("Top languages", d.languages, languageName);
  top("Devices", d.devices, deviceName);
  top("Top ID sizes by photos", d.sizes.map((x) => ({ k: x.k, n: x.photos })), sizeName);
  const p = peak(heatGrid(d.hours));
  if (p.n) lines.push(`Busiest hour: ${DOW[p.dow]} ${String(p.hour).padStart(2, "0")}:00 (${tz}).`);
  lines.push("How it is counted: anonymous counts, no cookies, no unique visitors, known bots skipped.");
  return lines.join("\n");
}

/** Quoted where needed; a leading quote stops spreadsheets from running a cell as a formula. */
export function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One long table: section, key, metric, value. */
export function toCsv(d: Stats): string {
  const rows: unknown[][] = [["section", "key", "metric", "value"]];
  for (const [m, v] of Object.entries(d.overview)) rows.push(["overview", "", m, v]);
  for (const x of d.daily) for (const m of ["visits", "photos", "finishes"] as const) rows.push(["daily", x.day, m, x[m]]);
  for (const x of d.sizes) for (const m of ["photos", "finishes"] as const) rows.push(["sizes", x.k, m, x[m]]);
  for (const x of d.hours) rows.push(["hours", `${DOW[x.dow]} ${x.hour}`, "visits", x.visits]);
  for (const g of ["countries", "languages", "devices", "papers"] as const) for (const x of d[g]) rows.push([g, x.k, "count", x.n]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
}

/** Postgres / PostgREST error that means the function does not exist yet. */
export const isMissingFn = (e: { code?: string; message?: string }) =>
  e.code === "PGRST202" || e.code === "42883" || /could not find the function|function .* does not exist/i.test(e.message ?? "");
