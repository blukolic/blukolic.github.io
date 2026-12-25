import { createRng, generateTray, isRotatable, rotatePiece } from './pieces.js';

export const HAMMER_MAX = 8;

export function createGameState(artifact) {
  const size = artifact.size;
  const seed = artifact.seed ?? (Date.now() ^ Math.floor(Math.random() * 1e9));
  const rng = createRng(seed);

  let highestTier = 1;
  const board = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const code = artifact.layout ? artifact.layout[r][c] : '.';
      if (code === 'X') {
        return { kind: 'pillar', tier: 0 };
      }
      if (code === 'L') {
        return { kind: 'locked', tier: 0, hp: 1 };
      }
      if (code === 'O') {
        return { kind: 'locked', tier: 0, hp: 2 };
      }
      if (code === 'A') {
        return { kind: 'slot', tier: 0, anvil: true };
      }
      const num = Number(code);
      if (num >= 1 && num <= 6) {
        if (num > highestTier) highestTier = num;
        return { kind: 'slot', tier: num };
      }
      return { kind: 'slot', tier: 0 };
    })
  );

  const state = {
    artifact,
    size,
    rng,
    board,
    tray: [null, null, null],
    holdPiece: null,
    holdUsedThisTurn: false,
    hammerCharge: 0,
    reviveUsed: false,
    score: 0,
    moves: 0,
    highestTier,
    bestChain: 0,
    endless: Boolean(artifact.isEndless),
    pendingWild: false,
    startTime: Date.now(),
    endTime: null,
    status: 'playing', // 'playing' | 'won' | 'lost'
  };

  state.tray = generateTray({
    rng,
    maxSpawnTier: 2,
    canFitFn: (piece) => canFitAnywhere(state.board, piece),
  });

  return state;
}

export function continueEndless(state) {
  state.endless = true;
  state.status = 'playing';
  state.endTime = null;

  if (state.tray.every((p) => p === null)) {
    const maxSpawnTier = state.highestTier >= 3 ? 3 : 2;
    const forceWild = Boolean(state.pendingWild);
    state.pendingWild = false;
    state.tray = generateTray({
      rng: state.rng,
      maxSpawnTier,
      canFitFn: (p) => canFitAnywhere(state.board, p),
      forceWild,
    });
  }

  if (!hasAnyValidMove(state)) {
    state.status = 'lost';
    state.endTime = Date.now();
  }

  return state;
}

export function canPlacePiece(board, piece, startR, startC) {
  if (!piece) return false;
  const size = board.length;
  for (const { dr, dc } of piece.cells) {
    const r = startR + dr;
    const c = startC + dc;
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    const cell = board[r][c];
    if (cell.kind !== 'slot' || cell.tier !== 0) return false;
  }
  return true;
}

function canFitSingleOrientation(board, piece) {
  if (!piece) return false;
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (canPlacePiece(board, piece, r, c)) return true;
    }
  }
  return false;
}

export function canFitAnywhere(board, piece) {
  if (!piece) return false;
  if (canFitSingleOrientation(board, piece)) return true;
  if (isRotatable(piece)) {
    const rotated = rotatePiece(piece);
    if (canFitSingleOrientation(board, rotated)) return true;
  }
  return false;
}

function hasAnyGemOnBoard(board) {
  for (const row of board) {
    for (const cell of row) {
      if (cell.kind === 'slot' && cell.tier !== 0) return true;
    }
  }
  return false;
}

export function hasAnyValidMove(state) {
  if (state.tray.some((piece) => piece && canFitAnywhere(state.board, piece))) {
    return true;
  }
  if (!state.holdUsedThisTurn && state.holdPiece && canFitAnywhere(state.board, state.holdPiece)) {
    return true;
  }
  if ((state.hammerCharge || 0) >= HAMMER_MAX && hasAnyGemOnBoard(state.board)) {
    return true;
  }
  return false;
}

