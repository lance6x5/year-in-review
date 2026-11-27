// Count-up animation helpers for the live preview (exports always use the final value).

export const COUNT_UP_MS = 1400;

/** easeOutCubic, clamped to [0, 1]. */
export function ease(t) {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

/** Parse "13,870" / "13.1" / "-4" into a number and its display style. Returns null if not numeric. */
export function parseNumber(raw) {
  const s = String(raw ?? '').trim();
  const m = /^(-?)(\d[\d,]*)(?:\.(\d+))?$/.exec(s);
  if (!m) return null;
  const value = Number(`${m[1]}${m[2].replace(/,/g, '')}${m[3] ? `.${m[3]}` : ''}`);
  if (!Number.isFinite(value)) return null;
  return { value, decimals: m[3] ? m[3].length : 0 };
}

/** Format a number with grouping and a fixed number of decimals. */
export function formatNumber(value, decimals = 0, locale = 'en-US') {
  try {
    return new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  } catch {
    return value.toFixed(decimals);
  }
}

/** Display text for a stat value at animation progress t (0..1). Non-numbers are returned as-is. */
export function displayValue(raw, t = 1, locale = 'en-US') {
  const p = parseNumber(raw);
  if (!p) return String(raw ?? '');
  if (t >= 1) return formatNumber(p.value, p.decimals, locale);
  const k = ease(t);
  const scale = 10 ** p.decimals;
  const current = Math.round(p.value * k * scale) / scale;
  return formatNumber(current, p.decimals, locale);
}
