<p align="center"><img src="public/logo.svg" alt="Yearglow logo" width="480"></p>

# Yearglow

**Your year, kept like a scrapbook page.**

![Visits](https://abacus.jasoncameron.dev/get/lance6x5.github.io/year-in-review/shield)

A **Silverlight DevTech** project · © 2026 Silverlight DevTech. Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).

More apps: https://lance6x5.github.io/

Yearglow (repo: `year-in-review`) makes a polished, shareable "year wrapped" style image for the stats streaming apps don't track: fitness, reading, travel, family, career and hobbies.
There's no account and nothing is uploaded. It runs entirely in your browser (React + Vite) and is hosted on GitHub Pages.

**Live app:** https://lance6x5.github.io/year-in-review/

## Features

- **Four quick steps (under 2 minutes):** pick a template → fill in a short form (pre-filled with example values, so the preview looks good straight away) → pick a theme and size → download or share.
- **Templates:** Fitness, Reading, Travel, Family, Career, Collector / Hobby, and Custom (up to 6 label/value pairs). Each has its own fields, labels and icons. Every card also has a name or title, a year (default 2026), an optional "Word of the year" and an optional photo.
- **Output sizes:** Story (1080×1920), Square (1080×1080) and Landscape / LinkedIn (1200×627).
- **8 original themes:** Scrapbook (the default: a cream page on kraft with washi tape, photo corners, handwritten numbers and your photo as a polaroid), Bold Gradient, Minimal Mono, Retro Sunset, Neon Grid, Warm Paper, Festive Winter and Tidepool. All art is drawn with canvas gradients, shapes and patterns. There are no images and no imitations of any brand.
- **Big, bold numbers** with an animated count-up in the live preview (skipped if you prefer reduced motion). Exports always show the final values.
- **Auto-fit text:** long book titles or place names shrink to fit, then get an ellipsis, so text never overflows.
- **Optional photo** from your device, with zoom and position controls. It stays in memory only: it isn't uploaded, saved, put in backups or added to links.
- **Real rendering:** the card is drawn on a full-resolution `<canvas>` (not a DOM screenshot), so it looks the same on every device. Fonts are loaded and awaited before drawing.
- **Download PNG**, **Share** via the Web Share API with files (straight to Stories or messages on mobile; falls back to download), **Copy image** to the clipboard (where the browser supports it), and **Download all sizes** as a ZIP. The ZIP is built in the browser and needs no extra library.
- **Word of the year ideas:** tap a suggested word to use it, or ask for more.
- **Undo** after deleting a goal or after restoring or clearing the example values.
- **"Made with Yearglow · lance6x5.github.io/year-in-review"** footer on the card. It's on by default, and a visible toggle turns it off.
- **Edit link (optional):** stores the card's text fields (never the photo) in the URL hash (`#/edit/…`) so you can reopen and edit the card later. The hash never reaches a server, but **anyone with the link can see those stats**, and the app says so next to the button.
- **Share Yearglow:** shares or copies the plain site URL, which contains none of your data.
- **Set goals for 2027:** the same categories as goals, with suggestions taken from your card (+10%), and a progress tracker you can update all year. Goals are saved in IndexedDB on your device.
- **Your data:** JSON export and import (merge or replace) of goals and the card draft, plus "Reset all data" with a confirmation step.
- **A scrapbook to work in:** cream pages on a kraft board, washi tape, polaroid frames and handwritten captions; the maker steps are index tabs. Dark mode is an evening with the scrapbook (a deep brown board, cream pages).
- **Installable PWA** that works offline, with light and dark mode and a mobile-first layout that works at 375px. Semantic, labelled and keyboard-navigable controls with visible focus and 44 px touch targets.

## Privacy & analytics

Your cards, stats, photos and goals never leave your browser. There's no backend, no uploads and no analytics on your content. The landing page says this too.

The only outside request is an anonymous visit counter, shown in the app footer:

