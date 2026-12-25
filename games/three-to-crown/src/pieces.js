// Gem tiers, domino/singleton shapes, and smart tray generation.

export const TIER_META = {
  1: { label: '1', name: 'Amber', className: 'tier-1', hex: '#f59e0b', emoji: '🟧' },
  2: { label: '2', name: 'Teal', className: 'tier-2', hex: '#2dd4bf', emoji: '🟦' },
  3: { label: '3', name: 'Coral', className: 'tier-3', hex: '#fb7185', emoji: '🟥' },
  4: { label: '4', name: 'Violet', className: 'tier-4', hex: '#a78bfa', emoji: '🟪' },
  5: { label: '★', name: 'Crown', className: 'tier-5', hex: '#f4c452', emoji: '👑' },
  6: { label: '☀', name: 'Sun', className: 'tier-6', hex: '#fff7d6', emoji: '☀️' },
  wild: { label: '✦', name: 'Wild', className: 'tier-wild', hex: '#e879f9', emoji: '✨' },
};

const SHAPES = [
  { id: 'single', weight: 62, cells: [[0, 0]] },
  { id: 'domino-h', weight: 19, cells: [[0, 0], [0, 1]] },
  { id: 'domino-v', weight: 19, cells: [[0, 0], [1, 0]] },
];

export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashDateString(dateStr) {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickShape(rng) {
  const total = SHAPES.reduce((s, sh) => s + sh.weight, 0);
  let r = rng() * total;
  for (const sh of SHAPES) {
    r -= sh.weight;
    if (r <= 0) return sh;
  }
  return SHAPES[0];
}

function pickTier(rng, maxSpawnTier) {
  const roll = rng();
  if (maxSpawnTier >= 3 && roll < 0.18) return 3;
  if (maxSpawnTier >= 2 && roll < 0.44) return 2;
  return 1;
}

export function isRotatable(piece) {
  return Boolean(piece && Array.isArray(piece.cells) && piece.cells.length > 1);
}

export function rotatePiece(piece) {
  if (!isRotatable(piece)) return piece;
  const oldRows = piece.rows;
  const oldCols = piece.cols;
  const cells = piece.cells.map((c) => ({
    dr: c.dc,
    dc: oldRows - 1 - c.dr,
    tier: c.tier,
  }));
  const newRows = oldCols;
  const newCols = oldRows;
  const shapeId = newCols > newRows ? 'domino-h' : 'domino-v';
  return {
    ...piece,
    shapeId,
    cells,
    rows: newRows,
    cols: newCols,
    rot: ((piece.rot || 0) + 1) % 4,
  };
}

export function createWildPiece(rng) {
  return {
    id: `wild-${Math.floor(rng() * 1e6)}`,
    shapeId: 'single',
    cells: [{ dr: 0, dc: 0, tier: 'wild' }],
    rows: 1,
    cols: 1,
  };
}

export function createPiece({ shape, rng, maxSpawnTier = 2 }) {
  let maxR = 0;
  let maxC = 0;
  const cells = shape.cells.map(([dr, dc]) => {
    if (dr > maxR) maxR = dr;
    if (dc > maxC) maxC = dc;
    return { dr, dc, tier: pickTier(rng, maxSpawnTier) };
  });

  return {
    id: `${shape.id}-${Math.floor(rng() * 1e6)}`,
    shapeId: shape.id,
    cells,
    rows: maxR + 1,
    cols: maxC + 1,
  };
}

export function generateTray({
  rng,
  maxSpawnTier = 2,
  canFitFn = null,
  allowWild = true,
  forceWild = false,
}) {
  const pieces = [];
  for (let i = 0; i < 3; i++) {
    const shape = pickShape(rng);
    pieces.push(createPiece({ shape, rng, maxSpawnTier }));
  }

  // Spawn a rare Wild Gem (~6% per tray) or guaranteed after Chain x3
  if (forceWild || (allowWild && rng() < 0.06)) {
    const wildPiece = createWildPiece(rng);
    if (!canFitFn || canFitFn(wildPiece)) {
      const slotIdx = Math.floor(rng() * 3);
      pieces[slotIdx] = wildPiece;
    }
  }

  // Ensure at least 1 piece fits if any 1x1 space exists on the board
  if (canFitFn && !pieces.some((p) => canFitFn(p))) {
    const single = createPiece({ shape: SHAPES[0], rng, maxSpawnTier: 1 });
    if (canFitFn(single)) {
      pieces[2] = single;
    }
  }

  return pieces;
}
