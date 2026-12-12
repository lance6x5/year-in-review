// Draws a card onto a 2D canvas context at full resolution (no DOM screenshots).
// Everything is drawn from card text fields + an optional local photo; nothing is sent anywhere.
import { getFormat } from './formats.js';
import { getTheme, fontFamily, fontWeight, drawTape } from './themes.js';
import { cardStats, cardTitle, splitHero } from './templates.js';
import { computeLayout } from './layout.js';
import { fitLine, fitLines } from './fit.js';
import { displayValue } from './countup.js';
import { coverCrop, DEFAULT_CROP } from './photo.js';
import { iconPath } from './icons.js';

export const MADE_WITH = 'Made with Yearglow · lance6x5.github.io/year-in-review';

const LINE = 1.12;

function font(theme, role, weight) {
  const family = fontFamily(theme, role);
  const w = fontWeight(theme, role, weight);
  return (size) => `${w} ${Math.max(1, Math.round(size))}px ${family}`;
}

function measurer(ctx, fontFn) {
  return (text, size) => {
    ctx.font = fontFn(size);
    return ctx.measureText(text).width;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawIcon(ctx, name, x, y, size, color) {
  if (typeof Path2D === 'undefined') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(iconPath(name)));
  ctx.restore();
}

function anchorX(rect, align) {
  return align === 'center' ? rect.x + rect.w / 2 : rect.x;
}

/** Draw fitted (wrapped) lines; returns the y below the last line. */
function drawLines(ctx, fontFn, fitted, rect, align, color) {
  ctx.font = fontFn(fitted.size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  let y = rect.y;
  for (const line of fitted.lines) {
    ctx.fillText(line, anchorX(rect, align), y);
    y += fitted.size * LINE;
  }
  return y;
}

function withGlow(ctx, theme, color, blur, fn) {
  ctx.save();
  if (theme.glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }
  fn();
  ctx.restore();
}

function drawHero(ctx, theme, L, hero, progress) {
  const r = L.hero;
  const s = L.sizes;
  const labelFont = font(theme, 'body', 600);
  const labelSize = s.heroLabel;
  if (hero.kind === 'number') {
    const numFont = font(theme, 'display', 900);
    const finalText = displayValue(hero.value, 1);
    const maxNum = Math.min(s.heroNumber, (r.h - labelSize * 1.6) / 0.95);
    const fit = fitLine(measurer(ctx, numFont), finalText, r.w, maxNum, Math.round(maxNum * 0.3));
    const text = fit.truncated ? fit.text : displayValue(hero.value, progress);
    const numTop = r.y + Math.max(0, (r.h - (fit.size * 0.95 + labelSize * 1.5)) / 2);
    withGlow(ctx, theme, theme.colors.number, fit.size * 0.18, () => {
      ctx.font = numFont(fit.size);
      ctx.fillStyle = theme.colors.number;
      ctx.textAlign = L.align;
      ctx.textBaseline = 'top';
      ctx.fillText(text, anchorX(r, L.align), numTop);
    });
    const lab = fitLine(measurer(ctx, labelFont), hero.label, r.w, labelSize, Math.round(labelSize * 0.6));
    ctx.font = labelFont(lab.size);
    ctx.fillStyle = theme.colors.muted;
    ctx.fillText(lab.text, anchorX(r, L.align), numTop + fit.size * 0.98 + labelSize * 0.25);
    return;
  }
  // text hero (e.g. a custom card with no numbers)
  const textFont = font(theme, 'display', 800);
  const max = Math.round(s.heroNumber * 0.42);
  const fitted = fitLines(measurer(ctx, textFont), hero.value, r.w, 2, max, Math.round(max * 0.45));
  const y = drawLines(ctx, textFont, fitted, r, L.align, theme.colors.number);
  const lab = fitLine(measurer(ctx, labelFont), hero.label, r.w, labelSize, Math.round(labelSize * 0.6));
  ctx.font = labelFont(lab.size);
  ctx.fillStyle = theme.colors.muted;
  ctx.fillText(lab.text, anchorX(r, L.align), y + labelSize * 0.3);
}

function drawCell(ctx, theme, L, cell, stat, progress) {
  const s = L.sizes;
  const pad = Math.max(14, Math.round(Math.min(cell.w, cell.h) * 0.12));
  const radius = Math.round(Math.min(cell.w, cell.h) * 0.14);
  roundRect(ctx, cell.x, cell.y, cell.w, cell.h, radius);
  ctx.fillStyle = theme.colors.panel;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, L.width / 540);
  ctx.strokeStyle = theme.colors.panelStroke;
  ctx.stroke();

  const innerW = cell.w - 2 * pad;
  const labelSize = Math.min(s.cellLabel, cell.h * 0.2);
  const iconSize = Math.round(labelSize * 1.15);
  drawIcon(ctx, stat.icon, cell.x + pad, cell.y + pad - iconSize * 0.05, iconSize, theme.colors.accent);

  const labelFont = font(theme, 'body', 600);
  const lab = fitLine(measurer(ctx, labelFont), stat.label, innerW - iconSize - labelSize * 0.4, labelSize, Math.round(labelSize * 0.7));
  ctx.font = labelFont(lab.size);
  ctx.fillStyle = theme.colors.muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(lab.text, cell.x + pad + iconSize + labelSize * 0.4, cell.y + pad + iconSize / 2);

  const valueTop = cell.y + pad + iconSize + labelSize * 0.45;
  const valueH = cell.y + cell.h - pad - valueTop;
  const valueRect = { x: cell.x + pad, y: valueTop, w: innerW, h: valueH };
  if (stat.kind === 'number') {
    const numFont = font(theme, 'display', 900);
    const max = Math.min(s.cellNumber, valueH / 0.95);
    const fit = fitLine(measurer(ctx, numFont), displayValue(stat.value, 1), innerW, max, Math.round(max * 0.35));
    const text = fit.truncated ? fit.text : displayValue(stat.value, progress);
    withGlow(ctx, theme, theme.colors.number, fit.size * 0.2, () => {
      ctx.font = numFont(fit.size);
      ctx.fillStyle = theme.colors.number;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(text, valueRect.x, valueRect.y + Math.max(0, (valueH - fit.size * 0.95) / 2));
    });
  } else {
    const textFont = font(theme, 'display', 700);
    const max = Math.min(s.cellText, valueH / (2 * LINE));
    const lines = valueH >= max * LINE * 2 ? 2 : 1;
    const fitted = fitLines(measurer(ctx, textFont), stat.value, innerW, lines, Math.max(8, max), Math.max(8, Math.round(max * 0.6)));
    const blockH = fitted.lines.length * fitted.size * LINE;
    drawLines(ctx, textFont, fitted, { ...valueRect, y: valueRect.y + Math.max(0, (valueH - blockH) / 2) }, 'left', theme.colors.text);
  }
}

function drawWord(ctx, theme, L, word) {
  const r = L.word;
  const s = L.sizes;
  const labelFont = font(theme, 'body', 700);
  ctx.font = labelFont(s.wordLabel);
  ctx.fillStyle = theme.colors.accent;
  ctx.textAlign = L.align;
  ctx.textBaseline = 'top';
  ctx.fillText('WORD OF THE YEAR', anchorX(r, L.align), r.y);
  const wordFont = font(theme, 'display', 900);
  const max = Math.min(s.word, (r.h - s.wordLabel * 1.4) / 1.0);
  const fit = fitLine(measurer(ctx, wordFont), word, r.w, max, Math.round(max * 0.4));
  withGlow(ctx, theme, theme.colors.accent, fit.size * 0.2, () => {
    ctx.font = wordFont(fit.size);
    ctx.fillStyle = theme.colors.text;
    ctx.textAlign = L.align;
    ctx.textBaseline = 'top';
    ctx.fillText(fit.text, anchorX(r, L.align), r.y + s.wordLabel * 1.4);
  });
}

/** Scrapbook photo: a polaroid print (wide bottom margin) held on by a strip of tape. */
function drawPolaroid(ctx, rect, photo, crop) {
  const pad = rect.w * 0.06;
  const img = { x: rect.x + pad, y: rect.y + pad, w: rect.w - 2 * pad, h: rect.h - pad - rect.w * 0.2 };
  ctx.save();
  ctx.shadowColor = 'rgba(50,30,12,0.35)';
  ctx.shadowBlur = rect.w * 0.05;
  ctx.shadowOffsetY = rect.w * 0.015;
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, img.w, img.h, crop || DEFAULT_CROP);
  ctx.drawImage(photo, sx, sy, sw, sh, img.x, img.y, img.w, img.h);
  drawTape(ctx, rect.x + rect.w / 2, rect.y, rect.w * 0.42, rect.w * 0.09, 0.05, 'rgba(222,182,84,0.85)', 'rgba(243,214,140,0.5)');
}

