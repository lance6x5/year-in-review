// Photo crop math. The photo is chosen from the device and never leaves the browser.

export const DEFAULT_CROP = { zoom: 1, x: 0, y: 0 };
export const MAX_ZOOM = 3;
export const MAX_PHOTO_EDGE = 1600; // downscale big photos on load to save memory

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));

/**
 * Source rectangle for drawing an image "cover"-style into a box, with zoom (1..3)
 * and position offsets x/y in [-1, 1] (-1 = left/top edge, 1 = right/bottom edge).
 * @returns {{ sx: number, sy: number, sw: number, sh: number }}
 */
export function coverCrop(imgW, imgH, boxW, boxH, crop = DEFAULT_CROP) {
  const zoom = clamp(crop.zoom ?? 1, 1, MAX_ZOOM);
  const scale = Math.max(boxW / imgW, boxH / imgH) * zoom;
  const sw = Math.min(imgW, boxW / scale);
  const sh = Math.min(imgH, boxH / scale);
  const ox = clamp(crop.x ?? 0, -1, 1);
  const oy = clamp(crop.y ?? 0, -1, 1);
  const sx = ((imgW - sw) / 2) * (1 + ox);
  const sy = ((imgH - sh) / 2) * (1 + oy);
  return { sx, sy, sw, sh };
}

/** Size to downscale an image to so its longest edge is at most `max`. */
export function fitWithin(w, h, max = MAX_PHOTO_EDGE) {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/**
 * Load a user-picked image file into a drawable (canvas), downscaled. Browser only.
 * @param {File} file
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function loadPhoto(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error('Please choose an image file.');
  let source;
  let cleanup = () => {};
  if (typeof createImageBitmap === 'function') {
    source = await createImageBitmap(file);
    cleanup = () => source.close?.();
  } else {
    const url = URL.createObjectURL(file);
    source = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('That image could not be read.'));
      img.src = url;
    });
    cleanup = () => URL.revokeObjectURL(url);
  }
  try {
    const { width, height } = fitWithin(source.width, source.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(source, 0, 0, width, height);
    return canvas;
  } finally {
    cleanup();
  }
}
