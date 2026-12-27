import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

const PERKS = [
  { id: 'drill', name: '⚡ Super Drill', desc: 'Every 3rd block is a Gold Drill that digs through 3 blocks below it!' },
  { id: 'phase', name: '👻 Ghost Drop',  desc: 'Tap Ghost (or press F) to fall right through blocks into empty holes!' },
  { id: 'combo', name: '🔥 Triple Score', desc: 'Clearing a row gives 3× points AND melts 1 red Lava row!' },
  { id: 'zap',   name: '💥 Top Zapper',   desc: 'Clearing a row zaps 3 blocks off the top of your stack!' },
  { id: 'chill', name: '❄ Slow Motion',  desc: 'Makes blocks fall slower so you have more time to aim!' }
];

export function createDelver(host, levelCfg = null) {
  const COLS = 9;
  const ROWS = 16;
  const CELL = 28;
  host.setCanvasSize(COLS * CELL, ROWS * CELL);

  const PALETTE = ['#06b6d4', '#ec4899', '#8b5cf6', '#10b981', '#3b82f6'];
  const particles = new ParticleSystem();
  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = 0;
  let wave = 1;
  let waveClears = 0;
  const waveTarget = 2;
  let pieces = 0;
  let gameOver = false;
  let won = false;
  let drafting = false;
  let phaseReady = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 400;
  let holdPiece = null;
  let holdUsed = false;
  const ownedPerks = new Set();

  // Start with a clean board so every Round clear is earned!

  function makePiece() {
    pieces++;
    const isDrill = ownedPerks.has('drill') && pieces % 3 === 0;
    const shape = isDrill ? [[1], [1], [1]] : pickRandomShard();
    const color = isDrill ? '#facc15' : PALETTE[Math.floor(Math.random() * PALETTE.length)];
    return { shape, color, isDrill, drillLeft: isDrill ? 3 : 0, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
  }

  let cur = makePiece();
  const queue = [makePiece(), makePiece(), makePiece()];

  function collides(p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nx = p.x + c + dx, ny = p.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function pushSlagRow() {
    board.shift();
    const gap = Math.floor(Math.random() * COLS);
    board.push(Array.from({ length: COLS }, (_, c) => (c === gap ? null : '#991b1b')));
    SFX.hazard();
    host.shake();
    host.coachTip('delver_slag', '🌋 Watch out! Red Lava rows push up from the bottom—clear rows or use Super Drill to smash them!');
    host.log('🌋 A red Lava row pushed up from the bottom!');
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    if (wave >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `You made it to Round ${wave}!`);
    }
  }

  function openDraft() {
    const remaining = PERKS.filter((p) => !ownedPerks.has(p.id));
    if (remaining.length === 0) {
      wave++;
      waveClears = 0;
      checkLevelWin();
      if (!won) { host.toast(`⚔️ ROUND ${wave}!`); syncHUD(); }
      return;
    }
    drafting = true;
    const choices = remaining.sort(() => Math.random() - 0.5).slice(0, 3);
    SFX.perk();
    host.showCustomOverlay(`
      <div class="overlay-title" style="color:#fde047;">ROUND ${wave} BEAT! 🎉</div>
      <div class="overlay-sub">Pick 1 Super Power to keep:</div>
      ${choices.map((p) => `
        <button class="perk-btn" data-perk="${p.id}">
          <div class="perk-btn-title">${p.name}</div>
          <div class="perk-btn-desc">${p.desc}</div>
        </button>
      `).join('')}
    `, (btn) => {
      const id = btn.dataset.perk;
      if (!id) return;
      ownedPerks.add(id);
      if (id === 'phase') phaseReady = true;
      const picked = PERKS.find((x) => x.id === id);
      host.log(`⭐ Got Power: ${picked.name}`);
      host.toast(`✨ ${picked.name}!`);
      drafting = false;
      wave++;
      waveClears = 0;
      host.hideOverlay();
      checkLevelWin();
      if (!won) syncHUD();
    });
  }

  function clearRows() {
    let count = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        particles.rowSweep(r * CELL + CELL / 2, COLS * CELL, '#facc15');
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        count++;
        r++;
      }
    }
    if (count > 0) {
      const mult = ownedPerks.has('combo') ? 3 : 1;
      const pts = count * 140 * mult;
      score += pts;
      waveClears += count;
      if (count >= 2 || mult > 1) SFX.bigClear();
      else SFX.clear();
      particles.floatText((COLS * CELL) / 2, (ROWS - 3) * CELL, `+${pts}`, '#fde047');
      host.toast(`⚔️ +${pts}${mult > 1 ? ' (×3!)' : ''}`);
      host.log(`Cleared ${count} row(s) (+${pts})`);

      if (ownedPerks.has('combo')) {
        const slagIdx = board.findIndex((row) => row.includes('#991b1b'));
        if (slagIdx !== -1) {
          board.splice(slagIdx, 1);
          board.unshift(Array(COLS).fill(null));
          host.log('🔥 Triple Score melted a red Lava row!');
        }
      }
      if (ownedPerks.has('zap')) {
        let zapped = 0;
        for (let r = 0; r < ROWS && zapped < 3; r++)
          for (let c = 0; c < COLS && zapped < 3; c++)
            if (board[r][c]) {
              particles.burst(c * CELL + CELL / 2, r * CELL + CELL / 2, '#facc15', 5, 100);
              board[r][c] = null;
              zapped++;
            }
        if (zapped) host.log(`💥 Top Zapper zapped ${zapped} high blocks!`);
      }

      if (waveClears >= waveTarget) openDraft();
    }
  }

  function stepOrDrill() {
    if (!collides(cur, 0, 1)) { cur.y++; return true; }
    if (cur.isDrill && cur.drillLeft > 0 && cur.y + cur.shape.length < ROWS) {
      const ty = cur.y + cur.shape.length;
      if (board[ty][cur.x]) {
        particles.burst(cur.x * CELL + CELL / 2, ty * CELL + CELL / 2, '#facc15', 8, 120);
        board[ty][cur.x] = null;
        cur.drillLeft--;
        cur.y++;
        SFX.blast();
        host.log(`⚡ Super Drill dug through a block (${cur.drillLeft} left)!`);
        return true;
      }
    }
    return false;
  }

  function lockPiece() {
    for (let r = 0; r < cur.shape.length; r++)
      for (let c = 0; c < cur.shape[0].length; c++)
        if (cur.shape[r][c] && cur.y + r >= 0) board[cur.y + r][cur.x + c] = cur.color;
    SFX.lock();
    clearRows();
    if (won) return;
    const slagFreq = levelCfg ? levelCfg.slagInterval : 4;
    if (!drafting && wave >= 2 && pieces % slagFreq === 0) pushSlagRow();
    if (ownedPerks.has('phase')) phaseReady = true;

    holdUsed = false;
    lockTimer = 0;
    lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Made it to Round ${wave} · Powers: ${ownedPerks.size}`);
    }
    syncHUD();
  }

  function doPhase() {
    if (!ownedPerks.has('phase') || !phaseReady || drafting || gameOver || won) return;
    let bestY = cur.y;
    for (let ty = cur.y + 1; ty < ROWS; ty++) {
      if (!collides(cur, 0, ty - cur.y)) bestY = ty;
    }
    if (bestY > cur.y) {
      cur.y = bestY;
      phaseReady = false;
      SFX.flip();
      host.toast('👻 GHOST DROP!');
      host.log('Dropped right through blocks into an empty hole!');
      lockPiece();
    } else {
      host.log('No empty space below for Ghost Drop!');
    }
  }

  function doHold() {
    if (holdUsed || drafting || gameOver || won) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPiece) {
      holdPiece = { shape: cur.shape, color: cur.color, isDrill: cur.isDrill, drillLeft: cur.drillLeft };
      cur = queue.shift();
      queue.push(makePiece());
    } else {
      const swap = { shape: cur.shape, color: cur.color, isDrill: cur.isDrill, drillLeft: cur.drillLeft };
      cur = { ...holdPiece, x: Math.floor((COLS - holdPiece.shape[0].length) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const boss = levelCfg
      ? `${levelCfg.title}: Clear 2 rows per Round (Round ${wave}/${levelCfg.goalTarget})`
      : (wave === 1 ? `ROUND 1: Clear ${waveTarget} rows to pick a Super Power!` : `ROUND ${wave}: Watch out for rising Lava rows!`);

    const extraHtml = ownedPerks.size
      ? `<div class="hud-title">YOUR SUPER POWERS</div><div class="perk-pills">${
          Array.from(ownedPerks).map((id) => `<span class="perk-pill">${PERKS.find((p) => p.id === id).name}</span>`).join('')
        }</div>`
      : '';

    host.setupClassUI({
      special1: ownedPerks.has('phase') ? (phaseReady ? '👻 Ghost Drop [F]' : '👻 Used') : null,
      special2: null,
      extraHtml
    });

    host.updateHUD({
      score,
      stat3Label: 'Round',
      stat3Val: `${wave} (${waveClears}/${waveTarget})`,
      stat4Label: 'Powers',
      stat4Val: ownedPerks.size,
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.color, symbol: holdPiece.isDrill ? '▼' : '' } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.color, symbol: q.isDrill ? '▼' : '' })),
      banner: boss
    });
  }

  host.clearLog('Clear 2 rows to beat Round 1 and pick a Super Power!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (gameOver || drafting || won) return;
      let speed = wave >= 3 ? 520 : 740;
      if (levelCfg) speed *= levelCfg.speedMult;
      if (ownedPerks.has('chill')) speed *= 1.3;
      if (collides(cur, 0, 1) && !(cur.isDrill && cur.drillLeft > 0 && cur.y + cur.shape.length < ROWS)) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY) { lockTimer = 0; lockPiece(); }
      } else {
        lockTimer = 0;
        dropTimer += dt;
        if (dropTimer >= speed) {
          dropTimer = 0;
          if (!stepOrDrill()) lockPiece();
          else lockMoves = 0;
        }
      }
    },
    draw(ctx) {
      ctx.fillStyle = getBoardBg('#090714');
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      ctx.strokeStyle = getGridLineColor();
      for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke(); }
      for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke(); }

      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
          if (board[r][c]) drawShardCell(ctx, c * CELL, r * CELL, CELL, board[r][c]);

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      ctx.save(); ctx.globalAlpha = 0.22;
      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, cur.color);
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) {
            const sym = cur.isDrill && r === cur.shape.length - 1 ? '▼' : '';
            drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, cur.color, sym, cur.isDrill ? '#facc15' : null);
          }

      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || drafting || won) return;
      const bumpLock = () => { if (collides(cur, 0, 1) && lockMoves < 6) { lockTimer = 0; lockMoves++; } };
      if (act === 'left' && !collides(cur, -1, 0)) { cur.x--; bumpLock(); SFX.move(); }
      if (act === 'right' && !collides(cur, 1, 0)) { cur.x++; bumpLock(); SFX.move(); }
      if (act === 'rotate') {
        const rot = rotateCW(cur.shape);
        if (!collides(cur, 0, 0, rot)) { cur.shape = rot; bumpLock(); SFX.rotate(); }
      }
      if (act === 'down') {
        if (!stepOrDrill()) lockPiece();
        dropTimer = 0;
      }
      if (act === 'drop') {
        while (stepOrDrill()) {}
        lockPiece();
        dropTimer = 0;
      }
      if (act === 'hold') doHold();
      if (act === 'special1') doPhase();
    }
  };
}