function drawPhoto(ctx, theme, rect, photo, crop) {
  if (theme.photo === 'polaroid') {
    drawPolaroid(ctx, rect, photo, crop);
    return;
  }
  const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, rect.w, rect.h, crop || DEFAULT_CROP);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const radius = rect.w / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(photo, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(4, rect.w * 0.03);
  ctx.strokeStyle = theme.colors.accent;
  ctx.stroke();
}

function drawFooter(ctx, theme, L) {
  const r = L.footer;
  const f = font(theme, 'body', 600);
  const fit = fitLine(measurer(ctx, f), MADE_WITH, r.w, L.sizes.footer, Math.round(L.sizes.footer * 0.6));
  const align = L.format === 'landscape' ? 'center' : L.align;
  const x = align === 'center' ? r.x + r.w / 2 : r.x;
  const cy = r.y + r.h / 2;
  if (theme.colors.footerBg) {
    ctx.font = f(fit.size);
    const tw = ctx.measureText(fit.text).width;
    const padX = fit.size * 0.7;
    const bx = align === 'center' ? x - tw / 2 - padX : x - padX;
    roundRect(ctx, bx, cy - fit.size * 0.85, tw + 2 * padX, fit.size * 1.7, fit.size * 0.85);
    ctx.fillStyle = theme.colors.footerBg;
    ctx.fill();
  }
  ctx.font = f(fit.size);
  ctx.fillStyle = theme.colors.footer || theme.colors.muted;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(fit.text, x, cy);
}

