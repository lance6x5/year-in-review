# Third-party notices

Yearglow's own code, logo, icons, themes and card art are original works of Silverlight DevTech (see [LICENSE.md](LICENSE.md)).

## Fonts

Yearglow bundles two font families with the app (in `src/fonts/`, served from the site itself; no font CDN is used).
Both are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/). The files come from the
[Fontsource](https://fontsource.org/) packages, version 5.3.1, latin subset, woff2.

| File | Family and weight | Copyright | Licence | SHA-256 |
| --- | --- | --- | --- | --- |
| `patrick-hand-latin-400-normal.woff2` | Patrick Hand 400 | © 2010-2012 Patrick Wagesreiter | SIL OFL 1.1 | `ac5bc9033b2572bf84d39f7150c1634e37ed16e8dbee632d6d0bceac0bbf0199` |
| `assistant-latin-400-normal.woff2` | Assistant 400 | © 2020 The Assistant Project Authors; © 2010 The Source Sans Pro Authors | SIL OFL 1.1 | `15905fd40bfde9d39d14a7faa8e48fb0d86198f432be318205fc82db68216009` |
| `assistant-latin-600-normal.woff2` | Assistant 600 | as above | SIL OFL 1.1 | `a332fddd3344052a1949c2a7a3515ba9b26db7a6a632662f4aaab43d354a486e` |
| `assistant-latin-700-normal.woff2` | Assistant 700 | as above | SIL OFL 1.1 | `3fc207ba11ec63b6ee57c8fd6ad9561267e687b3df1680a4c644df769c5e1e37` |

Patrick Hand is used for headings, captions and the Scrapbook card's numbers; Assistant for the interface and body text.

The other card themes use the fonts already installed on the viewer's device, via CSS / canvas system font stacks
(`system-ui`, Segoe UI, Roboto, Helvetica Neue, Arial, Georgia, Times New Roman, Trebuchet MS, Arial Rounded MT Bold,
`ui-monospace`, Cascadia Mono, SF Mono, Menlo, Consolas, Liberation Mono). Those fonts are licensed to the device owner
by their operating-system vendors and are not distributed with this project.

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
