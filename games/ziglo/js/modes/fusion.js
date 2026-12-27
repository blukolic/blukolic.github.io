import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, drawShardCell, getBoardBg, getGridLineColor } from '../shapes.js';
import { ParticleSystem } from '../particles.js';
import { Platform } from '../platform.js';

export const FUSION_COMBOS = [
  {
    id: 'alch_grav',
    name: 'Alchemist × Gravimancer',
    shortName: 'Magma Vortex',
    icon: '🔥🌀',
    accent: '#f97316',
    desc: 'Elemental Fire, Ice, Water & Bombs on a 12×12 rotating gravity arena!'
  },
  {
    id: 'delv_chrono',
    name: 'Delver × Chronomancer',
    shortName: 'Time Delver',
    icon: '⚔️⏱️',
    accent: '#facc15',
    desc: 'Beat Rounds for Super Powers against Lava rows while Freezing & Rewinding time!'
  },
  {
    id: 'prism_grav',
    name: 'Prismancer × Gravimancer',
    shortName: 'Prism Vortex',
    icon: '💎🌀',
    accent: '#f43f5e',
    desc: '2-color gem shards on a 12×12 rotating arena — flip gravity 90° to crash gems into huge chains!'
  },
  {
    id: 'alch_delv',
    name: 'Alchemist × Delver',
    shortName: 'Lava Alchemist',
    icon: '🔥⚔️',
    accent: '#a855f7',
    desc: 'Elemental Bombs, Fire & Water combined with Super Power Rounds & rising Lava rows!'
  }
];

const ELEMENTS = {
  stone:  { color: '#64748b', glow: null,      sym: '',   name: 'Stone' },
  fire:   { color: '#f97316', glow: '#ff4500', sym: '🔥', name: 'Fire' },
  ice:    { color: '#38bdf8', glow: '#7dd3fc', sym: '❄', name: 'Ice' },
  water:  { color: '#2563eb', glow: '#3b82f6', sym: '💧', name: 'Water' },
  bomb:   { color: '#ef4444', glow: '#fbbf24', sym: '💣', name: 'Bomb' },
  lava:   { color: '#991b1b', glow: '#ef4444', sym: '🌋', name: 'Lava' }
};

const GEMS = [
  { id: 1, color: '#f43f5e', glow: '#fb7185', sym: '♦' },
  { id: 2, color: '#38bdf8', glow: '#7dd3fc', sym: '◆' },
  { id: 3, color: '#10b981', glow: '#34d399', sym: '●' },
  { id: 4, color: '#f59e0b', glow: '#fbbf24', sym: '▲' },
  { id: 5, color: '#a855f7', glow: '#c084fc', sym: '★' }
];

const FUSION_POWERS = [
  { id: 'drill', name: '⚡ Super Drill', desc: 'Every 3rd block is a Gold Drill that digs through 3 blocks below it!' },
  { id: 'combo', name: '🔥 Triple Score', desc: 'Clears give 3× points AND melt 1 red Lava row!' },
  { id: 'zap',   name: '💥 Top Zapper',   desc: 'Clearing a row zaps 3 blocks off the top!' }
];

function rotateGemMatCW(mat) {
  const h = mat.length, w = mat[0].length;
  const out = Array.from({ length: w }, () => Array(h).fill(null));
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++)
      out[c][h - 1 - r] = mat[r][c];
  return out;
}

