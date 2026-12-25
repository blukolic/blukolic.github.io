import { sound } from './audio.js';
import { ARTIFACTS, createDailyArtifact, createEndlessArtifact, getTodayKey } from './levels.js';
import {
  HAMMER_MAX,
  createGameState,
  canPlacePiece,
  canFitAnywhere,
  previewPlacement,
  applyPlacement,
  swapHoldPiece,
  applyHammerSmash,
  applyRevive,
  continueEndless,
  serializeGameState,
  restoreGameState,
} from './game.js';
import { TIER_META, isRotatable, rotatePiece } from './pieces.js';

const STORAGE_KEY = 'threetocrown_progress_v1';
const TUTORIAL_KEY = 'threetocrown_seen_tutorial_v1';
const LARGE_PRINT_KEY = 'threetocrown_large_print_v1';
const HAPTICS_KEY = 'threetocrown_haptics_v1';
const REMINDER_KEY = 'threetocrown_daily_reminder_v1';
const ACTIVE_GAME_KEY = 'threetocrown_active_game_v1';

const THEMES = [
  {
    id: 'midnight',
    name: 'Midnight Kiln',
    desc: 'Warm obsidian & molten gold',
    reqStars: 0,
    themeColor: '#14110f',
    swatch: 'linear-gradient(135deg, #2a221d 0%, #f4c452 100%)',
  },
  {
    id: 'jade',
    name: 'Jade Temple',
    desc: 'Deep emerald slate & jade',
    reqStars: 15,
    themeColor: '#0c1714',
    swatch: 'linear-gradient(135deg, #162e27 0%, #5eead4 100%)',
  },
  {
    id: 'ocean',
    name: 'Ocean Glass',
    desc: 'Abyssal navy & sea-glass cyan',
    reqStars: 40,
    themeColor: '#0b1320',
    swatch: 'linear-gradient(135deg, #14253d 0%, #38bdf8 100%)',
  },
  {
    id: 'rose',
    name: 'Rose Quartz',
    desc: 'Plum velvet & rose gold',
    reqStars: 80,
    themeColor: '#1a0f16',
    swatch: 'linear-gradient(135deg, #301a28 0%, #f472b6 100%)',
  },
];

const BADGES = [
  { id: 'first_crown', icon: '👑', name: 'First Crown', desc: 'Forge your first ★ Crown' },
  { id: 'chain_4', icon: '⚡', name: 'Chain ×4', desc: 'Trigger a 4× chain reaction' },
  { id: 'mega_forger', icon: '💎', name: 'Mega ×10', desc: 'Complete 10 Mega Merges' },
  { id: 'lock_breaker', icon: '🔓', name: 'Breaker', desc: 'Shatter 25 locked tiles' },
  { id: 'supernova', icon: '☀️', name: 'Supernova', desc: 'Trigger an Endless Supernova' },
  { id: 'hammer_time', icon: '🔨', name: 'Blacksmith', desc: 'Use Forge Hammer 5 times' },
  { id: 'daily_3', icon: '🔥', name: '3-Day Fire', desc: 'Reach a 3-day Daily streak' },
  { id: 'easy_master', icon: '⭐', name: 'Easy 3★', desc: '3★ all 16 Easy Forges' },
];

// Inject shared SVG gradient definitions once for crisp faceted gem silhouettes
function injectGemSvgDefs() {
  if (document.getElementById('gemSvgDefs')) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'gemSvgDefs';
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.style.pointerEvents = 'none';
  svg.innerHTML = `
    <defs>
      <linearGradient id="g-t1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="45%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
      <linearGradient id="g-t2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#99f6e4"/>
        <stop offset="45%" stop-color="#2dd4bf"/>
        <stop offset="100%" stop-color="#0f766e"/>
      </linearGradient>
      <linearGradient id="g-t3" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fecdd3"/>
        <stop offset="45%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#be123c"/>
      </linearGradient>
      <linearGradient id="g-t4" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ddd6fe"/>
        <stop offset="45%" stop-color="#a78bfa"/>
        <stop offset="100%" stop-color="#6d28d9"/>
      </linearGradient>
      <linearGradient id="g-t5" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="45%" stop-color="#facc15"/>
        <stop offset="100%" stop-color="#a16207"/>
      </linearGradient>
      <linearGradient id="g-t6" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="35%" stop-color="#fef08a"/>
        <stop offset="70%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f472b6"/>
      </linearGradient>
      <linearGradient id="g-wild" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="35%" stop-color="#c084fc"/>
        <stop offset="70%" stop-color="#f472b6"/>
        <stop offset="100%" stop-color="#fde047"/>
      </linearGradient>
    </defs>
  `;
  document.body.prepend(svg);
}

const GEM_SVG_SHAPES = {
  1: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,4 58,18 58,46 32,60 6,46 6,18" fill="url(#g-t1)" stroke="#fef3c7" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="32,4 58,18 32,26 6,18" fill="rgba(255,255,255,0.34)"/>
        <polygon points="32,26 58,18 58,46 32,60" fill="rgba(0,0,0,0.12)"/>
      </svg>`,
  2: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 4 C44 16 58 26 58 40 C58 53 47 60 32 60 C17 60 6 53 6 40 C6 26 20 16 32 4 Z" fill="url(#g-t2)" stroke="#ccfbf1" stroke-width="2" stroke-linejoin="round"/>
        <path d="M32 8 C41 18 50 26 51 36 L32 28 L13 36 C14 26 23 18 32 8 Z" fill="rgba(255,255,255,0.32)"/>
      </svg>`,
  3: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,3 60,32 32,61 4,32" fill="url(#g-t3)" stroke="#ffe4e6" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="32,3 60,32 32,26 4,32" fill="rgba(255,255,255,0.28)"/>
        <polygon points="32,26 60,32 32,61" fill="rgba(0,0,0,0.16)"/>
      </svg>`,
  4: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20" fill="url(#g-t4)" stroke="#ede9fe" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="20,5 44,5 52,18 12,18" fill="rgba(255,255,255,0.3)"/>
        <polygon points="16,18 48,18 48,46 16,46" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
      </svg>`,
  5: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="18,6 46,6 59,22 54,54 32,60 10,54 5,22" fill="url(#g-t5)" stroke="#fef9c3" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="18,6 46,6 54,22 10,22" fill="rgba(255,255,255,0.38)"/>
        <polygon points="16,22 48,22 44,48 32,53 20,48" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
      </svg>`,
  6: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,2 40,14 54,10 50,24 62,32 50,40 54,54 40,50 32,62 24,50 10,54 14,40 2,32 14,24 10,10 24,14" fill="url(#g-t6)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="32" cy="32" r="16" fill="rgba(255,255,255,0.35)"/>
      </svg>`,
  wild: `<svg class="gem-svg" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,3 41,21 61,24 46,38 50,59 32,49 14,59 18,38 3,24 23,21" fill="url(#g-wild)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="32,9 38,24 52,26 32,34 12,26 26,24" fill="rgba(255,255,255,0.36)"/>
      </svg>`,
};

// DOM refs
const boardEl = document.getElementById('board');
const boardFrameEl = document.getElementById('boardFrame');
const fxLayerEl = document.getElementById('fxLayer');
const trayEl = document.getElementById('tray');
const holdSlotEl = document.getElementById('holdSlot');
const holdContentEl = document.getElementById('holdContent');
const dragGhostEl = document.getElementById('dragGhost');
const artifactLabelEl = document.getElementById('artifactLabel');
const tierLadderEl = document.getElementById('tierLadder');
const scoreTextEl = document.getElementById('scoreText');
const movesTextEl = document.getElementById('movesText');
const movesParEl = document.getElementById('movesPar');
const parStarsEl = document.getElementById('parStars');
const targetLabelEl = document.getElementById('targetLabel');
const microHintEl = document.getElementById('microHint');

const btnHammer = document.getElementById('btnHammer');
const hammerRingFill = document.getElementById('hammerRingFill');
const hammerCountEl = document.getElementById('hammerCount');

const btnUndo = document.getElementById('btnUndo');
const btnHint = document.getElementById('btnHint');
const btnMenu = document.getElementById('btnMenu');

const menuDialog = document.getElementById('menuDialog');
const btnCloseMenu = document.getElementById('btnCloseMenu');
const btnRestartForge = document.getElementById('btnRestartForge');
const settingsDialog = document.getElementById('settingsDialog');
const btnCloseSettings = document.getElementById('btnCloseSettings');
const btnDaily = document.getElementById('btnDaily');
const btnShelf = document.getElementById('btnShelf');
const btnEndless = document.getElementById('btnEndless');
const btnLeaderboard = document.getElementById('btnLeaderboard');
const btnThemes = document.getElementById('btnThemes');
const btnSettings = document.getElementById('btnSettings');
const btnLargePrint = document.getElementById('btnLargePrint');
const btnSound = document.getElementById('btnSound');
const btnHaptics = document.getElementById('btnHaptics');
const btnDailyReminder = document.getElementById('btnDailyReminder');
const btnSettingsRestoreVip = document.getElementById('btnSettingsRestoreVip');
const settingsRestoreBadge = document.getElementById('settingsRestoreBadge');
const btnPrivacy = document.getElementById('btnPrivacy');
const privacyDialog = document.getElementById('privacyDialog');
const btnClosePrivacy = document.getElementById('btnClosePrivacy');
const btnClosePrivacyCta = document.getElementById('btnClosePrivacyCta');
const brandMarkEl = document.querySelector('.brand-mark');
const easterEggDialog = document.getElementById('easterEggDialog');
const btnCloseEasterEgg = document.getElementById('btnCloseEasterEgg');
const btnHelp = document.getElementById('btnHelp');
const btnVip = document.getElementById('btnVip');

const iconSoundOn = document.getElementById('iconSoundOn');
const iconSoundOff = document.getElementById('iconSoundOff');
const menuStreakBadge = document.getElementById('menuStreakBadge');
const menuStarsBadge = document.getElementById('menuStarsBadge');
const menuThemeBadge = document.getElementById('menuThemeBadge');
const menuLargePrintBadge = document.getElementById('menuLargePrintBadge');
const menuSoundBadge = document.getElementById('menuSoundBadge');
const menuHapticsBadge = document.getElementById('menuHapticsBadge');
const menuReminderBadge = document.getElementById('menuReminderBadge');
const menuVipBadge = document.getElementById('menuVipBadge');

const winDialog = document.getElementById('winDialog');
const winEmblemEl = document.getElementById('winEmblem');
const winTitleEl = document.getElementById('winTitle');
const winStarsEl = document.getElementById('winStars');
const winMovesEl = document.getElementById('winMoves');
const winTimeEl = document.getElementById('winTime');
const winScoreEl = document.getElementById('winScore');
const btnWinReplay = document.getElementById('btnWinReplay');
const btnNextArtifact = document.getElementById('btnNextArtifact');
const btnKeepEndless = document.getElementById('btnKeepEndless');
const btnWinShare = document.getElementById('btnWinShare');

const loseDialog = document.getElementById('loseDialog');
const loseDescEl = document.getElementById('loseDesc');
const btnRevive = document.getElementById('btnRevive');
const reviveAdBadge = document.getElementById('reviveAdBadge');
const btnTryAgain = document.getElementById('btnTryAgain');

const shelfDialog = document.getElementById('shelfDialog');
const difficultyTabsEl = document.getElementById('difficultyTabs');
const shelfGridEl = document.getElementById('shelfGrid');
const btnCloseShelf = document.getElementById('btnCloseShelf');
const statCrownsEl = document.getElementById('statCrowns');
const statBestChainEl = document.getElementById('statBestChain');
const statTotalMergesEl = document.getElementById('statTotalMerges');
const statStreakEl = document.getElementById('statStreak');
const badgesGridEl = document.getElementById('badgesGrid');
const badgesCountEl = document.getElementById('badgesCount');

const themesDialog = document.getElementById('themesDialog');
const btnCloseThemes = document.getElementById('btnCloseThemes');
const themesStarDesc = document.getElementById('themesStarDesc');
const themeGridEl = document.getElementById('themeGrid');

const helpDialog = document.getElementById('helpDialog');
const btnCloseHelp = document.getElementById('btnCloseHelp');
const btnCloseHelpCta = document.getElementById('btnCloseHelpCta');

const undoAdBadge = document.getElementById('undoAdBadge');
const hintAdBadge = document.getElementById('hintAdBadge');
const vipDialog = document.getElementById('vipDialog');
const btnCloseVip = document.getElementById('btnCloseVip');
const btnPurchaseVip = document.getElementById('btnPurchaseVip');
const btnRestoreVip = document.getElementById('btnRestoreVip');
const vipStatusDesc = document.getElementById('vipStatusDesc');
const toastBanner = document.getElementById('toastBanner');
const adBreakOverlay = document.getElementById('adBreakOverlay');
const adBreakLabel = document.getElementById('adBreakLabel');
const adBreakTimer = document.getElementById('adBreakTimer');

// Monetization state
const AD_FREE_KEY = 'threetocrown_ad_free_vip';
let isAdFree = localStorage.getItem(AD_FREE_KEY) === 'true';
let pendingInterstitialAction = null;
let pendingRewardAction = null; // 'hint' | 'undo' | 'revive'
let toastTimeout = null;

// App state
let progress = loadProgress();
let currentLevelIdx = Math.min(progress.unlockedIdx ?? 0, ARTIFACTS.length - 1);
let activeShelfDifficulty = ARTIFACTS[currentLevelIdx]?.difficulty || 'easy';
let isDailyMode = false;
let isEndlessMode = false;
let freeUndos = 0;
let lastWinStars = 3;
let isLargePrint = localStorage.getItem(LARGE_PRINT_KEY) === 'true';
let isHapticsEnabled = localStorage.getItem(HAPTICS_KEY) !== 'false';
let isDailyReminderEnabled = localStorage.getItem(REMINDER_KEY) === 'true';
let gameState = null;
let selectedSlot = null;
let activeHint = null;
let tutorialSpotlight = null;
let smashMode = false;
let drag = null;
let undoStack = [];

// Cascade animation controller (instantly skippable on early tap)
const animState = {
  running: false,
  skip: false,
  resolvers: [],
};

function requestSkipAnimation() {
  if (!animState.running) return;
  animState.skip = true;
  const list = animState.resolvers.splice(0);
  list.forEach((fn) => fn());
}

function skippableWait(ms) {
  if (animState.skip) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(tid);
      resolve();
    };
    const tid = setTimeout(() => {
      const idx = animState.resolvers.indexOf(done);
      if (idx >= 0) animState.resolvers.splice(idx, 1);
      resolve();
    }, ms);
    animState.resolvers.push(done);
  });
}

