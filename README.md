# Private ID Photo Maker

A browser-only tool for making ID/passport photos: pick a country preset, upload a photo or use your webcam, crop with guides, and export a print-ready sheet (JPEG/PNG at 300 DPI) or print it at true size.

## Privacy guarantees

- No backend, no analytics, no CDN, no external fonts. Everything runs in your browser.
- Strict Content-Security-Policy meta tag (`default-src 'self'`, `connect-src 'self'`, ...) so the page cannot send data elsewhere.
- Photos are held only in memory and never uploaded or stored.

## Develop

```
npm install
npm run dev      # local dev server
npm test         # unit tests (Vitest)
npm run build    # type-check + production build to dist/
```

## Notes

- Presets live in `src/specs/countries.json`. Verify against your issuing authority's current rules; the guides are an aid, not a compliance check.
- Grid fitting allows 0.75 mm tolerance so nominal sizes (e.g. 51 mm) fit paper defined in inches.