export function swapHoldPiece(state, trayIdx) {
  if (!state || state.status !== 'playing' || state.holdUsedThisTurn) {
    return { valid: false };
  }
  if (trayIdx < 0 || trayIdx >= state.tray.length) {
    return { valid: false };
  }
  const trayPiece = state.tray[trayIdx];
  const held = state.holdPiece;
  if (!trayPiece && !held) {
    return { valid: false };
  }

  state.holdPiece = trayPiece || null;
  state.tray[trayIdx] = held || null;
  state.holdUsedThisTurn = true;

  // If stashing emptied the tray, deal a fresh tray immediately
  if (state.tray.every((p) => p === null)) {
    const maxSpawnTier = state.highestTier >= 3 ? 3 : 2;
    const forceWild = Boolean(state.pendingWild);
    state.pendingWild = false;
    state.tray = generateTray({
      rng: state.rng,
      maxSpawnTier,
      canFitFn: (p) => canFitAnywhere(state.board, p),
      forceWild,
    });
  }

  if (!hasAnyValidMove(state)) {
    state.status = 'lost';
    state.endTime = Date.now();
  }

  return {
    valid: true,
    holdPiece: state.holdPiece,
    tray: state.tray,
    status: state.status,
  };
}

export function applyHammerSmash(state, r, c) {
  if (!state || state.status !== 'playing' || (state.hammerCharge || 0) < HAMMER_MAX) {
    return { valid: false };
  }
  if (r < 0 || r >= state.size || c < 0 || c >= state.size) {
    return { valid: false };
  }
  const cell = state.board[r][c];
  if (!cell || cell.kind !== 'slot' || !cell.tier) {
    return { valid: false };
  }

  const smashedTier = cell.tier;
  cell.tier = 0;
  state.hammerCharge = 0;

  // Recompute highest tier on board
  let maxT = 1;
  for (const row of state.board) {
    for (const cItem of row) {
      if (typeof cItem.tier === 'number' && cItem.tier > maxT) maxT = cItem.tier;
    }
  }
  state.highestTier = maxT;

  if (!hasAnyValidMove(state)) {
    state.status = 'lost';
    state.endTime = Date.now();
  }

  return {
    valid: true,
    r,
    c,
    smashedTier,
    status: state.status,
  };
}

export function applyRevive(state) {
  if (!state || state.reviveUsed || state.status !== 'lost') {
    return { valid: false };
  }

  const gems = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      const cell = state.board[r][c];
      if (cell.kind === 'slot' && cell.tier !== 0) {
        const tierVal = cell.tier === 'wild' ? 99 : Number(cell.tier) || 1;
        gems.push({ r, c, tierVal });
      }
    }
  }

  if (gems.length === 0) {
    return { valid: false };
  }

  // Clear up to 3 lowest-tier gems
  gems.sort((a, b) => a.tierVal - b.tierVal);
  const toClear = gems.slice(0, 3);
  const clearedCoords = [];
  for (const g of toClear) {
    state.board[g.r][g.c].tier = 0;
    clearedCoords.push([g.r, g.c]);
  }

  state.reviveUsed = true;
  state.status = 'playing';
  state.endTime = null;
  state.holdUsedThisTurn = false;

  // Guarantee at least 1 playable piece after revive
  if (!hasAnyValidMove(state)) {
    const slotIdx = state.tray.findIndex((p) => p !== null);
    const targetIdx = slotIdx >= 0 ? slotIdx : 0;
    state.tray[targetIdx] = {
      id: `revive-single-${Date.now()}`,
      shapeId: 'single',
      cells: [{ dr: 0, dc: 0, tier: 1 }],
      rows: 1,
      cols: 1,
    };
  }

  return {
    valid: true,
    clearedCoords,
  };
}

const ORTHO_DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function findConnectedMergeComponent(board, startR, startC, targetTier, maxMergeTier = 5) {
  const size = board.length;
  if (typeof targetTier !== 'number' || targetTier <= 0 || targetTier > maxMergeTier) {
    return { component: [], hasTargetTier: false };
  }

  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const queue = [[startR, startC]];
  const component = [];
  let hasTargetTier = false;
  visited[startR][startC] = true;

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    component.push([r, c]);
    if (board[r][c].tier === targetTier) hasTargetTier = true;

    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (visited[nr][nc]) continue;
      const neighbor = board[nr][nc];
      if (
        neighbor.kind === 'slot' &&
        (neighbor.tier === targetTier || neighbor.tier === 'wild')
      ) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }

  return { component, hasTargetTier };
}