function loadProgress() {
  const defaults = {
    unlockedIdx: 0,
    completed: {},
    theme: 'midnight',
    badges: {},
    stats: {
      crownsForged: 0,
      bestChain: 0,
      totalMerges: 0,
      megaMerges: 0,
      locksShattered: 0,
      hammerUses: 0,
      supernovas: 0,
      dailyStreak: 0,
      lastDailyDate: null,
    },
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        completed: parsed.completed || {},
        badges: parsed.badges || {},
        stats: { ...defaults.stats, ...(parsed.stats || {}) },
      };
    }
  } catch {
    // ignore
  }
  return defaults;
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

function getTotalStars() {
  return Object.values(progress.completed).reduce((sum, rec) => sum + (rec?.stars || 0), 0);
}

function checkAndUnlockBadges() {
  const s = progress.stats || {};
  const easyLevels = ARTIFACTS.filter((a) => a.difficulty === 'easy');
  const easyAll3 = easyLevels.length > 0 && easyLevels.every((a) => (progress.completed[a.id]?.stars || 0) >= 3);

  const checks = [
    ['first_crown', (s.crownsForged || 0) >= 1],
    ['chain_4', (s.bestChain || 0) >= 4],
    ['mega_forger', (s.megaMerges || 0) >= 10],
    ['lock_breaker', (s.locksShattered || 0) >= 25],
    ['supernova', (s.supernovas || 0) >= 1],
    ['hammer_time', (s.hammerUses || 0) >= 5],
    ['daily_3', (s.dailyStreak || 0) >= 3],
    ['easy_master', easyAll3],
  ];

  let newlyUnlocked = null;
  for (const [id, ok] of checks) {
    if (ok && !progress.badges[id]) {
      progress.badges[id] = Date.now();
      newlyUnlocked = BADGES.find((b) => b.id === id) || newlyUnlocked;
    }
  }
  if (newlyUnlocked) {
    saveProgress();
    showToast(`🏅 Badge Unlocked: ${newlyUnlocked.icon} ${newlyUnlocked.name}!`);
  }
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function applyTheme(themeId) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  document.body.dataset.theme = theme.id;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme.themeColor);
  progress.theme = theme.id;
  saveProgress();
  if (menuThemeBadge) {
    menuThemeBadge.textContent = theme.name.split(' ')[0];
  }
}

