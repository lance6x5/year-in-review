import { describe, it, expect } from 'vitest';
import { TEMPLATES, newCard, cardStats, splitHero, cardTitle, fieldLabel, getTemplate, isNumeric } from '../src/lib/templates.js';
import { THEMES } from '../src/lib/themes.js';
import { FORMATS } from '../src/lib/formats.js';
import { computeLayout, gridCells } from '../src/lib/layout.js';
import { drawCard, MADE_WITH, cardFileName, slug } from '../src/lib/render.js';
import { coverCrop, fitWithin } from '../src/lib/photo.js';

/** A recording fake 2D context: enough of the canvas API for drawCard. */
function fakeCtx() {
  const texts = [];
  const state = { font: '10px sans-serif' };
  const noop = () => {};
  const gradient = () => ({ addColorStop: noop });
  const ctx = {
    texts,
    get font() {
      return state.font;
    },
    set font(v) {
      state.font = v;
    },
    measureText(t) {
      const size = Number(/(\d+(?:\.\d+)?)px/.exec(state.font)?.[1] || 10);
      return { width: Array.from(t).length * size * 0.55 };
    },
    fillText(t, x, y) {
      texts.push({ t, x, y, font: state.font });
    },
    createLinearGradient: gradient,
    createRadialGradient: gradient
  };
  for (const m of ['save', 'restore', 'setTransform', 'clearRect', 'fillRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'translate', 'scale', 'drawImage']) {
    ctx[m] = noop;
  }
  return ctx;
}

const within = (r, W, H) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 0.5 && r.y + r.h <= H + 0.5;
const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('templates', () => {
  it('has every required category with example values', () => {
    expect(TEMPLATES.map((t) => t.id)).toEqual(['fitness', 'reading', 'travel', 'family', 'career', 'hobby', 'custom']);
    for (const t of TEMPLATES) {
      const stats = cardStats(newCard(t.id));
      expect(stats.length).toBeGreaterThan(2);
      for (const s of stats) expect(s.icon).toBeTruthy();
    }
  });

  it('picks the first number as the hero', () => {
    const { hero, rest } = splitHero(cardStats(newCard('reading')));
    expect(hero.key).toBe('books');
    expect(rest.map((s) => s.key)).toEqual(['pages', 'favorite', 'genres', 'longestBook']);
  });

  it('skips empty fields and limits custom stats to 6', () => {
    const card = newCard('reading');
    card.values.genres = '  ';
    expect(cardStats(card).some((s) => s.key === 'genres')).toBe(false);
    const custom = newCard('custom', { custom: Array.from({ length: 9 }, (_, i) => ({ label: `L${i}`, value: String(i + 1) })) });
    expect(cardStats(custom)).toHaveLength(6);
  });

  it('resolves unit labels and titles', () => {
    const f = getTemplate('fitness').fields.find((x) => x.key === 'distance');
    expect(fieldLabel(f, { unit: 'km' })).toBe('Kilometers run or walked');
    expect(cardTitle(newCard('reading', { name: 'Sam' }))).toBe('Sam’s year in books');
    expect(cardTitle(newCard('reading', { name: 'Chris' }))).toBe('Chris’ year in books');
    expect(cardTitle(newCard('reading', { name: '' }))).toBe('My year in books');
    expect(isNumeric('13,870')).toBe(true);
    expect(isNumeric('8:12')).toBe(false);
  });

  it('has at least 6 themes and the 3 output formats', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(6);
    expect(FORMATS.map((f) => [f.width, f.height])).toEqual([
      [1080, 1920],
      [1080, 1080],
      [1200, 627]
    ]);
  });
});

describe('layout', () => {
  it('keeps every block inside the canvas without overlaps', () => {
    for (const f of FORMATS) {
      for (const hasPhoto of [false, true]) {
        for (const hasWord of [false, true]) {
          for (const count of [0, 1, 3, 4, 5, 6]) {
            const L = computeLayout(f.id, { hasPhoto, hasWord, count });
            const blocks = [L.year, L.title, L.hero, L.footer, ...L.cells, L.photo, L.word].filter(Boolean);
            for (const b of blocks) expect(within(b, f.width, f.height)).toBe(true);
            const named = [L.title, L.hero, L.footer, L.word, L.photo].filter(Boolean);
            for (const c of L.cells) for (const n of named) expect(overlaps(c, n)).toBe(false);
            expect(L.cells.length).toBeLessThanOrEqual(count);
          }
        }
      }
    }
  });

  it('shows at least 3 extra stats on story and square without a photo', () => {
    expect(computeLayout('story', { count: 5 }).cells).toHaveLength(5);
    expect(computeLayout('square', { count: 4, hasWord: true }).cells.length).toBeGreaterThanOrEqual(3);
  });

  it('stretches a short last row to the full width', () => {
    const cells = gridCells({ x: 0, y: 0, w: 100, h: 400 }, 3, { cols: 2, gap: 10, minH: 50, maxH: 100 });
    expect(cells).toHaveLength(3);
    expect(cells[2].w).toBe(100);
  });
});

