// Deterministic seeded PRNG (Mulberry32) for Daily Ziglo & "Beat My Score" Friend Links
let activeRng = null;

export function setSeed(seedNum) {
  if (seedNum === null || seedNum === undefined) {
    activeRng = null;
    return;
  }
  let a = Number(seedNum) >>> 0;
  activeRng = function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rand() {
  return activeRng ? activeRng() : Math.random();
}

export function randInt(max) {
  return Math.floor(rand() * max);
}

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailySeedAndNumber() {
  const key = getTodayKey();
  // Epoch: 2026-01-01
  const epoch = new Date('2026-01-01T00:00:00Z').getTime();
  const today = new Date(`${key}T00:00:00Z`).getTime();
  const dayNumber = Math.max(1, Math.floor((today - epoch) / 86400000) + 1);
  // Hash date string into clean 6-digit seed
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return { key, dayNumber, seed: (h >>> 0) % 900000 + 100000 };
}
