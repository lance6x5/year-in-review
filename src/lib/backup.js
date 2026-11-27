// JSON export / import of everything the app stores (goals + the saved card draft).
// Photos are never stored, so they are never exported.
import { normalizeGoal, MAX_GOALS } from './goals.js';
import { sanitizeCard } from './cardlink.js';

export const BACKUP_APP = 'yearglow';
export const BACKUP_SCHEMA = 1;

export function buildBackup({ goals = [], draft = null }, now = new Date()) {
  return {
    app: BACKUP_APP,
    schema: BACKUP_SCHEMA,
    exportedAt: now.toISOString(),
    goals,
    draft
  };
}

/**
 * Parse and validate a backup file's text.
 * @returns {{ goals: object[], draft: object|null }}
 * @throws {Error} with a user-friendly message
 */
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!data || data.app !== BACKUP_APP) throw new Error('That file is not a Yearglow backup.');
  if (typeof data.schema !== 'number' || data.schema > BACKUP_SCHEMA) {
    throw new Error('This backup was made by a newer version of Yearglow.');
  }
  const goals = (Array.isArray(data.goals) ? data.goals : [])
    .slice(0, MAX_GOALS)
    .map((g) => normalizeGoal(g))
    .filter(Boolean);
  const draft = data.draft ? sanitizeCard(data.draft) : null;
  return { goals, draft };
}

/** Merge imported goals into existing ones (imported wins on matching id). */
export function mergeGoals(existing, incoming) {
  const map = new Map(existing.map((g) => [g.id, g]));
  for (const g of incoming) map.set(g.id, g);
  return [...map.values()].slice(0, MAX_GOALS);
}
