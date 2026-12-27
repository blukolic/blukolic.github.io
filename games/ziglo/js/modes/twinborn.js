import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

export function createTwinborn(host, levelCfg = null) {
  const WELL_COLS = 6;
  const ROWS = 15;
  const CELL = 22;
  const GAP = 14;
  const TOTAL_W = WELL_COLS * CELL * 2 + GAP;
  const TOTAL_H = ROWS * CELL;
  host.setCanvasSize(TOTAL_W, TOTAL_H);

  const particles = new ParticleSystem();
  const leftBoard = Array.from({ length: ROWS }, () => Array(WELL_COLS).fill(null));
  const rightBoard = Array.from({ length: ROWS }, () => Array(WELL_COLS).fill(null));
  let score = 0;
  let clears = 0;
  let beams = 0;
  let mirrored = true;
  let gameOver = false;
  let won = false;
  let dropTimer = 0;
  let beamFlash = null; // { y, life }
  let holdPair = null;
  let holdUsed = false;

  // Start with clean twin wells so every Cross-Well Laser Beam is earned!

  function makePair() {
    const shape = pickRandomShard();
    const cx = Math.floor((WELL_COLS - shape[0].length) / 2);
    return {
      left:  { shape: shape.map((r) => [...r]), color: '#ec4899', x: cx, y: 0, locked: false },
      right: { shape: shape.map((r) => [...r]), color: '#22d3ee', x: cx, y: 0, locked: false }
    };
  }

  let cur = makePair();
  const queue = [makePair(), makePair(), makePair()];

  function collides(board, p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nx = p.x + c + dx;
        const ny = p.y + r + dy;
        if (nx < 0 || nx >= WELL_COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function clearWell(board, oppositeBoard, label) {
    let count = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        board.splice(r, 1);
        board.unshift(Array(WELL_COLS).fill(null));
        count++;
        // Fire Cross-Well Laser Beam into opposite well!
        beams++;
        beamFlash = { y: r * CELL + CELL / 2, life: 0.4 };
        particles.rowSweep(r * CELL + CELL / 2, TOTAL_W, '#fde047');
        if (oppositeBoard[r].some((cell) => cell !== null)) {
          oppositeBoard.splice(r, 1);
          oppositeBoard.unshift(Array(WELL_COLS).fill(null));
        }
        r++;
      }
    }
    if (count > 0) {
      clears += count;
      const pts = count * 220;
      score += pts;
      SFX.bigClear();
      host.shake();
      particles.floatText(TOTAL_W / 2, TOTAL_H / 2, `⚡ +${pts}`, '#fde047');
      host.toast(`⚡ CROSS-BEAM! +${pts}`);
      host.log(`${label} Well fired a Cross-Beam across the mirror (+${pts})!`);
    }
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const prog = levelCfg.goalType === 'beams' ? beams : clears;
    if (prog >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function stamp(board, p) {
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[0].length; c++) {
        if (p.shape[r][c] && p.y + r >= 0) board[p.y + r][p.x + c] = p.color;
      }
    }
  }

  function finishPair() {
    SFX.lock();
    clearWell(leftBoard, rightBoard, 'Left');
    clearWell(rightBoard, leftBoard, 'Right');
    checkLevelWin();
    if (won) return;

    holdUsed = false;
    cur = queue.shift();
    queue.push(makePair());
    if (collides(leftBoard, cur.left, 0, 0) || collides(rightBoard, cur.right, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Cross-Beams: ${beams} · Clears: ${clears}`);
    }
    syncHUD();
  }

  function stepDown() {
    if (!cur.left.locked) {
      if (!collides(leftBoard, cur.left, 0, 1)) cur.left.y++;
      else { stamp(leftBoard, cur.left); cur.left.locked = true; }
    }
    if (!cur.right.locked) {
      if (!collides(rightBoard, cur.right, 0, 1)) cur.right.y++;
      else { stamp(rightBoard, cur.right); cur.right.locked = true; }
    }
    if (cur.left.locked && cur.right.locked) finishPair();
  }

  function doHold() {
    if (holdUsed || cur.left.locked || cur.right.locked || gameOver || won) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPair) {
      holdPair = cur.left.shape.map((r) => [...r]);
      cur = queue.shift();
      queue.push(makePair());
    } else {
      const swap = cur.left.shape.map((r) => [...r]);
      const cx = Math.floor((WELL_COLS - holdPair[0].length) / 2);
      cur = {
        left:  { shape: holdPair.map((r) => [...r]), color: '#ec4899', x: cx, y: 0, locked: false },
        right: { shape: holdPair.map((r) => [...r]), color: '#22d3ee', x: cx, y: 0, locked: false }
      };
      holdPair = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const prog = levelCfg ? (levelCfg.goalType === 'beams' ? `${beams}/${levelCfg.goalTarget}` : `${clears}/${levelCfg.goalTarget}`) : null;
    host.setupClassUI({
      special1: mirrored ? '🪞 Mirrored [Q]' : '👯 Parallel [Q]',
      special2: null,
      extraHtml: ''
    });
    host.updateHUD({
      score,
      stat3Label: 'Beams',
      stat3Val: beams,
      stat4Label: 'Mode',
      stat4Val: mirrored ? 'Mirror' : 'Sync',
      hold: holdPair ? { shape: holdPair, color: '#e879f9', symbol: '' } : null,
      queue: queue.map((q) => ({ shape: q.left.shape, color: '#e879f9', symbol: '' })),
      banner: levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${prog})` : `Control BOTH wells! Clear 1 side to laser the other!`
    });
  }

  host.clearLog('Both shards move together! Press [Q] to switch Mirrored / Parallel.');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (beamFlash) {
        beamFlash.life -= dt / 1000;
        if (beamFlash.life <= 0) beamFlash = null;
      }
      if (gameOver || won) return;
      const base = Math.max(350, 820 - clears * 14);
      const speed = levelCfg ? base * levelCfg.speedMult : base;
      dropTimer += dt;
      if (dropTimer >= speed) {
        dropTimer = 0;
        stepDown();
      }
    },
    draw(ctx) {
      ctx.fillStyle = getBoardBg('#090814');
      ctx.fillRect(0, 0, TOTAL_W, TOTAL_H);

      const drawWell = (board, piece, ox) => {
        ctx.strokeStyle = getGridLineColor();
        for (let c = 1; c < WELL_COLS; c++) {
          ctx.beginPath(); ctx.moveTo(ox + c * CELL, 0); ctx.lineTo(ox + c * CELL, TOTAL_H); ctx.stroke();
        }
        for (let r = 1; r < ROWS; r++) {
          ctx.beginPath(); ctx.moveTo(ox, r * CELL); ctx.lineTo(ox + WELL_COLS * CELL, r * CELL); ctx.stroke();
        }
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < WELL_COLS; c++) {
            if (board[r][c]) drawShardCell(ctx, ox + c * CELL, r * CELL, CELL, board[r][c]);
          }
        }
        if (!piece.locked) {
          let gy = piece.y;
          while (!collides(board, piece, 0, gy - piece.y + 1)) gy++;
          ctx.save();
          ctx.globalAlpha = 0.22;
          for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[0].length; c++) {
              if (piece.shape[r][c]) drawShardCell(ctx, ox + (piece.x + c) * CELL, (gy + r) * CELL, CELL, piece.color);
            }
          }
          ctx.restore();
          for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[0].length; c++) {
              if (piece.shape[r][c]) drawShardCell(ctx, ox + (piece.x + c) * CELL, (piece.y + r) * CELL, CELL, piece.color, '', piece.color);
            }
          }
        }
      };

      drawWell(leftBoard, cur.left, 0);
      drawWell(rightBoard, cur.right, WELL_COLS * CELL + GAP);

      // Glowing mirror divider spine
      const midX = WELL_COLS * CELL;
      const grad = ctx.createLinearGradient(midX, 0, midX + GAP, 0);
      grad.addColorStop(0, '#ec4899');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#22d3ee');
      ctx.fillStyle = grad;
      ctx.fillRect(midX + 4, 0, GAP - 8, TOTAL_H);

      if (beamFlash) {
        ctx.save();
        ctx.fillStyle = `rgba(253, 224, 71, ${Math.min(1, beamFlash.life * 2.5)})`;
        ctx.fillRect(0, beamFlash.y - 6, TOTAL_W, 12);
        ctx.restore();
      }

      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || won) return;
      if (act === 'left') {
        if (!cur.left.locked && !collides(leftBoard, cur.left, -1, 0)) cur.left.x--;
        const rDir = mirrored ? 1 : -1;
        if (!cur.right.locked && !collides(rightBoard, cur.right, rDir, 0)) cur.right.x += rDir;
        SFX.move();
      }
      if (act === 'right') {
        if (!cur.left.locked && !collides(leftBoard, cur.left, 1, 0)) cur.left.x++;
        const rDir = mirrored ? -1 : 1;
        if (!cur.right.locked && !collides(rightBoard, cur.right, rDir, 0)) cur.right.x += rDir;
        SFX.move();
      }
      if (act === 'rotate') {
        if (!cur.left.locked) {
          const rot = rotateCW(cur.left.shape);
          if (!collides(leftBoard, cur.left, 0, 0, rot)) cur.left.shape = rot;
        }
        if (!cur.right.locked) {
          const rot = rotateCW(cur.right.shape);
          if (!collides(rightBoard, cur.right, 0, 0, rot)) cur.right.shape = rot;
        }
        SFX.rotate();
      }
      if (act === 'down') {
        stepDown();
        dropTimer = 0;
      }
      if (act === 'drop') {
        if (!cur.left.locked) {
          while (!collides(leftBoard, cur.left, 0, 1)) cur.left.y++;
          stamp(leftBoard, cur.left);
          cur.left.locked = true;
        }
        if (!cur.right.locked) {
          while (!collides(rightBoard, cur.right, 0, 1)) cur.right.y++;
          stamp(rightBoard, cur.right);
          cur.right.locked = true;
        }
        finishPair();
        dropTimer = 0;
      }
      if (act === 'hold') doHold();
      if (act === 'special1') {
        mirrored = !mirrored;
        SFX.flip();
        host.toast(mirrored ? '🪞 MIRRORED CONTROL' : '👯 PARALLEL CONTROL');
        syncHUD();
      }
    }
  };
}
