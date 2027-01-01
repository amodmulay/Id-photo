// Pure logic for /api/track; the database call is injected so it can be tested.
// Never reads, stores or logs an IP address: the country is Vercel's own estimate, sent as a header.

export type Row = {
  name: string; size: string | null; paper: string | null;
  country: string | null; lang: string | null; device: "mobile" | "tablet" | "desktop";
};

/** Keep in sync with src/lib/analytics.ts, the check in supabase/migrations and privacy.html. */
export const EVENTS = ["visit", "photo", "finish", "sheet", "single", "print"];

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|axios|node-fetch|go-http|java\//i;

export const deviceOf = (ua: string): Row["device"] =>
  /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet"
    : /Mobi|iPhone|iPod|Android/.test(ua) ? "mobile" : "desktop";

const match = (v: unknown, re: RegExp) => (typeof v === "string" && re.test(v) ? v : null);
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function handleTrack(req: Request, insert: (row: Row) => Promise<void>): Promise<Response> {
  const h = req.headers;
  // only our own pages (browsers always send this header on HTTPS)
  if (h.get("sec-fetch-site") !== "same-origin") return reply(403);
  // Global Privacy Control or Do Not Track: respected as an objection
  if (h.get("sec-gpc") === "1" || h.get("dnt") === "1") return reply(204);
  const ua = h.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return reply(204);

  const text = await req.text();
  if (text.length > 200) return reply(413);
  let body: Record<string, unknown> | null;
  try { body = JSON.parse(text); } catch { return reply(400); }
  if (!body || typeof body.name !== "string" || !EVENTS.includes(body.name)) return reply(400);

  const lang = h.get("accept-language")?.split(/[,;-]/)[0].trim().toLowerCase();
  try {
    await insert({
      name: body.name,
      size: match(body.size, /^[a-z]{2,12}$/),
      paper: match(body.paper, /^[a-z0-9]{2,10}$/),
      country: match(h.get("x-vercel-ip-country"), /^[A-Z]{2}$/),
      lang: match(lang, /^[a-z]{2,3}$/),
      device: deviceOf(ua),
    });
  } catch {
    return reply(502);
  }
  return reply(204);
}
