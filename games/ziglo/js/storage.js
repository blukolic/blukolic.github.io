// Persistent localStorage state for Ziglo (7 Classes, 100 Levels, 4 Themes, Daily Streak, Coach tips)
const STORAGE_KEY = 'ziglo_v2_state';

export const CLASS_IDS = [
  'alchemist',
  'sandweaver',
  'gravimancer',
  'delver',
  'prismancer',
  'chronomancer',
  'twinborn'
];

export const THEMES = [
  { id: 'neon',    name: 'Arcade-Neon',    icon: '🌙', unlockRank: 1, desc: 'Glowing gem shards on midnight glass.' },
  { id: 'toypop',  name: 'Bright Toy-Pop', icon: '☀️', unlockRank: 1, desc: 'Chunky glossy candy blocks on sunny sky.' },
  { id: 'arcane',  name: 'Arcane Fantasy', icon: '🏛️', unlockRank: 3, desc: 'Carved obsidian & golden rune trim.' },
  { id: 'minimal', name: 'Minimal Studio', icon: '🎨', unlockRank: 5, desc: 'Warm alabaster & crisp Bauhaus geometry.' }
];

function makeDefaultClassState() {
  return { best: 0, xp: 0, runs: 0, maxLevel: 1, stars: 0 };
}

function defaultState() {
  const classes = {};
  for (const id of CLASS_IDS) classes[id] = makeDefaultClassState();
  return {
    theme: 'neon',
    showButtons: true,
    seenTips: {},
    daily: { lastDate: null, streak: 0, bestToday: 0, todayDate: null },
    classes
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    const validThemes = THEMES.map((t) => t.id);
    base.theme = validThemes.includes(parsed.theme) ? parsed.theme : 'neon';
    base.showButtons = parsed.showButtons !== false;
    base.seenTips = parsed.seenTips || {};
    base.daily = { ...base.daily, ...(parsed.daily || {}) };
    for (const id of CLASS_IDS) {
      base.classes[id] = { ...makeDefaultClassState(), ...(parsed.classes?.[id] || {}) };
    }
    return base;
  } catch (_) {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function xpToLevel(xp) {
  return 1 + Math.floor(Math.sqrt((xp || 0) / 70));
}

export function xpProgressInLevel(xp) {
  const lv = xpToLevel(xp);
  const start = (lv - 1) * (lv - 1) * 70;
  const end = lv * lv * 70;
  return {
    level: lv,
    current: Math.max(0, xp - start),
    needed: Math.max(1, end - start),
    pct: Math.min(100, Math.round(((xp - start) / Math.max(1, end - start)) * 100))
  };
}

export function getMasterLevel(state) {
  const totalXp = CLASS_IDS.reduce((s, id) => s + (state.classes[id]?.xp || 0), 0);
  return 1 + Math.floor(Math.sqrt(totalXp / 180));
}

export function isThemeUnlocked(state, themeId, isVip = false) {
  if (isVip) return true;
  const t = THEMES.find((x) => x.id === themeId);
  if (!t) return false;
  return getMasterLevel(state) >= t.unlockRank;
}

export function recordRunResult(classId, { score = 0, levelNum = null, won = false, dailyKey = null }) {
  const state = loadState();
  const c = state.classes[classId];
  if (!c) return { state, xpGained: 0, leveledUp: false, newTheme: null };

  const prevMaster = getMasterLevel(state);
  const prevClassLv = xpToLevel(c.xp);
  const xpGained = Math.max(20, Math.floor(score / 10) + (won ? 90 : 0) + (dailyKey ? 60 : 0));

  c.runs += 1;
  c.xp += xpGained;
  if (score > c.best) c.best = score;
  if (won && levelNum) {
    c.stars += 1;
    if (levelNum >= c.maxLevel && c.maxLevel < 100) {
      c.maxLevel = Math.min(100, levelNum + 1);
    }
  }

  // Update Daily Ziglo streak
  if (dailyKey) {
    if (state.daily.todayDate !== dailyKey) {
      // Check if yesterday was completed to continue streak
      const yest = new Date(`${dailyKey}T00:00:00Z`);
      yest.setUTCDate(yest.getUTCDate() - 1);
      const yKey = yest.toISOString().slice(0, 10);
      state.daily.streak = state.daily.lastDate === yKey ? state.daily.streak + 1 : 1;
      state.daily.lastDate = dailyKey;
      state.daily.todayDate = dailyKey;
      state.daily.bestToday = score;
    } else if (score > state.daily.bestToday) {
      state.daily.bestToday = score;
    }
  }

  const newMaster = getMasterLevel(state);
  const newClassLv = xpToLevel(c.xp);
  const newlyUnlockedTheme = THEMES.find((t) => t.unlockRank > prevMaster && t.unlockRank <= newMaster) || null;

  saveState(state);
  return {
    state,
    xpGained,
    leveledUp: newClassLv > prevClassLv,
    newClassLv,
    newTheme: newlyUnlockedTheme
  };
}

export function markTipSeen(tipId) {
  const state = loadState();
  if (state.seenTips[tipId]) return false;
  state.seenTips[tipId] = true;
  saveState(state);
  return true;
}

export function setThemePref(theme) {
  const state = loadState();
  state.theme = theme;
  saveState(state);
  return state;
}

export function setShowButtonsPref(val) {
  const state = loadState();
  state.showButtons = Boolean(val);
  saveState(state);
  return state;
}
