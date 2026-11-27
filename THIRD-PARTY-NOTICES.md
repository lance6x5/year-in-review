# Third-party notices

Yearglow's own code, logo, icons, themes and card art are original works of Silverlight DevTech (see [LICENSE.md](LICENSE.md)).

## Fonts

Yearglow does **not** bundle or download any font files and doesn't use a font CDN. Cards and UI use the
fonts already installed on the viewer's device, via CSS / canvas system font stacks (`system-ui`, Segoe UI,
Roboto, Helvetica Neue, Arial, Georgia, Times New Roman, Trebuchet MS, Arial Rounded MT Bold, `ui-monospace`,
Cascadia Mono, SF Mono, Menlo, Consolas, Liberation Mono). These fonts are licensed to the device owner by
their operating-system vendors and are not distributed with this project.

## Runtime dependencies (bundled into the built app)

| Package | License |
| --- | --- |
| [react](https://github.com/facebook/react) | MIT |
| [react-dom](https://github.com/facebook/react) | MIT |
| [workbox](https://github.com/GoogleChrome/workbox) (service worker, via vite-plugin-pwa) | MIT |

## Build-time tools (not shipped)

vite (MIT), @vitejs/plugin-react (MIT), vite-plugin-pwa (MIT), vitest (MIT).

## Services

- [Abacus](https://github.com/JasonLovesDoggo/abacus) (open source) hosts the anonymous visit counter. See "Privacy & analytics" in the README.
