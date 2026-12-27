import { randInt } from './rng.js';

// Ziglo's original shard shapes (mixing 3-block triominoes, 4-block shards, & specialty shapes)
export const ZIGLO_SHARDS = [
  [[1, 1, 1]],                   // 3-bar (Triomino)
  [[1, 0], [1, 1]],              // 3-corner (Triomino)
  [[1, 1, 1, 1]],                // 4-beam
  [[1, 1], [1, 1]],              // 2x2 core
  [[0, 1, 0], [1, 1, 1]],        // T-prism
  [[1, 0, 0], [1, 1, 1]],        // L-hook
  [[0, 0, 1], [1, 1, 1]],        // J-hook
  [[0, 1, 1], [1, 1, 0]],        // S-zig
  [[1, 1, 0], [0, 1, 1]]         // Z-zag
];

export function cloneMatrix(mat) {
  return mat.map((row) => [...row]);
}

export function rotateCW(mat) {
  const h = mat.length;
  const w = mat[0].length;
  const out = Array.from({ length: w }, () => Array(h).fill(0));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[c][h - 1 - r] = mat[r][c];
    }
  }
  return out;
}

export function pickRandomShard() {
  return cloneMatrix(ZIGLO_SHARDS[randInt(ZIGLO_SHARDS.length)]);
}

export function getActiveTheme() {
  return document.documentElement.dataset.theme || 'neon';
}

export function getBoardBg(defaultDark = '#070b16') {
  const t = getActiveTheme();
  if (t === 'toypop') return '#fffbf2';
  if (t === 'minimal') return '#f8f5ef';
  if (t === 'arcane') return '#110d17';
  return defaultDark;
}

export function getGridLineColor() {
  const t = getActiveTheme();
  if (t === 'toypop' || t === 'minimal') return 'rgba(15, 23, 42, 0.08)';
  if (t === 'arcane') return 'rgba(250, 204, 21, 0.08)';
  return 'rgba(255, 255, 255, 0.05)';
}

// Theme-aware shard renderer supporting all 4 Ziglo visual themes!
export function drawShardCell(ctx, x, y, size, color, symbol = '', glow = null) {
  ctx.save();
  const theme = getActiveTheme();
  const pad = theme === 'toypop' ? 1.8 : theme === 'minimal' ? 2.0 : 1.5;
  const w = size - pad * 2;
  const r = theme === 'minimal' ? 2 : Math.min(theme === 'toypop' ? 7 : 5, size * (theme === 'toypop' ? 0.3 : 0.22));

  if ((theme === 'neon' || theme === 'arcane') && glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, w, w, r);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (theme === 'toypop') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad + w - Math.max(4, w * 0.2), w, Math.max(4, w * 0.2), r);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.roundRect(x + pad + 3, y + pad + 2, w - 6, Math.max(4, w * 0.25), 4);
    ctx.fill();
  } else if (theme === 'arcane') {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x + pad + 0.7, y + pad + 0.7, w - 1.4, w - 1.4, r);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.roundRect(x + pad + 3, y + pad + 2.5, w - 6, 3, 2);
    ctx.fill();
  } else if (theme === 'minimal') {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + pad + 0.5, y + pad + 0.5, w - 1, w - 1, r);
    ctx.stroke();
  } else {
    // Vibrant Arcade-Neon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.roundRect(x + pad + 2, y + pad + 2, w - 4, Math.max(3, w * 0.24), 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + pad + 0.5, y + pad + 0.5, w - 1, w - 1, r);
    ctx.stroke();
  }

  if (symbol) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(11, Math.floor(size * 0.54))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();
}

export function drawMiniShard(ctx, width, height, shape, color, symbol = '') {
  ctx.clearRect(0, 0, width, height);
  if (!shape) return;
  const maxDim = Math.max(shape.length, shape[0].length);
  const cell = Math.min(13, Math.floor(Math.min(width - 8, height - 8) / maxDim));
  const mw = shape[0].length * cell;
  const mh = shape.length * cell;
  const ox = Math.floor((width - mw) / 2);
  const oy = Math.floor((height - mh) / 2);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[0].length; c++) {
      if (shape[r][c]) {
        drawShardCell(ctx, ox + c * cell, oy + r * cell, cell, color, symbol);
      }
    }
  }
}

export function drawQueueCanvas(ctx, width, height, items) {
  ctx.clearRect(0, 0, width, height);
  const horizontal = width > height;
  const slotW = horizontal ? Math.floor(width / 3) : width;
  const slotH = horizontal ? height : Math.floor(height / 3);
  items.slice(0, 3).forEach((item, idx) => {
    if (!item || !item.shape) return;
    const shape = item.shape;
    const maxDim = Math.max(shape.length, shape[0].length);
    const cell = Math.min(12, Math.floor(Math.min(slotW - 10, slotH - 8) / maxDim));
    const mw = shape[0].length * cell;
    const mh = shape.length * cell;
    const ox = (horizontal ? idx * slotW : 0) + Math.floor((slotW - mw) / 2);
    const oy = (horizontal ? 0 : idx * slotH) + Math.floor((slotH - mh) / 2);
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (shape[r][c]) {
          drawShardCell(ctx, ox + c * cell, oy + r * cell, cell, item.color, item.symbol || '');
        }
      }
    }
  });
}
