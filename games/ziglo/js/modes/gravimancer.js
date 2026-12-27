import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

export function createGravimancer(host, levelCfg = null) {
  const N = 12;
  const CELL = 26;
  host.setCanvasSize(N * CELL, N * CELL);

  const COLORS = ['#22d3ee', '#f472b6', '#a78bfa', '#34d399', '#fbbf24'];
  const particles = new ParticleSystem();
  let board = Array.from({ length: N }, () => Array(N).fill(null));
  let score = 0;
  let clears = 0;
  let flipClears = 0;
  let charges = levelCfg ? levelCfg.startCharges : 3;
  let piecesSinceCharge = 0;
  let gameOver = false;
  let won = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 400;
  let rotAnim = 0;
  let holdPiece = null;
  let holdUsed = false;

  for (let r = N - 4; r < N; r++) {
    for (let c = 0; c < 4; c++) {
      if (!(r === N - 4 && c === 3)) board[r][c] = COLORS[(r + c) % COLORS.length];
    }
  }
  for (let c = 5; c < N; c++) board[N - 1][c] = COLORS[c % COLORS.length];

  function makePiece() {
    const shape = pickRandomShard();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return { shape, color, x: Math.floor((N - shape[0].length) / 2), y: 0 };
  }

  let cur = makePiece();
  const queue = [makePiece(), makePiece(), makePiece()];

  function collides(p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nx = p.x + c + dx, ny = p.y + r + dy;
        if (nx < 0 || nx >= N || ny >= N) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function applyCascade() {
    let fell = 0;
    for (let c = 0; c < N; c++) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r--) {
        if (board[r][c]) {
          if (r !== write) { board[write][c] = board[r][c]; board[r][c] = null; fell++; }
          write--;
        }
      }
    }
    return fell;
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const val = levelCfg.goalType === 'flipClears' ? flipClears : clears;
    if (val >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function clearRows(fromFlip = false) {
    let count = 0;
    for (let r = N - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        particles.rowSweep(r * CELL + CELL / 2, N * CELL, '#22d3ee');
        board.splice(r, 1);
        board.unshift(Array(N).fill(null));
        count++;
        r++;
      }
    }
    if (count > 0) {
      clears += count;
      if (fromFlip) flipClears += count;
      const pts = count * (fromFlip ? 280 : 140) * count;
      score += pts;
      charges = Math.min(5, charges + 1);
      if (fromFlip || count >= 2) SFX.bigClear();
      else SFX.clear();
      particles.floatText((N * CELL) / 2, (N - 3) * CELL, fromFlip ? `🌀 +${pts}` : `+${pts}`, '#22d3ee');
      host.toast(fromFlip ? `🌀 GRAVITY CASCADE! +${pts}` : `✨ CLEAR! +${pts}`);
      host.log(fromFlip ? `Gravity Cascade cleared ${count} row(s) (+${pts}, +1 ⚡)!` : `Cleared ${count} row(s) (+${pts})`);
    }
  }

  function flipBoard(dir) {
    if (charges <= 0 || gameOver || won) {
      host.log('No Gravity Charge left — place 3 shards or clear a row to recharge!');
      return;
    }
    charges--;
    const rotated = Array.from({ length: N }, () => Array(N).fill(null));
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        if (dir === 'cw') rotated[c][N - 1 - r] = board[r][c];
        else rotated[N - 1 - c][r] = board[r][c];

    board = rotated;
    rotAnim = dir === 'cw' ? -Math.PI / 2 : Math.PI / 2;
    const fell = applyCascade();
    SFX.flip();
    host.log(`Rotated arena 90° ${dir === 'cw' ? 'CW' : 'CCW'} — ${fell} blocks tumbled!`);
    clearRows(true);
    checkLevelWin();
    if (won) return;

    cur.y = 0;
    if (collides(cur, 0, 0)) cur.x = Math.floor((N - cur.shape[0].length) / 2);
    syncHUD();
  }

  function lockPiece() {
    for (let r = 0; r < cur.shape.length; r++)
      for (let c = 0; c < cur.shape[0].length; c++)
        if (cur.shape[r][c] && cur.y + r >= 0) board[cur.y + r][cur.x + c] = cur.color;
    SFX.lock();
    clearRows(false);
    checkLevelWin();
    if (won) return;

    piecesSinceCharge++;
    if (piecesSinceCharge >= 3) {
      piecesSinceCharge = 0;
      if (charges < 5) { charges++; host.log('⚡ +1 Gravity Charge recharged!'); }
    }

    holdUsed = false;
    lockTimer = 0;
    lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Clears: ${clears} · Flip Clears: ${flipClears}`);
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
      cur = { shape: holdPiece.shape, color: holdPiece.color, x: Math.floor((N - holdPiece.shape[0].length) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const prog = levelCfg
      ? `${levelCfg.goalType === 'flipClears' ? flipClears : clears}/${levelCfg.goalTarget}`
      : null;
    host.updateHUD({
      score,
      stat3Label: 'Clears',
      stat3Val: clears,
      stat4Label: 'Charges',
      stat4Val: '⚡'.repeat(charges) || '0',
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.color, symbol: '' } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.color, symbol: '' })),
      banner: levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${prog})` : '12×12 Arena · Press [Q] or [E] to Flip Gravity 90°!'
    });
  }

  host.setupClassUI({ special1: '↺ Flip [Q]', special2: '↻ Flip [E]', extraHtml: '' });
  host.clearLog('Press [Q] or [E] anytime to rotate the entire 12×12 board!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (Math.abs(rotAnim) > 0.01) rotAnim *= Math.pow(0.001, dt / 1000);
      else rotAnim = 0;
      if (gameOver || won) return;
      const base = Math.max(310, 760 - clears * 14);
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
      const size = N * CELL;
      ctx.fillStyle = getBoardBg('#060c1a');
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.rotate(rotAnim);
      ctx.translate(-size / 2, -size / 2);

      ctx.strokeStyle = getGridLineColor();
      for (let i = 1; i < N; i++) {
        ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(size, i * CELL); ctx.stroke();
      }

      for (let r = 0; r < N; r++)
        for (let c = 0; c < N; c++)
          if (board[r][c]) drawShardCell(ctx, c * CELL, r * CELL, CELL, board[r][c]);

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      ctx.save(); ctx.globalAlpha = 0.24;
      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, cur.color);
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, cur.color, '', cur.color);

      ctx.restore();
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
      if (act === 'special1') flipBoard('ccw');
      if (act === 'special2') flipBoard('cw');
    }
  };
}
