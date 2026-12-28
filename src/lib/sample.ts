import type { CountrySpec } from "../specs";
import { guideGeometry } from "./crop";

/** SVG drawing of the selected photo format (units are mm): silhouette, guides and dimensions. */
export function sampleSvg(spec: CountrySpec): string {
  const { widthMm: w, heightMm: h } = spec;
  const g = guideGeometry(spec);
  const cx = w / 2, mid = (g.crown + g.chin) / 2, r = g.head;
  const font = h * 0.045, pad = font * 2.6, off = font * 0.9, tick = font * 0.35;
  const neck = r * 0.17, half = w * 0.43;
  const shoulder = g.chin + r * 0.04, drop = h - shoulder; // where the neck meets the shoulders
  const line = (cls: string, x1: number, y1: number, x2: number, y2: number) =>
    `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  let band = "";
  if (spec.eyeLineFromBottomMm) {
    const [lo, hi] = spec.eyeLineFromBottomMm;
    band = `<rect class="band" x="0" y="${h - hi}" width="${w}" height="${hi - lo}"/>`;
  }
  return `<svg viewBox="${-pad} -1 ${w + 2 * pad} ${h + pad + 1}" focusable="false">
<rect class="photo" width="${w}" height="${h}"/>
<path class="body" d="M${cx - neck} ${mid}H${cx + neck}V${shoulder}C${cx + neck} ${shoulder + drop * 0.45} ${cx + half} ${shoulder + drop * 0.2} ${cx + half} ${h}H${cx - half}C${cx - half} ${shoulder + drop * 0.2} ${cx - neck} ${shoulder + drop * 0.45} ${cx - neck} ${shoulder}Z"/>
<ellipse class="body" cx="${cx}" cy="${mid}" rx="${r * 0.34}" ry="${r / 2}"/>
${band}<ellipse class="guide" cx="${cx}" cy="${mid}" rx="${r * 0.38}" ry="${r / 2}"/>
${line("guide dash", 0, g.crown, w, g.crown)}${line("guide dash", 0, g.chin, w, g.chin)}
${line("dim", 0, h + off, w, h + off)}${line("dim", 0, h + off - tick, 0, h + off + tick)}${line("dim", w, h + off - tick, w, h + off + tick)}
${line("dim", w + off, 0, w + off, h)}${line("dim", w + off - tick, 0, w + off + tick, 0)}${line("dim", w + off - tick, h, w + off + tick, h)}
<text font-size="${font}" x="${cx}" y="${h + off + font * 1.35}">${w} mm</text>
<text font-size="${font}" transform="translate(${w + off + font * 1.35} ${h / 2}) rotate(-90)">${h} mm</text>
</svg>`;
}