function formatDuration(ms) {
  const sec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function setSmashMode(enabled) {
  smashMode = Boolean(enabled);
  document.body.classList.toggle('smash-mode', smashMode);
  if (smashMode) {
    selectedSlot = null;
    clearPreview();
  }
  renderHammer();
  renderHud();
  renderBoard();
}

function saveActiveGame() {
  if (!gameState || gameState.status !== 'playing') {
    clearActiveGame();
    return;
  }
  try {
    const payload = {
      isDailyMode,
      isEndlessMode,
      currentLevelIdx,
      freeUndos,
      undoStack,
      gameState: serializeGameState(gameState),
    };
    localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function clearActiveGame() {
  try {
    localStorage.removeItem(ACTIVE_GAME_KEY);
  } catch {
    // ignore
  }
}

function restoreActiveGame() {
  try {
    const raw = localStorage.getItem(ACTIVE_GAME_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    const restored = restoreGameState(saved?.gameState);
    if (!restored || restored.status !== 'playing') {
      clearActiveGame();
      return false;
    }
    isDailyMode = Boolean(saved.isDailyMode);
    isEndlessMode = Boolean(saved.isEndlessMode || restored.endless);
    currentLevelIdx = Math.min(Math.max(0, Number(saved.currentLevelIdx) || 0), ARTIFACTS.length - 1);
    freeUndos = Math.max(0, Number(saved.freeUndos) || 0);
    undoStack = Array.isArray(saved.undoStack) ? saved.undoStack.slice(-25) : [];
    gameState = restored;
    selectedSlot = null;
    activeHint = null;
    tutorialSpotlight = null;
    setSmashMode(false);
    updateVipUI();
    renderAll();
    return true;
  } catch {
    clearActiveGame();
    return false;
  }
}

function startLevel(idx) {
  requestSkipAnimation();
  clearActiveGame();
  isDailyMode = false;
  isEndlessMode = false;
  freeUndos = 0;
  currentLevelIdx = idx;
  gameState = createGameState(ARTIFACTS[idx]);
  selectedSlot = null;
  activeHint = null;
  tutorialSpotlight = null;
  undoStack = [];
  setSmashMode(false);
  updateVipUI();
  renderAll();
}

function startDaily() {
  requestSkipAnimation();
  clearActiveGame();
  isDailyMode = true;
  isEndlessMode = false;
  freeUndos = 0;
  gameState = createGameState(createDailyArtifact(getTodayKey()));
  selectedSlot = null;
  activeHint = null;
  tutorialSpotlight = null;
  undoStack = [];
  setSmashMode(false);
  updateVipUI();
  renderAll();
}

function startEndless() {
  requestSkipAnimation();
  clearActiveGame();
  isDailyMode = false;
  isEndlessMode = true;
  freeUndos = 0;
  gameState = createGameState(createEndlessArtifact());
  selectedSlot = null;
  activeHint = null;
  tutorialSpotlight = null;
  undoStack = [];
  setSmashMode(false);
  updateVipUI();
  renderAll();
}

function createGemElement(tier, extraClass = '') {
  const meta = TIER_META[tier];
  const el = document.createElement('div');
  el.className = `tile svg-gem ${meta.className} ${extraClass}`.trim();
  const svgMarkup = GEM_SVG_SHAPES[tier] || GEM_SVG_SHAPES[1];
  el.innerHTML = `${svgMarkup}<span class="gem-label">${meta.label}</span>`;
  return el;
}

function buildPieceGridElement(piece, cellPx = 24) {
  const grid = document.createElement('div');
  grid.className = 'piece-grid';
  grid.style.gridTemplateColumns = `repeat(${piece.cols}, ${cellPx}px)`;
  grid.style.gridTemplateRows = `repeat(${piece.rows}, ${cellPx}px)`;

  const map = new Map(piece.cells.map((c) => [`${c.dr},${c.dc}`, c.tier]));
  for (let r = 0; r < piece.rows; r++) {
    for (let c = 0; c < piece.cols; c++) {
      const tier = map.get(`${r},${c}`);
      let cell;
      if (tier) {
        cell = createGemElement(tier, 'piece-cell');
      } else {
        cell = document.createElement('div');
        cell.className = 'piece-cell empty';
      }
      cell.style.width = `${cellPx}px`;
      cell.style.height = `${cellPx}px`;
      grid.appendChild(cell);
    }
  }
  return grid;
}

function renderBoardFromMatrix(
  boardMatrix,
  justPlacedSet = new Set(),
  justMergedSet = new Set(),
  justCrackedSet = new Set(),
  justShatteredSet = new Set()
) {
  const size = boardMatrix.length;
  boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
  boardEl.innerHTML = '';

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cellData = boardMatrix[r][c];
      const cellEl = document.createElement('div');
      cellEl.className = 'cell';
      cellEl.dataset.r = String(r);
      cellEl.dataset.c = String(c);
      const key = `${r},${c}`;

      if (cellData.kind === 'pillar') {
        cellEl.classList.add('pillar');
      } else if (cellData.kind === 'locked') {
        if ((cellData.hp ?? 1) >= 2) {
          cellEl.classList.add('obsidian');
        } else if (justCrackedSet.has(key)) {
          cellEl.classList.add('obsidian-cracked', 'just-cracked');
        } else {
          cellEl.classList.add('locked');
        }
      } else {
        if (cellData.anvil) {
          cellEl.classList.add('anvil');
        }
        if (cellData.tier) {
          const extra = justMergedSet.has(key)
            ? 'just-merged'
            : justPlacedSet.has(key)
            ? 'just-placed'
            : '';
          cellEl.appendChild(createGemElement(cellData.tier, extra));
          if (smashMode) {
            cellEl.classList.add('smashable');
          }
        }
      }

      if (justShatteredSet.has(key)) {
        cellEl.classList.add('just-shattered');
      }
      if (tutorialSpotlight && tutorialSpotlight.coveredKeys.has(key)) {
        cellEl.classList.add('tutorial-target');
      }

      cellEl.addEventListener('click', () => handleBoardCellClick(r, c));
      cellEl.addEventListener('pointerenter', () => {
        if (smashMode || drag || selectedSlot === null || gameState.status !== 'playing') return;
        const piece = gameState.tray[selectedSlot];
        if (!piece) return;
        const origin = resolveTapOrigin(piece, selectedSlot, r, c);
        if (origin) showPreview(piece, origin.r, origin.c);
        else clearPreview();
      });
      boardEl.appendChild(cellEl);
    }
  }
}

function renderBoard(
  justPlacedSet = new Set(),
  justMergedSet = new Set(),
  justCrackedSet = new Set(),
  justShatteredSet = new Set()
) {
  if (!gameState) return;
  renderBoardFromMatrix(
    gameState.board,
    justPlacedSet,
    justMergedSet,
    justCrackedSet,
    justShatteredSet
  );
}

boardEl.addEventListener('pointerleave', () => {
  if (!drag && selectedSlot !== null && !activeHint) {
    clearPreview();
  }
});

function renderHoldSlot() {
  if (!holdSlotEl || !holdContentEl || !gameState) return;
  holdContentEl.innerHTML = '';
  holdSlotEl.classList.toggle('used', Boolean(gameState.holdUsedThisTurn));
  holdSlotEl.classList.toggle(
    'can-accept',
    !gameState.holdUsedThisTurn && selectedSlot !== null && gameState.status === 'playing'
  );

  if (gameState.holdPiece) {
    holdContentEl.appendChild(buildPieceGridElement(gameState.holdPiece, 18));
  } else {
    const empty = document.createElement('span');
    empty.className = 'hold-empty-icon';
    empty.textContent = '⚒';
    holdContentEl.appendChild(empty);
  }
}

function renderTray(rotatedSlotIdx = -1) {
  const slots = trayEl.querySelectorAll('.tray-slot');
  slots.forEach((slotEl, idx) => {
    slotEl.innerHTML = '';
    slotEl.classList.remove('selected', 'disabled', 'dragging-source', 'hint-glow', 'just-rotated');

    const piece = gameState.tray[idx];
    if (!piece) return;

    const fits = canFitAnywhere(gameState.board, piece);
    if (!fits) slotEl.classList.add('disabled');
    if (selectedSlot === idx) slotEl.classList.add('selected');
    if (tutorialSpotlight && tutorialSpotlight.slotIdx === idx) {
      slotEl.classList.add('hint-glow');
    }
    if (rotatedSlotIdx === idx) {
      slotEl.classList.add('just-rotated');
    }

    if (isRotatable(piece)) {
      const cue = document.createElement('span');
      cue.className = 'rotate-cue';
      cue.textContent = '↻';
      cue.setAttribute('aria-hidden', 'true');
      slotEl.appendChild(cue);
    }

    slotEl.appendChild(buildPieceGridElement(piece, 23));
  });
  renderHoldSlot();
}

function renderHammer() {
  if (!btnHammer || !hammerRingFill || !hammerCountEl || !gameState) return;
  const charge = Math.min(HAMMER_MAX, gameState.hammerCharge || 0);
  const ready = charge >= HAMMER_MAX && gameState.status === 'playing';
  const circumference = 2 * Math.PI * 20; // r=20 => 125.66
  const offset = circumference * (1 - charge / HAMMER_MAX);

  hammerRingFill.style.strokeDasharray = String(circumference.toFixed(2));
  hammerRingFill.style.strokeDashoffset = String(offset.toFixed(2));
  hammerCountEl.textContent = smashMode ? 'TAP' : ready ? 'READY' : `${charge}/${HAMMER_MAX}`;
  btnHammer.classList.toggle('ready', ready);
  btnHammer.classList.toggle('active', smashMode);
}

function renderHud() {
  artifactLabelEl.textContent = gameState.endless
    ? `${gameState.artifact.name} (Endless)`
    : gameState.artifact.name;
  scoreTextEl.textContent = String(gameState.score);
  movesTextEl.textContent = String(gameState.moves);

  // Live Par / ★ Indicator
  const par = gameState.artifact.parMoves || 0;
  if (!gameState.endless && par > 0 && movesParEl && parStarsEl) {
    movesParEl.textContent = `/${par}`;
    const projStars = gameState.moves <= par ? 3 : gameState.moves <= par + 6 ? 2 : 1;
    parStarsEl.textContent = '★'.repeat(projStars) + '☆'.repeat(3 - projStars);
    parStarsEl.classList.toggle('warn', projStars === 2);
    parStarsEl.classList.toggle('low', projStars === 1);
  } else {
    if (movesParEl) movesParEl.textContent = '';
    if (parStarsEl) parStarsEl.textContent = '';
  }

  const target = gameState.artifact.targetTier;
  if (targetLabelEl) {
    targetLabelEl.textContent = TIER_META[target]?.label || '★';
  }

  if (smashMode) {
    microHintEl.innerHTML = '<strong>🔨 SMASH MODE</strong> — Tap any gem to shatter it (tap Hammer to cancel).';
  } else if (tutorialSpotlight) {
    microHintEl.innerHTML = '✨ <strong>Tap or drag</strong> the glowing gem onto the highlighted square to merge 3!';
  } else if (gameState.endless) {
    microHintEl.innerHTML = '<strong>Endless Rush</strong> — 3+ ☀ Suns trigger a <strong>3×3 Supernova!</strong>';
  } else {
    microHintEl.innerHTML = `Touch <strong>3+ matching gems</strong> to merge. Tap a selected domino to <strong>↻ rotate</strong>!`;
  }

  tierLadderEl.innerHTML = '';
  for (let t = 1; t <= target; t++) {
    if (t > 1) {
      const arr = document.createElement('span');
      arr.className = 'ladder-arrow';
      arr.textContent = '›';
      tierLadderEl.appendChild(arr);
    }
    const pip = document.createElement('span');
    const meta = TIER_META[t];
    pip.className = `ladder-pip ${meta.className}`;
    if (t <= gameState.highestTier) pip.classList.add('reached');
    if (t === target) pip.classList.add('target');
    pip.textContent = meta.label;
    tierLadderEl.appendChild(pip);
  }

  if (gameState.moves > 0) {
    microHintEl.style.opacity = '0.9';
  }
  btnUndo.disabled = undoStack.length === 0 || gameState.status !== 'playing';
  renderHammer();
}

function renderAll(justPlacedSet, justMergedSet, justCrackedSet, justShatteredSet) {
  renderHud();
  renderBoard(justPlacedSet, justMergedSet, justCrackedSet, justShatteredSet);
  renderTray();
}

function updateSoundIcon() {
  iconSoundOn.hidden = sound.muted;
  iconSoundOff.hidden = !sound.muted;
  if (menuSoundBadge) {
    menuSoundBadge.textContent = sound.muted ? 'OFF' : 'ON';
  }
}

function applyLargePrint(enabled) {
  isLargePrint = Boolean(enabled);
  if (isLargePrint) {
    document.documentElement.setAttribute('data-large-print', 'true');
  } else {
    document.documentElement.removeAttribute('data-large-print');
  }
  try {
    localStorage.setItem(LARGE_PRINT_KEY, String(isLargePrint));
  } catch {
    // ignore
  }
  if (menuLargePrintBadge) {
    menuLargePrintBadge.textContent = isLargePrint ? 'ON' : 'OFF';
  }
  if (btnLargePrint) {
    btnLargePrint.classList.toggle('active', isLargePrint);
  }
}

function submitGameCenterScore(score) {
  if (!score || score <= 0) return;
  try {
    window.webkit?.messageHandlers?.gameCenter?.postMessage({
      action: 'submitScore',
      score: Math.floor(score),
    });
  } catch {
    // No-op outside iOS WKWebView
  }
}

function updateMenuBadges() {
  const streak = progress.stats?.dailyStreak || 0;
  const totalStars = getTotalStars();
  const theme = THEMES.find((t) => t.id === progress.theme) || THEMES[0];

  if (menuStreakBadge) menuStreakBadge.textContent = `🔥 ${streak}`;
  if (menuStarsBadge) menuStarsBadge.textContent = `★ ${totalStars}`;
  if (menuThemeBadge) menuThemeBadge.textContent = theme.name.split(' ')[0];
  if (menuLargePrintBadge) menuLargePrintBadge.textContent = isLargePrint ? 'ON' : 'OFF';
  if (menuHapticsBadge) menuHapticsBadge.textContent = isHapticsEnabled ? 'ON' : 'OFF';
  if (menuReminderBadge) menuReminderBadge.textContent = isDailyReminderEnabled ? 'ON' : 'OFF';
  if (menuVipBadge) menuVipBadge.textContent = isAdFree ? 'ACTIVE' : '$1.99';
  if (btnDaily) btnDaily.classList.toggle('active', isDailyMode);
  if (btnEndless) btnEndless.classList.toggle('active', isEndlessMode);
  if (btnLargePrint) btnLargePrint.classList.toggle('active', isLargePrint);
  if (btnHaptics) btnHaptics.classList.toggle('active', isHapticsEnabled);
  if (btnDailyReminder) btnDailyReminder.classList.toggle('active', isDailyReminderEnabled);
  if (btnVip) btnVip.classList.toggle('vip-active', isAdFree);
  updateSoundIcon();
}

function clearPreview() {
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((cell) => {
    cell.classList.remove('preview-valid', 'preview-invalid', 'will-pop');
    const ghost = cell.querySelector('.ghost-tile');
    if (ghost) ghost.remove();
    const badge = cell.querySelector('.upgrade-badge');
    if (badge) badge.remove();
  });
}

function showPreview(piece, startR, startC) {
  clearPreview();
  if (!piece) return;
  const size = gameState.size;
  const valid = canPlacePiece(gameState.board, piece, startR, startC);

  for (const { dr, dc, tier } of piece.cells) {
    const r = startR + dr;
    const c = startC + dc;
    if (r < 0 || r >= size || c < 0 || c >= size) continue;
    const cellEl = boardEl.children[r * size + c];
    if (!cellEl) continue;

    if (valid) {
      cellEl.classList.add('preview-valid');
      const ghost = createGemElement(tier, 'ghost-tile');
      cellEl.appendChild(ghost);
    } else {
      cellEl.classList.add('preview-invalid');
    }
  }

  if (valid) {
    const res = previewPlacement(gameState, piece, startR, startC);
    if (res && res.allConsumedKeys.size > 0) {
      for (const key of res.allConsumedKeys) {
        const [mr, mc] = key.split(',').map(Number);
        const mergeCell = boardEl.children[mr * size + mc];
        if (mergeCell) mergeCell.classList.add('will-pop');
      }
    }
    if (res && res.merges && res.merges.length > 0) {
      for (const m of res.merges) {
        const targetCell = boardEl.children[m.r * size + m.c];
        if (!targetCell) continue;
        const oldBadge = targetCell.querySelector('.upgrade-badge');
        if (oldBadge) oldBadge.remove();
        const badge = document.createElement('span');
        badge.className = 'upgrade-badge';
        const lbl = m.supernova ? '☀ NOVA!' : TIER_META[m.toTier]?.label || String(m.toTier);
        badge.textContent = m.supernova ? lbl : `→ ${lbl}`;
        targetCell.appendChild(badge);
      }
    }
  }
}

function getCellCenterInFrame(r, c) {
  const size = gameState.size;
  const cellEl = boardEl.children[r * size + c];
  if (!cellEl) return null;
  const frameRect = boardFrameEl.getBoundingClientRect();
  const cellRect = cellEl.getBoundingClientRect();
  return {
    cx: cellRect.left - frameRect.left + cellRect.width / 2,
    cy: cellRect.top - frameRect.top + cellRect.height / 2,
    width: cellRect.width,
    height: cellRect.height,
    left: cellRect.left - frameRect.left,
    top: cellRect.top - frameRect.top,
  };
}

function spawnSparks(r, c, tier, count = 8) {
  const pos = getCellCenterInFrame(r, c);
  if (!pos) return;
  const hex = (TIER_META[tier] && TIER_META[tier].hex) || '#f4c452';

  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const dist = 22 + Math.random() * 28;
    spark.style.left = `${pos.cx}px`;
    spark.style.top = `${pos.cy}px`;
    spark.style.background = i % 2 === 0 ? hex : '#fff5c8';
    spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    fxLayerEl.appendChild(spark);
    setTimeout(() => spark.remove(), 540);
  }
}

function spawnSupernovaRing(r, c) {
  const pos = getCellCenterInFrame(r, c);
  if (!pos) return;
  const ring = document.createElement('div');
  ring.className = 'supernova-ring';
  ring.style.left = `${pos.cx}px`;
  ring.style.top = `${pos.cy}px`;
  fxLayerEl.appendChild(ring);
  setTimeout(() => ring.remove(), 600);
}

function spawnFloatText(r, c, text, isMega = false) {
  const pos = getCellCenterInFrame(r, c);
  if (!pos) return;
  const el = document.createElement('div');
  el.className = isMega ? 'float-score mega' : 'float-score';
  el.textContent = text;
  el.style.left = `${pos.cx}px`;
  el.style.top = `${pos.cy}px`;
  fxLayerEl.appendChild(el);
  setTimeout(() => el.remove(), 920);
}

function triggerCelebrationBurst() {
  boardFrameEl.classList.remove('celebrate');
  void boardFrameEl.offsetWidth;
  boardFrameEl.classList.add('celebrate');

  const frameRect = boardFrameEl.getBoundingClientRect();
  const colors = ['#f4c452', '#5eead4', '#fda4af', '#c4b5fd', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const cx = frameRect.width * (0.15 + Math.random() * 0.7);
    const cy = frameRect.height * (0.15 + Math.random() * 0.7);
    const angle = Math.random() * Math.PI * 2;
    const dist = 30 + Math.random() * 65;
    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.background = colors[i % colors.length];
    spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    fxLayerEl.appendChild(spark);
    setTimeout(() => spark.remove(), 600);
  }
}

function haptic(type) {
  if (!isHapticsEnabled) return;
  try {
    window.webkit?.messageHandlers?.haptics?.postMessage(type);
  } catch {
    // No-op outside iOS WKWebView
  }
}

function clonePiece(p) {
  return p ? { ...p, cells: p.cells.map((c) => ({ ...c })) } : null;
}

function cloneBoard(b) {
  return b.map((row) => row.map((c) => ({ ...c })));
}

function createUndoSnapshot() {
  return {
    board: cloneBoard(gameState.board),
    tray: gameState.tray.map(clonePiece),
    holdPiece: clonePiece(gameState.holdPiece),
    holdUsedThisTurn: Boolean(gameState.holdUsedThisTurn),
    hammerCharge: gameState.hammerCharge || 0,
    pendingWild: Boolean(gameState.pendingWild),
    score: gameState.score,
    moves: gameState.moves,
    highestTier: gameState.highestTier,
    bestChain: gameState.bestChain,
  };
}

function spawnPullInGhosts(componentSnapshot, anchorR, anchorC) {
  const anchorPos = getCellCenterInFrame(anchorR, anchorC);
  if (!anchorPos) return [];
  const ghosts = [];

  for (const item of componentSnapshot) {
    if (item.r === anchorR && item.c === anchorC) continue;
    const fromPos = getCellCenterInFrame(item.r, item.c);
    if (!fromPos) continue;
    const ghost = createGemElement(item.tier, 'pull-ghost');
    const tileW = fromPos.width * 0.86;
    const tileH = fromPos.height * 0.86;
    ghost.style.width = `${tileW}px`;
    ghost.style.height = `${tileH}px`;
    ghost.style.left = `${fromPos.cx - tileW / 2}px`;
    ghost.style.top = `${fromPos.cy - tileH / 2}px`;
    ghost.style.transform = 'translate3d(0, 0, 0) scale(1)';
    fxLayerEl.appendChild(ghost);
    ghosts.push({
      el: ghost,
      dx: anchorPos.cx - fromPos.cx,
      dy: anchorPos.cy - fromPos.cy,
    });
  }

  // Trigger transition on next frame
  if (ghosts.length > 0) {
    void fxLayerEl.offsetWidth;
    for (const g of ghosts) {
      g.el.style.transform = `translate3d(${g.dx}px, ${g.dy}px, 0) scale(0.75)`;
      g.el.style.opacity = '0.85';
    }
  }
  return ghosts;
}

function openLoseDialog() {
  sound.playLose();
  const highestLbl = TIER_META[gameState.highestTier]?.name || `Tier ${gameState.highestTier}`;
  loseDescEl.textContent = `Highest gem forged: ${highestLbl} · Score: ${gameState.score}`;
  if (btnRevive) {
    const canRevive = !gameState.reviveUsed;
    btnRevive.hidden = !canRevive;
    if (reviveAdBadge) {
      reviveAdBadge.textContent = isAdFree ? 'FREE' : 'AD';
      reviveAdBadge.classList.toggle('free', isAdFree);
    }
  }
  loseDialog.showModal();
}

async function playMergeSequence(result, animBoard) {
  animState.running = true;
  animState.skip = false;

  const placedSet = new Set(result.placedCoords.map(([r, c]) => `${r},${c}`));
  renderBoardFromMatrix(animBoard, placedSet);
  renderTray();

  for (let i = 0; i < result.merges.length; i++) {
    const m = result.merges[i];
    if (animState.skip) break;

    // 1. Pull-in animation: lift consumed gems & fly them into the anchor
    const ghosts = spawnPullInGhosts(m.componentSnapshot || [], m.r, m.c);
    for (const [cr, cc] of m.component) {
      if (cr !== m.r || cc !== m.c) {
        animBoard[cr][cc].tier = 0;
      }
    }
    renderBoardFromMatrix(animBoard);
    await skippableWait(130);
    ghosts.forEach((g) => g.el.remove());

    if (animState.skip) break;

    // 2. Apply this merge step to animBoard
    const stepCracked = new Set(m.stepCracked || []);
    const stepShattered = new Set(m.stepShattered || []);
    for (const key of stepCracked) {
      const [kr, kc] = key.split(',').map(Number);
      if (animBoard[kr]?.[kc]?.kind === 'locked') {
        animBoard[kr][kc].hp = 1;
      }
    }
    for (const key of stepShattered) {
      const [sr, sc] = key.split(',').map(Number);
      if (animBoard[sr]?.[sc]) {
        animBoard[sr][sc].kind = 'slot';
        animBoard[sr][sc].tier = 0;
        delete animBoard[sr][sc].hp;
      }
    }

    if (m.supernova) {
      animBoard[m.r][m.c].tier = 0;
      for (const [br, bc] of m.blastCoords || []) {
        if (animBoard[br]?.[bc]) {
          animBoard[br][bc].tier = 0;
        }
      }
      renderBoardFromMatrix(animBoard, new Set(), new Set(), stepCracked, stepShattered);
      sound.playSupernova();
      haptic('chain');
      boardFrameEl.classList.remove('shake');
      void boardFrameEl.offsetWidth;
      boardFrameEl.classList.add('shake');
      spawnSupernovaRing(m.r, m.c);
      spawnSparks(m.r, m.c, 6, 18);
      spawnFloatText(m.r, m.c, '☀ SUPERNOVA! +2500', true);
      triggerCelebrationBurst();
    } else {
      animBoard[m.r][m.c].tier = m.toTier;
      const mergedSet = new Set([`${m.r},${m.c}`]);
      renderBoardFromMatrix(animBoard, new Set(), mergedSet, stepCracked, stepShattered);

      sound.playPop(i + 1);
      if (m.megaMerge) sound.playMegaMerge();
      if (m.usedWild) sound.playWildBridge();
      if (stepShattered.size > 0) sound.playLockShatter();
      else if (stepCracked.size > 0) sound.playLockCrack();

      haptic(i >= 1 || m.megaMerge ? 'chain' : 'merge');
      if (i >= 1 || m.megaMerge || m.anvilBonus) {
        boardFrameEl.classList.remove('shake');
        void boardFrameEl.offsetWidth;
        boardFrameEl.classList.add('shake');
      }

      spawnSparks(m.r, m.c, m.toTier, m.megaMerge ? 12 : 8);
      const tierLbl = TIER_META[m.toTier]?.label || String(m.toTier);
      let label;
      if (m.megaMerge && m.anvilBonus) {
        label = `ANVIL MEGA ×4! → ${tierLbl}`;
      } else if (m.megaMerge) {
        label = `MEGA ×2! → ${tierLbl}${result.freeUndo && i === result.merges.length - 1 ? ' +FREE UNDO' : ''}`;
      } else if (m.anvilBonus) {
        label = `ANVIL ×2! → ${tierLbl}`;
      } else if (i >= 1) {
        label = `CHAIN ×${i + 1} → ${tierLbl}!`;
      } else {
        label = `MERGED → ${tierLbl} (+${result.earnedScore})`;
      }
      spawnFloatText(m.r, m.c, label, Boolean(m.megaMerge || m.anvilBonus || i >= 1));

      if (m.toTier >= 5) {
        triggerCelebrationBurst();
      }
    }

    if (i < result.merges.length - 1) {
      await skippableWait(145);
    }
  }

  animState.running = false;
  animState.skip = false;

  // Snap to authoritative final state
  const finalMerged = new Set(result.merges.filter((m) => !m.supernova).map((m) => `${m.r},${m.c}`));
  renderAll(new Set(), finalMerged, result.crackedKeys, result.shatteredKeys);

  if (result.supernovaTriggered) {
    showToast('☀ SUPERNOVA! 3×3 Blast + Wild Gem queued!');
  } else if (result.wildEarned) {
    showToast('✦ Chain ×3! Wild Gem added to your tray!');
  } else if (result.shatteredKeys?.size > 0) {
    showToast(`🔓 Shattered ${result.shatteredKeys.size} locked slot${result.shatteredKeys.size > 1 ? 's' : ''}!`);
  } else if (result.crackedKeys?.size > 0) {
    showToast('💥 Cracked Obsidian! One more adjacent merge to shatter!');
  }

  checkAndUnlockBadges();

  if (result.status === 'won') {
    clearActiveGame();
    handleWin();
  } else if (result.status === 'lost') {
    clearActiveGame();
    if (gameState.endless) {
      submitGameCenterScore(gameState.score);
    }
    setTimeout(openLoseDialog, 260);
  } else {
    saveActiveGame();
  }
}

function triggerPlace(slotIdx, startR, startC) {
  requestSkipAnimation();
  const piece = gameState.tray[slotIdx];
  if (!canPlacePiece(gameState.board, piece, startR, startC)) {
    sound.playInvalid();
    haptic('invalid');
    return false;
  }

  const snapshot = createUndoSnapshot();
  const animBoard = cloneBoard(gameState.board);
  for (const { dr, dc, tier } of piece.cells) {
    animBoard[startR + dr][startC + dc].tier = tier;
  }

  const result = applyPlacement(gameState, slotIdx, startR, startC);
  if (!result.valid) {
    sound.playInvalid();
    haptic('invalid');
    return false;
  }

  undoStack.push(snapshot);
  if (undoStack.length > 25) undoStack.shift();

  selectedSlot = null;
  activeHint = null;
  if (tutorialSpotlight && result.merges.length > 0) {
    tutorialSpotlight = null;
    try {
      localStorage.setItem(TUTORIAL_KEY, 'true');
    } catch {
      // ignore
    }
  }

  sound.playPlace();
  haptic('place');

  // Persist lifetime stats
  if (result.merges.length > 0) {
    progress.stats.totalMerges = (progress.stats.totalMerges || 0) + result.merges.length;
    if (result.chainCount > (progress.stats.bestChain || 0)) {
      progress.stats.bestChain = result.chainCount;
    }
    const crownsNow = result.merges.filter((m) => !m.supernova && m.toTier >= 5).length;
    if (crownsNow > 0) {
      progress.stats.crownsForged = (progress.stats.crownsForged || 0) + crownsNow;
    }
    if (result.megaMerge) {
      progress.stats.megaMerges = (progress.stats.megaMerges || 0) + 1;
    }
    if (result.shatteredKeys?.size > 0) {
      progress.stats.locksShattered = (progress.stats.locksShattered || 0) + result.shatteredKeys.size;
    }
    if (result.supernovaTriggered) {
      progress.stats.supernovas = (progress.stats.supernovas || 0) + 1;
    }
    saveProgress();
  }

  if (result.freeUndo) {
    freeUndos += 1;
    updateVipUI();
  }

  if (result.merges.length === 0) {
    const placedSet = new Set(result.placedCoords.map(([r, c]) => `${r},${c}`));
    renderAll(placedSet);
    if (result.status === 'won') {
      clearActiveGame();
      handleWin();
    } else if (result.status === 'lost') {
      clearActiveGame();
      if (gameState.endless) submitGameCenterScore(gameState.score);
      setTimeout(openLoseDialog, 260);
    } else {
      saveActiveGame();
    }
    return true;
  }

  renderHud();
  playMergeSequence(result, animBoard);
  return true;
}

function performHoldSwap(trayIdx) {
  requestSkipAnimation();
  if (!gameState || gameState.status !== 'playing') return false;
  if (gameState.holdUsedThisTurn) {
    sound.playInvalid();
    showToast('HOLD can be used once per turn.');
    return false;
  }

  const snapshot = createUndoSnapshot();
  const res = swapHoldPiece(gameState, trayIdx);
  if (!res.valid) {
    sound.playInvalid();
    return false;
  }

  undoStack.push(snapshot);
  if (undoStack.length > 25) undoStack.shift();

  selectedSlot = null;
  activeHint = null;
  sound.playHold();
  haptic('place');
  renderAll();
  saveActiveGame();

  if (res.status === 'lost') {
    clearActiveGame();
    setTimeout(openLoseDialog, 260);
  }
  return true;
}

function performHammerSmash(r, c) {
  if (!gameState || !smashMode) return false;
  const snapshot = createUndoSnapshot();
  const res = applyHammerSmash(gameState, r, c);
  if (!res.valid) {
    sound.playInvalid();
    haptic('invalid');
    return false;
  }

  undoStack.push(snapshot);
  if (undoStack.length > 25) undoStack.shift();

  setSmashMode(false);
  sound.playHammer();
  haptic('chain');
  boardFrameEl.classList.remove('shake');
  void boardFrameEl.offsetWidth;
  boardFrameEl.classList.add('shake');

  progress.stats.hammerUses = (progress.stats.hammerUses || 0) + 1;
  saveProgress();

  renderAll();
  spawnSparks(r, c, res.smashedTier, 14);
  spawnFloatText(r, c, '🔨 SMASHED!', true);
  checkAndUnlockBadges();
  saveActiveGame();
  return true;
}

function performRevive() {
  if (!gameState || gameState.status !== 'lost') return;
  const res = applyRevive(gameState);
  if (!res.valid) return;

  loseDialog.close();
  sound.playHammer();
  haptic('win');
  renderAll();
  for (const [r, c] of res.clearedCoords) {
    spawnSparks(r, c, 5, 10);
  }
  showToast(`✨ Revived! Cleared ${res.clearedCoords.length} gems — keep forging!`);
  saveActiveGame();
}

function handleWin() {
  const elapsed = (gameState.endTime || Date.now()) - gameState.startTime;
  const par = gameState.artifact.parMoves || 20;
  const stars = gameState.moves <= par ? 3 : gameState.moves <= par + 6 ? 2 : 1;
  lastWinStars = stars;

  const id = gameState.artifact.id;
  const prev = progress.completed[id];
  progress.completed[id] = {
    stars: Math.max(stars, prev?.stars || 0),
    bestMoves: prev ? Math.min(gameState.moves, prev.bestMoves) : gameState.moves,
    bestTimeMs: prev ? Math.min(elapsed, prev.bestTimeMs) : elapsed,
  };
  if (!isDailyMode && currentLevelIdx + 1 > (progress.unlockedIdx || 0)) {
    progress.unlockedIdx = Math.min(currentLevelIdx + 1, ARTIFACTS.length - 1);
  }
  if (isDailyMode) {
    const today = getTodayKey();
    if (progress.stats.lastDailyDate !== today) {
      progress.stats.dailyStreak =
        progress.stats.lastDailyDate === getYesterdayKey()
          ? (progress.stats.dailyStreak || 0) + 1
          : 1;
      progress.stats.lastDailyDate = today;
    }
  }
  saveProgress();
  checkAndUnlockBadges();
  submitGameCenterScore(gameState.score);

  setTimeout(() => {
    sound.playWin();
    haptic('win');
    winEmblemEl.textContent = TIER_META[gameState.artifact.targetTier].label;
    winTitleEl.textContent = gameState.artifact.name;
    winStarsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    winMovesEl.textContent = String(gameState.moves);
    winTimeEl.textContent = formatDuration(elapsed);
    winScoreEl.textContent = String(gameState.score);
    btnNextArtifact.textContent = isDailyMode
      ? 'Play Forges →'
      : currentLevelIdx < ARTIFACTS.length - 1
      ? 'Next Forge →'
      : 'Replay Master →';
    winDialog.showModal();
  }, 340);
}

function resolveTapOrigin(piece, slotIdx, r, c) {
  if (activeHint && activeHint.slotIdx === slotIdx && activeHint.coveredKeys.has(`${r},${c}`)) {
    return { r: activeHint.r, c: activeHint.c };
  }
  const candidates = [
    { r: r - Math.floor(piece.rows / 2), c: c - Math.floor(piece.cols / 2) },
    { r, c },
    ...piece.cells.map((cell) => ({ r: r - cell.dr, c: c - cell.dc })),
  ];
  for (const cand of candidates) {
    if (canPlacePiece(gameState.board, piece, cand.r, cand.c)) {
      return cand;
    }
  }
  return null;
}

function handleBoardCellClick(r, c) {
  requestSkipAnimation();
  if (gameState.status !== 'playing') return;
  if (smashMode) {
    performHammerSmash(r, c);
    return;
  }
  if (selectedSlot === null) return;
  const piece = gameState.tray[selectedSlot];
  if (!piece) return;
  const origin = resolveTapOrigin(piece, selectedSlot, r, c);
  if (origin) {
    triggerPlace(selectedSlot, origin.r, origin.c);
  } else {
    sound.playInvalid();
  }
}

function getBoardCellSize() {
  const rect = boardEl.getBoundingClientRect();
  return (rect.width - (gameState.size - 1) * 6) / gameState.size;
}

function getTargetGridOrigin(clientX, clientY) {
  if (!drag) return null;
  const rect = boardEl.getBoundingClientRect();
  const offsetY = drag.pointerType === 'touch' ? -68 : 0;
  const x = clientX;
  const y = clientY + offsetY;

  if (x < rect.left - 24 || x > rect.right + 24 || y < rect.top - 24 || y > rect.bottom + 24) {
    return null;
  }

  const cellSize = getBoardCellSize();
  const step = cellSize + 6;
  const pieceWidth = drag.piece.cols * cellSize + (drag.piece.cols - 1) * 6;
  const pieceHeight = drag.piece.rows * cellSize + (drag.piece.rows - 1) * 6;

  const topLeftX = x - pieceWidth / 2;
  const topLeftY = y - pieceHeight / 2;

  const col = Math.round((topLeftX - rect.left) / step);
  const row = Math.round((topLeftY - rect.top) / step);
  return { row, col };
}

function isPointerOverHold(clientX, clientY) {
  if (!holdSlotEl || gameState.holdUsedThisTurn) return false;
  const rect = holdSlotEl.getBoundingClientRect();
  return clientX >= rect.left - 8 && clientX <= rect.right + 8 && clientY >= rect.top - 8 && clientY <= rect.bottom + 8;
}

function positionGhost(clientX, clientY) {
  if (!drag) return;
  const offsetY = drag.pointerType === 'touch' ? -68 : 0;
  const rect = dragGhostEl.getBoundingClientRect();
  const x = clientX - rect.width / 2;
  const y = clientY + offsetY - rect.height / 2;
  dragGhostEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

trayEl.addEventListener('pointerdown', (e) => {
  requestSkipAnimation();
  if (gameState.status !== 'playing') return;
  const slotEl = e.target.closest('.tray-slot');
  if (!slotEl) return;
  if (smashMode) setSmashMode(false);

  const slotIdx = Number(slotEl.dataset.slot);
  const piece = gameState.tray[slotIdx];
  if (!piece || !canFitAnywhere(gameState.board, piece)) return;

  e.preventDefault();
  sound.playPick();

  const cellSize = Math.round(getBoardCellSize() * 0.86);
  dragGhostEl.innerHTML = '';
  dragGhostEl.appendChild(buildPieceGridElement(piece, cellSize));
  dragGhostEl.hidden = false;

  slotEl.classList.add('dragging-source');
  drag = {
    slotIdx,
    piece,
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
    lastOrigin: null,
  };
  positionGhost(e.clientX, e.clientY);
});

window.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
  if (dist > 6) drag.moved = true;

  positionGhost(e.clientX, e.clientY);

  const overHold = isPointerOverHold(e.clientX, e.clientY);
  holdSlotEl?.classList.toggle('drag-over', overHold);
  if (overHold) {
    clearPreview();
    return;
  }

  const origin = getTargetGridOrigin(e.clientX, e.clientY);
  drag.lastOrigin = origin;
  if (origin) {
    showPreview(drag.piece, origin.row, origin.col);
  } else {
    clearPreview();
  }
});

