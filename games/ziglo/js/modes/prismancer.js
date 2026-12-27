import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

const GEMS = [
  { id: 1, name: 'Ruby',     color: '#f43f5e', glow: '#fb7185', sym: '♦' },
  { id: 2, name: 'Sapphire', color: '#38bdf8', glow: '#7dd3fc', sym: '◆' },
  { id: 3, name: 'Emerald',  color: '#10b981', glow: '#34d399', sym: '●' },
  { id: 4, name: 'Topaz',    color: '#f59e0b', glow: '#fbbf24', sym: '▲' },
  { id: 5, name: 'Amethyst', color: '#a855f7', glow: '#c084fc', sym: '★' },
  { id: 9, name: 'Wild',     color: '#ec4899', glow: '#f472b6', sym: '🌈' }
];

const BASE_COLORS = 5;

function buildColorMatrix(shape, isWild) {
  if (isWild) {
    return shape.map((row) => row.map((v) => (v ? GEMS[5] : null)));
  }
  // Pick 2 DIFFERENT colors per shard (like Puyo Puyo / Columns) so spamming Space never auto-clears!
  const c1 = Math.floor(Math.random() * BASE_COLORS);
  let c2 = Math.floor(Math.random() * (BASE_COLORS - 1));
  if (c2 >= c1) c2++;
  const gemA = GEMS[c1];
  const gemB = GEMS[c2];

  let idx = 0;
  return shape.map((row) =>
    row.map((v) => {
      if (!v) return null;
      const g = idx % 2 === 0 ? gemA : gemB;
      idx++;
      return g;
    })
  );
}

function rotateGemMatrixCW(mat) {
  const h = mat.length;
  const w = mat[0].length;
  const out = Array.from({ length: w }, () => Array(h).fill(null));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[c][h - 1 - r] = mat[r][c];
    }
  }
  return out;
}

