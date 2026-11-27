import { useEffect, useRef } from 'react';
import { drawCard } from '../lib/render.js';
import { getFormat } from '../lib/formats.js';
import { ensureFonts } from '../lib/fonts.js';
import { COUNT_UP_MS } from '../lib/countup.js';
import { cardStats, cardTitle } from '../lib/templates.js';
import { useReducedMotion } from '../hooks.js';

/** Plain-text description of a card, for screen readers. */
export function describeCard(card) {
  const stats = cardStats(card)
    .map((s) => `${s.label}: ${s.value}`)
    .join('; ');
  const word = card.wordOfYear ? `; word of the year: ${card.wordOfYear}` : '';
  return `${card.year} in review. ${cardTitle(card)}. ${stats}${word}`;
}

/**
 * Live canvas rendering of a card. `scale` is the resolution relative to the export size.
 * When `animateKey` changes, numbers count up (skipped if `animate` is false).
 */
export default function CardCanvas({ card, photo = null, crop, scale = 0.5, animateKey = 0, animate: wantAnimate = true, className = '', label }) {
  const reducedMotion = useReducedMotion();
  const animate = wantAnimate && !reducedMotion;
  const ref = useRef(null);
  const latest = useRef({ card, photo, crop });
  const progress = useRef(animate ? 0 : 1);
  const raf = useRef(0);
  const f = getFormat(card.format);
  const w = Math.round(f.width * scale);
  const h = Math.round(f.height * scale);

  const draw = () => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { card: c, photo: p, crop: cr } = latest.current;
    drawCard(ctx, c, { scale, progress: progress.current, photo: p, crop: cr });
  };

  // Redraw on every change (at the current animation progress).
  useEffect(() => {
    latest.current = { card, photo, crop };
    let cancelled = false;
    ensureFonts().then(() => {
      if (!cancelled) draw();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, photo, crop, scale, w, h]);

  // Count-up animation.
  useEffect(() => {
    if (!animate) {
      progress.current = 1;
      draw();
      return undefined;
    }
    let start = 0;
    let stopped = false;
    progress.current = 0;
    const tick = (now) => {
      if (stopped) return;
      if (!start) start = now;
      progress.current = Math.min(1, (now - start) / COUNT_UP_MS);
      draw();
      if (progress.current < 1) raf.current = requestAnimationFrame(tick);
    };
    ensureFonts().then(() => {
      if (!stopped) raf.current = requestAnimationFrame(tick);
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(raf.current);
      progress.current = 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateKey, animate]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      className={`card-canvas ${className}`}
      style={{ aspectRatio: `${f.width} / ${f.height}` }}
      role="img"
      aria-label={label || describeCard(card)}
    />
  );
}