function endDrag(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const currentDrag = drag;
  drag = null;

  dragGhostEl.hidden = true;
  dragGhostEl.style.transform = 'translate3d(-9999px, -9999px, 0)';
  holdSlotEl?.classList.remove('drag-over');
  clearPreview();

  const slots = trayEl.querySelectorAll('.tray-slot');
  if (slots[currentDrag.slotIdx]) {
    slots[currentDrag.slotIdx].classList.remove('dragging-source');
  }

  if (e.type === 'pointercancel') return;

  if (!currentDrag.moved) {
    activeHint = null;
    // Tap an already-selected domino to rotate it 90°!
    if (selectedSlot === currentDrag.slotIdx && isRotatable(gameState.tray[selectedSlot])) {
      gameState.tray[selectedSlot] = rotatePiece(gameState.tray[selectedSlot]);
      sound.playRotate();
      haptic('place');
      renderTray(selectedSlot);
      saveActiveGame();
      return;
    }
    selectedSlot = selectedSlot === currentDrag.slotIdx ? null : currentDrag.slotIdx;
    renderTray();
    return;
  }

  if (isPointerOverHold(e.clientX, e.clientY)) {
    performHoldSwap(currentDrag.slotIdx);
    return;
  }

  const origin = getTargetGridOrigin(e.clientX, e.clientY) || currentDrag.lastOrigin;
  if (origin) {
    triggerPlace(currentDrag.slotIdx, origin.row, origin.col);
  }
}

