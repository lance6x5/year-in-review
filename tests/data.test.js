import { describe, it, expect, vi } from 'vitest';
import { crc32, createZip } from '../src/lib/zip.js';
import { encodeCard, decodeCard, editLink, sanitizeCard, SITE_URL } from '../src/lib/cardlink.js';
import { newCard } from '../src/lib/templates.js';
import { normalizeGoal, progressPct, setProgress, niceTarget, suggestGoals, isDone } from '../src/lib/goals.js';
import { buildBackup, parseBackup, mergeGoals } from '../src/lib/backup.js';
import { canShareFiles, shareOrDownload, canCopyImage, copyImage } from '../src/lib/exporter.js';
import { DEFAULT_THEME } from '../src/lib/themes.js';
import { WORDS, suggestWords } from '../src/lib/words.js';

describe('zip', () => {
  it('computes CRC-32', () => {
    expect(crc32(new TextEncoder().encode('hello'))).toBe(0x3610a686);
    expect(crc32(new Uint8Array(0))).toBe(0);
  });

  it('writes a valid store-only archive', () => {
    const a = new TextEncoder().encode('first file');
    const b = new Uint8Array([1, 2, 3, 4, 5]);
    const zip = createZip(
      [
        { name: 'a.txt', data: a },
        { name: 'b.png', data: b }
      ],
      new Date(2026, 11, 31, 12, 0, 0)
    );
    const v = new DataView(zip.buffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50);
    // end of central directory record
    const eocd = zip.length - 22;
    expect(v.getUint32(eocd, true)).toBe(0x06054b50);
    expect(v.getUint16(eocd + 10, true)).toBe(2);
    const cdOffset = v.getUint32(eocd + 16, true);
    expect(v.getUint32(cdOffset, true)).toBe(0x02014b50);
    expect(v.getUint32(cdOffset + 16, true)).toBe(crc32(a));
    // payload is stored verbatim right after the first local header + name
    expect(new TextDecoder().decode(zip.slice(30 + 5, 30 + 5 + a.length))).toBe('first file');
  });
});

describe('edit link', () => {
  it('round-trips the card text fields', () => {
    const card = newCard('travel', { name: 'Zoë', wordOfYear: 'Wander', theme: 'winter', format: 'square', madeWith: false });
    card.values.favoritePlace = 'Café “Sol” ☀';
    const back = decodeCard(encodeCard(card));
    expect(back).toEqual(sanitizeCard(card));
    expect(back.values.favoritePlace).toBe('Café “Sol” ☀');
    expect(back.madeWith).toBe(false);
  });

  it('never includes a photo and is URL-safe', () => {
    const card = { ...newCard('reading'), photo: 'data:image/png;base64,AAAA', photoCrop: { zoom: 2 } };
    const code = encodeCard(card);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(JSON.stringify(decodeCard(code))).not.toContain('photo');
    expect(editLink(card)).toBe(`${SITE_URL}#/edit/${code}`);
  });

  it('rejects garbage and sanitises hostile input', () => {
    expect(decodeCard('not-base64!!')).toBeNull();
    expect(decodeCard('')).toBeNull();
    expect(sanitizeCard({ template: 'nope' })).toBeNull();
    const s = sanitizeCard({ template: 'career', year: 99999, theme: 'x', format: 'y', name: 'n'.repeat(500), values: { win: 'w'.repeat(500), extra: 'drop me' } });
    expect(s.year).toBe(2026);
    expect(s.theme).toBe(DEFAULT_THEME);
    expect(DEFAULT_THEME).toBe('scrapbook');
    expect(s.format).toBe('story');
    expect(s.name.length).toBe(40);
    expect(s.values.win.length).toBe(80);
    expect('extra' in s.values).toBe(false);
  });
});

