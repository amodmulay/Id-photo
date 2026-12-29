# Backlog

Compiled 2026-12-29 from the open GitHub issues, the open pull requests and the unfinished parts of the original plan. Highest priority first. Details stay in the linked issue or pull request.

Size: S = under a day, M = a few days, L = more.

## Now

| # | Item | Size | Source |
| --- | --- | --- | --- |
| 1 | **Release the Kiesel Snap rename and polish.** Review and merge. | S | [PR 12](https://github.com/amodmulay/id-photo/pull/12) |
| 2 | **Release usage counts, dashboard and privacy page.** Blocked on the checklist in the PR: contact details in `privacy.html`, the Supabase redirect URL and a check of the privacy text. | S | [PR 13](https://github.com/amodmulay/id-photo/pull/13) |
| 3 | **Fix the India photo format.** Indian missions are moving passport applications to 630 × 810 px (the 35 × 45 shape) with the face filling about 85%. The app and issue 14 both use 51 × 51 mm. Confirm the rule per service (passport, visa, OCI), then update the preset. | S | Found while checking [issue 14](https://github.com/amodmulay/id-photo/issues/14) |
| 4 | **Stop implying German passport or ID photos.** The preset is called "Schengen / Germany". Rename it to "Schengen visa" and say that Reisepass, Personalausweis and eAT photos must be supplied digitally by the authority or a certified provider. | S | [Issue 14](https://github.com/amodmulay/id-photo/issues/14) |

## Next

| # | Item | Size | Source |
| --- | --- | --- | --- |
| 5 | **Presets for the promised uses.** US visa, Führerschein, Bewerbung, Firmenausweis and Schülerausweis. The landing pages need these to link to. | S | [Issue 14](https://github.com/amodmulay/id-photo/issues/14) |
| 6 | **Get 8 photos on 10 × 15 cm.** With the default 5 mm margin and 2 mm gap, 35 × 45 mm photos fit 6 to a sheet. A 2 mm margin with the same gap fits 8. | S | [Issue 14](https://github.com/amodmulay/id-photo/issues/14) |
| 7 | **Landing pages, German and English.** Home, `/visum-foto`, `/us-visa-foto-2x2`, `/indien-passfoto`, `/fuehrerschein-foto`, `/bewerbungsfoto`, `/passbild-35x45`. Acceptance criteria are in the issue. Needs the drafted copy, which is not attached to the issue, and items 3 to 5. | M | [Issue 14](https://github.com/amodmulay/id-photo/issues/14) |
| 8 | **German version of the app.** The app is English only, so German landing pages would lead into an English tool. | M | Follows from [issue 14](https://github.com/amodmulay/id-photo/issues/14) |
| 9 | **Test on real phones and other browsers.** Camera, install, share sheet and back gesture on iPhone and Android, plus Safari and Firefox. Checks so far used Chromium only. | S | Open from PRs 6, 9, 10, 12 and 13 |

## Later

| # | Item | Size | Source |
| --- | --- | --- | --- |
| 10 | **Offline mode.** The app can be installed but has no service worker. | M | Original plan, phase 3 |
| 11 | **PDF export of the print sheet.** | S | Original plan, phase 3 |
| 12 | **Check background removal and auto-align on more faces.** The cutout was tuned on one small portrait, and the top-of-head position is an estimate. | M | Open from PRs 2 and 8 |
| 13 | **More countries.** | S each | Original plan |

## Facts checked for issue 14 (2026-12-29)

- **Reisepass and Personalausweis:** digital photos only. Paper was still tolerated until 31 July 2025. [Verbraucherzentrale NRW](https://www.verbraucherzentrale.nrw/node/108147)
- **Führerschein:** paper photos are still used, so this page is safe to build. [Verbraucherzentrale NRW](https://www.verbraucherzentrale.nrw/node/108147), [Berlin](https://service.berlin.de/dienstleistung/121616/pdf/)
- **India:** sources conflict. The [embassy in Bern](https://www.indembassybern.gov.in/page/notice-reg-icao-photo-requirements/) requires 630 × 810 px since 1 December 2025 for passports and visas. An undated sheet from the [embassy in Berlin](https://indianembassyberlin.gov.in/pdf/photo-specifiation.pdf) still says 51 × 51 mm for passport, visa and OCI.
- **Not checked:** eAT, Schengen and US visa rules.