- One anonymous page-load count per browser session, via the open-source [Abacus](https://github.com/JasonLovesDoggo/abacus) counter. Later loads in the same session only read the total.
- The request is always the same fixed URL (`/hit/lance6x5.github.io/year-in-review`). It **never** includes card content, names, stats, photos or goals. It is sent without cookies or credentials and with `referrerPolicy: no-referrer`.
- [Do Not Track](https://developer.mozilla.org/docs/Web/HTTP/Headers/DNT) and [Global Privacy Control](https://globalprivacycontrol.org/) are respected (nothing is counted), and local development is never counted.
- Like any web request, the call reveals your IP address to the counter service.
- The count is approximate (it includes bots and is not unique visitors) and public (see the badge above).
- The production Content Security Policy allows network connections only to the site itself and the counter.

## Fonts

Yearglow bundles two OFL-licensed font families, served from the site itself (no font CDN): **Patrick Hand** for headings, captions and the Scrapbook card's numbers, and **Assistant** for the interface and body text. The woff2 files live in `src/fonts/` and are precached for offline use.
The other card themes use **system font stacks** (for example `system-ui`, Segoe UI, Roboto, Georgia, and the system monospace), so the exact typeface on those cards can vary slightly from device to device.
Before drawing, the app asks the browser's font loading API (`document.fonts`) to load every face the card uses and waits for it.
See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for licences and checksums.

## Feedback & issues

Found a bug or have an idea? Use the **Feedback** menu in the app footer, or go to the [Issues page](https://github.com/lance6x5/year-in-review/issues):

- [Report a bug](https://github.com/lance6x5/year-in-review/issues/new?template=bug_report.yml)
- [Request a feature](https://github.com/lance6x5/year-in-review/issues/new?template=feature_request.yml)

The in-app links open a pre-filled GitHub issue form. They include only the app version and your browser, never your card data. A free GitHub account is required. See [CONTRIBUTING.md](CONTRIBUTING.md) for how issues are triaged.

## Versioning

Yearglow follows [Semantic Versioning](https://semver.org/):

- **MAJOR**: a breaking data or schema change (e.g. saved goals, backups or edit links need migration).
- **MINOR**: new features.
- **PATCH**: bug fixes.

The current version is shown in the app footer. All changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Local development

```bash
npm install
npm run dev      # start the dev server at http://localhost:5173/year-in-review/
npm test         # run the Vitest unit tests once
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` runs on every push to `main`, and you can also start it by hand (workflow_dispatch). It installs dependencies with `npm ci`, runs the tests, builds the app and deploys it using `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages`.

**One-time setup:** Repo Settings → Pages → Source: **"GitHub Actions"**.

If you fork the repo under a different name, change `base` in `vite.config.js` (and `start_url`/`scope` in the PWA manifest) to `/<your-repo-name>/`.

## Project structure

```
src/
  lib/          pure logic: templates, themes, formats, layout, fit (auto-fit text), countup,
                render (canvas drawing), photo (crop), zip, cardlink (edit links), goals, backup,
                db (IndexedDB/localStorage), exporter (PNG/share/copy/ZIP), fonts, words, feedback, visits
  fonts/        bundled woff2 files (Patrick Hand, Assistant)
  components/   React views: Landing, Maker (4 steps), CardCanvas, PhotoPicker, Goals, DataPage,
                Header, Footer, FeedbackMenu, VisitCounter, StudioCredit
  App.jsx       state + hash routing (#/, #/make, #/edit/<data>, #/goals, #/data)
tests/          Vitest unit tests (fit, count-up, templates, layout, canvas smoke test, crop,
                zip, edit links, goals, backup, sharing, feedback URLs, visit counter)
```

## License

Yearglow is **source-available**, not open source in the OSI sense. It is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md) (SPDX: `PolyForm-Noncommercial-1.0.0`).

- **Free for noncommercial use:** personal, educational, research, nonprofit and other noncommercial use is allowed under the license terms.
- **Commercial use needs a separate license:** this includes selling it, hosting it as a paid service, or using it inside a business product. Commercial licenses are available from Silverlight DevTech; to ask, open a [GitHub issue on this repo](https://github.com/lance6x5/year-in-review/issues).
- **Redistribution:** anyone who shares a copy must keep [LICENSE.md](LICENSE.md) and its `Required Notice:` line.

Third-party dependencies keep their own licenses (see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)).

## Trademarks

Yearglow and its logo are trademarks of Silverlight DevTech. The license covers the code only, not the names or logos, so forks must use a different name and logo.
