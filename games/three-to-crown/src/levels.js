import { createRng, hashDateString } from './pieces.js';

// Each level is a Forge challenge with a target Gem Tier to craft.
// Layout codes (used by game.js):
//   X = Stone Pillar (blocked cell)
//   L = Locked/Cracked slot (1 adjacent merge to shatter)
//   O = Double-Locked Obsidian slot (2 adjacent merges to shatter)
//   A = ×2 Anvil cell (doubles merge score & +2 Hammer charge)
//   1, 2, 3 = Pre-placed starter gem of that tier
//   . = Empty cell

const TIER_SUBTITLE = {
  4: 'Forge a Tier 4 Gem',
  5: 'Forge a ★ Crown',
  6: 'Forge a ☀ Sun (Tier 6)',
};

const NAME_ADJECTIVES = {
  easy: [
    'Spark', 'Warm', 'Amber', 'Dawn', 'Kindle', 'Gentle', 'Copper', 'Hearth',
    'Sunlit', 'Soft', 'Breeze', 'Quiet', 'Gilded', 'Pebble', 'Meadow', 'Bright',
  ],
  medium: [
    'Twin', 'Amber', 'Obsidian', 'Lantern', 'Prism', 'Saffron', 'Bronze', 'Temple',
    'Velvet', 'Cinder', 'Mirror', 'Cedar', 'Crescent', 'Echo', 'Basalt', 'Radiant',
  ],
  hard: [
    'Iron', 'Crimson', 'Shadow', 'Shattered', 'Sunken', 'Narrow', 'Ruby', 'Vortex',
    'Granite', 'Tempest', 'Ashen', 'Gilded', 'Hollow', 'Dusk', 'Thorn', 'Cobalt',
  ],
  extreme: [
    'Sun', 'Master', 'Apex', 'Abyssal', 'Solar', 'Astral', 'Eternal', 'Sovereign',
    'Infernal', 'Zenith', 'Monolith', 'Celestial', 'Eclipse', 'Imperial', 'Prime', 'Omega',
  ],
};

const NAME_NOUNS = {
  easy: [
    'Kiln', 'Hearth', 'Crucible', 'Alcove', 'Glade', 'Steps', 'Courtyard', 'Terrace',
    'Bench', 'Anvil', 'Brazier', 'Lantern', 'Arch', 'Nook', 'Shrine', 'Path',
  ],
  medium: [
    'Pillars', 'Cross', 'Ring', 'Gate', 'Vault', 'Chamber', 'Gallery', 'Bridge',
    'Sanctum', 'Atrium', 'Keep', 'Cloister', 'Bastion', 'Forum', 'Pavilion', 'Hall',
  ],
  hard: [
    'Corridor', 'Diamond', 'Islands', 'Loom', 'Gauntlet', 'Trench', 'Citadel', 'Spire',
    'Chasm', 'Maze', 'Foundry', 'Rampart', 'Canyon', 'Crypt', 'Rift', 'Bastion',
  ],
  extreme: [
    'Forge', 'Crown', 'Sanctuary', 'Labyrinth', 'Crucible', 'Throne', 'Cataclysm', 'Core',
    'Nexus', 'Pinnacle', 'Obelisk', 'Dominion', 'Vanguard', 'Aegis', 'Reactor', 'Horizon',
  ],
};

function createEmptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill('.'));
}

function inBounds(size, r, c) {
  return r >= 0 && r < size && c >= 0 && c < size;
}

function isPlayableConnected(grid) {
  const size = grid.length;
  let start = null;
  let playableCount = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== 'X') {
        playableCount++;
        if (!start) start = [r, c];
      }
    }
  }
  if (!start || playableCount === 0) return false;

  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const queue = [start];
  visited[start[0]][start[1]] = true;
  let seen = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    seen++;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(size, nr, nc) && !visited[nr][nc] && grid[nr][nc] !== 'X') {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }

  return seen === playableCount;
}

function hasDominoSpace(grid) {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 'X') continue;
      if (r + 1 < size && grid[r + 1][c] !== 'X') return true;
      if (c + 1 < size && grid[r][c + 1] !== 'X') return true;
    }
  }
  return false;
}

function wouldFormThreeMatch(grid, r, c, tier) {
  const size = grid.length;
  const ch = String(tier);
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const queue = [[r, c]];
  visited[r][c] = true;
  let count = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (queue.length > 0) {
    const [cr, cc] = queue.shift();
    count++;
    if (count >= 3) return true;
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (inBounds(size, nr, nc) && !visited[nr][nc] && grid[nr][nc] === ch) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }
  return false;
}

