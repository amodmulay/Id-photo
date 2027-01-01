// Small DOM helpers and three inline-SVG charts. Colour comes from the section's --accent. No innerHTML: DB strings are untrusted.
import { fmtInt } from "./format";

type Attrs = Record<string, string | number | boolean | undefined>;
type Child = Node | string | false | null | undefined;

function fill<E extends Element>(el: E, attrs: Attrs, children: Child[]): E {
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) el.setAttribute(k, v === true ? "" : String(v));
  el.append(...children.filter((c): c is Node | string => c !== false && c != null));
  return el;
}
export const h = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]) =>
  fill(document.createElement(tag), attrs, children);
const s = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]) =>
  fill(document.createElementNS("http://www.w3.org/2000/svg", tag), attrs, children);

export function lineChart(title: string, labels: string[], series: { name: string; values: number[]; dashed?: boolean }[]) {
  const W = 600, H = 160, P = 4;
  const max = Math.max(1, ...series.flatMap((x) => x.values));
  const n = labels.length;
  const x = (i: number) => (n <= 1 ? W / 2 : P + (i * (W - 2 * P)) / (n - 1));
  const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  const desc = series.map((l) => `${l.name}: total ${fmtInt(l.values.reduce((a, b) => a + b, 0))}, peak ${fmtInt(Math.max(0, ...l.values))}`).join("; ");
  return h("figure", { class: "chart" },
    s("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", role: "img", "aria-label": `${title}. ${desc}` },
      s("line", { x1: 0, x2: W, y1: H - P, y2: H - P, class: "axis" }),
      ...series.map((l, i) => s("polyline", {
        fill: "none", "vector-effect": "non-scaling-stroke", class: i ? "line alt" : "line main",
        "stroke-dasharray": l.dashed ? "4 4" : undefined, points: l.values.map((v, j) => `${x(j)},${y(v)}`).join(" "),
      }))),
    h("figcaption", { class: "chart-axis small muted" },
      h("span", {}, labels[0] ?? ""),
      h("span", {}, ...series.map((l, i) => h("span", { class: i ? "key alt" : "key main" }, l.name)), ` · max ${fmtInt(max)}`),
      h("span", {}, labels[n - 1] ?? "")));
}

export function bars(title: string, items: { label: string; value: number }[]) {
  if (!items.length) return h("p", { class: "muted small" }, "No data for this range yet.");
  const max = Math.max(1, ...items.map((i) => i.value));
  return h("ul", { class: "bars", "aria-label": title }, ...items.map((i) =>
    h("li", {},
      h("span", { class: "bar-label", title: i.label }, i.label),
      s("svg", { class: "bar", viewBox: "0 0 100 10", preserveAspectRatio: "none", "aria-hidden": "true" },
        s("rect", { x: 0, y: 0, width: (i.value / max) * 100, height: 10 })),
      h("span", { class: "bar-val" }, fmtInt(i.value)))));
}

export function heatmap(title: string, grid: number[][], rows: string[]) {
  const max = Math.max(1, ...grid.flat());
  const cw = 20, ch = 18, lw = 34, th = 16;
  const hour = (j: number) => String(j).padStart(2, "0");
  return h("figure", { class: "chart heat" },
    s("svg", { viewBox: `0 0 ${lw + 24 * cw} ${th + rows.length * ch}`, role: "img", "aria-label": title },
      ...[0, 3, 6, 9, 12, 15, 18, 21].map((j) => s("text", { x: lw + j * cw + cw / 2, y: 11, class: "heat-t", "text-anchor": "middle" }, hour(j))),
      ...grid.map((row, i) => s("g", {},
        s("text", { x: 0, y: th + i * ch + 13, class: "heat-t" }, rows[i]),
        ...row.map((v, j) => s("rect", {
          x: lw + j * cw + 1, y: th + i * ch + 1, width: cw - 2, height: ch - 2,
          class: v ? "cell on" : "cell", "fill-opacity": v ? 0.15 + 0.85 * (v / max) : undefined,
        }, s("title", {}, `${rows[i]} ${hour(j)}:00, ${fmtInt(v)} visits`)))))));
}
