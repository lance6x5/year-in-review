// Template categories. Each defines its own stat fields, labels and icons, plus
// example values so the preview looks good immediately. All sample data is fictional.
// Field kinds: 'number' (big, animated count-up), 'text' (auto-fit), 'select' (options; not drawn).

import { DEFAULT_THEME } from './themes.js';

export const DEFAULT_YEAR = 2026;
export const MAX_CUSTOM = 6;

export const TEMPLATES = [
  {
    id: 'fitness',
    name: 'Fitness',
    icon: 'pulse',
    blurb: 'Distance, workouts, streaks',
    title: 'year in motion',
    fields: [
      { key: 'unit', label: 'Distance unit', kind: 'select', options: [['mi', 'Miles'], ['km', 'Kilometers']], default: 'mi' },
      { key: 'distance', label: '{Unit} run or walked', kind: 'number', icon: 'route', default: '612' },
      { key: 'workouts', label: 'Workouts', kind: 'number', icon: 'pulse', default: '186' },
      { key: 'longest', label: 'Longest run ({unit})', kind: 'number', icon: 'flag', default: '13.1' },
      { key: 'pace', label: 'Best pace', kind: 'text', icon: 'bolt', default: '8:12 /mi', maxLength: 24 },
      { key: 'streak', label: 'Day streak', kind: 'number', icon: 'flame', default: '47' }
    ]
  },
  {
    id: 'reading',
    name: 'Reading',
    icon: 'book',
    blurb: 'Books, pages, favorites',
    title: 'year in books',
    fields: [
      { key: 'books', label: 'Books finished', kind: 'number', icon: 'book', default: '42' },
      { key: 'pages', label: 'Pages read', kind: 'number', icon: 'pages', default: '13870' },
      { key: 'favorite', label: 'Favorite book', kind: 'text', icon: 'star', default: 'The Lighthouse at Ember Bay', maxLength: 80 },
      { key: 'genres', label: 'Top genres', kind: 'text', icon: 'tag', default: 'Mystery, sci-fi, memoir', maxLength: 60 },
      { key: 'longestBook', label: 'Longest book', kind: 'text', icon: 'pages', default: 'A Thousand Winters (912 pages)', maxLength: 80 }
    ]
  },
  {
    id: 'travel',
    name: 'Travel',
    icon: 'globe',
    blurb: 'Trips, places, miles',
    title: 'year on the road',
    fields: [
      { key: 'trips', label: 'Trips taken', kind: 'number', icon: 'plane', default: '9' },
      { key: 'countries', label: 'Countries', kind: 'number', icon: 'globe', default: '4' },
      { key: 'states', label: 'States / regions', kind: 'number', icon: 'flag', default: '11' },
      { key: 'cities', label: 'Cities', kind: 'number', icon: 'pin', default: '23' },
      { key: 'miles', label: 'Miles traveled', kind: 'number', icon: 'route', default: '18450' },
      { key: 'favoritePlace', label: 'Favorite place', kind: 'text', icon: 'heart', default: 'A tiny café high in the hills', maxLength: 80 }
    ]
  },
  {
    id: 'family',
    name: 'Family',
    icon: 'home',
    blurb: 'Milestones, firsts, trips together',
    title: 'family year',
    fields: [
      { key: 'milestones', label: 'Milestones', kind: 'number', icon: 'flag', default: '12' },
      { key: 'trips', label: 'Trips together', kind: 'number', icon: 'route', default: '5' },
      { key: 'firsts', label: '“Firsts” this year', kind: 'number', icon: 'sparkle', default: '8' },
      { key: 'highlight', label: 'Highlight', kind: 'text', icon: 'heart', default: 'Our first camping trip under the stars', maxLength: 90 }
    ]
  },
  {
    id: 'career',
    name: 'Career',
    icon: 'rocket',
    blurb: 'Projects, skills, wins',
    title: 'year at work',
    fields: [
      { key: 'projects', label: 'Projects shipped', kind: 'number', icon: 'rocket', default: '14' },
      { key: 'skills', label: 'Skills learned', kind: 'number', icon: 'bulb', default: '6' },
      { key: 'win', label: 'Proudest win', kind: 'text', icon: 'trophy', default: 'Launched the new onboarding flow', maxLength: 80 },
      { key: 'theme', label: 'One-word theme', kind: 'text', icon: 'sparkle', default: 'Momentum', maxLength: 24 }
    ]
  },
  {
    id: 'hobby',
    name: 'Collector / Hobby',
    icon: 'gem',
    blurb: 'Items, rare finds, hours',
    title: 'hobby year',
    fields: [
      { key: 'items', label: 'Items collected', kind: 'number', icon: 'box', default: '128' },
      { key: 'rarest', label: 'Rarest find', kind: 'text', icon: 'gem', default: 'A misprinted vintage postcard', maxLength: 80 },
      { key: 'hours', label: 'Hours spent', kind: 'number', icon: 'hourglass', default: '210' },
      { key: 'favorite', label: 'A favorite', kind: 'text', icon: 'star', default: 'Sunday morning flea markets', maxLength: 80 }
    ]
  },
  {
    id: 'custom',
    name: 'Custom',
    icon: 'grid',
    blurb: 'Up to 6 stats of your own',
    title: 'year in numbers',
    fields: []
  }
];