function rotateCoord(r, c, size, rot) {
  if (rot === 1) return [c, size - 1 - r];
  if (rot === 2) return [size - 1 - r, size - 1 - c];
  if (rot === 3) return [size - 1 - c, r];
  return [r, c];
}

function applyBlockedArchetype(size, archetype, rng) {
  const grid = createEmptyGrid(size);
  const rot = Math.floor(rng() * 4);
  const mid = Math.floor(size / 2);

  const setX = (r, c) => {
    const [rr, cc] = rotateCoord(r, c, size, rot);
    if (inBounds(size, rr, cc)) grid[rr][cc] = 'X';
  };

  switch (archetype) {
    case 'open':
      break;
    case 'corner-stone':
      setX(0, 0);
      if (rng() < 0.5) setX(size - 1, size - 1);
      break;
    case 'edge-pillar':
      setX(0, mid);
      if (rng() < 0.45) setX(size - 1, mid - 1);
      break;
    case 'diagonal-pair':
      setX(0, size - 1);
      setX(size - 1, 0);
      break;
    case 'twin-pillars':
      setX(0, 0);
      setX(0, size - 1);
      if (rng() < 0.4) setX(mid, mid);
      break;
    case 'corners':
      setX(0, 0);
      setX(0, size - 1);
      setX(size - 1, 0);
      setX(size - 1, size - 1);
      break;
    case 'cross':
      setX(0, mid);
      setX(size - 1, mid);
      setX(mid, 0);
      setX(mid, size - 1);
      break;
    case 'ring':
      setX(0, 0);
      setX(0, size - 1);
      setX(size - 1, 0);
      setX(size - 1, size - 1);
      if (size >= 5) setX(mid, mid);
      break;
    case 'gate':
      setX(1, 0);
      setX(1, size - 1);
      setX(size - 2, 0);
      setX(size - 2, size - 1);
      break;
    case 'corridors':
      for (let c = 1; c < size - 1; c++) {
        if (c !== mid) {
          setX(1, c);
          setX(size - 2, c);
        }
      }
      break;
    case 'diamonds':
      setX(0, mid);
      setX(size - 1, mid);
      setX(mid, 0);
      setX(mid, size - 1);
      setX(1, 1);
      setX(size - 2, size - 2);
      break;
    case 'islands':
      setX(1, 1);
      setX(1, size - 2);
      setX(size - 2, 1);
      setX(size - 2, size - 2);
      if (size >= 6) {
        setX(0, mid);
        setX(size - 1, mid - 1);
      }
      break;
    case 'fortress':
      setX(0, 0);
      setX(0, 1);
      setX(1, 0);
      setX(size - 1, size - 1);
      setX(size - 1, size - 2);
      setX(size - 2, size - 1);
      break;
    case 'zig-zag':
      for (let i = 0; i < size - 1; i++) {
        if (i % 2 === 0) setX(1, i);
        else setX(size - 2, size - 1 - i);
      }
      setX(mid, mid);
      break;
    case 'citadel':
      setX(0, 0);
      setX(0, size - 1);
      setX(size - 1, 0);
      setX(size - 1, size - 1);
      setX(2, 2);
      setX(2, 3);
      setX(3, 2);
      setX(3, 3);
      break;
    case 'labyrinth':
      setX(1, 1);
      setX(1, 2);
      setX(1, 4);
      setX(3, 1);
      setX(4, 3);
      setX(4, 4);
      setX(2, 4);
      break;
    case 'spire-ring':
      setX(0, 2);
      setX(0, 3);
      setX(5, 2);
      setX(5, 3);
      setX(2, 0);
      setX(3, 0);
      setX(2, 5);
      setX(3, 5);
      break;
    case 'obsidian-cross':
      setX(1, 2);
      setX(1, 3);
      setX(4, 2);
      setX(4, 3);
      setX(2, 1);
      setX(3, 1);
      setX(2, 4);
      setX(3, 4);
      break;
    case 'fracture':
      for (let i = 0; i < size; i++) {
        if (i !== 2 && i !== 3) setX(i, i);
      }
      setX(0, size - 1);
      setX(size - 1, 0);
      setX(1, 4);
      setX(4, 1);
      break;
    default:
      break;
  }

  // Optional 1-2 extra deterministic blocker tweaks if connectivity holds
  const extraCount = archetype === 'open' ? 0 : Math.floor(rng() * 2);
  for (let i = 0; i < extraCount; i++) {
    const r = Math.floor(rng() * size);
    const c = Math.floor(rng() * size);
    if (grid[r][c] === '.') {
      grid[r][c] = 'X';
      if (!isPlayableConnected(grid) || !hasDominoSpace(grid)) {
        grid[r][c] = '.';
      }
    }
  }

  // Fallback safety: if an archetype ever disconnects, clear blockers until valid
  if (!isPlayableConnected(grid) || !hasDominoSpace(grid)) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === 'X') {
          grid[r][c] = '.';
          if (isPlayableConnected(grid) && hasDominoSpace(grid)) break;
        }
      }
      if (isPlayableConnected(grid) && hasDominoSpace(grid)) break;
    }
  }

  return grid;
}

