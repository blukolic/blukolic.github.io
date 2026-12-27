import { SFX } from '../audio.js';
import { pickRandomShard, rotateCW, getBoardBg } from '../shapes.js';
import { ParticleSystem } from '../particles.js';

const MINERALS = [
  { id: 1, name: 'Aqua',  shades: ['#06b6d4', '#22d3ee', '#0891b2'] },
  { id: 2, name: 'Amber', shades: ['#f59e0b', '#fbbf24', '#d97706'] },
  { id: 3, name: 'Berry', shades: ['#ec4899', '#f472b6', '#db2777'] },
  { id: 4, name: 'Jade',  shades: ['#10b981', '#34d399', '#059669'] }
];

export function createSandweaver(host, levelCfg = null) {
  const GW = 64;
  const GH = 100;
  const SCALE = 4;
  const SUB = 6;
  host.setCanvasSize(GW * SCALE, GH * SCALE);

  const particles = new ParticleSystem();
  const grid = Array.from({ length: GH }, () => Array(GW).fill(null));
  let score = 0;
  let bands = 0;
  let grainsCleared = 0;
  let gameOver = false;
  let won = false;
  let clearingCells = [];
  let clearTimer = 0;
  let checkCooldown = 0;
  let fallAccum = 0;
  let pieceNum = 0;
  let holdPiece = null;
  let holdUsed = false;

  // Start clean (no free auto-win dunes); on Level 4+, add small mixed non-matching mounds for extra challenge
  if (levelCfg && levelCfg.level >= 4) {
    for (let x = 0; x < 18; x++) {
      const h = 5 + Math.floor(Math.sin(x * 0.25) * 2);
      for (let y = GH - 1; y >= GH - h; y--) grid[y][x] = { cid: 2, shade: MINERALS[1].shades[(x + y) % 3] };
    }
    for (let x = GW - 18; x < GW; x++) {
      const h = 5 + Math.floor(Math.cos(x * 0.25) * 2);
      for (let y = GH - 1; y >= GH - h; y--) grid[y][x] = { cid: 3, shade: MINERALS[2].shades[(x + y) % 3] };
    }
  }

  function makePiece() {
    const shape = pickRandomShard();
    const mineral = MINERALS[Math.floor(Math.random() * MINERALS.length)];
    pieceNum++;
    return { shape, mineral, x: Math.floor((GW - shape[0].length * SUB) / 2), y: 0 };
  }

  let cur = makePiece();
  const queue = [makePiece(), makePiece(), makePiece()];

  function collides(p, dx = 0, dy = 0, shape = p.shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        for (let sy = 0; sy < SUB; sy++) {
          for (let sx = 0; sx < SUB; sx++) {
            const gx = p.x + c * SUB + sx + dx;
            const gy = Math.floor(p.y) + r * SUB + sy + dy;
            if (gx < 0 || gx >= GW || gy >= GH) return true;
            if (gy >= 0 && grid[gy][gx]) return true;
          }
        }
      }
    }
    return false;
  }

  function dissolvePiece() {
    for (let r = 0; r < cur.shape.length; r++)
      for (let c = 0; c < cur.shape[0].length; c++) {
        if (!cur.shape[r][c]) continue;
        for (let sy = 0; sy < SUB; sy++)
          for (let sx = 0; sx < SUB; sx++) {
            const gx = cur.x + c * SUB + sx;
            const gy = Math.floor(cur.y) + r * SUB + sy;
            if (gy >= 0 && gy < GH && gx >= 0 && gx < GW) {
              grid[gy][gx] = { cid: cur.mineral.id, shade: cur.mineral.shades[(gx + gy) % 3] };
            }
          }
      }
    SFX.lock();
    holdUsed = false;
    cur = queue.shift();
    queue.push(makePiece());
    if (collides(cur, 0, 0)) {
      gameOver = true;
      SFX.gameOver();
      host.onGameOver(score, `Wall-to-Wall Veins: ${bands} · Grains: ${grainsCleared}`);
    }
    syncHUD();
  }

  function stepSand() {
    for (let y = GH - 2; y >= 0; y--) {
      const ltr = y % 2 === 0;
      for (let i = 0; i < GW; i++) {
        const x = ltr ? i : GW - 1 - i;
        const cell = grid[y][x];
        if (!cell) continue;
        if (!grid[y + 1][x]) {
          grid[y + 1][x] = cell;
          grid[y][x] = null;
        } else if (y < GH - 2) {
          // Steeper 2:1 sand slope: only slides diagonally if there's a 2-cell drop-off
          // Prevents AFK center-dropping from spreading into a free wall-to-wall pyramid!
          const dir = Math.random() < 0.5 ? -1 : 1;
          const canSlide = (d) =>
            x + d >= 0 && x + d < GW &&
            !grid[y + 1][x + d] &&
            !grid[y + 2][x + d];

          if (canSlide(dir)) {
            grid[y + 1][x + dir] = cell;
            grid[y][x] = null;
          } else if (canSlide(-dir)) {
            grid[y + 1][x - dir] = cell;
            grid[y][x] = null;
          }
        }
      }
    }
  }

  function checkLevelWin() {
    if (!levelCfg || won) return;
    const val = levelCfg.goalType === 'grains' ? grainsCleared : bands;
    if (val >= levelCfg.goalTarget) {
      won = true;
      SFX.bigClear();
      host.onLevelComplete(score, levelCfg.level, `Goal Complete: ${levelCfg.goalText}`);
    }
  }

  function checkWallToWall() {
    if (clearingCells.length > 0) return;
    const visited = Array.from({ length: GH }, () => new Uint8Array(GW));
    for (let y = 0; y < GH; y++) {
      const start = grid[y][0];
      if (!start || visited[y][0]) continue;
      const cid = start.cid;
      const stack = [[y, 0]];
      visited[y][0] = 1;
      const comp = [];
      let reachedRight = false;

      while (stack.length) {
        const [cy, cx] = stack.pop();
        comp.push([cy, cx]);
        if (cx === GW - 1) reachedRight = true;
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ny = cy + dy, nx = cx + dx;
          if (ny >= 0 && ny < GH && nx >= 0 && nx < GW && !visited[ny][nx] && grid[ny][nx] && grid[ny][nx].cid === cid) {
            visited[ny][nx] = 1;
            stack.push([ny, nx]);
          }
        }
      }

      if (reachedRight && comp.length >= GW) {
        clearingCells = comp;
        clearTimer = 250;
        const m = MINERALS.find((x) => x.id === cid);
        SFX.bigClear();
        host.shake();
        particles.floatText((GW * SCALE) / 2, (GH * SCALE) * 0.45, `+${comp.length * 2}`, '#67e8f9');
        host.toast(`⏳ ${m.name.toUpperCase()} VEIN! +${comp.length * 2}`);
        host.log(`Connected ${m.name} sand wall-to-wall (${comp.length} grains)!`);
        return;
      }
    }
  }

  function doHold() {
    if (holdUsed || gameOver || won || clearingCells.length > 0) return;
    holdUsed = true;
    SFX.rotate();
    if (!holdPiece) {
      holdPiece = { shape: cur.shape, mineral: cur.mineral };
      cur = queue.shift();
      queue.push(makePiece());
    } else {
      const swap = { shape: cur.shape, mineral: cur.mineral };
      cur = { shape: holdPiece.shape, mineral: holdPiece.mineral, x: Math.floor((GW - holdPiece.shape[0].length * SUB) / 2), y: 0 };
      holdPiece = swap;
    }
    syncHUD();
  }

  function syncHUD() {
    const prog = levelCfg
      ? `${levelCfg.goalType === 'grains' ? grainsCleared : bands}/${levelCfg.goalTarget}`
      : null;
    host.updateHUD({
      score,
      stat3Label: 'Veins',
      stat3Val: bands,
      stat4Label: 'Grains',
      stat4Val: grainsCleared,
      hold: holdPiece ? { shape: holdPiece.shape, color: holdPiece.mineral.shades[1], symbol: '' } : null,
      queue: queue.map((q) => ({ shape: q.shape, color: q.mineral.shades[1], symbol: '' })),
      banner: levelCfg ? `${levelCfg.title}: ${levelCfg.goalText} (${prog})` : 'Bridge 1 sand color from LEFT wall to RIGHT wall!'
    });
  }

  host.setupClassUI({ special1: null, special2: null, extraHtml: '' });
  host.clearLog('Steer & stack one color from the LEFT wall all the way to the RIGHT wall!');
  syncHUD();

  return {
    getScore: () => score,
    update(dt) {
      particles.update(dt);
      if (gameOver || won) return;
      if (clearingCells.length > 0) {
        clearTimer -= dt;
        if (clearTimer <= 0) {
          for (let i = 0; i < clearingCells.length; i++) {
            const [y, x] = clearingCells[i];
            if (i % 18 === 0 && grid[y][x]) particles.burst(x * SCALE, y * SCALE, grid[y][x].shade, 3, 90);
            grid[y][x] = null;
          }
          bands++;
          grainsCleared += clearingCells.length;
          score += clearingCells.length * 2;
          clearingCells = [];
          checkLevelWin();
          if (!won) syncHUD();
        }
        return;
      }

      stepSand();
      stepSand();

      checkCooldown += dt;
      if (checkCooldown >= 130) {
        checkCooldown = 0;
        checkWallToWall();
      }

      const speedFactor = levelCfg ? (0.029 / levelCfg.speedMult) : 0.029;
      fallAccum += dt * speedFactor;
      while (fallAccum >= 1) {
        fallAccum -= 1;
        if (!collides(cur, 0, 1)) cur.y += 1;
        else { dissolvePiece(); break; }
      }
    },
    draw(ctx) {
      ctx.fillStyle = getBoardBg('#070a14');
      ctx.fillRect(0, 0, GW * SCALE, GH * SCALE);

      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.fillRect(0, 0, 4, GH * SCALE);
      ctx.fillRect(GW * SCALE - 4, 0, 4, GH * SCALE);

      for (let y = 0; y < GH; y++) {
        for (let x = 0; x < GW; x++) {
          const cell = grid[y][x];
          if (!cell) continue;
          ctx.fillStyle = cell.shade;
          ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
        }
      }

      if (clearingCells.length > 0) {
        ctx.fillStyle = '#ffffff';
        for (const [y, x] of clearingCells) ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }

      for (let r = 0; r < cur.shape.length; r++)
        for (let c = 0; c < cur.shape[0].length; c++) {
          if (!cur.shape[r][c]) continue;
          for (let sy = 0; sy < SUB; sy++)
            for (let sx = 0; sx < SUB; sx++) {
              const gx = cur.x + c * SUB + sx;
              const gy = Math.floor(cur.y) + r * SUB + sy;
              ctx.fillStyle = cur.mineral.shades[(gx + gy) % 3];
              ctx.fillRect(gx * SCALE, gy * SCALE, SCALE, SCALE);
            }
        }

      particles.draw(ctx);
    },
    action(act) {
      if (gameOver || won || clearingCells.length > 0) return;
      if (act === 'left' && !collides(cur, -3, 0)) cur.x -= 3;
      if (act === 'right' && !collides(cur, 3, 0)) cur.x += 3;
      if (act === 'rotate') {
        const rot = rotateCW(cur.shape);
        if (!collides(cur, 0, 0, rot)) { cur.shape = rot; SFX.rotate(); }
      }
      if (act === 'down') {
        for (let i = 0; i < 4; i++) {
          if (!collides(cur, 0, 1)) cur.y += 1;
          else { dissolvePiece(); break; }
        }
      }
      if (act === 'drop') {
        while (!collides(cur, 0, 1)) cur.y += 1;
        dissolvePiece();
      }
      if (act === 'hold') doHold();
    }
  };
}