window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

holdSlotEl?.addEventListener('click', () => {
  requestSkipAnimation();
  if (!gameState || gameState.status !== 'playing') return;
  if (smashMode) setSmashMode(false);

  if (selectedSlot !== null) {
    performHoldSwap(selectedSlot);
    return;
  }
  if (gameState.holdPiece) {
    const emptyIdx = gameState.tray.findIndex((p) => p === null);
    const targetIdx = emptyIdx >= 0 ? emptyIdx : 0;
    performHoldSwap(targetIdx);
    return;
  }
  showToast('Tap or drag a piece into HOLD to stash it for later.');
});

btnHammer?.addEventListener('click', () => {
  requestSkipAnimation();
  if (!gameState || gameState.status !== 'playing') return;
  const charge = gameState.hammerCharge || 0;
  if (charge < HAMMER_MAX) {
    sound.playInvalid();
    const rem = HAMMER_MAX - charge;
    showToast(`🔨 Merge ${rem} more time${rem > 1 ? 's' : ''} to charge the Forge Hammer!`);
    return;
  }
  sound.playPick();
  haptic('place');
  setSmashMode(!smashMode);
});

function updateDifficultyTabs() {
  if (!difficultyTabsEl) return;
  const tabs = difficultyTabsEl.querySelectorAll('.diff-tab');
  tabs.forEach((tab) => {
    const isActive = tab.dataset.difficulty === activeShelfDifficulty;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
}

function renderShelfStats() {
  const s = progress.stats || {};
  if (statCrownsEl) statCrownsEl.textContent = String(s.crownsForged || 0);
  if (statBestChainEl) statBestChainEl.textContent = `${s.bestChain || 0}×`;
  if (statTotalMergesEl) statTotalMergesEl.textContent = String(s.totalMerges || 0);
  if (statStreakEl) statStreakEl.textContent = `🔥 ${s.dailyStreak || 0}`;
}

function renderBadges() {
  if (!badgesGridEl) return;
  badgesGridEl.innerHTML = '';
  let unlockedCount = 0;
  for (const badge of BADGES) {
    const unlocked = Boolean(progress.badges?.[badge.id]);
    if (unlocked) unlockedCount++;
    const chip = document.createElement('div');
    chip.className = `badge-chip ${unlocked ? 'unlocked' : ''}`;
    chip.title = badge.desc;
    chip.innerHTML = `
      <span class="badge-icon">${badge.icon}</span>
      <span class="badge-name">${badge.name}</span>
    `;
    badgesGridEl.appendChild(chip);
  }
  if (badgesCountEl) {
    badgesCountEl.textContent = `${unlockedCount}/${BADGES.length}`;
  }
}

function renderShelfGrid() {
  shelfGridEl.innerHTML = '';
  ARTIFACTS.forEach((art, idx) => {
    if ((art.difficulty || 'easy') !== activeShelfDifficulty) return;
    const record = progress.completed[art.id];
    const btn = document.createElement('button');
    btn.className = `shelf-item ${record ? 'completed' : ''}`;
    const stars = record ? '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars) : '☆☆☆';
    btn.innerHTML = `
      <div class="shelf-item-top">
        <span>${idx + 1}. ${art.name}</span>
        <span class="shelf-stars">${stars}</span>
      </div>
      <span class="shelf-item-sub">${art.subtitle}</span>
    `;
    btn.addEventListener('click', () => {
      shelfDialog.close();
      startLevel(idx);
    });
    shelfGridEl.appendChild(btn);
  });
}

function openShelf() {
  activeShelfDifficulty = ARTIFACTS[currentLevelIdx]?.difficulty || 'easy';
  renderShelfStats();
  renderBadges();
  updateDifficultyTabs();
  renderShelfGrid();
  shelfDialog.showModal();
}

function renderThemes() {
  if (!themeGridEl) return;
  const totalStars = getTotalStars();
  if (themesStarDesc) {
    themesStarDesc.innerHTML = `Earn ★ stars in Forges to unlock new palettes. You have <strong>★ ${totalStars}</strong>.`;
  }
  themeGridEl.innerHTML = '';
  THEMES.forEach((theme) => {
    const unlocked = totalStars >= theme.reqStars;
    const active = progress.theme === theme.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `theme-card ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}`.trim();
    card.innerHTML = `
      <span class="theme-swatch" style="background: ${theme.swatch};"></span>
      <span class="theme-copy">
        <strong>${theme.name}</strong>
        <span>${theme.desc}</span>
      </span>
      <span class="menu-badge">${active ? 'ACTIVE' : unlocked ? 'SELECT' : `🔒 ${theme.reqStars}★`}</span>
    `;
    card.addEventListener('click', () => {
      if (!unlocked) {
        showToast(`Earn ${theme.reqStars - totalStars} more ★ to unlock ${theme.name}!`);
        return;
      }
      applyTheme(theme.id);
      renderThemes();
      updateMenuBadges();
      showToast(`🎨 Theme changed to ${theme.name}`);
    });
    themeGridEl.appendChild(card);
  });
}

function openThemes() {
  renderThemes();
  themesDialog.showModal();
}

function findBestMove() {
  if (!gameState || gameState.status !== 'playing') return null;
  let best = null;
  for (let slotIdx = 0; slotIdx < gameState.tray.length; slotIdx++) {
    const piece = gameState.tray[slotIdx];
    if (!piece) continue;
    for (let r = 0; r < gameState.size; r++) {
      for (let c = 0; c < gameState.size; c++) {
        if (!canPlacePiece(gameState.board, piece, r, c)) continue;
        const res = previewPlacement(gameState, piece, r, c);
        const mergeScore = res
          ? res.merges.reduce((sum, m) => sum + (m.supernova ? 500 : m.toTier * 15), 0) +
            res.merges.length * 20
          : 0;
        if (!best || mergeScore > best.mergeScore) {
          best = { slotIdx, piece, r, c, mergeScore };
        }
      }
    }
  }
  return best;
}

function showHint() {
  requestSkipAnimation();
  const best = findBestMove();
  if (!best) return;

  if (smashMode) setSmashMode(false);
  sound.playPick();
  selectedSlot = best.slotIdx;
  activeHint = {
    slotIdx: best.slotIdx,
    r: best.r,
    c: best.c,
    coveredKeys: new Set(best.piece.cells.map((cell) => `${best.r + cell.dr},${best.c + cell.dc}`)),
  };
  renderTray();
  const slots = trayEl.querySelectorAll('.tray-slot');
  if (slots[best.slotIdx]) slots[best.slotIdx].classList.add('hint-glow');
  showPreview(best.piece, best.r, best.c);
}

function setupInteractiveTutorial() {
  if (localStorage.getItem(TUTORIAL_KEY)) return;
  if (isDailyMode || isEndlessMode || currentLevelIdx !== 0 || gameState.moves > 0) return;

  const best = findBestMove();
  if (!best || best.mergeScore <= 0) {
    // Fallback if random tray has no immediate merge
    return;
  }
  tutorialSpotlight = {
    slotIdx: best.slotIdx,
    r: best.r,
    c: best.c,
    coveredKeys: new Set(best.piece.cells.map((cell) => `${best.r + cell.dr},${best.c + cell.dc}`)),
  };
  selectedSlot = best.slotIdx;
  renderAll();
  showPreview(best.piece, best.r, best.c);
}

function undoMove() {
  requestSkipAnimation();
  if (undoStack.length === 0 || !gameState || gameState.status !== 'playing') return;
  const prev = undoStack.pop();
  gameState.board = prev.board;
  gameState.tray = prev.tray;
  gameState.holdPiece = prev.holdPiece ?? null;
  gameState.holdUsedThisTurn = Boolean(prev.holdUsedThisTurn);
  gameState.hammerCharge = prev.hammerCharge ?? 0;
  gameState.pendingWild = Boolean(prev.pendingWild);
  gameState.score = prev.score;
  gameState.moves = prev.moves;
  gameState.highestTier = prev.highestTier;
  gameState.bestChain = prev.bestChain;
  selectedSlot = null;
  activeHint = null;
  setSmashMode(false);
  sound.playPick();
  renderAll();
  saveActiveGame();
}

function postMonetization(action) {
  try {
    window.webkit?.messageHandlers?.monetization?.postMessage(action);
  } catch {
    // ignore outside WKWebView
  }
}

function showToast(msg) {
  if (!msg || !toastBanner) return;
  toastBanner.textContent = msg;
  toastBanner.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastBanner.hidden = true;
  }, 3200);
}

