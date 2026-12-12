// Font loading before drawing. The card uses system font stacks and two faces bundled with the
// app (Patrick Hand, Assistant); nothing comes from a font CDN. We ask the browser's font
// loading API (document.fonts / FontFace) to load every face the renderer uses and wait for
// it, so the first canvas draw uses the right fonts.
import { THEMES, fontFamily, fontWeight } from './themes.js';

const WEIGHTS = [600, 700, 800, 900];
let ready = null;

/** Font strings used by the renderer, e.g. "900 64px system-ui, ...". */
export function fontSpecs(themes = THEMES) {
  const specs = new Set();
  for (const t of themes) {
    for (const role of ['display', 'body']) {
      for (const w of WEIGHTS) specs.add(`${fontWeight(t, role, w)} 64px ${fontFamily(t, role)}`);
    }
  }
  return [...specs];
}

/** Resolve once fonts are loaded (or after a short timeout). Never rejects. */
export function ensureFonts(timeoutMs = 2500) {
  if (ready) return ready;
  const fonts = typeof document !== 'undefined' ? document.fonts : null;
  if (!fonts || typeof fonts.load !== 'function') {
    ready = Promise.resolve();
    return ready;
  }
  const loads = Promise.all(fontSpecs().map((s) => fonts.load(s).catch(() => null))).then(() => fonts.ready);
  const timeout = new Promise((resolve) => setTimeout(resolve, timeoutMs));
  ready = Promise.race([loads, timeout]).then(
    () => undefined,
    () => undefined
  );
  return ready;
}
