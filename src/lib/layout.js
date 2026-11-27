// Card layout per output format: pure geometry (rects + font sizes), no drawing.
import { getFormat } from './formats.js';

/**
 * Lay `count` cells out in a grid inside `area`. Rows that don't fit at `minH` are dropped
 * (so the card never overflows); a short last row stretches to the full width.
 * @returns {{x:number,y:number,w:number,h:number}[]}
 */
export function gridCells(area, count, { cols, gap, minH, maxH, center = true }) {
  if (count <= 0 || area.h <= 0) return [];
  const c = Math.max(1, Math.min(cols, count));
  const maxRows = Math.max(0, Math.floor((area.h + gap) / (minH + gap)));
  if (maxRows === 0) return [];
  let n = count;
  let rows = Math.ceil(n / c);
  if (rows > maxRows) {
    rows = maxRows;
    n = rows * c;
  }
  const cellH = Math.min(maxH, (area.h - gap * (rows - 1)) / rows);
  const totalH = rows * cellH + gap * (rows - 1);
  const top = center ? area.y + (area.h - totalH) / 2 : area.y;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    const inRow = Math.min(c, n - r * c);
    const w = (area.w - gap * (inRow - 1)) / inRow;
    for (let k = 0; k < inRow; k++) {
      cells.push({ x: area.x + k * (w + gap), y: top + r * (cellH + gap), w, h: cellH });
    }
  }
  return cells;
}

const SIZES = {
  story: { year: 54, title: 76, heroNumber: 300, heroLabel: 54, cellNumber: 112, cellText: 52, cellLabel: 34, wordLabel: 32, word: 112, footer: 30 },
  square: { year: 44, title: 64, heroNumber: 230, heroLabel: 44, cellNumber: 86, cellText: 40, cellLabel: 28, wordLabel: 26, word: 58, footer: 26 },
  landscape: { year: 30, title: 46, heroNumber: 170, heroLabel: 32, cellNumber: 62, cellText: 30, cellLabel: 22, wordLabel: 20, word: 44, footer: 20 }
};

/**
 * @param {string} formatId
 * @param {{ hasPhoto?: boolean, hasWord?: boolean, count?: number }} opts  count = non-hero stats
 */
export function computeLayout(formatId, { hasPhoto = false, hasWord = false, count = 0 } = {}) {
  const f = getFormat(formatId);
  const W = f.width;
  const H = f.height;
  const sizes = SIZES[f.id];

  if (f.id === 'story') {
    const P = 84;
    const inner = W - 2 * P;
    const year = { x: P, y: 100, w: inner, h: 64 };
    const title = { x: P, y: 172, w: inner, h: 180 };
    let cursor = 372;
    let photo = null;
    if (hasPhoto) {
      photo = { x: (W - 340) / 2, y: cursor, w: 340, h: 340 };
      cursor += 380;
    }
    const heroH = hasPhoto ? 340 : 400;
    const hero = { x: P, y: cursor, w: inner, h: heroH };
    cursor += heroH + 36;
    const footer = { x: P, y: H - 118, w: inner, h: 52 };
    const word = hasWord ? { x: P, y: footer.y - 36 - 210, w: inner, h: 210 } : null;
    const bottom = (word ? word.y : footer.y) - 36;
    const area = { x: P, y: cursor, w: inner, h: bottom - cursor };
    const cells = gridCells(area, count, { cols: 2, gap: 28, minH: 150, maxH: 270 });
    return { format: f.id, width: W, height: H, align: 'center', titleLines: 2, year, title, photo, hero, cells, word, footer, sizes };
  }

  if (f.id === 'square') {
    const P = 72;
    const inner = W - 2 * P;
    const photoSize = 210;
    const photo = hasPhoto ? { x: W - P - photoSize, y: 64, w: photoSize, h: photoSize } : null;
    const headW = hasPhoto ? inner - photoSize - 28 : inner;
    const year = { x: P, y: 70, w: headW, h: 52 };
    const title = { x: P, y: 130, w: headW, h: 150 };
    const hero = { x: P, y: 296, w: inner, h: count > 3 ? 236 : 280 };
    const footer = { x: P, y: H - 88, w: inner, h: 44 };
    const word = hasWord ? { x: P, y: footer.y - 22 - 96, w: inner, h: 96 } : null;
    const top = hero.y + hero.h + 24;
    const bottom = (word ? word.y : footer.y) - 22;
    const area = { x: P, y: top, w: inner, h: bottom - top };
    const cols = count === 4 ? 2 : 3;
    const cells = gridCells(area, count, { cols, gap: 22, minH: 104, maxH: 230 });
    return { format: f.id, width: W, height: H, align: 'left', titleLines: 2, year, title, photo, hero, cells, word, footer, sizes };
  }

  // landscape
  const P = 56;
  const leftW = 520;
  const year = { x: P, y: 46, w: leftW, h: 36 };
  const title = { x: P, y: 88, w: leftW, h: 110 };
  const hero = { x: P, y: 206, w: leftW, h: 230 };
  const footer = { x: P, y: H - 48, w: W - 2 * P, h: 30 };
  const word = hasWord ? { x: P, y: footer.y - 14 - 82, w: leftW, h: 82 } : null;
  const rightX = P + leftW + 44;
  const rightW = W - P - rightX;
  const photoSize = 150;
  const photo = hasPhoto ? { x: W - P - photoSize, y: 46, w: photoSize, h: photoSize } : null;
  const top = hasPhoto ? photo.y + photoSize + 20 : 46;
  const area = { x: rightX, y: top, w: rightW, h: footer.y - 14 - top };
  const cells = gridCells(area, count, { cols: 2, gap: 18, minH: 100, maxH: 200 });
  return { format: f.id, width: W, height: H, align: 'left', titleLines: 2, year, title, photo, hero, cells, word, footer, sizes };
}
