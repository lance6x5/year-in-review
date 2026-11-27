// "Set goals for next year": goals in the same categories as the cards, with a simple
// progress tracker. Pure model functions; persistence lives in db.js.
import { getTemplate, isTemplateId, cardStats } from './templates.js';
import { parseNumber } from './countup.js';

export const GOAL_YEAR = 2027;
export const MAX_GOALS = 60;

let counter = 0;
export function newId() {
  counter = (counter + 1) % 1e6;
  const rand = Math.random().toString(36).slice(2, 8);
  return `g${Date.now().toString(36)}${counter.toString(36)}${rand}`;
}

const num = (v, fallback = 0) => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Normalise untrusted goal data. Returns null if unusable.
 * @returns {{ id: string, category: string, label: string, target: number, progress: number, unit: string, year: number, createdAt: string, updatedAt: string } | null}
 */
export function normalizeGoal(raw, now = new Date()) {
  if (!raw || typeof raw !== 'object') return null;
  const label = String(raw.label ?? '').trim().slice(0, 80);
  if (!label) return null;
  const target = Math.max(0, num(raw.target, 0));
  const progress = Math.max(0, num(raw.progress, 0));
  const iso = now.toISOString();
  const year = Number.parseInt(raw.year, 10);
  return {
    id: typeof raw.id === 'string' && /^[\w-]{1,64}$/.test(raw.id) ? raw.id : newId(),
    category: isTemplateId(raw.category) ? raw.category : 'custom',
    label,
    target,
    progress,
    unit: String(raw.unit ?? '').trim().slice(0, 24),
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : GOAL_YEAR,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : iso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : iso
  };
}

/** Progress percentage 0..100 (0 when the target is 0). */
export function progressPct(goal) {
  if (!goal || !(goal.target > 0)) return 0;
  return Math.max(0, Math.min(100, Math.round((goal.progress / goal.target) * 100)));
}

export function isDone(goal) {
  return goal.target > 0 && goal.progress >= goal.target;
}

/** Return a copy with progress set (never negative) and updatedAt bumped. */
export function setProgress(goal, value, now = new Date()) {
  return { ...goal, progress: Math.max(0, num(value, goal.progress)), updatedAt: now.toISOString() };
}

/** Round up to a "nice" goal number (two significant digits, e.g. 673 -> 680, 15257 -> 16000). */
export function niceTarget(n) {
  if (!(n > 0)) return 0;
  if (n < 10) return Math.ceil(n);
  const mag = 10 ** Math.floor(Math.log10(n));
  const step = mag / 10; // two significant digits
  return Math.ceil(n / step) * step;
}

/**
 * Suggest next-year goals from a card: each numeric stat +10%, rounded to a nice number.
 * @returns {{ category: string, label: string, target: number, unit: string }[]}
 */
export function suggestGoals(card) {
  const t = getTemplate(card.template);
  return cardStats(card)
    .filter((s) => s.kind === 'number')
    .map((s) => {
      const p = parseNumber(s.value);
      return p && p.value > 0 ? { category: t.id, label: s.label, target: niceTarget(p.value * 1.1), unit: '' } : null;
    })
    .filter(Boolean)
    .slice(0, 6);
}

export function sortGoals(goals) {
  return [...goals].sort((a, b) => a.category.localeCompare(b.category) || a.createdAt.localeCompare(b.createdAt));
}