function updateVipUI() {
  if (undoAdBadge) {
    if (isAdFree) {
      undoAdBadge.hidden = true;
      undoAdBadge.classList.remove('free');
    } else if (freeUndos > 0) {
      undoAdBadge.hidden = false;
      undoAdBadge.textContent = 'FREE';
      undoAdBadge.classList.add('free');
    } else {
      undoAdBadge.hidden = false;
      undoAdBadge.textContent = 'AD';
      undoAdBadge.classList.remove('free');
    }
  }
  if (hintAdBadge) {
    hintAdBadge.hidden = isAdFree;
  }
  if (btnVip) {
    btnVip.classList.toggle('vip-active', isAdFree);
  }
  if (btnPurchaseVip) {
    btnPurchaseVip.disabled = isAdFree;
    btnPurchaseVip.textContent = isAdFree ? '★ Ad-Free VIP Active' : 'Remove Ads — $1.99';
  }
  if (vipStatusDesc) {
    vipStatusDesc.textContent = isAdFree
      ? 'You are an Ad-Free VIP! All ads are removed and Hints, Undo & Revive are instant.'
      : 'Go completely ad-free and keep more quick-play games coming!';
  }
  if (settingsRestoreBadge) {
    settingsRestoreBadge.textContent = isAdFree ? 'ACTIVE' : 'VIP';
  }
  updateMenuBadges();
}

