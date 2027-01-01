import html from "../index.html?raw";
import privacy from "../privacy.html?raw";
import admin from "../admin.html?raw";
import { SUPABASE_URL } from "./lib/supabase";
import vercel from "../vercel.json";
import { describe, expect, it } from "vitest";

// MediaPipe Tasks Vision >= 1.0 tries to POST usage metrics to Google
// (odml.pa.googleapis.com). The CSP is what stops it, so guard it here.
const metaOf = (page: string) => page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
const csp = metaOf(html);
/** Every CSP header Vercel sends for a path. Browsers enforce all of them, so there must be exactly one. */
const headersFor = (path: string) => vercel.headers
  .filter((h) => new RegExp(`^${h.source}$`).test(path))
  .flatMap((h) => h.headers.filter((x) => x.key === "Content-Security-Policy").map((x) => x.value));
const directive = (name: string) =>
  csp.split(";").map((d) => d.trim().split(/\s+/)).find(([n]) => n === name)?.slice(1) ?? [];

describe("Content-Security-Policy", () => {
  it("only allows connections to our own origin", () => {
    expect(directive("connect-src")).toEqual(["'self'"]);
  });

  it("falls back to self for everything else", () => {
    expect(directive("default-src")).toEqual(["'self'"]);
  });

  it("names no external host in any directive", () => {
    expect(csp).not.toMatch(/https?:|\*|googleapis/);
  });

  it("blocks form posts, base URL changes and plugins, which default-src does not cover", () => {
    for (const d of ["form-action", "base-uri", "object-src"]) expect(directive(d)).toEqual(["'none'"]);
  });

  it("is also sent as a header, which adds the framing ban a meta tag cannot carry", () => {
    for (const path of ["/", "/privacy", "/privacy.html", "/api/track", "/administrator"]) {
      expect(headersFor(path)).toEqual([`${csp}; frame-ancestors 'none'`]);
    }
  });

  it("is the same on the privacy page", () => {
    expect(metaOf(privacy)).toBe(csp);
  });

  it("lets only the admin page reach Supabase, and nothing else", () => {
    const policy = metaOf(admin);
    expect(policy).toContain(`connect-src 'self' ${SUPABASE_URL};`);
    expect(policy.match(/https?:/g)).toHaveLength(1);
    for (const path of ["/admin", "/admin.html"]) expect(headersFor(path)).toEqual([`${policy}; frame-ancestors 'none'`]);
  });
});