describe('goals', () => {
  it('normalises and tracks progress', () => {
    const g = normalizeGoal({ label: 'Run 700 miles', target: '700', progress: 175, category: 'fitness' });
    expect(g.year).toBe(2027);
    expect(progressPct(g)).toBe(25);
    const done = setProgress(g, 900);
    expect(progressPct(done)).toBe(100);
    expect(isDone(done)).toBe(true);
    expect(setProgress(g, -5).progress).toBe(0);
    expect(normalizeGoal({ label: '  ' })).toBeNull();
    expect(normalizeGoal({ label: 'x', category: 'weird' }).category).toBe('custom');
    expect(progressPct({ target: 0, progress: 3 })).toBe(0);
  });

  it('suggests nice next-year targets from a card', () => {
    expect(niceTarget(673)).toBe(680);
    expect(niceTarget(46.2)).toBe(47);
    expect(niceTarget(6.6)).toBe(7);
    const s = suggestGoals(newCard('reading'));
    expect(s.map((x) => x.target)).toEqual([47, 16000]);
    expect(s[0].category).toBe('reading');
  });
});

describe('backup', () => {
  it('round-trips goals and the draft', () => {
    const goals = [normalizeGoal({ id: 'g1', label: 'Read 50 books', target: 50, category: 'reading' })];
    const text = JSON.stringify(buildBackup({ goals, draft: newCard('family') }));
    const parsed = parseBackup(text);
    expect(parsed.goals).toEqual(goals);
    expect(parsed.draft.template).toBe('family');
  });

  it('rejects other files with friendly errors', () => {
    expect(() => parseBackup('{')).toThrow('not valid JSON');
    expect(() => parseBackup('{"app":"other"}')).toThrow('not a Yearglow backup');
    expect(() => parseBackup('{"app":"yearglow","schema":99}')).toThrow('newer version');
  });

  it('merges by id', () => {
    const a = [{ id: '1', label: 'a' }, { id: '2', label: 'b' }];
    const merged = mergeGoals(a, [{ id: '2', label: 'B' }, { id: '3', label: 'c' }]);
    expect(merged.map((g) => g.label)).toEqual(['a', 'B', 'c']);
  });
});

describe('sharing', () => {
  const blob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' });

  it('detects Web Share file support', () => {
    expect(canShareFiles(null, {})).toBe(false);
    expect(canShareFiles({ share() {} }, {})).toBe(false);
    expect(canShareFiles({ share() {}, canShare: () => true }, {})).toBe(true);
    expect(canShareFiles({ share() {}, canShare: () => { throw new Error('x'); } }, {})).toBe(false);
  });

  it('detects and uses image copy to the clipboard', async () => {
    class Item {
      constructor(data) {
        this.data = data;
      }
    }
    expect(canCopyImage(null, Item)).toBe(false);
    expect(canCopyImage({ clipboard: {} }, Item)).toBe(false);
    expect(canCopyImage({ clipboard: { write() {} } }, null)).toBe(false);
    const write = vi.fn(async () => {});
    const nav = { clipboard: { write } };
    expect(canCopyImage(nav, Item)).toBe(true);
    await copyImage(Promise.resolve(blob), nav, Item);
    const [[item]] = write.mock.calls[0];
    expect(Object.keys(item.data)).toEqual(['image/png']);
    expect(await item.data['image/png']).toBe(blob);
    await expect(copyImage(blob, {}, Item)).rejects.toThrow('Download PNG');
  });

  it('shares the PNG file when supported, and reports a cancel', async () => {
    const share = vi.fn(async () => {});
    const nav = { share, canShare: () => true };
    expect(await shareOrDownload(blob, 'card.png', nav)).toBe('shared');
    const [{ files }] = share.mock.calls[0];
    expect(files[0].name).toBe('card.png');
    expect(files[0].type).toBe('image/png');
    const cancel = { canShare: () => true, share: async () => { const e = new Error('cancel'); e.name = 'AbortError'; throw e; } };
    expect(await shareOrDownload(blob, 'card.png', cancel)).toBe('cancelled');
  });
});

describe('word of the year ideas', () => {
  it('gives distinct words from the list, stable per round', () => {
    const a = suggestWords(0, 5);
    expect(a).toHaveLength(5);
    expect(new Set(a).size).toBe(5);
    for (const w of a) expect(WORDS).toContain(w);
    expect(suggestWords(0, 5)).toEqual(a);
    expect(suggestWords(1, 5)).not.toEqual(a);
  });

  it('skips the word already chosen and caps the count', () => {
    for (let r = 0; r < 20; r++) expect(suggestWords(r, 8, ' brave ')).not.toContain('Brave');
    expect(suggestWords(0, 999)).toHaveLength(WORDS.length);
    expect(suggestWords(0, -1)).toEqual([]);
  });
});
