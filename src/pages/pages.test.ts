import appPage from "../../index.html?raw";
import privacyPage from "../../privacy.html?raw";
import robots from "../../public/robots.txt?raw";
import { describe, expect, it } from "vitest";
import { topics } from "./content";
import { PRIVACY, legalPages } from "./legal";
import { SITE, renderAll, sitemap } from "./render";

const files = renderAll("", "default-src 'self'");
const pages = topics.flatMap((t) => [t.de, t.en]);

describe("landing pages", () => {
  it("exist in both languages at the paths from issue 14", () => {
    for (const p of ["visum-foto", "us-visa-foto-2x2", "indien-passfoto", "fuehrerschein-foto", "bewerbungsfoto", "passbild-35x45"]) expect(files.has(`${p}.html`)).toBe(true);
    expect(files.size).toBe(topics.length * 2 + legalPages.length);
  });
  it("only link to pages that exist", () => {
    const known = new Set(["/", PRIVACY, ...[...pages, ...legalPages].map((p) => p.path)]);
    for (const html of files.values()) for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) expect(known).toContain(href.replace(/[?#].*/, ""));
    for (const p of pages) expect(sitemap()).toContain(p.path);
  });
  it("link the Impressum and a privacy page from every page, app included", () => {
    for (const html of [appPage, ...files.values()]) {
      expect(html).toContain('href="/impressum"');
      expect(html).toMatch(/href="\/(datenschutz|privacy)"/);
    }
    for (const p of legalPages) expect(sitemap()).toContain(`${SITE}${p.path}<`);
  });
  it("leave /privacy to privacy.html, which has the switch to turn counting off", () => {
    expect(files.has("privacy.html")).toBe(false);
    expect(privacyPage).toContain('id="countOn"');
    expect(privacyPage).toContain('id="count"');
    expect(sitemap()).toContain(`${SITE}${PRIVACY}<`);
    for (const page of [privacyPage, files.get("datenschutz.html")!]) {
      for (const text of ["LST Amod Mulay", "admin@amodmulay.com", "Vercel Inc.", "Supabase Inc.", "13 "]) expect(page).toContain(text);
    }
  });
  it("never overwrite the other hand-written pages, and never deny the usage counts", () => {
    for (const own of ["index.html", "admin.html"]) expect(files.has(own)).toBe(false);
    expect(appPage).toContain("We count how the app is used");
    for (const html of [appPage, privacyPage, ...files.values()]) expect(html).not.toMatch(/no tracking|no statistics|does not count|keine Statistik|zählt keine/i);
  });
  it("say up front that German passport, ID card and eAT photos are not covered", () => {
    for (const id of ["home", "visa", "licence", "passbild"]) {
      const t = topics.find((x) => x.id === id)!;
      expect(t.de.notice).toMatch(/Reisepass, Personalausweis.*eAT.*nicht angenommen/);
      expect(t.en.notice).toMatch(/German passport, Personalausweis.*eAT.*not accepted/);
    }
  });
  it("have a title, description and unique h1, and answer the upload question", () => {
    expect(new Set(pages.map((p) => p.h1)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.title.length).toBeLessThanOrEqual(80);
      expect(p.description.length).toBeLessThanOrEqual(165);
      expect(p.faq.some(([q]) => /hochgeladen|uploaded/.test(q))).toBe(true);
    }
  });
  it("use one site address in the app page, robots.txt, landing pages and sitemap", () => {
    expect(appPage).toContain(`<link rel="canonical" href="${SITE}/" />`);
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    for (const html of files.values()) for (const [, href] of html.matchAll(/<link rel="(?:canonical|alternate)"[^>]*href="([^"]*)"/g)) expect(href.startsWith(`${SITE}/`)).toBe(true);
    for (const [, loc] of sitemap().matchAll(/<loc>([^<]*)<\/loc>/g)) expect(loc.startsWith(`${SITE}/`)).toBe(true);
  });
});
