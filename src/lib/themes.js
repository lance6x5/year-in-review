// Card themes. All art is original: canvas gradients, shapes and patterns only.
// Fonts are system font stacks plus two faces bundled with the app (Patrick Hand, Assistant);
// nothing is fetched from a font CDN. See src/lib/fonts.js.

export const FONT_STACKS = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
  mono: 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  rounded: '"Arial Rounded MT Bold", "Trebuchet MS", system-ui, -apple-system, "Segoe UI", sans-serif',
  hand: '"Patrick Hand", "Segoe Print", "Bradley Hand", cursive',
  ui: 'Assistant, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
};

/** Deterministic PRNG (mulberry32) so patterns are identical in preview and export. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function radial(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A strip of washi tape: a tilted band with torn (zigzag) ends, as polygon points. */
export function tapePath(cx, cy, len, thick, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const half = len / 2;
  const tooth = thick * 0.14;
  const teeth = 4;
  const pts = [[-half, -thick / 2], [half, -thick / 2]];
  for (let i = 1; i < teeth; i++) pts.push([half - (i % 2 ? tooth : 0), -thick / 2 + (thick * i) / teeth]);
  pts.push([half, thick / 2], [-half, thick / 2]);
  for (let i = teeth - 1; i > 0; i--) pts.push([-half + (i % 2 ? tooth : 0), -thick / 2 + (thick * i) / teeth]);
  return pts.map(([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos]);
}

function fillPoly(ctx, pts, color) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Washi tape with a lighter centre band, so it reads as translucent paper tape. */
export function drawTape(ctx, cx, cy, len, thick, angle, color, band) {
  fillPoly(ctx, tapePath(cx, cy, len, thick, angle), color);
  fillPoly(ctx, tapePath(cx, cy, len * 0.97, thick * 0.34, angle), band);
}

export const THEMES = [
  {
    id: 'scrapbook',
    name: 'Scrapbook',
    swatch: 'linear-gradient(135deg, #fbf4e4 0 60%, #d99c9a 60% 72%, #c9a274 72%)',
    fonts: { display: 'hand', body: 'ui' },
    // Patrick Hand has a single weight: draw it at 400 instead of a synthesised bold.
    weights: { display: 400 },
    photo: 'polaroid',
    colors: {
      text: '#2e2318',
      muted: '#5f4a35',
      accent: '#8f3543',
      number: '#8f3543',
      panel: '#f3e6cc',
      panelStroke: 'rgba(110,80,45,0.35)',
      footer: '#5f4a35',
      footerBg: 'rgba(251,244,228,0.96)'
    },
    drawBackground(ctx, w, h) {
      const min = Math.min(w, h);
      // kraft board with fibres
      ctx.fillStyle = '#c9a274';
      ctx.fillRect(0, 0, w, h);
      const rand = seeded(1231);
      for (let i = 0; i < 1100; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(92,60,28,0.10)' : 'rgba(255,238,206,0.14)';
        const s = rand() * 3 + 1;
        ctx.fillRect(rand() * w, rand() * h, s * 2.2, s * 0.7);
      }
      // the cream page, lifted off the board by a soft shadow
      const m = min * 0.035;
      ctx.save();
      ctx.shadowColor = 'rgba(60,38,16,0.35)';
      ctx.shadowBlur = min * 0.025;
      ctx.shadowOffsetY = min * 0.008;
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(m, m, w - 2 * m, h - 2 * m);
      ctx.restore();
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = 'rgba(150,110,60,0.05)';
        const s = rand() * 3 + 1;
        ctx.fillRect(m + rand() * (w - 2 * m), m + rand() * (h - 2 * m), s, s);
      }
      // photo corners on the two top corners of the page
      const c = min * 0.04;
      ctx.fillStyle = '#4a3828';
      for (const [x, dir] of [[m, 1], [w - m, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, m);
        ctx.lineTo(x + dir * c, m);
        ctx.lineTo(x, m + c);
        ctx.closePath();
        ctx.fill();
      }
      // washi tape: dusty rose across the top edge, sage over the bottom-right corner
      drawTape(ctx, w / 2, m, min * 0.2, min * 0.032, -0.03, 'rgba(214,150,150,0.82)', 'rgba(240,196,190,0.55)');
      drawTape(ctx, w - m, h - m, min * 0.12, min * 0.028, -0.7, 'rgba(160,184,142,0.85)', 'rgba(200,218,186,0.55)');
    }
  },
  {
    id: 'aurora',
    name: 'Bold Gradient',
    swatch: 'linear-gradient(135deg, #4c1d95, #be185d 55%, #f59e0b)',
    fonts: { display: 'sans', body: 'sans' },
    colors: {
      text: '#ffffff',
      muted: 'rgba(255,255,255,0.82)',
      accent: '#fde68a',
      number: '#ffffff',
      panel: 'rgba(255,255,255,0.13)',
      panelStroke: 'rgba(255,255,255,0.22)'
    },
    drawBackground(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#3b0f7a');
      g.addColorStop(0.55, '#b0185a');
      g.addColorStop(1, '#e8890b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const m = Math.max(w, h);
      radial(ctx, w * 0.85, h * 0.12, m * 0.45, 'rgba(255,214,102,0.35)');
      radial(ctx, w * 0.1, h * 0.9, m * 0.5, 'rgba(91,33,182,0.55)');
    }
  },
  {
    id: 'mono',
    name: 'Minimal Mono',
    swatch: 'linear-gradient(135deg, #f6f6f3, #dcdcd6)',
    fonts: { display: 'sans', body: 'sans' },
    colors: {
      text: '#111111',
      muted: '#4a4a4a',
      accent: '#111111',
      number: '#111111',
      panel: 'rgba(0,0,0,0)',
      panelStroke: '#111111'
    },
    drawBackground(ctx, w, h) {
      ctx.fillStyle = '#f6f6f3';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      const gap = Math.round(Math.min(w, h) / 18);
      ctx.beginPath();
      for (let x = gap; x < w; x += gap) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = gap; y < h; y += gap) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }
  },
  {
    id: 'retro',
    name: 'Retro Sunset',
    swatch: 'linear-gradient(180deg, #fff1d6 45%, #f97316 45%, #f97316 60%, #ef4444 60%, #ef4444 75%, #a21caf 75%)',
    fonts: { display: 'rounded', body: 'rounded' },
    colors: {
      text: '#3b1405',
      muted: '#6b2f12',
      accent: '#c2410c',
      number: '#9a1b4f',
      panel: 'rgba(255,255,255,0.55)',
      panelStroke: 'rgba(154,27,79,0.35)',
      footer: '#6b2f12',
      footerBg: 'rgba(255,241,214,0.92)'
    },
    drawBackground(ctx, w, h) {
      ctx.fillStyle = '#fff1d6';
      ctx.fillRect(0, 0, w, h);
      // sunburst rays from the bottom centre
      const cx = w / 2;
      const cy = h * 1.02;
      const r = Math.hypot(w, h);
      ctx.fillStyle = 'rgba(249,115,22,0.10)';
      for (let i = 0; i < 18; i += 2) {
        const a0 = Math.PI + (i * Math.PI) / 18;
        const a1 = Math.PI + ((i + 1) * Math.PI) / 18;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.closePath();
        ctx.fill();
      }
      // striped retro sun
      const sr = Math.min(w, h) * 0.32;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, h - sr * 0.15, sr, 0, Math.PI * 2);
      ctx.clip();
      const sg = ctx.createLinearGradient(0, h - sr * 1.15, 0, h);
      sg.addColorStop(0, '#facc15');
      sg.addColorStop(1, '#ef4444');
      ctx.fillStyle = sg;
      ctx.fillRect(cx - sr, h - sr * 1.15, sr * 2, sr * 2);
      ctx.fillStyle = '#fff1d6';
      for (let i = 0; i < 5; i++) {
        const y = h - sr * 0.75 + i * sr * 0.2;
        ctx.fillRect(cx - sr, y, sr * 2, sr * (0.03 + i * 0.015));
      }
      ctx.restore();
      // bottom stripes
      const bands = ['#f97316', '#ef4444', '#a21caf'];
      const bh = h * 0.018;
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, h - bh * (3 - i) - bh * 0.4 * (3 - i), w, bh);
      });
    }
  },
  {
    id: 'neon',
    name: 'Neon Grid',
    swatch: 'linear-gradient(180deg, #0b0620 55%, #3b0764), repeating-linear-gradient(90deg, #22d3ee 0 2px, transparent 2px 18px)',
    fonts: { display: 'sans', body: 'mono' },
    glow: true,
    colors: {
      text: '#e0f7ff',
      muted: '#a5c8dc',
      accent: '#22d3ee',
      number: '#f9a8d4',
      panel: 'rgba(34,211,238,0.07)',
      panelStroke: 'rgba(34,211,238,0.55)'
    },
    drawBackground(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#07041a');
      g.addColorStop(0.6, '#140a3a');
      g.addColorStop(1, '#3b0764');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // perspective floor grid
      const horizon = h * 0.7;
      ctx.strokeStyle = 'rgba(236,72,153,0.45)';
      ctx.lineWidth = Math.max(1, w / 540);
      ctx.beginPath();
      for (let i = -12; i <= 12; i++) {
        ctx.moveTo(w / 2 + i * (w / 24), horizon);
        ctx.lineTo(w / 2 + i * (w / 4), h);
      }
      for (let k = 1; k <= 10; k++) {
        const y = horizon + (h - horizon) * (k / 10) ** 1.8;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      radial(ctx, w / 2, horizon, w * 0.6, 'rgba(34,211,238,0.18)');
      // stars
      const rand = seeded(2026);
      ctx.fillStyle = 'rgba(224,247,255,0.7)';
      for (let i = 0; i < 70; i++) {
        const s = rand() * 2.5 + 0.8;
        ctx.fillRect(rand() * w, rand() * horizon * 0.95, s, s);
      }
    }
  },
  {
    id: 'paper',
    name: 'Warm Paper',
    swatch: 'linear-gradient(135deg, #f5e9d4, #e7d3b0)',
    fonts: { display: 'serif', body: 'serif' },
    colors: {
      text: '#33220f',
      muted: '#5c4426',
      accent: '#a3470f',
      number: '#7c2d12',
      panel: 'rgba(255,250,240,0.6)',
      panelStroke: 'rgba(124,45,18,0.25)'
    },
    drawBackground(ctx, w, h) {
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(0, 0, w, h);
      // paper fibres
      const rand = seeded(1208);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(120,80,30,0.05)' : 'rgba(255,255,255,0.18)';
        const s = rand() * 3 + 1;
        ctx.fillRect(rand() * w, rand() * h, s, s);
      }
      // double rule border
      const m = Math.min(w, h) * 0.035;
      ctx.strokeStyle = 'rgba(124,45,18,0.45)';
      ctx.lineWidth = Math.max(2, w / 360);
      ctx.strokeRect(m, m, w - 2 * m, h - 2 * m);
      ctx.lineWidth = Math.max(1, w / 900);
      ctx.strokeRect(m * 1.4, m * 1.4, w - 2.8 * m, h - 2.8 * m);
    }
  },
  {
    id: 'winter',
    name: 'Festive Winter',
    swatch: 'linear-gradient(160deg, #0b2545, #134e4a)',
    fonts: { display: 'sans', body: 'sans' },
    colors: {
      text: '#f8fafc',
      muted: '#cfe3ee',
      accent: '#fca5a5',
      number: '#ffffff',
      panel: 'rgba(255,255,255,0.10)',
      panelStroke: 'rgba(187,247,208,0.35)'
    },
    drawBackground(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, w * 0.4, h);
      g.addColorStop(0, '#0b2545');
      g.addColorStop(1, '#0f4c47');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // snowy hills
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.3, h * 0.86, w * 0.62, h * 0.95);
      ctx.quadraticCurveTo(w * 0.85, h * 0.88, w, h * 0.92);
      ctx.lineTo(w, h);
      ctx.fill();
      // snowflakes: small six-armed stars and dots
      const rand = seeded(1225);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      const unit = Math.min(w, h) / 1080;
      for (let i = 0; i < 46; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = (rand() * 14 + 6) * unit;
        if (rand() > 0.55) {
          ctx.lineWidth = Math.max(1, 2.2 * unit);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          }
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, r * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  },
  {
    id: 'tide',
    name: 'Tidepool',
    swatch: 'linear-gradient(180deg, #ecfeff, #67e8f9 60%, #0e7490)',
    fonts: { display: 'sans', body: 'sans' },
    colors: {
      text: '#083344',
      muted: '#155e75',
      accent: '#0e7490',
      number: '#0c4a6e',
      panel: 'rgba(255,255,255,0.6)',
      panelStroke: 'rgba(14,116,144,0.3)',
      footer: '#0c4a6e',
      footerBg: 'rgba(240,253,255,0.9)'
    },
    drawBackground(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#f0fdff');
      g.addColorStop(1, '#bdf0f7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const waves = [
        ['rgba(103,232,249,0.45)', 0.8],
        ['rgba(34,184,207,0.45)', 0.86],
        ['rgba(14,116,144,0.55)', 0.92]
      ];
      waves.forEach(([color, base], i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += w / 60) {
          const y = h * base + Math.sin((x / w) * Math.PI * (3 + i) + i) * h * 0.015;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.fill();
      });
    }
  }
];

export const DEFAULT_THEME = 'scrapbook';

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function fontFamily(theme, role) {
  return FONT_STACKS[theme.fonts[role]] || FONT_STACKS.sans;
}

/** The weight to draw a role in: a theme may pin one (for single-weight faces). */
export function fontWeight(theme, role, wanted) {
  return theme.weights?.[role] ?? wanted;
}