function damageAdjacentLocked(board, coords, crackedKeys, shatteredKeys, stepCracked, stepShattered) {
  const size = board.length;
  const hitThisStep = new Set();
  for (const [r, c] of coords) {
    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const key = `${nr},${nc}`;
      if (hitThisStep.has(key)) continue;
      const cell = board[nr][nc];
      if (cell.kind === 'locked') {
        hitThisStep.add(key);
        const nextHp = (cell.hp ?? 1) - 1;
        if (nextHp <= 0) {
          cell.kind = 'slot';
          cell.tier = 0;
          delete cell.hp;
          shatteredKeys.add(key);
          stepShattered.push(key);
        } else {
          cell.hp = nextHp;
          crackedKeys.add(key);
          stepCracked.push(key);
        }
      }
    }
  }
}

function applyMergeAtAnchor(
  board,
  anchorR,
  anchorC,
  targetTier,
  component,
  merges,
  allConsumedKeys,
  crackedKeys,
  shatteredKeys,
  allowSupernova
) {
  const usedWild = component.some(([cr, cc]) => board[cr][cc].tier === 'wild');
  const anvilBonus = Boolean(board[anchorR][anchorC].anvil);
  const stepCracked = [];
  const stepShattered = [];
  const componentSnapshot = component.map(([cr, cc]) => ({
    r: cr,
    c: cc,
    tier: board[cr][cc].tier,
  }));

  for (const [cr, cc] of component) {
    board[cr][cc].tier = 0;
    allConsumedKeys.add(`${cr},${cc}`);
  }

  // Endless Mode Supernova: 3+ Tier 6 Suns explode in a 3x3 blast!
  if (allowSupernova && targetTier === 6) {
    const size = board.length;
    const blastCoords = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const br = anchorR + dr;
        const bc = anchorC + dc;
        if (br < 0 || br >= size || bc < 0 || bc >= size) continue;
        const bCell = board[br][bc];
        if (bCell.kind === 'slot' && bCell.tier !== 0) {
          bCell.tier = 0;
          allConsumedKeys.add(`${br},${bc}`);
          blastCoords.push([br, bc]);
        } else if (bCell.kind === 'locked') {
          const key = `${br},${bc}`;
          bCell.kind = 'slot';
          bCell.tier = 0;
          delete bCell.hp;
          shatteredKeys.add(key);
          stepShattered.push(key);
          blastCoords.push([br, bc]);
        }
      }
    }
    damageAdjacentLocked(board, component, crackedKeys, shatteredKeys, stepCracked, stepShattered);
    board[anchorR][anchorC].tier = 0;
    merges.push({
      r: anchorR,
      c: anchorC,
      fromTier: 6,
      toTier: 7,
      count: component.length,
      component,
      componentSnapshot,
      megaMerge: component.length >= 4,
      anvilBonus,
      usedWild,
      supernova: true,
      blastCoords,
      stepCracked,
      stepShattered,
    });
    return;
  }

  damageAdjacentLocked(board, component, crackedKeys, shatteredKeys, stepCracked, stepShattered);
  const nextTier = targetTier + 1;
  board[anchorR][anchorC].tier = nextTier;
  merges.push({
    r: anchorR,
    c: anchorC,
    fromTier: targetTier,
    toTier: nextTier,
    count: component.length,
    component,
    componentSnapshot,
    megaMerge: component.length >= 4,
    anvilBonus,
    usedWild,
    supernova: false,
    blastCoords: [],
    stepCracked,
    stepShattered,
  });
}

function resolveMergesOnBoard(board, placedCoords, { allowSupernova = false } = {}) {
  const merges = [];
  const allConsumedKeys = new Set();
  const crackedKeys = new Set();
  const shatteredKeys = new Set();
  const maxMergeTier = allowSupernova ? 6 : 5;

  for (const [anchorR, anchorC] of placedCoords) {
    // If a Wild Gem was placed here, bridge the highest adjacent tier with 3+ connected gems
    if (board[anchorR][anchorC].tier === 'wild') {
      for (let t = maxMergeTier; t >= 1; t--) {
        const { component, hasTargetTier } = findConnectedMergeComponent(
          board,
          anchorR,
          anchorC,
          t,
          maxMergeTier
        );
        if (hasTargetTier && component.length >= 3) {
          applyMergeAtAnchor(
            board,
            anchorR,
            anchorC,
            t,
            component,
            merges,
            allConsumedKeys,
            crackedKeys,
            shatteredKeys,
            allowSupernova
          );
          break;
        }
      }
    }

    // Cascade loop at this anchor
    while (
      typeof board[anchorR][anchorC].tier === 'number' &&
      board[anchorR][anchorC].tier > 0 &&
      board[anchorR][anchorC].tier <= maxMergeTier
    ) {
      const currentTier = board[anchorR][anchorC].tier;
      const { component } = findConnectedMergeComponent(
        board,
        anchorR,
        anchorC,
        currentTier,
        maxMergeTier
      );
      if (component.length < 3) break;

      applyMergeAtAnchor(
        board,
        anchorR,
        anchorC,
        currentTier,
        component,
        merges,
        allConsumedKeys,
        crackedKeys,
        shatteredKeys,
        allowSupernova
      );
    }
  }

  return { merges, allConsumedKeys, crackedKeys, shatteredKeys };
}

