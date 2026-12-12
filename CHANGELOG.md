# Changelog

All notable changes to Yearglow (repo: `year-in-review`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-11

### Changed
- A new look: Yearglow is now a scrapbook. Cream pages sit on a kraft board, held down with washi tape in dusty rose, sage, mustard and sky; your card sits in a polaroid frame with photo corners; headings and captions are handwritten (Patrick Hand) and the interface text is set in Assistant. In dark mode it becomes an evening with the scrapbook: a deep brown board with the pages still cream.
- The maker's four steps are now index tabs on the page, so you always see where you are and can jump to any step.
- On phones the live preview is smaller, so the form is on screen straight away, and Back / Next stay pinned to the bottom of the page while you scroll.
- The top menu fits on one row on phones (Make a card, 2027 goals, Your data; the Yearglow name takes you home).
- The home page leads with the example gallery as polaroids you can start from, followed by the privacy note and the goals ticket. The separate template list is gone: every template is in the gallery and in step 1.
- Goals sit on tabbed divider pages by category, with a "Done!" stamp when you reach a target. The goals page explains itself when it is empty.
- Export buttons say what they are doing ("Drawing your card…") and errors say what to try next. Every button is at least 44 px tall, and icons are drawn as line icons instead of arrow characters.
- The "Install app" button and its iPhone help follow the new colours.
- New app icon and logo: a taped-down polaroid of a rising sun on kraft.

### Added
- Scrapbook card theme, now the default for new cards: a cream page on kraft with washi tape, photo corners, handwritten numbers, and your photo as a taped-down polaroid. Saved drafts and edit links keep the theme they had.
- Copy image: on the last step, copy the finished card to the clipboard and paste it straight into a message or document (in browsers that support it).
- Word of the year ideas: tap a suggested word to use it, or "More ideas" for another handful.
- Undo after deleting a goal, and after "Restore example values" or "Clear all values".

## [1.1.2] - 2026-12-02

### Fixed
- Offline support: the service worker precaches the app again (index.html, scripts and styles). In the previous release the minimatch override paired minimatch 11 with glob 11, which cannot use minimatch 11's new matcher API, so workbox's precache patterns matched nothing and only the icons and manifest were cached.

### Security
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (minimatch >=7.0.0 <11.0.1) is now fixed by overriding workbox-build's glob to ^14.0.7 (glob 14.0.7, which uses minimatch 11.0.10 natively) instead of forcing minimatch alone. This also fixes [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) (glob 9.0.0 to 13.0.6). `npm audit` reports 0 vulnerabilities. Build tooling only.

## [1.1.1] - 2026-12-02

### Security
- Fixed [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) in minimatch (vulnerable >=7.0.0 <11.0.1), which reached the build through vite-plugin-pwa > workbox-build > glob. An npm `overrides` entry now pins glob's minimatch to ^11.0.1 (resolves to 11.0.10). Build-time tooling only; nothing in the shipped app changed.
- Raised the dev tooling floor to vite ^7.3.8 and vite-plugin-pwa ^1.3.0, and regenerated `package-lock.json`.

## [1.1.0] - 2026-11-27

### Added
- "Install app" button in the header. It appears only when the browser can install the app and it isn't installed yet (Chrome, Edge, Android), shows "Share > Add to Home Screen" steps on iPhone/iPad, and disappears once installed.

## [1.0.1] - 2026-11-27

### Changed
- Footer studio credit now uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile), replacing the interim crescent mark.

## [1.0.0] - 2026-11-27

### Added
- Year-in-review card maker in four steps: template → details (pre-filled with example values) → theme and size → download or share.
- Templates: Fitness, Reading, Travel, Family, Career, Collector / Hobby, and Custom (up to 6 label/value pairs), each with its own fields, labels and original icons. Every card also has a name or title, a year (default 2026), an optional word of the year and an optional photo.
- Output sizes: Story 1080×1920, Square 1080×1080 and Landscape 1200×627, drawn on a full-resolution canvas after the fonts are loaded.
- 7 original themes: Bold Gradient, Minimal Mono, Retro Sunset, Neon Grid, Warm Paper, Festive Winter and Tidepool.
- Animated count-up in the live preview (respects reduced motion), and auto-fit text that shrinks, then truncates with an ellipsis.
- Optional photo from the device with zoom and position controls. It is kept in memory only.
- PNG download, Web Share API file sharing with download fallback, and "Download all sizes" as a ZIP built in the browser.
- "Made with Yearglow · lance6x5.github.io/year-in-review" card footer, on by default with a visible toggle.
- Optional edit link that stores the card's text fields (never the photo) in the URL hash, with a clear warning that anyone with the link can see those stats.
- "Set goals for 2027": goals in the same categories, with suggestions from your card and a progress tracker, stored in IndexedDB.
- JSON export/import (merge or replace) of goals and the card draft, and "Reset all data" with confirmation.
- Landing page with "Make your own", a share link for the site URL, an example gallery of fictional cards, and a privacy statement. SEO title, Open Graph and Twitter image.
- Branding: Yearglow logo (a rising sun over glowing stat bars), favicon, PWA icons (192, 512, maskable, Apple touch) and a violet and amber palette for light and dark mode.
- Installable, offline-capable PWA. The production Content Security Policy allows only the site itself and the visit counter.
- In-app Feedback menu that opens pre-filled GitHub issue forms (bug report and feature request), plus CONTRIBUTING.md with the triage flow.
- Anonymous visit counter in the footer via [Abacus](https://github.com/JasonLovesDoggo/abacus): one hit per session, never sends card content, names, stats or photos. It is skipped on localhost and when Do Not Track or Global Privacy Control is on, and the service worker never caches it.
- Studio credit in the footer (Silverlight DevTech mark, copyright, license link, "More apps" link to https://lance6x5.github.io/), `LICENSE.md` (PolyForm Noncommercial 1.0.0), and README License and Trademarks sections.
- THIRD-PARTY-NOTICES.md. Fonts are system fonts only; no font files are bundled and no font CDN is used.
- Unit tests for text fitting, count-up, templates, layout bounds, a canvas smoke test over every template, theme and size, photo crop, ZIP, edit links, goals, backups, sharing, feedback URLs and the visit counter.

[Unreleased]: https://github.com/lance6x5/year-in-review/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/lance6x5/year-in-review/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/lance6x5/year-in-review/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/lance6x5/year-in-review/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/lance6x5/year-in-review/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/lance6x5/year-in-review/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lance6x5/year-in-review/releases/tag/v1.0.0
