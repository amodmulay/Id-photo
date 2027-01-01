import { describe, expect, it } from "vitest";
import migration from "../../supabase/migrations/0001_idphoto_events.sql?raw";
import { countries } from "../../src/specs";
import { papers } from "../../src/layout/papers";
import { deviceOf, EVENTS, handleTrack, type Row } from "./track";

const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";

async function send(body: unknown, headers: Record<string, string> = {}, fail = false) {
  const rows: Row[] = [];
  const req = new Request("https://app.example/api/track", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: {
      "sec-fetch-site": "same-origin", "user-agent": PHONE, "accept-language": "de-DE,de;q=0.9,en;q=0.8",
      "x-vercel-ip-country": "DE", "x-forwarded-for": "203.0.113.7", ...headers,
    },
  });
  const res = await handleTrack(req, async (r) => { if (fail) throw new Error("down"); rows.push(r); });
  return { status: res.status, rows };
}

describe("handleTrack", () => {
  it("stores only the documented fields, whatever else is sent", async () => {
    const { status, rows } = await send({ name: "sheet", size: "schengen", paper: "a4", id: "x", photo: "data:" });
    expect(status).toBe(204);
    expect(rows).toEqual([{ name: "sheet", size: "schengen", paper: "a4", country: "DE", lang: "de", device: "mobile" }]);
  });

  it("drops values that do not look like one of our ids", async () => {
    const { rows } = await send({ name: "photo", size: "<b>", paper: 4 }, { "x-vercel-ip-country": "??", "accept-language": "*" });
    expect(rows[0]).toMatchObject({ size: null, paper: null, country: null, lang: null });
  });

  it("does not count bots or anyone who sends GPC or Do Not Track", async () => {
    const skipped: Record<string, string>[] = [{ "user-agent": "Googlebot/2.1" }, { "sec-gpc": "1" }, { dnt: "1" }];
    for (const h of skipped) {
      expect(await send({ name: "visit" }, h)).toEqual({ status: 204, rows: [] });
    }
  });

  it("rejects other sites, unknown events, bad JSON and large bodies", async () => {
    expect((await send({ name: "visit" }, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await send({ name: "login" })).status).toBe(400);
    expect((await send("null")).status).toBe(400);
    expect((await send("{")).status).toBe(400);
    expect((await send({ name: "visit", x: "x".repeat(300) })).status).toBe(413);
  });

  it("reports a failed insert", async () => {
    expect((await send({ name: "visit" }, {}, true)).status).toBe(502);
  });

  it("agrees with the database about events, sizes and papers", () => {
    const names = migration.match(/name in \(([^)]+)\)/)![1].match(/\w+/g);
    expect(names).toEqual(EVENTS);
    for (const c of countries) expect(c.id).toMatch(/^[a-z]{2,12}$/);
    for (const p of papers) expect(p.id).toMatch(/^[a-z0-9]{2,10}$/);
  });
});

describe("deviceOf", () => {
  it("tells phones, tablets and computers apart", () => {
    expect(deviceOf(PHONE)).toBe("mobile");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 16; SM-X710) Chrome/140 Safari/537.36")).toBe("tablet");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140")).toBe("desktop");
  });
});