export function createFusion(host, comboId = 'alch_grav') {
  const useGravity = comboId === 'alch_grav' || comboId === 'prism_grav';
  const useElements = comboId === 'alch_grav' || comboId === 'alch_delv';
  const usePrism = comboId === 'prism_grav';
  const useDelver = comboId === 'delv_chrono' || comboId === 'alch_delv';
  const useChrono = comboId === 'delv_chrono';

  const COLS = useGravity ? 12 : 9;
  const ROWS = useGravity ? 12 : 16;
  const CELL = useGravity ? 26 : 28;
  host.setCanvasSize(COLS * CELL, ROWS * CELL);

  const particles = new ParticleSystem();
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = 0;
  let clears = 0;
  let specials = 0;
  let charges = 3;
  let round = 1;
  let roundClears = 0;
  let pieces = 0;
  let freezeMs = 0;
  let rotAnim = 0;
  let drafting = false;
  let gameOver = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockMoves = 0;
  const LOCK_DELAY = 400;
  let holdPiece = null;
  let holdUsed = false;
  const ownedPowers = new Set();
  const history = [];

  if (useElements) {
    for (let c = 0; c < COLS; c++) {
      if (c === Math.floor(COLS / 2)) continue;
      if (c % 2 === 0) board[ROWS - 1][c] = { kind: 'elem', type: 'ice' };
    }
  }

  const elemDeck = ['fire', 'water', 'ice', 'bomb', 'fire', 'water', 'stone'];
  const stdColors = ['#22d3ee', '#f472b6', '#a78bfa', '#34d399', '#fbbf24'];

  function makePiece() {
    pieces++;
    const isDrill = useDelver && ownedPowers.has('drill') && pieces % 3 === 0;
    if (isDrill) {
      return { shape: [[1], [1], [1]], kind: 'drill', color: '#facc15', drillLeft: 3, x: Math.floor(COLS / 2), y: 0 };
    }
    if (useElements) {
      const type = elemDeck[pieces % elemDeck.length];
      const shape = type === 'bomb' ? [[1, 1], [1, 1]] : pickRandomShard();
      return { shape, kind: 'elem', type, color: ELEMENTS[type].color, sym: ELEMENTS[type].sym, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
    }
    if (usePrism) {
      const shape = pickRandomShard();
      const c1 = Math.floor(Math.random() * GEMS.length);
      let c2 = Math.floor(Math.random() * (GEMS.length - 1));
      if (c2 >= c1) c2++;
      let idx = 0;
      const gems = shape.map((r) => r.map((v) => (v ? (idx++ % 2 === 0 ? GEMS[c1] : GEMS[c2]) : null)));
      return { shape, kind: 'prism', gems, color: GEMS[c1].color, sym: GEMS[c1].sym, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
    }
    const shape = pickRandomShard();
    const color = stdColors[Math.floor(Math.random() * stdColors.length)];
    return { shape, kind: 'std', color, sym: '', x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
  }

  let cur = makePiece();
  const queue = [makePiece(), makePiece(), makePiece()];

  function collides(p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++)
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nx = p.x + c + dx, ny = p.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    return false;
  }

  function settleWater() {
    for (let pass = 0; pass < 14; pass++) {
      let moved = false;
      for (let r = ROWS - 2; r >= 0; r--) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c]?.type !== 'water') continue;
          if (!board[r + 1][c]) { board[r + 1][c] = board[r][c]; board[r][c] = null; moved = true; }
          else {
            const d = Math.random() < 0.5 ? -1 : 1;
            if (c + d >= 0 && c + d < COLS && !board[r + 1][c + d] && !board[r][c + d]) {
              board[r + 1][c + d] = board[r][c]; board[r][c] = null; moved = true;
            }
          }
        }
      }
      if (!moved) break;
    }
  }

  function applyColumnGravity() {
    for (let c = 0; c < COLS; c++) {
      let w = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][c]) {
          if (r !== w) { board[w][c] = board[r][c]; board[r][c] = null; }
          w--;
        }
      }
    }
  }

  function resolvePrismClusters() {
    let chain = 0;
    while (true) {
      applyColumnGravity();
      const toClear = new Set();
      for (let gid = 1; gid <= GEMS.length; gid++) {
        const vis = Array.from({ length: ROWS }, () => new Uint8Array(COLS));
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!board[r][c] || vis[r][c] || board[r][c].gid !== gid) continue;
            const st = [[r, c]]; vis[r][c] = 1; const comp = [];
            while (st.length) {
              const [cy, cx] = st.pop(); comp.push([cy, cx]);
              for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const ny = cy + dy, nx = cx + dx;
                if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && !vis[ny][nx] && board[ny][nx]?.gid === gid) {
                  vis[ny][nx] = 1; st.push([ny, nx]);
                }
              }
            }
            if (comp.length >= 5) comp.forEach(([py, px]) => toClear.add(`${py},${px}`));
          }
        }
      }
      if (toClear.size === 0) break;
      chain++; clears++; specials++;
      const pts = toClear.size * 45 * chain;
      score += pts;
      for (const k of toClear) {
        const [py, px] = k.split(',').map(Number);
        particles.burst(px * CELL + CELL / 2, py * CELL + CELL / 2, board[py][px].color, 7, 125);
        board[py][px] = null;
      }
      SFX.bigClear();
      host.shake();
      particles.floatText((COLS * CELL) / 2, (ROWS * CELL) / 2, `💎 ${chain}× +${pts}`, '#f472b6');
      host.toast(`💎 FUSION CHAIN ${chain}×! +${pts}`);
    }
  }

  function resolveElemental(placed, type) {
    if (type === 'bomb') {
      const [cy, cx] = placed[0];
      let blasted = 0;
      for (let r = cy - 1; r <= cy + 2; r++)
        for (let c = cx - 1; c <= cx + 2; c++)
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c]) {
            particles.burst(c * CELL + CELL / 2, r * CELL + CELL / 2, '#fbbf24', 7, 140);
            board[r][c] = null; blasted++;
          }
      if (blasted) { specials++; score += blasted * 35; SFX.blast(); host.shake(); host.toast(`💣 BLAST ×${blasted}!`); }
    }
    if (type === 'fire' || type === 'ice') {
      let melted = 0;
      for (const [r, c] of placed) {
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (type === 'fire' && board[nr][nc]?.type === 'ice') { board[nr][nc] = { kind: 'elem', type: 'water' }; melted++; }
          else if (type === 'ice' && board[nr][nc]?.type === 'fire') { board[r][c] = { kind: 'elem', type: 'water' }; melted++; }
        }
      }
      if (melted) { specials++; score += melted * 50; SFX.melt(); host.toast(`🔥+❄ MELTED ${melted}!`); }
    }
    settleWater();
  }

  function openPowerPick() {
    const rem = FUSION_POWERS.filter((p) => !ownedPowers.has(p.id));
    if (!rem.length) { round++; roundClears = 0; syncHUD(); return; }
    drafting = true;
    SFX.perk();
    host.showCustomOverlay(`
      <div class="overlay-title" style="color:#fde047;">ROUND ${round} BEAT! 🎉</div>
      <div class="overlay-sub">Pick 1 Super Power:</div>
      ${rem.map((p) => `<button class="perk-btn" data-perk="${p.id}"><div class="perk-btn-title">${p.name}</div><div class="perk-btn-desc">${p.desc}</div></button>`).join('')}
    `, (btn) => {
      if (!btn.dataset.perk) return;
      ownedPowers.add(btn.dataset.perk);
      drafting = false; round++; roundClears = 0;
      host.hideOverlay(); syncHUD();
    });
  }

  function clearRows(bonusMult = 1) {
    if (usePrism) return;
    let count = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every((cell) => cell !== null)) {
        particles.rowSweep(r * CELL + CELL / 2, COLS * CELL, '#fde047');
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        count++; r++;
      }
    }
    if (count > 0) {
      const mult = (ownedPowers.has('combo') ? 3 : 1) * bonusMult;
      const pts = count * 160 * mult;
      clears += count; roundClears += count; score += pts;
      charges = Math.min(5, charges + 1);
      if (count >= 2 || mult > 1) SFX.bigClear(); else SFX.clear();
      Platform.haptic('success');
      particles.floatText((COLS * CELL) / 2, (ROWS - 3) * CELL, `+${pts}`, '#fde047');
      host.toast(`⚡ FUSION CLEAR! +${pts}`);
      if (useDelver && ownedPowers.has('combo')) {
        const idx = board.findIndex((row) => row.some((c) => c?.type === 'lava'));
        if (idx !== -1) { board.splice(idx, 1); board.unshift(Array(COLS).fill(null)); }
      }
      if (useDelver && ownedPowers.has('zap')) {
        let z = 0;
        for (let r = 0; r < ROWS && z < 3; r++)
          for (let c = 0; c < COLS && z < 3; c++)
            if (board[r][c]) { board[r][c] = null; z++; }
      }
      if (useDelver && roundClears >= 2) openPowerPick();
    }
  }

  function flipBoard(dir) {
    if (!useGravity || charges <= 0 || gameOver) return;
    charges--;
    const rot = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        if (dir === 'cw') rot[c][COLS - 1 - r] = board[r][c];
        else rot[ROWS - 1 - c][r] = board[r][c];
    board = rot;
    rotAnim = dir === 'cw' ? -Math.PI / 2 : Math.PI / 2;
    applyColumnGravity();
    if (useElements) settleWater();
    SFX.flip();
    Platform.haptic('medium');
    if (usePrism) resolvePrismClusters();
    else clearRows(2);
    cur.y = 0;
    if (collides(cur, 0, 0)) cur.x = Math.floor((COLS - cur.shape[0].length) / 2);
    syncHUD();
  }

  function lockPiece() {
    if (useChrono) {
      history.push({ board: board.map((r) => [...r]), cur: { ...cur, shape: cur.shape.map((r) => [...r]), y: 0 } });
      if (history.length > 3) history.shift();
    }
    const placed = [];
    for (let r = 0; r < cur.shape.length; r++)
      for (let c = 0; c < cur.shape[0].length; c++) {
        if (!cur.shape[r][c] || cur.y + r < 0) continue;
        if (cur.kind === 'elem') board[cur.y + r][cur.x + c] = { kind: 'elem', type: cur.type };
        else if (cur.kind === 'prism') { const g = cur.gems[r][c]; board[cur.y + r][cur.x + c] = { kind: 'prism', gid: g.id, color: g.color, glow: g.glow, sym: g.sym }; }
        else board[cur.y + r][cur.x + c] = { kind: 'std', color: cur.color };
        placed.push([cur.y + r, cur.x + c]);
      }
    SFX.lock();
    Platform.haptic('light');
    if (useElements && cur.kind === 'elem') resolveElemental(placed, cur.type);
    if (usePrism) resolvePrismClusters();
    else clearRows(freezeMs > 0 ? 2 : 1);

    if (useDelver && !drafting && round >= 2 && pieces % 4 === 0) {
      board.shift();
      const hole = Math.floor(Math.random() * COLS);
      board.push(Array.from({ length: COLS }, (_, c) => (c === hole ? null : { kind: 'elem', type: 'lava' })));
      SFX.hazard(); host.shake();
    }
    if (useGravity && pieces % 3 === 0) charges = Math.min(5, charges + 1);

    holdUsed = false; lockTimer = 0; lockMoves = 0;
    cur = queue.shift();
    queue.push(makePiece());
    if (collides(cur, 0, 0)) {
      gameOver = true; SFX.gameOver();
      host.onGameOver(score, `Fusion Clears: ${clears} · Specials: ${specials}`);
    }
    syncHUD();
  }

  function stepOrDrill() {
    if (!collides(cur, 0, 1)) { cur.y++; return true; }
    if (cur.kind === 'drill' && cur.drillLeft > 0 && cur.y + cur.shape.length < ROWS) {
      const ty = cur.y + cur.shape.length;
      if (board[ty][cur.x]) { board[ty][cur.x] = null; cur.drillLeft--; cur.y++; SFX.blast(); return true; }
    }
    return false;
  }

  function syncHUD() {
    const combo = FUSION_COMBOS.find((c) => c.id === comboId) || FUSION_COMBOS[0];
    host.setupClassUI({
      special1: useGravity ? '↺ Flip [Q]' : useChrono ? '❄️ Freeze [Q]' : null,
      special2: useGravity ? '↻ Flip [E]' : useChrono ? '⏪ Rewind [E]' : null,
      extraHtml: ownedPowers.size
        ? `<div class="hud-title">SUPER POWERS</div><div class="perk-pills">${Array.from(ownedPowers).map((id) => `<span class="perk-pill">${FUSION_POWERS.find((p) => p.id === id).name}</span>`).join('')}</div>`
        : ''
    });
    host.updateHUD({
      score,
      stat3Label: useDelver ? 'Round' : 'Clears',
      stat3Val: useDelver ? round : clears,
      stat4Label: useGravity ? 'Charges' : useChrono ? 'Time' : 'Combos',
      stat4Val: (useGravity || useChrono) ? '⚡'.repeat(charges) || '0' : specials,
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.color, symbol: holdPiece.sym || '' } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.color, symbol: q.sym || '' })),
      banner: freezeMs > 0 ? `❄️ TIME FROZEN (${(freezeMs / 1000).toFixed(1)}s)` : `${combo.icon} ${combo.shortName}`
    });
  }

  host.clearLog('⚡ Dual-Class Fusion active! Combine both powers for massive scores!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (Math.abs(rotAnim) > 0.01) rotAnim *= Math.pow(0.001, dt / 1000); else rotAnim = 0;
      if (gameOver || drafting) return;
      if (freezeMs > 0) { freezeMs = Math.max(0, freezeMs - dt); syncHUD(); return; }
      const speed = Math.max(300, (useChrono ? 580 : 740) - clears * 14);
      if (collides(cur, 0, 1) && !(cur.kind === 'drill' && cur.drillLeft > 0 && cur.y + cur.shape.length < ROWS)) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY) { lockTimer = 0; lockPiece(); }
      } else {
        lockTimer = 0;
        dropTimer += dt;
        if (dropTimer >= speed) { dropTimer = 0; if (!stepOrDrill()) lockPiece(); else lockMoves = 0; }
      }
    },
    draw(ctx) {
      ctx.fillStyle = getBoardBg('#090717');
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
      if (freezeMs > 0) { ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL); }

      ctx.save();
      if (useGravity) {
        ctx.translate((COLS * CELL) / 2, (ROWS * CELL) / 2);
        ctx.rotate(rotAnim);
        ctx.translate(-(COLS * CELL) / 2, -(ROWS * CELL) / 2);
      }

      ctx.strokeStyle = getGridLineColor();
      for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke(); }
      for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke(); }

      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          const cell = board[r][c];
          if (!cell) continue;
          if (cell.kind === 'elem') { const m = ELEMENTS[cell.type]; drawShardCell(ctx, c * CELL, r * CELL, CELL, m.color, m.sym, m.glow); }
          else if (cell.kind === 'prism') drawShardCell(ctx, c * CELL, r * CELL, CELL, cell.color, cell.sym, cell.glow);
          else drawShardCell(ctx, c * CELL, r * CELL, CELL, cell.color);
        }

      let gy = cur.y;
      while (!collides(cur, 0, gy - cur.y + 1)) gy++;
      ctx.save(); ctx.globalAlpha = 0.22;
      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++)
          if (cur.shape[r][c]) drawShardCell(ctx, (cur.x + c) * CELL, (gy + r) * CELL, CELL, cur.kind === 'prism' ? cur.gems[r][c].color : cur.color);
      ctx.restore();

      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++) {
          if (!cur.shape[r][c]) continue;
          if (cur.kind === 'prism') { const g = cur.gems[r][c]; drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, g.color, g.sym, g.glow); }
          else drawShardCell(ctx, (cur.x + c) * CELL, (cur.y + r) * CELL, CELL, cur.color, cur.kind === 'drill' && r === cur.shape.length - 1 ? '▼' : (cur.sym || ''), cur.color);
        }

      ctx.restore();
      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || drafting) return;
      const bump = () => { if (collides(cur, 0, 1) && lockMoves < 6) { lockTimer = 0; lockMoves++; } };
      if (act === 'left' && !collides(cur, -1, 0)) { cur.x--; bump(); SFX.move(); }
      if (act === 'right' && !collides(cur, 1, 0)) { cur.x++; bump(); SFX.move(); }
      if (act === 'rotate') {
        const rot = rotateCW(cur.shape);
        if (!collides(cur, 0, 0, rot)) { cur.shape = rot; if (cur.kind === 'prism') cur.gems = rotateGemMatCW(cur.gems); bump(); SFX.rotate(); }
      }
      if (act === 'down') { if (!stepOrDrill()) lockPiece(); dropTimer = 0; }
      if (act === 'drop') { while (stepOrDrill()) {} lockPiece(); dropTimer = 0; }
      if (act === 'hold' && !holdUsed) {
        holdUsed = true; SFX.rotate();
        if (!holdPiece) { holdPiece = { ...cur }; cur = queue.shift(); queue.push(makePiece()); }
        else { const s = { ...cur }; cur = { ...holdPiece, x: Math.floor((COLS - holdPiece.shape[0].length) / 2), y: 0 }; holdPiece = s; }
        syncHUD();
      }
      if (act === 'special1') {
        if (useGravity) flipBoard('ccw');
        else if (useChrono && charges > 0) { charges--; freezeMs = 4500; SFX.flip(); host.toast('❄️ TIME FROZEN!'); syncHUD(); }
      }
      if (act === 'special2') {
        if (useGravity) flipBoard('cw');
        else if (useChrono && charges > 0 && history.length) {
          charges--; const snap = history.pop(); board = snap.board; cur = snap.cur; SFX.perk(); host.toast('⏪ REWOUND!'); syncHUD();
        }
      }
    }
  };
}