export function previewPlacement(state, piece, startR, startC) {
  if (!canPlacePiece(state.board, piece, startR, startC)) return null;
  const clone = state.board.map((row) => row.map((c) => ({ ...c })));
  const placedCoords = [];
  for (const { dr, dc, tier } of piece.cells) {
    const r = startR + dr;
    const c = startC + dc;
    clone[r][c].tier = tier;
    placedCoords.push([r, c]);
  }
  return resolveMergesOnBoard(clone, placedCoords, {
    allowSupernova: Boolean(state.endless),
  });
}

export function applyPlacement(state, trayIdx, startR, startC) {
  const piece = state.tray[trayIdx];
  if (!canPlacePiece(state.board, piece, startR, startC)) {
    return { valid: false };
  }

  const placedCoords = [];
  for (const { dr, dc, tier } of piece.cells) {
    const r = startR + dr;
    const c = startC + dc;
    state.board[r][c].tier = tier;
    placedCoords.push([r, c]);
  }

  state.tray[trayIdx] = null;
  state.moves += 1;
  state.holdUsedThisTurn = false;

  const { merges, allConsumedKeys, crackedKeys, shatteredKeys } = resolveMergesOnBoard(
    state.board,
    placedCoords,
    { allowSupernova: Boolean(state.endless) }
  );
  const chainCount = merges.length;
  if (chainCount > state.bestChain) state.bestChain = chainCount;

  const supernovaTriggered = merges.some((m) => m.supernova);
  const wildEarned = chainCount >= 3 || supernovaTriggered;
  if (wildEarned) {
    state.pendingWild = true;
  }

  // Update highest tier on board
  let maxT = 1;
  for (const row of state.board) {
    for (const cell of row) {
      if (typeof cell.tier === 'number' && cell.tier > maxT) maxT = cell.tier;
    }
  }
  if (supernovaTriggered && maxT < 6) {
    maxT = 6;
  }
  state.highestTier = maxT;

  // Score calculation + Forge Hammer charge
  let earnedScore = piece.cells.length * 10;
  let megaMerge = false;
  let anvilTriggered = false;
  let hammerGained = 0;

  merges.forEach((m, idx) => {
    let mergeScore;
    if (m.supernova) {
      mergeScore = 2500 + (m.blastCoords?.length || 0) * 100;
    } else {
      mergeScore = m.count * m.toTier * 20 * (idx + 1);
      if (m.count >= 4) {
        mergeScore *= 2;
        megaMerge = true;
      }
      if (m.anvilBonus) {
        mergeScore *= 2;
        anvilTriggered = true;
      }
    }
    earnedScore += mergeScore;
    hammerGained += m.anvilBonus ? 2 : 1;
  });

  if (hammerGained > 0) {
    state.hammerCharge = Math.min(HAMMER_MAX, (state.hammerCharge || 0) + hammerGained);
  }

  const freeUndo = megaMerge;
  state.score += earnedScore;

  // Check Win (skipped when playing in Endless mode)
  if (!state.endless && state.highestTier >= state.artifact.targetTier) {
    state.status = 'won';
    state.endTime = Date.now();
  } else {
    if (state.tray.every((p) => p === null)) {
      const maxSpawnTier = state.highestTier >= 3 ? 3 : 2;
      const forceWild = Boolean(state.pendingWild);
      state.pendingWild = false;
      state.tray = generateTray({
        rng: state.rng,
        maxSpawnTier,
        canFitFn: (p) => canFitAnywhere(state.board, p),
        forceWild,
      });
    }

    if (!hasAnyValidMove(state)) {
      state.status = 'lost';
      state.endTime = Date.now();
    }
  }

  return {
    valid: true,
    placedCoords,
    merges,
    allConsumedKeys,
    crackedKeys,
    shatteredKeys,
    chainCount,
    earnedScore,
    megaMerge,
    anvilTriggered,
    supernovaTriggered,
    freeUndo,
    wildEarned,
    hammerCharge: state.hammerCharge,
    highestTier: state.highestTier,
    status: state.status,
  };
}

