// Optional "edit link": the card's TEXT fields (never the photo) are encoded into the
// URL hash (#/edit/<data>) so the user can reopen and edit their card later.
// The hash is never sent to a server, but anyone the link is shared with can read the stats.
import { getTemplate, isTemplateId, newCard, MAX_CUSTOM, TEXT_LIMITS, DEFAULT_YEAR } from './templates.js';
import { THEMES } from './themes.js';
import { FORMATS } from './formats.js';

export const SITE_URL = 'https://lance6x5.github.io/year-in-review/';
const VERSION = 1;

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const s = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const str = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, max) : '');

/**
 * Validate and normalise untrusted card data (from a link, a backup or storage).
 * Unknown keys are dropped; strings are length-limited. Returns null if unusable.
 */
export function sanitizeCard(raw) {
  if (!raw || typeof raw !== 'object' || !isTemplateId(raw.template)) return null;
  const t = getTemplate(raw.template);
  const base = newCard(t.id);
  const values = {};
  const rawValues = raw.values && typeof raw.values === 'object' ? raw.values : {};
  for (const f of t.fields) {
    if (f.kind === 'select') {
      values[f.key] = f.options.some(([v]) => v === rawValues[f.key]) ? rawValues[f.key] : f.default;
    } else if (f.key in rawValues) {
      values[f.key] = str(rawValues[f.key], f.kind === 'number' ? TEXT_LIMITS.number : f.maxLength || TEXT_LIMITS.text);
    } else {
      values[f.key] = '';
    }
  }
  const custom = Array.isArray(raw.custom)
    ? raw.custom.slice(0, MAX_CUSTOM).map((p) => ({
        label: str(p?.label, TEXT_LIMITS.customLabel),
        value: str(p?.value, TEXT_LIMITS.customValue)
      }))
    : base.custom;
  const year = Number.parseInt(raw.year, 10);
  return {
    template: t.id,
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : DEFAULT_YEAR,
    name: str(raw.name, TEXT_LIMITS.name),
    wordOfYear: str(raw.wordOfYear, TEXT_LIMITS.wordOfYear),
    values,
    custom,
    theme: THEMES.some((th) => th.id === raw.theme) ? raw.theme : base.theme,
    format: FORMATS.some((f) => f.id === raw.format) ? raw.format : base.format,
    madeWith: raw.madeWith !== false
  };
}

/** Encode a card's text fields for the edit link. Photos are never included. */
export function encodeCard(card) {
  const c = sanitizeCard(card);
  if (!c) throw new Error('Invalid card');
  const payload = {
    v: VERSION,
    t: c.template,
    y: c.year,
    n: c.name,
    w: c.wordOfYear,
    f: c.values,
    c: c.template === 'custom' ? c.custom : undefined,
    th: c.theme,
    fm: c.format,
    mw: c.madeWith ? 1 : 0
  };
  return toBase64Url(JSON.stringify(payload));
}

/** Decode an edit-link payload; returns a sanitised card or null. */
export function decodeCard(encoded) {
  try {
    if (typeof encoded !== 'string' || !encoded || encoded.length > 8000) return null;
    const p = JSON.parse(fromBase64Url(encoded));
    if (!p || p.v !== VERSION) return null;
    return sanitizeCard({
      template: p.t,
      year: p.y,
      name: p.n,
      wordOfYear: p.w,
      values: p.f,
      custom: p.c,
      theme: p.th,
      format: p.fm,
      madeWith: p.mw !== 0
    });
  } catch {
    return null;
  }
}

/** Full edit-link URL for a card. */
export function editLink(card, base = SITE_URL) {
  return `${base}#/edit/${encodeCard(card)}`;
}