function restoreVip() {
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('restorePurchases');
  } else {
    showToast(isAdFree ? '★ Ad-Free VIP is active.' : 'No previous purchase found.');
  }
}

function runWebAdFallback(kind, onDone) {
  if (!adBreakOverlay) {
    onDone?.();
    return;
  }
  adBreakLabel.textContent =
    kind === 'rewarded'
      ? pendingRewardAction === 'undo'
        ? 'UNDO REWARD'
        : pendingRewardAction === 'revive'
        ? 'REVIVE REWARD'
        : 'HINT REWARD'
      : 'LEVEL BREAK';
  let remaining = 2;
  adBreakTimer.textContent = `Continuing in ${remaining}s…`;
  adBreakOverlay.hidden = false;
  const iv = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(iv);
      adBreakOverlay.hidden = true;
      onDone?.();
    } else {
      adBreakTimer.textContent = `Continuing in ${remaining}s…`;
    }
  }, 1000);
}

function executePendingReward() {
  const action = pendingRewardAction;
  pendingRewardAction = null;
  if (action === 'undo') undoMove();
  else if (action === 'hint') showHint();
  else if (action === 'revive') performRevive();
}

function requestRewardedHint() {
  if (!gameState || gameState.status !== 'playing') return;
  if (isAdFree) {
    showHint();
    return;
  }
  pendingRewardAction = 'hint';
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('showRewarded');
  } else {
    runWebAdFallback('rewarded', executePendingReward);
  }
}

function requestRewardedUndo() {
  if (undoStack.length === 0 || !gameState || gameState.status !== 'playing') return;
  if (freeUndos > 0) {
    freeUndos -= 1;
    updateVipUI();
    undoMove();
    return;
  }
  if (isAdFree) {
    undoMove();
    return;
  }
  pendingRewardAction = 'undo';
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('showRewarded');
  } else {
    runWebAdFallback('rewarded', executePendingReward);
  }
}

function requestRewardedRevive() {
  if (!gameState || gameState.status !== 'lost' || gameState.reviveUsed) return;
  if (isAdFree) {
    performRevive();
    return;
  }
  pendingRewardAction = 'revive';
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('showRewarded');
  } else {
    runWebAdFallback('rewarded', executePendingReward);
  }
}

function showInterstitialThen(action) {
  if (isAdFree) {
    action();
    return;
  }
  pendingInterstitialAction = action;
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('showInterstitial');
  } else {
    runWebAdFallback('interstitial', () => {
      const fn = pendingInterstitialAction;
      pendingInterstitialAction = null;
      fn?.();
    });
  }
}

function getBoardEmojiGrid(board) {
  return board
    .map((row) =>
      row
        .map((cell) => {
          if (cell.kind === 'pillar') return '⬛';
          if (cell.kind === 'locked') return (cell.hp ?? 1) >= 2 ? '🛡️' : '🔒';
          if (!cell.tier) return '▫️';
          return TIER_META[cell.tier]?.emoji || '🟧';
        })
        .join('')
    )
    .join('\n');
}

