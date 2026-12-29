# ID Photo

A browser-only tool for making ID/passport photos: pick a country preset, choose a photo or use your camera, crop with guides, and export a print-ready sheet (JPEG/PNG at 300 DPI) or print it at true size.

## Interface

One HTML document with three parts: start, adjust and print sheet. On wide screens it is an ordinary scrolling page (drop a photo anywhere to load it). At 760px and below it behaves like an app: one screen at a time, with a navigation bar and working back gesture, a full-screen camera, pinch to zoom, and saving through the system share sheet where the browser supports it. It uses the system font, follows the light/dark setting, and can be added to the home screen (web app manifest; there is no service worker, so it does not work offline).

The first launch shows a splash with the mascot Kiesel, and a flag in localStorage (`id-photo:splash-seen`) remembers that it was dismissed. The only other thing stored is `id-photo:no-count`, if someone turns counting off. The artwork, `public/kiesel.svg`, comes from the [kiesel-mascot](https://github.com/amodmulay/kiesel-mascot) design files.

## Privacy guarantees

- Photos are held only in memory and never uploaded or stored. No CDN, no external fonts, no third-party analytics.
- The app sends anonymous usage counts to its own `/api/track` and nothing else; `privacy.html` lists every field. No cookies, no IDs, no IP address stored.
- Strict Content-Security-Policy meta tag (`default-src 'self'`, `connect-src 'self'`, ...) so the page cannot send data to any other site, including by submitting a form.
- `vercel.json` sends the same policy as a header and stops other sites from embedding the app. Change it together with the meta tags; `src/csp.test.ts` checks that they match. Another host needs the same headers configured.

## Usage counts and dashboard

- `src/lib/analytics.ts` counts six steps, each at most once per page load: `visit`, `photo`, `finish` (first save or print), `sheet`, `single`, `print`. Production builds only.
- `api/track.ts` (Vercel function, Frankfurt) adds country, language and device type from the request headers, skips known bots and browsers sending Global Privacy Control or Do Not Track, and inserts into Supabase. It writes only on the production deployment.
- `supabase/migrations/` holds the table. It lives in the shared `tanken` Supabase project and reuses that project's admin list (`public.admins`). The app's public key can only insert; totals come from `idphoto_stats`, which checks for an admin.
- `/admin` (`admin.html`, `src/admin/`) is the dashboard, modelled on Fuelblick's. Sign-in is by email link, so `https://<domain>/admin` must be in Supabase under Authentication > URL Configuration > Redirect URLs. It is the only page whose CSP allows Supabase.
- To leave your own visits out, switch counting off on `/privacy` in each browser you use.
- When adding a count, update `privacy.html`, `api/_lib/track.ts` and the migration's check as well.

## Develop

```
npm install
npm run dev      # local dev server
npm test         # unit tests (Vitest)
npm run build    # type-check + production build to dist/
```

## Notes

- Presets live in `src/specs/countries.json`. Verify against your issuing authority's current rules; the guides are an aid, not a compliance check.
- US and India presets use exactly 2 in (50.8 mm), so six fit edge to edge on 4x6 in paper.

## Automatic face alignment (Phase 2)

Choosing or taking a photo runs MediaPipe Face Landmarker locally (WASM, CPU/WebGL) and sets zoom, rotation and position so the head size and eye line match the selected country's spec. Manual pan/zoom/rotate still works as an adjustment, and "Auto-align" re-applies it. The model (`public/mediapipe/face_landmarker.task`, Apache-2.0) is committed; the WASM runtime is copied from `node_modules` into `public/mediapipe/wasm` by `scripts/copy-wasm.mjs` before dev/build. Nothing is fetched from external hosts (the CSP only allows `'self'` plus `wasm-unsafe-eval`).

## Licences and third-party notices

The app redistributes MediaPipe Tasks Vision (Apache-2.0, with bundled third-party components listed in its NOTICE) and the MediaPipe face landmarker and selfie segmenter models (Apache-2.0 per Google's model cards). `scripts/copy-wasm.mjs` copies their licence and NOTICE files into `public/licenses/` before every dev/build, and the page footer links to `licenses/THIRD_PARTY_NOTICES.txt`. Keep that file up to date when adding a dependency or model.

MediaPipe Tasks Vision 1.x tries to POST usage metrics to `odml.pa.googleapis.com` (see its NOTICE). The CSP's `connect-src 'self'` blocks this, and `src/csp.test.ts` fails if the CSP is loosened. If you ever relax the CSP, Google's terms make you responsible for getting users' consent to that data collection.
