import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

const ELEMENTS = {
  stone:  { color: '#64748b', glow: null,      sym: '',   name: 'Stone' },
  fire:   { color: '#f97316', glow: '#ff4500', sym: '🔥', name: 'Fire' },
  ice:    { color: '#38bdf8', glow: '#7dd3fc', sym: '❄', name: 'Ice' },
  water:  { color: '#2563eb', glow: '#3b82f6', sym: '💧', name: 'Water' },
  bomb:   { color: '#ef4444', glow: '#fbbf24', sym: '💣', name: 'Bomb' },
  magnet: { color: '#a855f7', glow: '#c084fc', sym: '🧲', name: 'Magnet' }
};

export function createAlchemist(host, levelCfg = null) {
  const COLS = 9;
  const ROWS = 16;
  const CELL = 28;
  host.setCanvasSize(COLS * CELL, ROWS * CELL);

  const particles = new ParticleSystem();
  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = 0;
  let clears = 0;
  let reactions = 0;
  let melts = 0;
  let gameOver = false;
  let won = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 400;
  let holdPiece = null;
  let holdUsed = false;

  // Starter elemental terrain scaled by level
  const iceRows = levelCfg ? levelCfg.iceRows : 2;
  for (let r = ROWS - 1; r >= ROWS - iceRows; r--) {
    for (let c = 0; c < COLS; c++) {
      if (c === 4) continue;
      if (r === ROWS - 1) board[r][c] = (c < 3 || c > 6) ? 'ice' : 'stone';
      else if (c === 1 || c === 2 || c === 6 || c === 7) board[r][c] = 'ice';
    }
  }

  const deck = ['fire', 'water', 'ice', 'magnet', 'bomb', 'fire', 'water', 'stone'];
  let deckIdx = 0;

  function makePiece() {
    const type = deck[deckIdx % deck.length];
    deckIdx++;
    const shape = type === 'bomb' ? [[1, 1], [1, 1]] : pickRandomShard();
    return { shape, type, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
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

  function settleWater() {
    let moved = 0;
    for (let pass = 0; pass < 16; pass++) {
      let any = false;
      for (let r = ROWS - 2; r >= 0; r--) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c] !== 'water') continue;
          if (!board[r + 1][c]) {
            board[r + 1][c] = 'water'; board[r][c] = null; moved++; any = true;
          } else {
            const dirs = Math.random() < 0.5 ? [-1, 1] : [1, -1];
            for (const d of dirs) {
              if (c + d >= 0 && c + d < COLS && !board[r + 1][c + d] && !board[r][c + d]) {
                board[r + 1][c + d] = 'water'; board[r][c] = null; moved++; any = true; break;
              }
            }
          }
        }
      }
      if (!any) break;
    }
    return moved;
  }

  function triggerReactions(placed, type) {
    if (type === 'bomb') {
      const [cy, cx] = placed[0];
      let blasted = 0;
      for (let r = cy - 1; r <= cy + 2; r++) {
        for (let c = cx - 1; c <= cx + 2; c++) {
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c]) {
            particles.burst(c * CELL + CELL / 2, r * CELL + CELL / 2, '#fbbf24', 8, 150);
            board[r][c] = null;
            blasted++;
          }
        }
      }
      if (blasted > 0) {
        reactions++;
        score += blasted * 30;
        SFX.blast();
        host.shake();
        host.toast(`💣 BLAST ×${blasted}!`);
        host.log(`Bomb cleared ${blasted} tiles (+${blasted * 30})`);
      }
    }

    if (type === 'fire' || type === 'ice') {
      let melted = 0;
      for (const [r, c] of placed) {
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (type === 'fire' && board[nr][nc] === 'ice') {
            board[nr][nc] = 'water';
            particles.burst(nc * CELL + CELL / 2, nr * CELL + CELL / 2, '#38bdf8', 7, 100);
            melted++;
          } else if (type === 'ice' && board[nr][nc] === 'fire') {
            board[r][c] = 'water';
            particles.burst(c * CELL + CELL / 2, r * CELL + CELL / 2, '#38bdf8', 7, 100);
            melted++;
          }
        }
      }
      if (melted > 0) {
        reactions++;
        melts += melted;
        score += melted * 45;
        SFX.melt();
        host.toast(`🔥+❄ MELTED ${melted}!`);
        host.log(`Fire melted ${melted} Ice into flowing Water!`);
      }
    }

    if (type === 'magnet') {
      let pulled = 0;
      const rowsTouched = new Set(placed.map(([r]) => r));
      for (const r of rowsTouched) {
        const mCol = placed.find(([pr]) => pr === r)[1];
        for (let c = mCol - 2; c >= 0; c--) {
          if (board[r][c] && !board[r][c + 1]) { board[r][c + 1] = board[r][c]; board[r][c] = null; pulled++; }
        }
        for (let c = mCol + 2; c < COLS; c++) {
          if (board[r][c] && !board[r][c - 1]) { board[r][c - 1] = board[r][c]; board[r][c] = null; pulled++; }
        }
      }
      if (pulled > 0) {
        reactions++;
        score += pulled * 35;
        SFX.flip();
        host.toast(`🧲 MAGNET ×${pulled}!`);
        host.log(`Magnet pulled ${pulled} loose tiles inward!`);
      }
    }

    const flowed = settleWater();
    if (flowed > 0) host.log(`💧 Water flowed into ${flowed} lower gaps`);
  }

  function clearRows() {
    let count = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        particles.rowSweep(r * CELL + CELL / 2, COLS * CELL, '#fb923c');
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        count++;
        r++;
      }
    }
    if (count > 0) {
      clears += count;
      const pts = count * 150 * count;
      score += pts;
      if (count >= 2) SFX.bigClear();
      else SFX.clear();
      particles.floatText((COLS * CELL) / 2, (ROWS - 3) * CELL, `+${pts}`, '#fde047');
      host.toast(count >= 2 ? `✨ ALCHEMY ×${count}! +${pts}` : `✨ CLEAR! +${pts}`);
      host.log(`Cleared ${count} row(s) (+${pts})`);
    }
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const val = levelCfg.goalType === 'reactions' ? reactions : levelCfg.goalType === 'melts' ? melts : clears;
    if (val >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function lockPiece() {
    const placed = [];
    for (let r = 0; r < cur.shape.length; r++) {
      for (let c = 0; c < cur.shape[0].length; c++) {
        if (cur.shape[r][c] && cur.y + r >= 0) {
          board[cur.y + r][cur.x + c] = cur.type;
          placed.push([cur.y + r, cur.x + c]);
        }
      }
    }
    SFX.lock();
    triggerReactions(placed, cur.type);
    clearRows();
    checkLevelWin();
    if (won) return;

    holdUsed = false;
    lockTimer = 0;
    lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (cur.type === 'bomb') host.coachTip('alch_bomb', '💣 Bomb Shard! Drops & blasts a 3×3 crater around where it lands.');
    if (cur.type === 'magnet') host.coachTip('alch_mag', '🧲 Magnet Shard! Pulls nearby tiles in its row inward to close gaps.');

    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Reactions: ${reactions} · Clears: ${clears}`);
    }
    syncHUD();
  }

  function doHold() {
    if (holdUsed || gameOver || won) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPiece) {
      holdPiece = { shape: cur.shape, type: cur.type };
      cur = queue.shift();
      queue.push(makePiece());
    } else {
      const swap = { shape: cur.shape, type: cur.type };
      cur = { shape: holdPiece.shape, type: holdPiece.type, x: Math.floor((COLS - holdPiece.shape[0].length) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const cm = ELEMENTS[cur.type];
    const prog = levelCfg
      ? `${levelCfg.goalType === 'reactions' ? reactions : levelCfg.goalType === 'melts' ? melts : clears}/${levelCfg.goalTarget}`
      : null;
    host.updateHUD({
      score,
      stat3Label: 'Clears',
      stat3Val: clears,
      stat4Label: 'Reactions',
      stat4Val: reactions,
      hold: holdPiece ? { shape: holdPiece.shape, color: ELEMENTS[holdPiece.type].color, symbol: ELEMENTS[holdPiece.type].sym } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: ELEMENTS[q.type].color, symbol: ELEMENTS[q.type].sym })),
      banner: levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${prog})` : `Active Shard: ${cm.sym || '🪨'} ${cm.name}`
    });
  }

  host.setupClassUI({ special1: null, special2: null, extraHtml: '' });
  host.clearLog('Drop 🔥 Fire onto ❄ Ice to melt it into flowing Water!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (gameOver || won) return;
      const base = Math.max(290, 760 - clears * 16);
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
      ctx.fillStyle = getBoardBg('#070b16');
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      ctx.strokeStyle = getGridLineColor();
      for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke(); }
      for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke(); }

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const t = board[r][c];
          if (t) { const m = ELEMENTS[t]; drawShardCell(ctx, c * CELL, r * CELL, CELL, m.color, m.sym, m.glow); }
        }
      }

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      const cm = ELEMENTS[cur.type];
      ctx.save(); ctx.globalAlpha = 0.22;
      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, cm.color);
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, cm.color, cm.sym, cm.glow);

      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || won) return;
      const bumpLock = () => { if (collides(cur, 0, 1) && lockMoves < 6) { lockTimer = 0; lockMoves++; } };
      if (act === 'left' && !collides(cur, -1, 0)) { cur.x--; bumpLock(); SFX.move(); }
      if (act === 'right' && !collides(cur, 1, 0)) { cur.x++; bumpLock(); SFX.move(); }
      if (act === 'rotate') {
        const rot = rotateCW(cur.shape);
        if (!collides(cur, 0, 0, rot)) { cur.shape = rot; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, -1, 0, rot)) { cur.x--; cur.shape = rot; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, 1, 0, rot)) { cur.x++; cur.shape = rot; bumpLock(); SFX.rotate(); }
      }
      if (act === 'down') {
        if (!collides(cur, 0, 1)) { cur.y++; lockTimer = 0; }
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