async function shareWinResult() {
  const starsText = '★'.repeat(lastWinStars) + '☆'.repeat(3 - lastWinStars);
  const streak = progress.stats?.dailyStreak || 0;
  const gridText = getBoardEmojiGrid(gameState.board);
  const text = `★ Three to Crown — ${gameState.artifact.name}\n${starsText} · ${gameState.moves} moves · Score ${gameState.score}\n${gridText}\n🔥 Daily Streak: ${streak}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: 'Three to Crown', text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Result & board copied to clipboard!');
  } catch {
    showToast(text);
  }
}

window.onGoogleRewardedSuccess = () => executePendingReward();
window.onGoogleRewardedFallback = () => runWebAdFallback('rewarded', executePendingReward);
window.onGoogleRewardedDismissed = () => {
  pendingRewardAction = null;
};

window.onGoogleInterstitialDismissed = () => {
  const fn = pendingInterstitialAction;
  pendingInterstitialAction = null;
  fn?.();
};
window.onGoogleInterstitialFallback = () => {
  runWebAdFallback('interstitial', () => {
    const fn = pendingInterstitialAction;
    pendingInterstitialAction = null;
    fn?.();
  });
};

window.onStoreKitSync = (adFree, message) => {
  isAdFree = Boolean(adFree);
  try {
    localStorage.setItem(AD_FREE_KEY, isAdFree ? 'true' : 'false');
  } catch {
    // ignore
  }
  updateVipUI();
  if (message) showToast(message);
};

// Event Listeners
btnUndo.addEventListener('click', requestRewardedUndo);
btnHint.addEventListener('click', requestRewardedHint);
btnMenu.addEventListener('click', () => {
  updateMenuBadges();
  menuDialog.showModal();
});
btnCloseMenu.addEventListener('click', () => menuDialog.close());

btnRestartForge?.addEventListener('click', () => {
  menuDialog.close();
  if (isEndlessMode) startEndless();
  else if (isDailyMode) startDaily();
  else startLevel(currentLevelIdx);
  showToast('↺ Forge restarted.');
});

btnDaily.addEventListener('click', () => {
  menuDialog.close();
  startDaily();
});
btnShelf.addEventListener('click', () => {
  menuDialog.close();
  openShelf();
});
btnEndless.addEventListener('click', () => {
  menuDialog.close();
  startEndless();
});
btnLeaderboard?.addEventListener('click', () => {
  menuDialog.close();
  if (window.webkit?.messageHandlers?.gameCenter) {
    window.webkit.messageHandlers.gameCenter.postMessage({ action: 'showLeaderboard' });
  } else {
    showToast('🥇 Game Center Leaderboards are available in the iOS app.');
  }
});
btnThemes.addEventListener('click', () => {
  menuDialog.close();
  openThemes();
});
btnSettings?.addEventListener('click', () => {
  menuDialog.close();
  updateMenuBadges();
  settingsDialog.showModal();
});
btnCloseSettings?.addEventListener('click', () => settingsDialog.close());
btnSettingsRestoreVip?.addEventListener('click', restoreVip);
btnPrivacy?.addEventListener('click', () => {
  settingsDialog.close();
  privacyDialog.showModal();
});
btnClosePrivacy?.addEventListener('click', () => privacyDialog.close());
btnClosePrivacyCta?.addEventListener('click', () => privacyDialog.close());
btnCloseEasterEgg?.addEventListener('click', () => easterEggDialog?.close());

let eggTaps = 0;
let eggLastTap = 0;
brandMarkEl?.addEventListener('click', () => {
  const now = Date.now();
  if (now - eggLastTap > 1500) {
    eggTaps = 0;
  }
  eggLastTap = now;
  eggTaps += 1;

  if (eggTaps === 3 || eggTaps === 4) {
    brandMarkEl.classList.remove('egg-pulse');
    void brandMarkEl.offsetWidth;
    brandMarkEl.classList.add('egg-pulse');
    sound.playPick();
    haptic('pick');
  } else if (eggTaps >= 5) {
    eggTaps = 0;
    eggLastTap = 0;
    sound.playWin();
    haptic('win');
    easterEggDialog?.showModal();
  }
});
btnLargePrint?.addEventListener('click', () => {
  applyLargePrint(!isLargePrint);
  updateMenuBadges();
  showToast(isLargePrint ? 'Aa High Contrast & Large Print ON' : 'Aa High Contrast & Large Print OFF');
});
btnSound.addEventListener('click', () => {
  sound.toggleMute();
  updateSoundIcon();
});
btnHaptics?.addEventListener('click', () => {
  isHapticsEnabled = !isHapticsEnabled;
  try {
    localStorage.setItem(HAPTICS_KEY, String(isHapticsEnabled));
  } catch {
    // ignore
  }
  updateMenuBadges();
  if (isHapticsEnabled) haptic('place');
});
btnDailyReminder?.addEventListener('click', () => {
  isDailyReminderEnabled = !isDailyReminderEnabled;
  try {
    localStorage.setItem(REMINDER_KEY, String(isDailyReminderEnabled));
  } catch {
    // ignore
  }
  updateMenuBadges();
  const streak = progress.stats?.dailyStreak || 0;
  if (window.webkit?.messageHandlers?.notifications) {
    window.webkit.messageHandlers.notifications.postMessage({
      action: 'setDailyReminder',
      enabled: isDailyReminderEnabled,
      streak,
    });
  }
  showToast(
    isDailyReminderEnabled
      ? '🔔 Daily Forge reminder enabled (12:15 PM).'
      : '🔕 Daily Forge reminder turned off.'
  );
});
btnHelp.addEventListener('click', () => {
  menuDialog.close();
  helpDialog.showModal();
});
btnVip.addEventListener('click', () => {
  menuDialog.close();
  updateVipUI();
  vipDialog.showModal();
});

btnCloseShelf.addEventListener('click', () => shelfDialog.close());
if (difficultyTabsEl) {
  difficultyTabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('.diff-tab');
    if (!tab) return;
    activeShelfDifficulty = tab.dataset.difficulty || 'easy';
    updateDifficultyTabs();
    renderShelfGrid();
  });
}

btnCloseThemes.addEventListener('click', () => themesDialog.close());
btnCloseHelp.addEventListener('click', () => helpDialog.close());
btnCloseHelpCta.addEventListener('click', () => helpDialog.close());

btnCloseVip.addEventListener('click', () => vipDialog.close());
btnPurchaseVip.addEventListener('click', () => {
  if (window.webkit?.messageHandlers?.monetization) {
    postMonetization('purchaseRemoveAds');
  } else {
    window.onStoreKitSync(true, '★ Ad-Free VIP enabled (browser preview).');
  }
});
btnRestoreVip.addEventListener('click', restoreVip);

btnWinReplay.addEventListener('click', () => {
  winDialog.close();
  showInterstitialThen(() => {
    if (isDailyMode) startDaily();
    else startLevel(currentLevelIdx);
  });
});

btnNextArtifact.addEventListener('click', () => {
  winDialog.close();
  showInterstitialThen(() => {
    if (isDailyMode) {
      startLevel(currentLevelIdx);
    } else {
      const nextIdx = (currentLevelIdx + 1) % ARTIFACTS.length;
      startLevel(nextIdx);
    }
  });
});

btnKeepEndless.addEventListener('click', () => {
  winDialog.close();
  isEndlessMode = true;
  continueEndless(gameState);
  saveActiveGame();
  renderAll();
  showToast('∞ Endless Crown Rush! 3+ Suns trigger a Supernova!');
});

btnWinShare.addEventListener('click', shareWinResult);

btnRevive?.addEventListener('click', requestRewardedRevive);

btnTryAgain.addEventListener('click', () => {
  loseDialog.close();
  if (isEndlessMode) startEndless();
  else if (isDailyMode) startDaily();
  else startLevel(currentLevelIdx);
});

[menuDialog, settingsDialog, privacyDialog, easterEggDialog, shelfDialog, themesDialog, helpDialog, vipDialog].forEach((dlg) => {
  dlg?.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

window.addEventListener('pagehide', saveActiveGame);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveActiveGame();
  }
});

function loadLocalSupernovaDemo() {
  startEndless();
  const b = gameState.board;
  // Two Tier 6 Suns in the center surrounded by gems & a locked tile
  b[2][2].tier = 6;
  b[2][3].tier = 6;
  b[1][1].tier = 1;
  b[1][2].tier = 2;
  b[1][3].tier = 3;
  b[2][4].tier = 4;
  b[3][1].tier = 3;
  b[3][2].tier = 2;
  b[3][3].tier = 1;
  b[3][4].tier = 5;
  b[1][4] = { kind: 'locked', tier: 0, hp: 1 };
  gameState.highestTier = 6;
  gameState.score = 4200;
  gameState.moves = 28;
  gameState.hammerCharge = 5;
  gameState.tray = [
    { id: 'demo-sun', shapeId: 'single', cells: [{ dr: 0, dc: 0, tier: 6 }], rows: 1, cols: 1 },
    { id: 'demo-wild', shapeId: 'single', cells: [{ dr: 0, dc: 0, tier: 'wild' }], rows: 1, cols: 1 },
    { id: 'demo-dom', shapeId: 'domino-h', cells: [{ dr: 0, dc: 0, tier: 2 }, { dr: 0, dc: 1, tier: 3 }], rows: 1, cols: 2 },
  ];
  selectedSlot = 0;
  renderAll();
  showPreview(gameState.tray[0], 2, 1);
  showToast('☀ Tap the glowing square (row 3, col 2) to trigger Supernova!');
}

// Init
injectGemSvgDefs();
applyTheme(progress.theme || 'midnight');
applyLargePrint(isLargePrint);
updateVipUI();
postMonetization('syncAdFree');
updateSoundIcon();
const isLocalSupernovaDemo =
  location.hostname === '127.0.0.1' &&
  new URLSearchParams(location.search).get('demo') === 'supernova';
if (isLocalSupernovaDemo) {
  loadLocalSupernovaDemo();
} else if (!restoreActiveGame()) {
  startLevel(currentLevelIdx);
  setupInteractiveTutorial();
}