export function createPrismancer(host, levelCfg = null) {
  const COLS = 9;
  const ROWS = 15;
  const CELL = 28;
  host.setCanvasSize(COLS * CELL, ROWS * CELL);

  const particles = new ParticleSystem();
  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = 0;
  let shatters = 0;
  let maxChain = 0;
  let gameOver = false;
  let won = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 420;
  let pieceNum = 0;
  let holdPiece = null;
  let holdUsed = false;

  function makePiece() {
    pieceNum++;
    const isWild = pieceNum % 12 === 0;
    const shape = isWild ? [[1, 1]] : pickRandomShard();
    const gems = buildColorMatrix(shape, isWild);
    const primaryGem = isWild ? GEMS[5] : gems.flat().find(Boolean);
    return {
      shape,
      gems,
      primaryGem,
      isWild,
      x: Math.floor((COLS - shape[0].length) / 2),
      y: 0
    };
  }

  let cur = makePiece();
  const queue = [makePiece(), makePiece(), makePiece()];

  function collides(p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nx = p.x + c + dx;
        const ny = p.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function applyColumnGravity() {
    for (let c = 0; c < COLS; c++) {
      let write = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][c]) {
          if (r !== write) {
            board[write][c] = board[r][c];
            board[r][c] = null;
          }
          write--;
        }
      }
    }
  }

  function resolveClusters() {
    let chain = 0;
    while (true) {
      applyColumnGravity();
      const toClear = new Set();

      // Check each of the 5 base gem colors; Wild (9) bridges any color
      for (let colorId = 1; colorId <= BASE_COLORS; colorId++) {
        const visited = Array.from({ length: ROWS }, () => new Uint8Array(COLS));
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const g = board[r][c];
            if (!g || visited[r][c] || g.id !== colorId) continue;
            const stack = [[r, c]];
            visited[r][c] = 1;
            const comp = [];
            while (stack.length) {
              const [cy, cx] = stack.pop();
              comp.push([cy, cx]);
              for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const ny = cy + dy;
                const nx = cx + dx;
                if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && !visited[ny][nx] && board[ny][nx]) {
                  const nid = board[ny][nx].id;
                  if (nid === colorId || nid === 9) {
                    visited[ny][nx] = 1;
                    stack.push([ny, nx]);
                  }
                }
              }
            }
            if (comp.length >= 5) {
              comp.forEach(([py, px]) => toClear.add(`${py},${px}`));
            }
          }
        }
      }

      if (toClear.size === 0) break;

      chain++;
      shatters++;
      if (chain > maxChain) maxChain = chain;
      const pts = toClear.size * 40 * chain;
      score += pts;

      for (const key of toClear) {
        const [py, px] = key.split(',').map(Number);
        const g = board[py][px];
        if (g) particles.burst(px * CELL + CELL / 2, py * CELL + CELL / 2, g.color, 8, 125);
        board[py][px] = null;
      }

      if (chain >= 2) {
        SFX.bigClear();
        host.shake();
        particles.floatText((COLS * CELL) / 2, (ROWS - 4) * CELL, `💎 ${chain}× +${pts}`, '#f472b6');
        host.toast(`💎 ${chain}× PRISM CHAIN! +${pts}`);
        host.log(`${chain}× Chain shattered ${toClear.size} gems (+${pts})!`);
      } else {
        SFX.clear();
        particles.floatText((COLS * CELL) / 2, (ROWS - 3) * CELL, `+${pts}`, '#fde047');
        host.toast(`💎 SHATTER ×${toClear.size}! +${pts}`);
        host.log(`Shattered ${toClear.size} matching gems (+${pts})`);
      }
    }
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const progress = levelCfg.goalType === 'maxChain' ? maxChain : shatters;
    if (progress >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function lockPiece() {
    for (let r = 0; r < cur.shape.length; r++) {
      for (let c = 0; c < cur.shape[0].length; c++) {
        if (cur.shape[r][c] && cur.y + r >= 0) {
          board[cur.y + r][cur.x + c] = cur.gems[r][c];
        }
      }
    }
    SFX.lock();
    resolveClusters();
    checkLevelWin();
    if (won) return;

    holdUsed = false;
    lockTimer = 0;
    lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (cur.isWild) {
      host.coachTip('prism_wild', '🌈 Wild Prism matches EVERY adjacent color at once!');
    }
    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Shatters: ${shatters} · Best Chain: ${maxChain}×`);
    }
    syncHUD();
  }

  function doHold() {
    if (holdUsed || gameOver || won) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPiece) {
      holdPiece = { shape: cur.shape, gems: cur.gems, primaryGem: cur.primaryGem, isWild: cur.isWild };
      cur = queue.shift();
      queue.push(makePiece());
    } else {
      const swap = { shape: cur.shape, gems: cur.gems, primaryGem: cur.primaryGem, isWild: cur.isWild };
      cur = { ...holdPiece, x: Math.floor((COLS - holdPiece.shape[0].length) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const goalProg = levelCfg
      ? (levelCfg.goalType === 'maxChain' ? `${maxChain}/${levelCfg.goalTarget}×` : `${shatters}/${levelCfg.goalTarget}`)
      : null;
    host.updateHUD({
      score,
      stat3Label: 'Shatters',
      stat3Val: shatters,
      stat4Label: 'Max Chain',
      stat4Val: `${maxChain}×`,
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.primaryGem.color, symbol: holdPiece.primaryGem.sym } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.primaryGem.color, symbol: q.primaryGem.sym })),
      banner: levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${goalProg})` : 'Rotate & group 5+ matching gems to shatter & chain!'
    });
  }

  host.setupClassUI({ special1: null, special2: null, extraHtml: '' });
  host.clearLog('Each shard has 2 colors — rotate & aim to group 5+ matching gems!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (gameOver || won) return;
      const base = Math.max(320, 780 - shatters * 14);
      const speed = levelCfg ? base * levelCfg.speedMult : base;
      if (collides(cur, 0, 1)) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY) { lockTimer = 0; lockPiece(); }
      } else {
        lockTimer = 0;
        dropTimer += dt;
        if (dropTimer >= speed) {
          dropTimer = 0;
          cur.y++;
          lockMoves = 0;
        }
      }
    },
    draw(ctx) {
      ctx.fillStyle = getBoardBg('#0b0718');
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      ctx.strokeStyle = getGridLineColor();
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke();
      }

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const g = board[r][c];
          if (g) drawShardCell(ctx, c * CELL, r * CELL, CELL, g.color, g.sym, g.glow);
        }
      }

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      ctx.save();
      ctx.globalAlpha = 0.22;
      for (let r = 0; r < cur.shape.length; r++) {
        for (let c = 0; c < cur.shape[0].length; c++) {
          const g = cur.gems[r][c];
          if (g) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, g.color);
        }
      }
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++) {
        for (let c = 0; c < cur.shape[0].length; c++) {
          const g = cur.gems[r][c];
          if (g) drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, g.color, g.sym, g.glow);
        }
      }

      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || won) return;
      const bumpLock = () => { if (collides(cur, 0, 1) && lockMoves < 6) { lockTimer = 0; lockMoves++; } };
      if (act === 'left' && !collides(cur, -1, 0)) { cur.x--; bumpLock(); SFX.move(); }
      if (act === 'right' && !collides(cur, 1, 0)) { cur.x++; bumpLock(); SFX.move(); }
      if (act === 'rotate') {
        const rotShape = rotateCW(cur.shape);
        const rotGems = rotateGemMatrixCW(cur.gems);
        if (!collides(cur, 0, 0, rotShape)) { cur.shape = rotShape; cur.gems = rotGems; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, -1, 0, rotShape)) { cur.x--; cur.shape = rotShape; cur.gems = rotGems; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, 1, 0, rotShape)) { cur.x++; cur.shape = rotShape; cur.gems = rotGems; bumpLock(); SFX.rotate(); }
      }
      if (act === 'down') {
        if (!collides(cur, 0, 1)) cur.y++;
        else lockPiece();
        dropTimer = 0;
      }
      if (act === 'drop') {
        while (!collides(cur, 0, 1)) cur.y++;
        lockPiece();
        dropTimer = 0;
      }
      if (act === 'hold') doHold();
    }
  };
}
