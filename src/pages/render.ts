import { countries } from "../specs";
import { mmToPx } from "../layout/units";
import { sampleSvg } from "../lib/sample";
import { kieselSvg } from "../lib/kieselSvg";
import { CHECKED, topics, type Lang, type Topic } from "./content";
import { LEGAL_LINKS, legalPages, type LegalPage } from "./legal";

/** Public address, for canonical and hreflang links. Change it here when the app gets its own domain. */
export const SITE = "https://idphoto.amodmulay.com";

const UI = {
  de: {
    privacy: "Dein Foto verlässt nie deinen Browser", appLang: "Die App ist zurzeit auf Englisch.", facts: "Maße", size: "Größe", head: "Kopfhöhe", px: "Digital",
    faq: "Häufige Fragen", sources: "Quellen", checked: "Zuletzt geprüft am 29. Dezember 2026. Es gilt, was die zuständige Stelle verlangt.", more: "Weitere Formate", other: "English", notice: "Datenschutz (Englisch)", skip: "Zum Inhalt",
  },
  en: {
    privacy: "Your photo never leaves your browser", appLang: "", facts: "Measurements", size: "Size", head: "Head height", px: "Digital",
    faq: "Questions", sources: "Sources", checked: "Last checked on 29 December 2026. What the responsible office asks for always comes first.", more: "Other formats", other: "Deutsch", notice: "Privacy", skip: "Skip to content",
  },
} as const;
if (CHECKED !== "2026-12-29") throw new Error("Update the `checked` lines in render.ts to match CHECKED");

// measurements must not break across lines
const esc = (s: string) => s.replace(/(\d) × (?=\d)/g, "$1\u00a0×\u00a0").replace(/(\d) (?=(?:mm|cm|KB|kB|dpi|%|Zoll|in)\b|%)/g, "$1\u00a0").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const legalNav = (lang: Lang) => `<nav class="legal" aria-label="${lang === "de" ? "Rechtliches" : "Legal"}">${LEGAL_LINKS[lang].map(([path, label]) => `<a href="${path}">${label}</a>`).join("")}</nav>`;

function renderLegal(page: LegalPage, css: string, csp: string): string {
  const other: Lang = page.lang === "de" ? "en" : "de";
  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${csp}" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}" />
<link rel="canonical" href="${SITE}${page.path}" />
${page.other ? `<link rel="alternate" hreflang="${page.lang}" href="${SITE}${page.path}" />\n<link rel="alternate" hreflang="${other}" href="${SITE}${page.other}" />\n` : ""}<link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />
<style>${css}</style>
</head>
<body>
<a class="skip" href="#main">${UI[page.lang].skip}</a>
<header><a class="brand" href="/">${kieselSvg("content")}Kiesel Snap</a>${page.other ? `<a href="${page.other}" hreflang="${other}" lang="${other}">${UI[page.lang].other}</a>` : ""}</header>
<main id="main">
<h1 class="legal">${esc(page.h1)}</h1>
${page.html}
</main>
<footer>${legalNav(page.lang)}</footer>
</body>
</html>
`;
}

export function renderPage(topic: Topic, lang: Lang, css: string, csp: string): string {
  const page = topic[lang], ui = UI[lang], other: Lang = lang === "de" ? "en" : "de";
  const spec = countries.find((c) => c.id === topic.preset);
  if (!spec) throw new Error(`No preset "${topic.preset}"`);
  const app = `/?for=${spec.id}`;
  const facts: [string, string][] = [
    [ui.size, `${spec.widthMm} × ${spec.heightMm} mm`], [ui.head, `${spec.headMinMm}–${spec.headMaxMm} mm`],
    [ui.px, `${mmToPx(spec.widthMm, spec.dpi)} × ${mmToPx(spec.heightMm, spec.dpi)} px`],
  ];
  const num = (s: string) => (lang === "de" ? s.replace(/(\d)\.(\d+)(?= (?:mm|×))/g, "$1,$2") : s);
  const alt = (l: string, path: string) => `<link rel="alternate" hreflang="${l}" href="${SITE}${path}" />`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${csp}" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}" />
<link rel="canonical" href="${SITE}${page.path}" />
${alt("de", topic.de.path)}
${alt("en", topic.en.path)}
${alt("x-default", topic.en.path)}
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)" />
<link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />
<style>${css}</style>
</head>
<body>
<a class="skip" href="#main">${ui.skip}</a>
<header><a class="brand" href="/${lang}">${kieselSvg("content")}Kiesel Snap</a><a href="${topic[other].path}" hreflang="${other}" lang="${other}">${ui.other}</a></header>
<main id="main">
<div class="hero">
<div>
<h1>${esc(page.h1)}</h1>
<p class="lede">${esc(page.lede)}</p>
${page.notice ? `<p class="notice">${esc(page.notice)}</p>\n` : ""}<a class="cta" href="${app}">${esc(page.cta)}</a>
<p class="private"><strong>${ui.privacy}.</strong> ${ui.appLang}</p>
</div>
<figure>
<div class="sample" aria-hidden="true">${num(sampleSvg(spec))}</div>
<dl aria-label="${ui.facts}">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${num(v)}</dd></div>`).join("")}</dl>
</figure>
</div>
${page.sections.map((s) => `<section>
<h2>${esc(s.h)}</h2>
${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>\n` : ""}${(s.p ?? []).map((x) => `<p>${esc(x)}</p>`).join("\n")}
</section>`).join("\n")}
<section>
<h2>${ui.faq}</h2>
${page.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join("\n")}
</section>
<section class="small">
<h2>${ui.sources}</h2>
<ul>${topic.sources.map(([label, url]) => `<li><a href="${esc(url)}" rel="noopener">${esc(label)}</a></li>`).join("")}</ul>
<p>${ui.checked}</p>
</section>
</main>
<footer><h2>${ui.more}</h2><nav aria-label="${ui.more}">${topics.filter((t) => t !== topic).map((t) => `<a href="${t[lang].path}">${esc(t[lang].link)}</a>`).join("")}</nav>${legalNav(lang)}</footer>
</body>
</html>
`;
}

/** Every landing and legal page, by the file name that serves its path. */
export function renderAll(css: string, csp: string): Map<string, string> {
  const files = new Map<string, string>();
  for (const t of topics) for (const lang of ["de", "en"] as const) files.set(`${t[lang].path.slice(1)}.html`, renderPage(t, lang, css, csp));
  for (const p of legalPages) files.set(`${p.path.slice(1)}.html`, renderLegal(p, css, csp));
  return files;
}

export function sitemap(): string {
  const urls = ["/", ...topics.flatMap((t) => [t.de.path, t.en.path]), ...legalPages.map((p) => p.path)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`;
}
