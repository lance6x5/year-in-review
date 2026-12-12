// Word-of-the-year ideas for people who get stuck on that field. A fixed list, shuffled
// on the device; picking one just fills the field.
import { seeded } from './themes.js';

export const WORDS = [
  'Brave', 'Steady', 'Bloom', 'Rooted', 'Curious', 'Gentle', 'Bold', 'Grateful',
  'Wander', 'Together', 'Renewal', 'Patience', 'Spark', 'Home', 'Balance', 'Joy',
  'Courage', 'Grow', 'Slow', 'Present', 'Kind', 'Unfold', 'Momentum', 'Rest',
  'Create', 'Explore', 'Light', 'Anchor', 'Begin', 'Enough', 'Play', 'Resilient'
];

/**
 * `count` different words for round `round`, never repeating `current`.
 * The same round always gives the same words, so the list doesn't jump on re-render.
 */
export function suggestWords(round = 0, count = 5, current = '') {
  const skip = String(current || '').trim().toLowerCase();
  const pool = WORDS.filter((w) => w.toLowerCase() !== skip);
  const rand = seeded(2026 + round * 7919);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(0, Math.min(count, pool.length)));
}