function serializePiece(piece) {
  if (!piece) return null;
  return {
    id: piece.id,
    shapeId: piece.shapeId,
    cells: piece.cells.map((c) => ({ dr: c.dr, dc: c.dc, tier: c.tier })),
    rows: piece.rows,
    cols: piece.cols,
    rot: piece.rot || 0,
  };
}

function restorePiece(piece) {
  if (!piece || !Array.isArray(piece.cells)) return null;
  return {
    id: piece.id,
    shapeId: piece.shapeId,
    cells: piece.cells.map((c) => ({ dr: c.dr, dc: c.dc, tier: c.tier })),
    rows: piece.rows,
    cols: piece.cols,
    rot: Number(piece.rot) || 0,
  };
}

export function serializeGameState(state) {
  if (!state) return null;
  const baseSeed = state.artifact?.seed ?? Date.now();
  const rngSeed = (baseSeed ^ Math.imul(state.moves || 0, 2654435761) ^ (state.score || 0)) >>> 0;
  return {
    artifact: state.artifact,
    size: state.size,
    board: state.board.map((row) =>
      row.map((cell) => {
        const out = { kind: cell.kind, tier: cell.tier };
        if (cell.kind === 'locked') out.hp = cell.hp ?? 1;
        if (cell.anvil) out.anvil = true;
        return out;
      })
    ),
    tray: state.tray.map(serializePiece),
    holdPiece: serializePiece(state.holdPiece),
    holdUsedThisTurn: Boolean(state.holdUsedThisTurn),
    hammerCharge: Number(state.hammerCharge) || 0,
    reviveUsed: Boolean(state.reviveUsed),
    score: state.score,
    moves: state.moves,
    highestTier: state.highestTier,
    bestChain: state.bestChain,
    endless: Boolean(state.endless),
    pendingWild: Boolean(state.pendingWild),
    startTime: state.startTime,
    endTime: state.endTime ?? null,
    status: state.status,
    rngSeed,
  };
}

export function restoreGameState(saved) {
  if (
    !saved ||
    typeof saved !== 'object' ||
    !saved.artifact ||
    !Array.isArray(saved.board) ||
    saved.board.length === 0 ||
    !Array.isArray(saved.tray)
  ) {
    return null;
  }

  const size = saved.size || saved.board.length;
  if (saved.board.some((row) => !Array.isArray(row) || row.length !== size)) {
    return null;
  }

  const seed = saved.rngSeed ?? saved.artifact.seed ?? Date.now();
  const rng = createRng(seed);

  const board = saved.board.map((row) =>
    row.map((cell) => {
      const kind = cell?.kind || 'slot';
      const out = { kind, tier: cell?.tier ?? 0 };
      if (kind === 'locked') out.hp = Number(cell?.hp) || 1;
      if (cell?.anvil) out.anvil = true;
      return out;
    })
  );

  const tray = [0, 1, 2].map((i) => restorePiece(saved.tray[i]));

  return {
    artifact: saved.artifact,
    size,
    rng,
    board,
    tray,
    holdPiece: restorePiece(saved.holdPiece),
    holdUsedThisTurn: Boolean(saved.holdUsedThisTurn),
    hammerCharge: Math.min(HAMMER_MAX, Math.max(0, Number(saved.hammerCharge) || 0)),
    reviveUsed: Boolean(saved.reviveUsed),
    score: Number(saved.score) || 0,
    moves: Number(saved.moves) || 0,
    highestTier: Number(saved.highestTier) || 1,
    bestChain: Number(saved.bestChain) || 0,
    endless: Boolean(saved.endless),
    pendingWild: Boolean(saved.pendingWild),
    startTime: Number(saved.startTime) || Date.now(),
    endTime: saved.endTime ?? null,
    status: saved.status || 'playing',
  };
}
