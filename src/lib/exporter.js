// Render cards to PNG blobs, download them, share them (Web Share API with files) or zip them.
// Everything happens locally: blobs are created in memory and handed to the browser/OS.
import { FORMATS, getFormat } from './formats.js';
import { drawCard, cardFileName } from './render.js';
import { createZip } from './zip.js';
import { ensureFonts } from './fonts.js';

/** Render a card at full resolution to a PNG Blob. */
export async function renderPng(card, { photo = null, crop } = {}) {
  await ensureFonts();
  const f = getFormat(card.format);
  const canvas = document.createElement('canvas');
  canvas.width = f.width;
  canvas.height = f.height;
  drawCard(canvas.getContext('2d'), card, { scale: 1, progress: 1, photo, crop });
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create the image.'))), 'image/png');
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** True if this browser can share files via the Web Share API. */
export function canShareFiles(nav, file) {
  try {
    return !!(nav && typeof nav.share === 'function' && typeof nav.canShare === 'function' && nav.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

/**
 * Share the PNG with the OS share sheet (e.g. to Stories or messages); falls back to download.
 * @returns {Promise<'shared'|'downloaded'|'cancelled'>}
 */
export async function shareOrDownload(blob, filename, nav = typeof navigator !== 'undefined' ? navigator : null) {
  const file = new File([blob], filename, { type: 'image/png' });
  if (canShareFiles(nav, file)) {
    try {
      await nav.share({ files: [file], title: 'My year in review' });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
      // NotAllowedError etc: fall back to download
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}

/** True if this browser can put a PNG on the clipboard (to paste into a message or document). */
export function canCopyImage(nav = typeof navigator !== 'undefined' ? navigator : null, Item = typeof ClipboardItem !== 'undefined' ? ClipboardItem : null) {
  return !!(nav && nav.clipboard && typeof nav.clipboard.write === 'function' && typeof Item === 'function');
}

/**
 * Copy the PNG to the clipboard. `blobOrPromise` may be a promise, so the clipboard write
 * starts straight from the tap (Safari requires that).
 */
export async function copyImage(blobOrPromise, nav = typeof navigator !== 'undefined' ? navigator : null, Item = typeof ClipboardItem !== 'undefined' ? ClipboardItem : null) {
  if (!canCopyImage(nav, Item)) throw new Error('This browser can’t copy images. Use Download PNG instead.');
  await nav.clipboard.write([new Item({ 'image/png': Promise.resolve(blobOrPromise) })]);
}

/** Render every format and bundle them into a ZIP Blob. */
export async function renderAllZip(card, opts = {}) {
  const files = [];
  for (const f of FORMATS) {
    const c = { ...card, format: f.id };
    const blob = await renderPng(c, opts);
    files.push({ name: cardFileName(c, f.id), data: new Uint8Array(await blob.arrayBuffer()) });
  }
  return new Blob([createZip(files)], { type: 'application/zip' });
}