describe('drawCard', () => {
  it('draws every template x theme x format without throwing, text within the canvas', () => {
    for (const t of TEMPLATES) {
      for (const th of THEMES) {
        for (const f of FORMATS) {
          const ctx = fakeCtx();
          const card = newCard(t.id, { theme: th.id, format: f.id, wordOfYear: 'Brave' });
          drawCard(ctx, card, { photo: { width: 800, height: 600 } });
          expect(ctx.texts.length).toBeGreaterThan(3);
          for (const { t: text, x } of ctx.texts) {
            expect(typeof text).toBe('string');
            expect(x).toBeGreaterThanOrEqual(0);
            expect(x).toBeLessThanOrEqual(f.width);
          }
        }
      }
    }
  });

  it('includes the "Made with" footer by default and omits it when toggled off', () => {
    const on = fakeCtx();
    drawCard(on, newCard('travel'));
    expect(on.texts.some((x) => x.t === MADE_WITH)).toBe(true);
    expect(MADE_WITH).toBe('Made with Yearglow · lance6x5.github.io/year-in-review');
    const off = fakeCtx();
    drawCard(off, newCard('travel', { madeWith: false }));
    expect(off.texts.some((x) => x.t.includes('Made with'))).toBe(false);
  });

  it('never lets a very long value overflow (shrinks, then ellipsis)', () => {
    const ctx = fakeCtx();
    const card = newCard('reading', { format: 'square' });
    card.values.favorite = 'An Unbelievably Long Book Title '.repeat(4);
    drawCard(ctx, card);
    const drawn = ctx.texts.filter((x) => x.t.startsWith('An Unbelievably') || x.t.includes('…'));
    expect(drawn.length).toBeGreaterThan(0);
    expect(ctx.texts.some((x) => x.t.endsWith('…'))).toBe(true);
  });

  it('shows the final numbers when progress = 1 and zero at progress = 0', () => {
    const done = fakeCtx();
    drawCard(done, newCard('reading'), { progress: 1 });
    expect(done.texts.some((x) => x.t === '13,870')).toBe(true);
    const start = fakeCtx();
    drawCard(start, newCard('reading'), { progress: 0 });
    expect(start.texts.some((x) => x.t === '13,870')).toBe(false);
  });

  it('draws the scrapbook look: handwritten numbers and a polaroid photo', () => {
    expect(newCard('reading').theme).toBe('scrapbook');
    const ctx = fakeCtx();
    const images = [];
    ctx.drawImage = (...args) => images.push(args);
    drawCard(ctx, newCard('reading', { format: 'square' }), { photo: { width: 800, height: 600 } });
    const hero = ctx.texts.find((x) => x.t === '42');
    expect(hero.font).toMatch(/^400 \d+px "Patrick Hand"/);
    expect(images).toHaveLength(1);
    const [, , , , , , , dw, dh] = images[0];
    expect(dh).toBeLessThan(dw); // the print sits in a frame with a deep bottom margin
  });

  it('builds file names without personal data', () => {
    const name = cardFileName(newCard('reading', { name: 'Jordan Q. Public' }), 'square');
    expect(name).toBe('yearglow-2026-reading-square.png');
    expect(slug(' Hello, Wörld! ')).toBe('hello-world');
  });
});

describe('photo crop', () => {
  it('covers the box and stays inside the image', () => {
    const c = coverCrop(4000, 3000, 300, 300, { zoom: 1, x: 0, y: 0 });
    expect(c.sw).toBe(3000);
    expect(c.sh).toBe(3000);
    expect(c.sx).toBe(500);
    expect(c.sy).toBe(0);
  });

  it('zooms and pans within bounds', () => {
    const z = coverCrop(1000, 1000, 100, 100, { zoom: 2, x: 1, y: -1 });
    expect(z.sw).toBe(500);
    expect(z.sx).toBe(500);
    expect(z.sy).toBe(0);
    const clamped = coverCrop(1000, 1000, 100, 100, { zoom: 99, x: 5, y: 5 });
    expect(clamped.sx + clamped.sw).toBeLessThanOrEqual(1000);
    expect(clamped.sy + clamped.sh).toBeLessThanOrEqual(1000);
  });

  it('downscales big photos', () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});