export const DEFAULT_CUSTOM = [
  { label: 'Cups of coffee', value: '730' },
  { label: 'New recipes tried', value: '31' },
  { label: 'Sunrises watched', value: '19' }
];

export const TEXT_LIMITS = { name: 40, wordOfYear: 24, customLabel: 40, customValue: 60, number: 16, text: 80 };

export function getTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

export function isTemplateId(id) {
  return TEMPLATES.some((t) => t.id === id);
}

/** Default (example) values for a template's fields. */
export function defaultValues(templateId) {
  const out = {};
  for (const f of getTemplate(templateId).fields) out[f.key] = f.default;
  return out;
}

/** A fresh card for a template, pre-filled with example values. */
export function newCard(templateId = 'fitness', overrides = {}) {
  return {
    template: getTemplate(templateId).id,
    year: DEFAULT_YEAR,
    name: 'Alex',
    wordOfYear: '',
    values: defaultValues(templateId),
    custom: DEFAULT_CUSTOM.map((p) => ({ ...p })),
    theme: DEFAULT_THEME,
    format: 'story',
    madeWith: true,
    ...overrides
  };
}

const UNIT_LABELS = { mi: ['Miles', 'mi'], km: ['Kilometers', 'km'] };

/** Resolve {Unit}/{unit} placeholders in a field label. */
export function fieldLabel(field, values = {}) {
  const [long, short] = UNIT_LABELS[values.unit] || UNIT_LABELS.mi;
  return field.label.replace('{Unit}', long).replace('{unit}', short);
}

/** Card title, e.g. "Alex’s year in books" (the year is drawn separately). */
export function cardTitle(card) {
  const t = getTemplate(card.template);
  const name = String(card.name || '').trim();
  if (!name) return `My ${t.title}`;
  const possessive = /s$/i.test(name) ? `${name}’` : `${name}’s`;
  return `${possessive} ${t.title}`;
}

/** True for plain numbers such as "612", "13,870" or "13.1". */
export function isNumeric(v) {
  return /^\s*-?\d[\d,]*(\.\d+)?\s*$/.test(String(v ?? ''));
}

/**
 * Stats to draw on the card, in order, skipping empty values and select fields.
 * @returns {{ key: string, label: string, value: string, kind: 'number'|'text', icon: string }[]}
 */
export function cardStats(card) {
  const t = getTemplate(card.template);
  if (t.id === 'custom') {
    return (card.custom || [])
      .slice(0, MAX_CUSTOM)
      .map((p, i) => ({
        key: `custom${i}`,
        label: String(p.label || '').trim(),
        value: String(p.value ?? '').trim(),
        kind: isNumeric(p.value) ? 'number' : 'text',
        icon: 'sparkle'
      }))
      .filter((s) => s.value);
  }
  const values = card.values || {};
  return t.fields
    .filter((f) => f.kind !== 'select')
    .map((f) => ({
      key: f.key,
      label: fieldLabel(f, values),
      value: String(values[f.key] ?? '').trim(),
      kind: f.kind === 'number' && isNumeric(values[f.key]) ? 'number' : 'text',
      icon: f.icon
    }))
    .filter((s) => s.value);
}

/** Pick the hero stat (first number) and the rest, preserving order. */
export function splitHero(stats) {
  if (!stats.length) return { hero: null, rest: [] };
  const i = stats.findIndex((s) => s.kind === 'number');
  const idx = i >= 0 ? i : 0;
  return { hero: stats[idx], rest: stats.filter((_, j) => j !== idx) };
}
