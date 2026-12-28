import html from "../index.html?raw";
import vercel from "../vercel.json";
import { describe, expect, it } from "vitest";

// MediaPipe Tasks Vision >= 1.0 tries to POST usage metrics to Google
// (odml.pa.googleapis.com). The CSP is what stops it, so guard it here.
const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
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
    const header = vercel.headers[0].headers.find((h) => h.key === "Content-Security-Policy")?.value;
    expect(header).toBe(`${csp}; frame-ancestors 'none'`);
  });
});