function placeStarterSeeds(grid, difficulty, rng) {
  const size = grid.length;
  const candidates = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '.') candidates.push([r, c]);
    }
  }

  // Deterministic Fisher-Yates shuffle
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const seedSpecs = {
    easy: { minCount: 3, maxCount: 4, tierPool: [1, 1, 2] },
    medium: { minCount: 3, maxCount: 5, tierPool: [1, 1, 2, 2] },
    hard: { minCount: 2, maxCount: 4, tierPool: [1, 2, 2, 3] },
    extreme: { minCount: 1, maxCount: 3, tierPool: [1, 2] },
  }[difficulty];

  const desired =
    seedSpecs.minCount +
    Math.floor(rng() * (seedSpecs.maxCount - seedSpecs.minCount + 1));

  const seeds = [];
  for (const [r, c] of candidates) {
    if (seeds.length >= desired) break;
    const tier = seedSpecs.tierPool[Math.floor(rng() * seedSpecs.tierPool.length)];
    if (!wouldFormThreeMatch(grid, r, c, tier)) {
      grid[r][c] = String(tier);
      seeds.push({ r, c, tier });
    }
  }

  return seeds;
}

function extractBlocked(grid) {
  const blocked = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 'X') blocked.push([r, c]);
    }
  }
  return blocked;
}

function extractLocked(grid) {
  const locked = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 'L' || grid[r][c] === 'O') locked.push([r, c]);
    }
  }
  return locked;
}

function placeV2Features(grid, difficulty, index, seed) {
  const subRng = createRng((seed ^ 0xa5a5a5a5) >>> 0);
  const size = grid.length;

  // Upgrade 1 existing Locked slot to Double-Locked Obsidian (O) on Hard/Extreme
  const shouldUpgradeObsidian =
    (difficulty === 'hard' && index % 4 === 3) ||
    (difficulty === 'extreme' && index % 2 === 1);
  if (shouldUpgradeObsidian) {
    const lockedCells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === 'L') lockedCells.push([r, c]);
      }
    }
    if (lockedCells.length > 0) {
      const [lr, lc] = lockedCells[Math.floor(subRng() * lockedCells.length)];
      grid[lr][lc] = 'O';
    }
  }

  // Place ×2 Anvil tiles (A) on open cells for Medium (1), Hard (1-2), Extreme (2)
  const anvilCount =
    difficulty === 'medium'
      ? 1
      : difficulty === 'hard'
        ? index % 2 === 0
          ? 1
          : 2
        : difficulty === 'extreme'
          ? 2
          : 0;
  if (anvilCount <= 0) return;

  const openCells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '.') openCells.push([r, c]);
    }
  }
  for (let i = openCells.length - 1; i > 0; i--) {
    const j = Math.floor(subRng() * (i + 1));
    [openCells[i], openCells[j]] = [openCells[j], openCells[i]];
  }
  for (let k = 0; k < Math.min(anvilCount, openCells.length); k++) {
    const [ar, ac] = openCells[k];
    grid[ar][ac] = 'A';
  }
}

function isOpenConnected(grid) {
  const size = grid.length;
  let start = null;
  let openCount = 0;
  let emptyCount = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const ch = grid[r][c];
      if (ch !== 'X' && ch !== 'L' && ch !== 'O') {
        openCount++;
        if (ch === '.') emptyCount++;
        if (!start) start = [r, c];
      }
    }
  }
  if (!start || openCount === 0 || emptyCount < 6) return false;

  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const queue = [start];
  visited[start[0]][start[1]] = true;
  let seen = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    seen++;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        inBounds(size, nr, nc) &&
        !visited[nr][nc] &&
        grid[nr][nc] !== 'X' &&
        grid[nr][nc] !== 'L' &&
        grid[nr][nc] !== 'O'
      ) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }

  return seen === openCount;
}

