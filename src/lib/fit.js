// Auto-fit text: shrink to fit, then truncate with an ellipsis so text never overflows.
// Pure functions: `measure(text, size)` returns the rendered width at a font size
// (the canvas renderer binds it to ctx.measureText; tests pass a fake).

export const ELLIPSIS = '…';

function step(size) {
  return Math.max(1, Math.round(size * 0.04));
}

/**
 * Truncate `text` (by code point) so `prefix + …` fits in maxWidth at `size`.
 * Returns the text unchanged if it already fits, unless `force` (text continues elsewhere).
 */
export function truncate(measure, text, maxWidth, size, force = false) {
  if (!force && measure(text, size) <= maxWidth) return text;
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = chars.slice(0, mid).join('').trimEnd() + ELLIPSIS;
    if (measure(candidate, size) <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return lo === 0 ? ELLIPSIS : chars.slice(0, lo).join('').trimEnd() + ELLIPSIS;
}

/**
 * Fit one line: the largest size in [minSize, maxSize] at which the text fits;
 * if it doesn't fit even at minSize, truncate with an ellipsis.
 * @returns {{ size: number, text: string, truncated: boolean }}
 */
export function fitLine(measure, text, maxWidth, maxSize, minSize = Math.round(maxSize * 0.4)) {
  const s = String(text ?? '');
  for (let size = maxSize; size >= minSize; size -= step(size)) {
    if (measure(s, size) <= maxWidth) return { size, text: s, truncated: false };
  }
  const t = truncate(measure, s, maxWidth, minSize);
  return { size: minSize, text: t, truncated: t !== s };
}

/** Greedy word wrap at a given size. Words wider than the line stay on their own line. */
export function wrap(measure, text, maxWidth, size) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (!line || measure(next, size) <= maxWidth) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Fit up to `maxLines` wrapped lines: shrink until it fits, then truncate the last line.
 * @returns {{ size: number, lines: string[], truncated: boolean }}
 */
export function fitLines(measure, text, maxWidth, maxLines, maxSize, minSize = Math.round(maxSize * 0.45)) {
  const s = String(text ?? '').trim();
  if (!s) return { size: maxSize, lines: [], truncated: false };
  for (let size = maxSize; size >= minSize; size -= step(size)) {
    const lines = wrap(measure, s, maxWidth, size);
    if (lines.length <= maxLines && lines.every((l) => measure(l, size) <= maxWidth)) {
      return { size, lines, truncated: false };
    }
  }
  const lines = wrap(measure, s, maxWidth, minSize);
  const kept = lines.slice(0, maxLines);
  const overflow = lines.length > maxLines;
  if (overflow) kept[kept.length - 1] = `${kept[kept.length - 1]} ${lines.slice(maxLines).join(' ')}`;
  const out = kept.map((l, i) =>
    i === kept.length - 1 && overflow
      ? truncate(measure, l, maxWidth, minSize, true)
      : truncate(measure, l, maxWidth, minSize)
  );
  return { size: minSize, lines: out, truncated: true };
}
