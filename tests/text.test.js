import { describe, it, expect } from 'vitest';
import { fitLine, fitLines, truncate, wrap, ELLIPSIS } from '../src/lib/fit.js';
import { parseNumber, displayValue, formatNumber, ease } from '../src/lib/countup.js';

// Fake monospace measure: each code point is 0.5em wide.
const measure = (text, size) => Array.from(text).length * size * 0.5;

describe('fitLine', () => {
  it('keeps the max size when the text fits', () => {
    expect(fitLine(measure, 'abc', 300, 100)).toEqual({ size: 100, text: 'abc', truncated: false });
  });

  it('shrinks to fit before truncating', () => {
    const r = fitLine(measure, 'abcdefghij', 300, 100, 20); // needs size <= 60
    expect(r.truncated).toBe(false);
    expect(r.size).toBeLessThanOrEqual(60);
    expect(r.size).toBeGreaterThan(50);
    expect(measure(r.text, r.size)).toBeLessThanOrEqual(300);
  });

  it('truncates with an ellipsis at the minimum size', () => {
    const long = 'The Extraordinarily Long Title Of A Book That Never Ends';
    const r = fitLine(measure, long, 200, 80, 20);
    expect(r.size).toBe(20);
    expect(r.truncated).toBe(true);
    expect(r.text.endsWith(ELLIPSIS)).toBe(true);
    expect(measure(r.text, 20)).toBeLessThanOrEqual(200);
  });

  it('handles emoji and accents by code point', () => {
    const t = truncate(measure, 'Café ☕☕☕☕☕☕☕☕', 50, 10);
    expect(measure(t, 10)).toBeLessThanOrEqual(50);
    expect(t.endsWith(ELLIPSIS)).toBe(true);
  });
});

describe('fitLines', () => {
  it('wraps words greedily', () => {
    expect(wrap(measure, 'one two three four', 50, 10)).toEqual(['one two', 'three four']);
  });

  it('fits into the allowed number of lines', () => {
    const r = fitLines(measure, 'Our first camping trip under the stars', 400, 2, 60, 20);
    expect(r.lines.length).toBeLessThanOrEqual(2);
    for (const l of r.lines) expect(measure(l, r.size)).toBeLessThanOrEqual(400);
    expect(r.truncated).toBe(false);
  });

  it('truncates the last line with an ellipsis when it cannot fit', () => {
    const r = fitLines(measure, 'word '.repeat(60), 100, 2, 40, 20);
    expect(r.truncated).toBe(true);
    expect(r.lines).toHaveLength(2);
    expect(r.lines[1].endsWith(ELLIPSIS)).toBe(true);
    for (const l of r.lines) expect(measure(l, r.size)).toBeLessThanOrEqual(100);
  });

  it('returns no lines for empty text', () => {
    expect(fitLines(measure, '   ', 100, 2, 40).lines).toEqual([]);
  });
});

describe('count-up', () => {
  it('parses plain numbers', () => {
    expect(parseNumber('13,870')).toEqual({ value: 13870, decimals: 0 });
    expect(parseNumber('13.1')).toEqual({ value: 13.1, decimals: 1 });
    expect(parseNumber('8:12 /mi')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });

  it('formats with grouping and fixed decimals', () => {
    expect(formatNumber(13870, 0)).toBe('13,870');
    expect(formatNumber(13.1, 1)).toBe('13.1');
  });

  it('animates from 0 to the final value', () => {
    expect(displayValue('13870', 0)).toBe('0');
    expect(displayValue('13870', 1)).toBe('13,870');
    expect(displayValue('13.1', 1)).toBe('13.1');
    const mid = Number(displayValue('1000', 0.5).replace(/,/g, ''));
    expect(mid).toBeGreaterThan(500); // ease-out runs ahead
    expect(mid).toBeLessThan(1000);
    expect(displayValue('A tiny café', 0.3)).toBe('A tiny café');
  });

  it('eases monotonically within [0, 1]', () => {
    expect(ease(-1)).toBe(0);
    expect(ease(2)).toBe(1);
    expect(ease(0.3)).toBeLessThan(ease(0.6));
  });
});