/**
 * Draw a card.
 * @param {CanvasRenderingContext2D} ctx  canvas sized format.width*scale x format.height*scale
 * @param {object} card  see templates.newCard()
 * @param {{ scale?: number, progress?: number, photo?: CanvasImageSource & {width:number,height:number} | null, crop?: object }} [opts]
 */
export function drawCard(ctx, card, { scale = 1, progress = 1, photo = null, crop = DEFAULT_CROP } = {}) {
  const format = getFormat(card.format);
  const theme = getTheme(card.theme);
  const W = format.width;
  const H = format.height;
  const word = String(card.wordOfYear || '').trim();
  const { hero, rest } = splitHero(cardStats(card));
  const L = computeLayout(format.id, { hasPhoto: !!photo, hasWord: !!word, count: rest.length });

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  theme.drawBackground(ctx, W, H);

  // Year line
  const yearFont = font(theme, 'body', 800);
  const yearText = `${card.year} IN REVIEW`;
  const yr = fitLine(measurer(ctx, yearFont), yearText, L.year.w, L.sizes.year, Math.round(L.sizes.year * 0.6));
  ctx.font = yearFont(yr.size);
  ctx.fillStyle = theme.colors.accent;
  ctx.textAlign = L.align;
  ctx.textBaseline = 'top';
  ctx.fillText(yr.text, anchorX(L.year, L.align), L.year.y);

  // Title (name + category), up to two lines
  const titleFont = font(theme, 'display', 800);
  const maxTitle = Math.min(L.sizes.title, L.title.h / (L.titleLines * LINE));
  const titleFit = fitLines(measurer(ctx, titleFont), cardTitle(card), L.title.w, L.titleLines, maxTitle, Math.round(maxTitle * 0.55));
  drawLines(ctx, titleFont, titleFit, L.title, L.align, theme.colors.text);

  if (photo && L.photo) drawPhoto(ctx, theme, L.photo, photo, crop);
  if (hero) drawHero(ctx, theme, L, hero, progress);
  L.cells.forEach((cell, i) => drawCell(ctx, theme, L, cell, rest[i], progress));
  if (word && L.word) drawWord(ctx, theme, L, word);
  if (card.madeWith !== false) drawFooter(ctx, theme, L);

  ctx.restore();
  return L;
}

/** File-name-safe slug. */
export function slug(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function cardFileName(card, formatId = card.format, ext = 'png') {
  return `yearglow-${card.year}-${slug(card.template)}-${slug(formatId)}.${ext}`;
}
