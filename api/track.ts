// Receives anonymous usage counts from the app and adds them to Supabase. Going through our own origin keeps the
// app's CSP at connect-src 'self', and Supabase only ever sees this server's address, never the visitor's.
import { SUPABASE_KEY, SUPABASE_URL } from "../src/lib/supabase.js";
import { handleTrack } from "./_lib/track.js";

declare const process: { env: Record<string, string | undefined> };

export async function POST(req: Request): Promise<Response> {
  // previews would otherwise mix test visits into the figures
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 204 });
  return handleTrack(req, async (row) => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/idphoto_events`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) {
      console.error(`idphoto_events insert failed: ${r.status}`); // status only, nothing about the visitor
      throw new Error("insert failed");
    }
  });
}
