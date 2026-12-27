import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

export function createChronomancer(host, levelCfg = null) {
  const COLS = 9;
  const ROWS = 16;
  const CELL = 28;
  host.setCanvasSize(COLS * CELL, ROWS * CELL);

  const COLORS = ['#38bdf8', '#818cf8', '#2dd4bf', '#a78bfa', '#f472b6'];
  const particles = new ParticleSystem();
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = 0;
  let clears = 0;
  let freezeClears = 0;
  let timeCharges = 3;
  let freezeMs = 0;
  let gameOver = false;
  let won = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 380;
  let holdPiece = null;
  let holdUsed = false;
  const history = []; // stores up to 3 previous snapshots for Rewind!

  function makePiece() {
    const shape = pickRandomShard();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return { shape, color, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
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

  function saveSnapshot() {
    history.push({
      board: board.map((r) => [...r]),
      cur: { shape: cur.shape.map((r) => [...r]), color: cur.color, x: Math.floor((COLS - cur.shape[0].length) / 2), y: 0 },
      score
    });
    if (history.length > 3) history.shift();
  }

  function triggerFreeze() {
    if (timeCharges <= 0 || gameOver || won) {
      host.log('No Time Charges — clear rows to recharge!');
      return;
    }
    timeCharges--;
    freezeMs = 4500;
    SFX.flip();
    host.toast('❄️ TIME FROZEN (4.5s)!');
    host.log('Froze gravity for 4.5s — sculpt your clears!');
    syncHUD();
  }

  function triggerRewind() {
    if (timeCharges <= 0 || history.length === 0 || gameOver || won) {
      host.log(history.length === 0 ? 'Nothing to rewind yet!' : 'No Time Charges left!');
      return;
    }
    timeCharges--;
    const snap = history.pop();
    board = snap.board;
    cur = snap.cur;
    SFX.perk();
    host.shake();
    host.toast('⏪ TIME REWOUND!');
    host.log('Rewound time — undid your last placed shard!');
    syncHUD();
  }

  function clearRows() {
    let count = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        particles.rowSweep(r * CELL + CELL / 2, COLS * CELL, freezeMs > 0 ? '#7dd3fc' : '#ffffff');
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        count++;
        r++;
      }
    }
    if (count > 0) {
      clears += count;
      const inFreeze = freezeMs > 0;
      if (inFreeze) freezeClears += count;
      const pts = count * (inFreeze ? 240 : 150) * count;
      score += pts;
      timeCharges = Math.min(5, timeCharges + 1);
      if (count >= 2 || inFreeze) SFX.bigClear();
      else SFX.clear();
      particles.floatText((COLS * CELL) / 2, (ROWS - 3) * CELL, inFreeze ? `❄️ +${pts}` : `+${pts}`, '#7dd3fc');
      host.toast(inFreeze ? `❄️ FROZEN CLEAR! +${pts}` : `⏱️ CLEAR! +${pts}`);
      host.log(`Cleared ${count} row(s) (+${pts}, +1 ⏱️)`);
    }
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const prog = levelCfg.goalType === 'freezeClears' ? freezeClears : clears;
    if (prog >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function lockPiece() {
    saveSnapshot();
    for (let r = 0; r < cur.shape.length; r++) {
      for (let c = 0; c < cur.shape[0].length; c++) {
        if (cur.shape[r][c] && cur.y + r >= 0) {
          board[cur.y + r][cur.x + c] = cur.color;
        }
      }
    }
    SFX.lock();
    clearRows();
    checkLevelWin();
    if (won) return;

    holdUsed = false;
    lockTimer = 0;
    lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Clears: ${clears} · Frozen Clears: ${freezeClears}`);
    }
    syncHUD();
  }

  function doHold() {
    if (holdUsed || gameOver || won) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPiece) {
      holdPiece = { shape: cur.shape, color: cur.color };
      cur = queue.shift();
      queue.push(makePiece());
    } else {
      const swap = { shape: cur.shape, color: cur.color };
      cur = { shape: holdPiece.shape, color: holdPiece.color, x: Math.floor((COLS - holdPiece.shape[0].length) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const prog = levelCfg
      ? (levelCfg.goalType === 'freezeClears' ? `${freezeClears}/${levelCfg.goalTarget}` : `${clears}/${levelCfg.goalTarget}`)
      : null;
    host.updateHUD({
      score,
      stat3Label: 'Clears',
      stat3Val: clears,
      stat4Label: 'Time',
      stat4Val: '⏱️'.repeat(timeCharges) || '0',
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.color, symbol: '' } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.color, symbol: '' })),
      banner: freezeMs > 0
        ? `❄️ TIME FROZEN: ${(freezeMs / 1000).toFixed(1)}s remaining!`
        : (levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${prog})` : 'Warp Speed! Freeze [Q] or Rewind [E] anytime!')
    });
  }

  host.setupClassUI({ special1: '❄️ Freeze [Q]', special2: '⏪ Rewind [E]', extraHtml: '' });
  host.clearLog('Fast drops! Press [Q] to Freeze time or [E] to Rewind a mistake.');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (gameOver || won) return;
      if (freezeMs > 0) {
        freezeMs = Math.max(0, freezeMs - dt);
        syncHUD();
        return; // gravity paused while frozen!
      }
      const base = Math.max(240, 540 - clears * 12);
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
      ctx.fillStyle = getBoardBg('#070d1b');
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      if (freezeMs > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
      }

      ctx.strokeStyle = getGridLineColor();
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke();
      }

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c]) drawShardCell(ctx, c * CELL, r * CELL, CELL, board[r][c]);
        }
      }

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      ctx.save();
      ctx.globalAlpha = 0.22;
      for (let r = 0; r < cur.shape.length; r++) {
        for (let c = 0; c < cur.shape[0].length; c++) {
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, cur.color);
        }
      }
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++) {
        for (let c = 0; c < cur.shape[0].length; c++) {
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, cur.color, '', freezeMs > 0 ? '#7dd3fc' : cur.color);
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
        const rot = rotateCW(cur.shape);
        if (!collides(cur, 0, 0, rot)) { cur.shape = rot; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, -1, 0, rot)) { cur.x--; cur.shape = rot; bumpLock(); SFX.rotate(); }
        else if (!collides(cur, 1, 0, rot)) { cur.x++; cur.shape = rot; bumpLock(); SFX.rotate(); }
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
      if (act === 'special1') triggerFreeze();
      if (act === 'special2') triggerRewind();
    }
  };
}