function hasOpenDominoSpace(grid) {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== '.') continue;
      if (r + 1 < size && grid[r + 1][c] === '.') return true;
      if (c + 1 < size && grid[r][c + 1] === '.') return true;
    }
  }
  return false;
}

function allLockedShatterable(grid) {
  const size = grid.length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== 'L' && grid[r][c] !== 'O') continue;
      let hasOpenNeighbor = false;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(size, nr, nc) && grid[nr][nc] !== 'X' && grid[nr][nc] !== 'L' && grid[nr][nc] !== 'O') {
          hasOpenNeighbor = true;
          break;
        }
      }
      if (!hasOpenNeighbor) return false;
    }
  }
  return true;
}

function placeLockedSlots(grid, difficulty, index, rng) {
  const shouldAdd =
    (difficulty === 'hard' && index % 2 === 1) ||
    (difficulty === 'extreme' && (index % 2 === 1 || index >= 8));
  if (!shouldAdd) return;

  const desired = difficulty === 'extreme' ? 3 : 2;
  const size = grid.length;
  const candidates = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '.') candidates.push([r, c]);
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  let placed = 0;
  for (const [r, c] of candidates) {
    if (placed >= desired) break;
    grid[r][c] = 'L';
    if (
      isPlayableConnected(grid) &&
      isOpenConnected(grid) &&
      hasOpenDominoSpace(grid) &&
      allLockedShatterable(grid)
    ) {
      placed++;
    } else {
      grid[r][c] = '.';
    }
  }
}

const TIER_CONFIGS = [
  {
    difficulty: 'easy',
    count: 16,
    sizes: [4],
    targetTiers: [4],
    parRange: [11, 15],
    archetypes: ['open', 'corner-stone', 'edge-pillar', 'diagonal-pair'],
  },
  {
    difficulty: 'medium',
    count: 16,
    sizes: [5],
    targetTiers: [5],
    parRange: [20, 26],
    archetypes: ['twin-pillars', 'corners', 'cross', 'ring', 'gate'],
  },
  {
    difficulty: 'hard',
    count: 16,
    sizes: [5, 6],
    targetTiers: [5, 6],
    parRange: [27, 36],
    archetypes: ['corridors', 'diamonds', 'islands', 'fortress', 'zig-zag'],
  },
  {
    difficulty: 'extreme',
    count: 16,
    sizes: [6],
    targetTiers: [6],
    parRange: [35, 44],
    archetypes: ['citadel', 'labyrinth', 'spire-ring', 'obsidian-cross', 'fracture'],
  },
];

function generateArtifacts() {
  const levels = [];
  const usedNames = new Set();

  for (const cfg of TIER_CONFIGS) {
    const { difficulty, count, sizes, targetTiers, parRange, archetypes } = cfg;
    const adjs = NAME_ADJECTIVES[difficulty];
    const nouns = NAME_NOUNS[difficulty];

    for (let i = 0; i < count; i++) {
      const seed = hashDateString(`threetocrown-${difficulty}-${i + 1}`);
      const rng = createRng(seed);

      const size = sizes[i % sizes.length];
      const targetTier =
        difficulty === 'hard'
          ? size === 6
            ? 6
            : i % 2 === 0
              ? 5
              : 6
          : targetTiers[i % targetTiers.length];

      const archetype = archetypes[i % archetypes.length];
      const grid = applyBlockedArchetype(size, archetype, rng);
      const seeds = placeStarterSeeds(grid, difficulty, rng);
      placeLockedSlots(grid, difficulty, i, rng);
      placeV2Features(grid, difficulty, i, seed);
      const blocked = extractBlocked(grid);
      const locked = extractLocked(grid);

      let adj = adjs[i % adjs.length];
      let noun = nouns[(i * 3 + Math.floor(i / 4)) % nouns.length];
      let name = `${adj} ${noun}`;
      let suffix = 2;
      while (usedNames.has(name)) {
        name = `${adj} ${noun} ${suffix++}`;
      }
      usedNames.add(name);

      const numStr = String(i + 1).padStart(2, '0');
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const id = `${difficulty}-${numStr}-${slug}`;

      const parSpan = parRange[1] - parRange[0];
      const parMoves =
        parRange[0] + Math.round((i / Math.max(1, count - 1)) * parSpan) + (targetTier === 6 && difficulty === 'hard' ? 2 : 0);

      levels.push({
        id,
        difficulty,
        name,
        subtitle: `${size}×${size} · ${TIER_SUBTITLE[targetTier]}`,
        size,
        blocked,
        locked,
        seeds,
        targetTier,
        parMoves,
        seed,
        layout: grid.map((row) => row.join('')),
      });
    }
  }

  return levels;
}

export const ARTIFACTS = generateArtifacts();

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDailyArtifact(dateKey = getTodayKey()) {
  const seed = hashDateString(`threetocrown-daily-v2-${dateKey}`);
  const rng = createRng(seed);

  const [y, m, d] = dateKey.split('-').map(Number);
  const dow = Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)
    ? new Date(y, m - 1, d).getDay()
    : new Date().getDay();
  const isWeekend = dow === 0 || dow === 6;

  const size = isWeekend ? 6 : 5;
  const archetypes = isWeekend
    ? ['diamonds', 'islands', 'fortress', 'corridors']
    : ['corners', 'cross', 'ring', 'gate', 'twin-pillars', 'diagonal-pair'];
  const archetype = archetypes[Math.floor(rng() * archetypes.length)];

  const grid = applyBlockedArchetype(size, archetype, rng);
  const seeds = placeStarterSeeds(grid, isWeekend ? 'hard' : 'medium', rng);

  // Add 1-2 Locked slots (and 1 Double-Locked Obsidian on weekends)
  const lockCount = isWeekend ? 2 : 1;
  const openForLocks = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '.') openForLocks.push([r, c]);
    }
  }
  for (let i = openForLocks.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [openForLocks[i], openForLocks[j]] = [openForLocks[j], openForLocks[i]];
  }
  let placedLocks = 0;
  for (const [r, c] of openForLocks) {
    if (placedLocks >= lockCount) break;
    grid[r][c] = isWeekend && placedLocks === 0 ? 'O' : 'L';
    if (
      isPlayableConnected(grid) &&
      isOpenConnected(grid) &&
      hasOpenDominoSpace(grid) &&
      allLockedShatterable(grid)
    ) {
      placedLocks++;
    } else {
      grid[r][c] = '.';
    }
  }

  // Add 1 (weekday) or 2 (weekend) ×2 Anvil tiles
  const anvilTarget = isWeekend ? 2 : 1;
  const openForAnvil = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '.') openForAnvil.push([r, c]);
    }
  }
  for (let i = openForAnvil.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [openForAnvil[i], openForAnvil[j]] = [openForAnvil[j], openForAnvil[i]];
  }
  for (let k = 0; k < Math.min(anvilTarget, openForAnvil.length); k++) {
    const [ar, ac] = openForAnvil[k];
    grid[ar][ac] = 'A';
  }

  const targetTier = isWeekend ? 6 : 5;
  return {
    id: `daily-${dateKey}`,
    difficulty: isWeekend ? 'hard' : 'medium',
    name: isWeekend ? 'Solar Daily' : 'Daily Forge',
    subtitle: isWeekend ? `${dateKey} · Weekend ☀` : `${dateKey} · Forge ★`,
    size,
    blocked: extractBlocked(grid),
    locked: extractLocked(grid),
    seeds,
    targetTier,
    parMoves: isWeekend ? 34 : 24,
    isDaily: true,
    isWeekend,
    seed,
    layout: grid.map((row) => row.join('')),
  };
}

export function createEndlessArtifact(seed = Date.now() ^ Math.floor(Math.random() * 1e9)) {
  const size = 6;
  const grid = createEmptyGrid(size);
  grid[0][0] = 'X';
  grid[0][size - 1] = 'X';
  grid[size - 1][0] = 'X';
  grid[size - 1][size - 1] = 'X';
  grid[2][2] = '2';
  grid[3][3] = '1';

  return {
    id: 'endless-crown-rush',
    difficulty: 'endless',
    name: 'Crown Rush',
    subtitle: 'Endless · Keep Forging',
    size,
    blocked: extractBlocked(grid),
    locked: [],
    seeds: [
      { r: 2, c: 2, tier: 2 },
      { r: 3, c: 3, tier: 1 },
    ],
    targetTier: 6,
    parMoves: 0,
    isEndless: true,
    seed,
    layout: grid.map((row) => row.join('')),
  };
}
