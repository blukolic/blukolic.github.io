import { toggleSound, isSoundEnabled, SFX } from './audio.js';
import {
  loadState, recordRunResult, markTipSeen, setThemePref,
  setShowButtonsPref, xpToLevel, xpProgressInLevel, getMasterLevel,
  THEMES, isThemeUnlocked
} from './storage.js';
import { drawMiniShard, drawQueueCanvas } from './shapes.js';
import { getLevelConfig } from './levels.js';
import { CLASS_HELP } from './coach.js';
import { Platform } from './platform.js';
import { setSeed, getDailySeedAndNumber } from './rng.js';

import { createAlchemist } from './modes/alchemist.js';
import { createSandweaver } from './modes/sandweaver.js';
import { createGravimancer } from './modes/gravimancer.js';
import { createDelver } from './modes/delver.js';
import { createPrismancer } from './modes/prismancer.js';
import { createChronomancer } from './modes/chronomancer.js';
import { createTwinborn } from './modes/twinborn.js';
import { FUSION_COMBOS, createFusion } from './modes/fusion.js';

const CLASSES = [
  { id: 'alchemist',    name: 'Alchemist',    icon: '🔥', style: 'Elemental Combos',   accent: '#f97316', desc: 'Fire melts Ice into flowing Water, Bombs blast 3×3 craters, Magnets pull tiles together.', create: createAlchemist },
  { id: 'sandweaver',   name: 'Sandweaver',   icon: '⏳', style: 'Flowing Sand',       accent: '#10b981', desc: 'Shards dissolve into pixel sand. Bridge 1 mineral color from left wall to right wall.', create: createSandweaver },
  { id: 'gravimancer',  name: 'Gravimancer',  icon: '🌀', style: '90° Gravity Shift',  accent: '#22d3ee', desc: 'Rotate the entire 12×12 square arena 90° to tumble loose blocks into 2× cascade clears.', create: createGravimancer },
  { id: 'delver',       name: 'Delver',       icon: '⚔️', style: 'Power-Up Rounds',    accent: '#facc15', desc: 'Beat Rounds to pick Super Powers like Super Drill & Ghost Drop while dodging red Lava rows!', create: createDelver },
  { id: 'prismancer',   name: 'Prismancer',   icon: '💎', style: 'Color Chains',       accent: '#f43f5e', desc: 'Rotate 2-color shards to connect 5+ touching same-color gems into ×2 → ×4 chain combos!', create: createPrismancer },
  { id: 'chronomancer', name: 'Chronomancer', icon: '⏱️', style: 'Freeze & Rewind',    accent: '#818cf8', desc: 'Warp-speed drops! Freeze gravity for 4.5s or Rewind time to undo misplaced shards.', create: createChronomancer },
  { id: 'twinborn',     name: 'Twinborn',     icon: '🪞', style: 'Dual Mirrored Well', accent: '#ec4899', desc: 'Control TWO mirrored shards at once. Clear one side to fire a laser across the other!', create: createTwinborn }
];

// DOM Refs
const hubBgCanvas = document.getElementById('hubBgCanvas');
const bgCtx = hubBgCanvas.getContext('2d');
const heroStage = document.getElementById('heroStage');
const dailyCard = document.getElementById('dailyCard');
const hubView = document.getElementById('hubView');
const gameView = document.getElementById('gameView');
const classGrid = document.getElementById('classGrid');
const fusionGrid = document.getElementById('fusionGrid');
const hubTotalRank = document.getElementById('hubTotalRank');
const vipBtn = document.getElementById('vipBtn');
const restoreBtn = document.getElementById('restoreBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const hubMuteBtn = document.getElementById('hubMuteBtn');
const gameMuteBtn = document.getElementById('gameMuteBtn');
const backToHubBtn = document.getElementById('backToHubBtn');
const helpBtn = document.getElementById('helpBtn');
const toggleBtnsBtn = document.getElementById('toggleBtnsBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const activeClassIcon = document.getElementById('activeClassIcon');
const activeClassName = document.getElementById('activeClassName');
const activeClassTag = document.getElementById('activeClassTag');
const statusBanner = document.getElementById('statusBanner');
const goalProgressWrap = document.getElementById('goalProgressWrap');
const goalProgressFill = document.getElementById('goalProgressFill');
const coachBubble = document.getElementById('coachBubble');
const coachText = document.getElementById('coachText');
const coachClose = document.getElementById('coachClose');
const canvasWrap = document.getElementById('canvasWrap');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const holdCanvas = document.getElementById('holdCanvas');
const hctx = holdCanvas.getContext('2d');
const queueCanvas = document.getElementById('queueCanvas');
const qctx = queueCanvas.getContext('2d');
const holdTapBtn = document.getElementById('holdTapBtn');
const comboToast = document.getElementById('comboToast');
const gameOverlay = document.getElementById('gameOverlay');
const overlayCard = document.getElementById('overlayCard');
const controlsBar = document.getElementById('controlsBar');

const hudScore = document.getElementById('hudScore');
const hudBest = document.getElementById('hudBest');
const hudStat3Label = document.getElementById('hudStat3Label');
const hudStat3Val = document.getElementById('hudStat3Val');
const hudStat4Label = document.getElementById('hudStat4Label');
const hudStat4Val = document.getElementById('hudStat4Val');
const classExtraCard = document.getElementById('classExtraCard');
const hudLog = document.getElementById('hudLog');
const specialBtn1 = document.getElementById('specialBtn1');
const specialBtn2 = document.getElementById('specialBtn2');

const levelModal = document.getElementById('levelModal');
const levelModalTitle = document.getElementById('levelModalTitle');
const levelGrid = document.getElementById('levelGrid');
const closeLevelModal = document.getElementById('closeLevelModal');

const themeModal = document.getElementById('themeModal');
const themeGrid = document.getElementById('themeGrid');
const closeThemeModal = document.getElementById('closeThemeModal');

const helpModal = document.getElementById('helpModal');
const helpModalTitle = document.getElementById('helpModalTitle');
const helpSections = document.getElementById('helpSections');
const closeHelpModal = document.getElementById('closeHelpModal');
const helpGotItBtn = document.getElementById('helpGotItBtn');

let state = loadState();
let currentClass = null;
let currentLevelNum = null; // null = Endless/Daily/Challenge, 1..100 = Level
let currentSessionSeed = null;
let currentDailyInfo = null; // { key, dayNumber, seed } if Daily Ziglo
let currentBeatTarget = null; // numeric friend target score if Challenge link
let currentFusionCombo = null; // fusion combo object if Fusion run
let activeEngine = null;
let paused = false;
let toastTimer = null;
let coachTimer = null;
let logs = [];
let overlayClickHandler = null;
let lastPlayedClassId = 'alchemist';
let lastQueueItems = [];

function syncResponsiveQueueSize() {
  const wantHorizontal = window.innerWidth <= 560;
  const qw = wantHorizontal ? 174 : 66;
  const qh = wantHorizontal ? 58 : 174;
  if (queueCanvas.width !== qw || queueCanvas.height !== qh) {
    queueCanvas.width = qw;
    queueCanvas.height = qh;
    drawQueueCanvas(qctx, queueCanvas.width, queueCanvas.height, lastQueueItems);
  }
}

window.addEventListener('resize', syncResponsiveQueueSize);

function applyTheme(themeId) {
  document.documentElement.dataset.theme = themeId;
  const t = THEMES.find((x) => x.id === themeId) || THEMES[0];
  themeToggleBtn.textContent = `${t.icon} ${t.name}`;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', themeId === 'toypop' ? '#e0f2fe' : themeId === 'minimal' ? '#f3efe6' : '#080c18');
  }
}

function applyControlsVisibility() {
  controlsBar.classList.toggle('hidden', !state.showButtons);
  toggleBtnsBtn.style.opacity = state.showButtons ? '1' : '0.5';
}

function syncMuteButtons() {
  const icon = isSoundEnabled() ? '🔊' : '🔇';
  hubMuteBtn.textContent = icon;
  gameMuteBtn.textContent = icon;
}

function syncVipButtons() {
  const show = Platform.isNativeApp() && !Platform.isAdFree();
  vipBtn.classList.toggle('hidden', !show);
  restoreBtn.classList.toggle('hidden', !show);
}

function openThemeModal() {
  state = loadState();
  const vipBonus = Platform.isNativeApp() && Platform.isAdFree();
  themeGrid.innerHTML = THEMES.map((t) => {
    const unlocked = isThemeUnlocked(state, t.id, vipBonus);
    const active = state.theme === t.id;
    return `
      <button class="theme-option ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}" data-theme-id="${t.id}" ${!unlocked ? 'disabled' : ''}>
        <div class="theme-opt-top">
          <span>${t.icon}</span>
          <span style="font-size:0.72rem;font-weight:800;">${active ? '✓ Active' : unlocked ? 'Use' : `🔒 Rank ${t.unlockRank}`}</span>
        </div>
        <div class="theme-opt-name">${t.name}</div>
        <div class="theme-opt-desc">${t.desc}</div>
      </button>
    `;
  }).join('');

  themeGrid.querySelectorAll('.theme-option:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.themeId;
      state = setThemePref(id);
      applyTheme(id);
      openThemeModal();
    });
  });
  themeModal.classList.remove('hidden');
}

function renderHero() {
  const cls = CLASSES.find((c) => c.id === lastPlayedClassId) || CLASSES[0];
  const p = state.classes[cls.id];
  const cfg = getLevelConfig(cls.id, p.maxLevel);
  heroStage.style.setProperty('--hero-accent', cls.accent);
  heroStage.innerHTML = `
    <div>
      <div class="hero-eyebrow">${p.runs > 0 ? '⚡ CONTINUE YOUR RUN' : '✨ FEATURED CLASS'}</div>
      <div class="hero-title"><span>${cls.icon}</span><span>${cls.name}</span></div>
      <p class="hero-desc"><strong>${cfg.title}:</strong> ${cfg.goalText} — ${cls.desc}</p>
      <div class="hero-actions">
        <button class="hero-play-btn" id="heroPlayBtn">▶ PLAY LEVEL ${p.maxLevel}</button>
        <button class="sub-cta" id="heroEndlessBtn">∞ Endless</button>
        <button class="sub-cta" id="heroRandomBtn">🎲 Surprise Me</button>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-big-icon">${cls.icon}</div>
      <span class="hero-lv-chip">LV. ${p.maxLevel} / 100</span>
    </div>
  `;
  document.getElementById('heroPlayBtn').addEventListener('click', () => startSession(cls.id, p.maxLevel));
  document.getElementById('heroEndlessBtn').addEventListener('click', () => startSession(cls.id, null));
  document.getElementById('heroRandomBtn').addEventListener('click', () => {
    const pick = CLASSES[Math.floor(Math.random() * CLASSES.length)];
    startSession(pick.id, state.classes[pick.id].maxLevel);
  });
}

function renderDailyCard() {
  const daily = getDailySeedAndNumber();
  const dailyClass = CLASSES[daily.dayNumber % CLASSES.length];
  const doneToday = state.daily.todayDate === daily.key;
  const streak = state.daily.streak || 0;

  dailyCard.innerHTML = `
    <div class="daily-top">
      <span class="daily-badge">📅 DAILY ZIGLO #${daily.dayNumber}</span>
      <span class="streak-badge">🔥 ${streak}d Streak</span>
    </div>
    <div>
      <div class="daily-title">${dailyClass.icon} ${dailyClass.name}</div>
      <div class="daily-sub">${
        doneToday
          ? `Today's Best: <strong>${state.daily.bestToday.toLocaleString()}</strong> — beat it or share with friends!`
          : `Same seeded drop order for everyone worldwide today. 1 quick run!`
      }</div>
    </div>
    <button class="daily-play-btn" id="playDailyBtn">
      ${doneToday ? '↻ Replay Daily Run' : `▶ Play Daily #${daily.dayNumber}`}
    </button>
  `;

  document.getElementById('playDailyBtn').addEventListener('click', () => {
    startSession(dailyClass.id, null, { seed: daily.seed, dailyInfo: daily });
  });
}

function renderFusionGrid() {
  if (!fusionGrid) return;
  fusionGrid.innerHTML = FUSION_COMBOS.map((combo) => `
    <article class="fusion-card" style="--card-accent:${combo.accent}" data-fusion="${combo.id}">
      <div class="fusion-top">
        <span class="fusion-icon">${combo.icon}</span>
        <span class="fusion-tag">⚡ FUSION</span>
      </div>
      <div class="fusion-name">${combo.shortName}</div>
      <div class="fusion-desc">${combo.desc}</div>
      <button class="play-cta" type="button" style="width:100%;">▶ Play ${combo.shortName}</button>
    </article>
  `).join('');

  fusionGrid.querySelectorAll('[data-fusion]').forEach((card) => {
    card.addEventListener('click', () => startFusionSession(card.dataset.fusion));
  });
}

function renderHub() {
  state = loadState();
  syncVipButtons();
  hubTotalRank.textContent = `Lv. ${getMasterLevel(state)}`;
  renderHero();
  renderDailyCard();
  renderFusionGrid();

  classGrid.innerHTML = CLASSES.map((cls) => {
    const p = state.classes[cls.id];
    const rank = xpToLevel(p.xp);
    const pct = Math.min(100, Math.round((p.maxLevel / 100) * 100));
    return `
      <article class="class-card" style="--card-accent:${cls.accent}">
        <div class="card-top">
          <div class="card-icon">${cls.icon}</div>
          <span class="card-rank">Rank ${rank}</span>
        </div>
        <div>
          <div class="card-name">${cls.name}</div>
          <div class="card-style">${cls.style}</div>
        </div>
        <p class="card-desc">${cls.desc}</p>
        <div class="lv-progress-wrap">
          <div class="lv-progress-meta">
            <span>Level <strong>${p.maxLevel}</strong> / 100</span>
            <span>Best <strong>${p.best.toLocaleString()}</strong></span>
          </div>
          <div class="lv-progress-track">
            <div class="lv-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="card-actions">
          <button class="play-cta" data-start="${cls.id}" data-lv="${p.maxLevel}">▶ Play Lv.${p.maxLevel}</button>
          <button class="sub-cta" data-levels="${cls.id}" title="Browse 100 Levels">1–100</button>
          <button class="sub-cta" data-endless="${cls.id}" title="Endless Arcade">∞</button>
        </div>
      </article>
    `;
  }).join('');

  classGrid.querySelectorAll('[data-start]').forEach((b) => {
    b.addEventListener('click', () => startSession(b.dataset.start, Number(b.dataset.lv)));
  });
  classGrid.querySelectorAll('[data-endless]').forEach((b) => {
    b.addEventListener('click', () => startSession(b.dataset.endless, null));
  });
  classGrid.querySelectorAll('[data-levels]').forEach((b) => {
    b.addEventListener('click', () => openLevelPicker(b.dataset.levels));
  });
}

function openLevelPicker(classId) {
  const cls = CLASSES.find((c) => c.id === classId);
  const maxLv = state.classes[classId].maxLevel;
  levelModalTitle.textContent = `${cls.icon} ${cls.name} — 100 Levels`;
  levelGrid.innerHTML = Array.from({ length: 100 }, (_, i) => {
    const lv = i + 1;
    const isBoss = lv % 10 === 0;
    const locked = lv > maxLv;
    const done = lv < maxLv;
    return `<button class="lv-btn ${isBoss ? 'lv-boss' : ''} ${done ? 'lv-done' : ''} ${locked ? 'lv-locked' : ''}" data-lv="${lv}" ${locked ? 'disabled' : ''}>${isBoss ? '👑' : ''}${lv}</button>`;
  }).join('');

  levelGrid.querySelectorAll('.lv-btn:not(:disabled)').forEach((b) => {
    b.addEventListener('click', () => {
      levelModal.classList.add('hidden');
      startSession(classId, Number(b.dataset.lv));
    });
  });
  levelModal.classList.remove('hidden');
}

function openHelpModal() {
  if (!currentClass) return;
  const help = CLASS_HELP[currentClass.id] || {
    sections: [
      { icon: '⚡', title: 'Dual-Class Fusion', text: 'Combines two Class powers at once! Use Q / E for Gravity Flips or Time Freeze & Rewind.' },
      { icon: '🎮', title: 'Controls', text: 'Drag left/right, tap to rotate, swipe down to drop, or use the on-screen buttons.' }
    ]
  };
  helpModalTitle.textContent = `${currentClass.icon} ${currentClass.name} — Quick Guide`;
  helpSections.innerHTML = help.sections.map((s) => `
    <div class="help-row">
      <div class="help-ico">${s.icon}</div>
      <div>
        <div class="help-row-title">${s.title}</div>
        <div class="help-row-text">${s.text}</div>
      </div>
    </div>
  `).join('');
  paused = true;
  pauseBtn.textContent = '▶';
  helpModal.classList.remove('hidden');
}

function closeHelp() {
  helpModal.classList.add('hidden');
  paused = false;
  pauseBtn.textContent = '⏸';
  canvas.focus();
}

function showCoachBubble(tipId, text, force = false) {
  if (!force && !markTipSeen(tipId)) return;
  coachText.textContent = text;
  coachBubble.classList.remove('hidden');
  clearTimeout(coachTimer);
  coachTimer = setTimeout(() => coachBubble.classList.add('hidden'), 6500);
}

function buildXpRewardHtml(result) {
  const clsProg = result.state.classes[currentClass.id];
  const xpInfo = xpProgressInLevel(clsProg.xp);
  const rankBadge = result.leveledUp
    ? `<span style="color:#fde047;">🎉 RANK UP → Rank ${xpInfo.level}!</span>`
    : `<span>${currentClass.name} Rank ${xpInfo.level}</span>`;
  const themeBanner = result.newTheme
    ? `<div style="margin-top:6px;font-size:0.76rem;font-weight:800;color:#4ade80;">🎨 Unlocked Theme: ${result.newTheme.icon} ${result.newTheme.name}!</div>`
    : '';
  return `
    <div class="xp-reward-box">
      <div class="xp-reward-top">
        ${rankBadge}
        <span style="color:#38bdf8;">+${result.xpGained} XP</span>
      </div>
      <div class="xp-track"><div class="xp-fill" style="width:${xpInfo.pct}%"></div></div>
      ${themeBanner}
    </div>
  `;
}

async function shareChallenge(finalScore) {
  const seed = currentSessionSeed || Math.floor(100000 + Math.random() * 899999);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const challengeUrl = `${baseUrl}?class=${currentClass.id}&seed=${seed}&beat=${finalScore}`;
  const header = currentDailyInfo
    ? `ZIGLO Daily #${currentDailyInfo.dayNumber} ${currentClass.icon} ${currentClass.name}`
    : `ZIGLO ${currentClass.icon} ${currentClass.name}${currentLevelNum ? ` (Lv.${currentLevelNum})` : ''}`;
  const streakText = currentDailyInfo ? ` · 🔥 ${state.daily.streak}d Streak` : '';
  const text = `${header}\nScore: ${finalScore.toLocaleString()}${streakText}\nCan you beat my exact drop order?\n${challengeUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: 'ZIGLO Challenge', text, url: challengeUrl });
      return;
    } catch (_) {}
  }
  try {
    await navigator.clipboard.writeText(text);
    hostAPI.toast('📤 Challenge link copied!');
  } catch (_) {
    prompt('Copy & send this Ziglo Challenge:', text);
  }
}

function showOverlayHtml(html, onBtnClick = null) {
  overlayCard.innerHTML = html;
  overlayClickHandler = onBtnClick;
  gameOverlay.classList.remove('hidden');
}

function hideOverlay() {
  gameOverlay.classList.add('hidden');
  overlayClickHandler = null;
}

overlayCard.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.action === 'resume') { togglePause(false); return; }
  if (btn.dataset.action === 'restart') {
    if (currentFusionCombo) {
      startFusionSession(currentFusionCombo.id);
      return;
    }
    startSession(currentClass.id, currentLevelNum, {
      seed: currentDailyInfo ? currentDailyInfo.seed : currentSessionSeed,
      dailyInfo: currentDailyInfo,
      beatTarget: currentBeatTarget
    });
    return;
  }
  if (btn.dataset.action === 'nextLevel') { startSession(currentClass.id, Math.min(100, (currentLevelNum || 1) + 1)); return; }
  if (btn.dataset.action === 'share') { shareChallenge(Number(btn.dataset.score || 0)); return; }
  if (btn.dataset.action === 'hub') { returnToHub(); return; }
  if (overlayClickHandler) overlayClickHandler(btn);
});

const hostAPI = {
  setCanvasSize(w, h) {
    canvas.width = w;
    canvas.height = h;
  },
  setupClassUI({ special1, special2, extraHtml }) {
    if (special1) { specialBtn1.textContent = special1; specialBtn1.classList.remove('hidden'); }
    else specialBtn1.classList.add('hidden');

    if (special2) { specialBtn2.textContent = special2; specialBtn2.classList.remove('hidden'); }
    else specialBtn2.classList.add('hidden');

    if (extraHtml) { classExtraCard.innerHTML = extraHtml; classExtraCard.classList.remove('hidden'); }
    else { classExtraCard.classList.add('hidden'); classExtraCard.innerHTML = ''; }
  },
  updateHUD({ score, stat3Label, stat3Val, stat4Label, stat4Val, hold, queue, banner }) {
    hudScore.textContent = score.toLocaleString();
    const best = Math.max(score, state.classes[currentClass.id].best);
    hudBest.textContent = best.toLocaleString();
    hudStat3Label.textContent = stat3Label;
    hudStat3Val.textContent = stat3Val;
    hudStat4Label.textContent = stat4Label;
    hudStat4Val.textContent = stat4Val;

    if (currentBeatTarget) {
      const beat = score > currentBeatTarget;
      statusBanner.textContent = beat
        ? `🏆 YOU BEAT YOUR FRIEND'S ${currentBeatTarget.toLocaleString()}!`
        : `🎯 Friend Challenge: Beat ${currentBeatTarget.toLocaleString()}!`;
      goalProgressWrap.classList.remove('hidden');
      goalProgressFill.style.width = `${Math.min(100, Math.round((score / currentBeatTarget) * 100))}%`;
    } else if (currentDailyInfo) {
      statusBanner.textContent = `📅 Daily Ziglo #${currentDailyInfo.dayNumber} · Score as high as you can!`;
      goalProgressWrap.classList.add('hidden');
    } else {
      statusBanner.textContent = banner;
      // Extract "(current/target)" progress from Level banners to drive the live Goal Bar
      const match = currentLevelNum && typeof banner === 'string' && banner.match(/(\d+)\s*\/\s*(\d+)/);
      if (match) {
        const curV = Number(match[1]);
        const tgtV = Math.max(1, Number(match[2]));
        goalProgressWrap.classList.remove('hidden');
        goalProgressFill.style.width = `${Math.min(100, Math.round((curV / tgtV) * 100))}%`;
      } else {
        goalProgressWrap.classList.add('hidden');
      }
    }

    lastQueueItems = queue || [];
    syncResponsiveQueueSize();

    drawMiniShard(hctx, holdCanvas.width, holdCanvas.height, hold?.shape, hold?.color, hold?.symbol);
    drawQueueCanvas(qctx, queueCanvas.width, queueCanvas.height, lastQueueItems);
  },
  clearLog(initialMsg) {
    logs = [];
    this.log(initialMsg);
  },
  log(msg) {
    logs.unshift(msg);
    if (logs.length > 5) logs.pop();
    hudLog.innerHTML = logs.map((m) => `<li>▸ ${m}</li>`).join('');
  },
  coachTip(tipId, text) {
    showCoachBubble(tipId, text, false);
  },
  toast(text) {
    comboToast.textContent = text;
    comboToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => comboToast.classList.add('hidden'), 1350);
  },
  shake() {
    Platform.haptic('heavy');
    canvasWrap.style.transform = 'translate(3px, 2px)';
    setTimeout(() => { canvasWrap.style.transform = 'translate(-3px, -1px)'; }, 55);
    setTimeout(() => { canvasWrap.style.transform = ''; }, 110);
  },
  showCustomOverlay(html, onBtnClick) {
    showOverlayHtml(html, onBtnClick);
  },
  hideOverlay() {
    hideOverlay();
  },
  onLevelComplete(finalScore, levelNum, details) {
    const res = recordRunResult(currentClass.id, { score: finalScore, levelNum, won: true });
    state = res.state;
    SFX.win();
    Platform.onRunFinished();
    const hasNext = levelNum < 100;
    showOverlayHtml(`
      <div class="overlay-title" style="color:#4ade80;">★ LEVEL ${levelNum} CLEAR!</div>
      <div class="overlay-sub">${details}</div>
      <div class="overlay-sub">Score: <strong style="color:#fff;">${finalScore.toLocaleString()}</strong></div>
      ${buildXpRewardHtml(res)}
      ${hasNext ? `<button class="overlay-cta" data-action="nextLevel">Next: Level ${levelNum + 1} →</button>` : `<div class="overlay-sub" style="color:#fde047;">👑 ALL 100 LEVELS MASTERED!</div>`}
      <button class="nav-btn" data-action="share" data-score="${finalScore}">📤 Challenge a Friend</button>
      <button class="nav-btn" data-action="hub">Class Hub</button>
    `);
  },
  onGameOver(finalScore, details) {
    const res = recordRunResult(currentClass.id, {
      score: finalScore,
      levelNum: currentLevelNum,
      won: false,
      dailyKey: currentDailyInfo ? currentDailyInfo.key : null
    });
    state = res.state;
    Platform.onRunFinished();
    const clsProg = state.classes[currentClass.id];
    const isLevel = Boolean(currentLevelNum);
    const beatFriend = currentBeatTarget && finalScore > currentBeatTarget;
    const title = beatFriend
      ? '🏆 CHALLENGE WON!'
      : currentDailyInfo
        ? `📅 Daily #${currentDailyInfo.dayNumber} Done!`
        : isLevel
          ? `Level ${currentLevelNum} Failed`
          : 'Game Over';
    const titleColor = beatFriend || currentDailyInfo ? '#fde047' : '#f87171';
    const goalLine = isLevel
      ? `<div class="overlay-sub">Goal: <strong style="color:#fde047;">${getLevelConfig(currentClass.id, currentLevelNum).goalText}</strong></div>`
      : '';
    showOverlayHtml(`
      <div class="overlay-title" style="color:${titleColor};">${title}</div>
      ${goalLine}
      <div class="overlay-sub">${details}</div>
      <div class="overlay-sub">Score: <strong style="color:#fff;">${finalScore.toLocaleString()}</strong> · Best: <strong style="color:#38bdf8;">${clsProg.best.toLocaleString()}</strong></div>
      ${buildXpRewardHtml(res)}
      <button class="overlay-cta" data-action="restart">${isLevel ? `Retry Level ${currentLevelNum}` : 'Play Again'}</button>
      <button class="nav-btn" data-action="share" data-score="${finalScore}">📤 Share / Challenge Friend</button>
      <button class="nav-btn" data-action="hub">Switch Class</button>
    `);
  }
};

function startFusionSession(comboId) {
  const combo = FUSION_COMBOS.find((c) => c.id === comboId) || FUSION_COMBOS[0];
  currentFusionCombo = combo;
  currentClass = { id: 'alchemist', name: combo.shortName, icon: combo.icon };
  currentLevelNum = null;
  currentDailyInfo = null;
  currentBeatTarget = null;
  currentSessionSeed = Math.floor(100000 + Math.random() * 899999);
  setSeed(currentSessionSeed);

  paused = false;
  pauseBtn.textContent = '⏸';
  hideOverlay();
  comboToast.classList.add('hidden');
  coachBubble.classList.add('hidden');

  activeClassIcon.textContent = combo.icon;
  activeClassName.textContent = combo.shortName;
  activeClassTag.textContent = `⚡ ${combo.name}`;

  hubView.classList.add('hidden');
  gameView.classList.remove('hidden');

  activeEngine = createFusion(hostAPI, combo.id);
  canvas.focus();
}

function startSession(classId, levelNum = null, opts = {}) {
  currentFusionCombo = null;
  currentClass = CLASSES.find((c) => c.id === classId) || CLASSES[0];
  lastPlayedClassId = currentClass.id;
  currentLevelNum = levelNum;
  currentDailyInfo = opts.dailyInfo || null;
  currentBeatTarget = opts.beatTarget || null;
  currentSessionSeed = opts.seed || Math.floor(100000 + Math.random() * 899999);
  setSeed(currentSessionSeed);

  paused = false;
  pauseBtn.textContent = '⏸';
  hideOverlay();
  comboToast.classList.add('hidden');
  coachBubble.classList.add('hidden');

  activeClassIcon.textContent = currentClass.icon;
  activeClassName.textContent = currentClass.name;
  activeClassTag.textContent = currentDailyInfo
    ? `Daily #${currentDailyInfo.dayNumber}`
    : currentBeatTarget
      ? `Beat ${currentBeatTarget.toLocaleString()}`
      : levelNum
        ? `Level ${levelNum} / 100`
        : 'Endless Mode';

  hubView.classList.add('hidden');
  gameView.classList.remove('hidden');

  const levelCfg = levelNum ? getLevelConfig(currentClass.id, levelNum) : null;
  activeEngine = currentClass.create(hostAPI, levelCfg);

  const help = CLASS_HELP[currentClass.id];
  if (help) showCoachBubble(`intro_${currentClass.id}`, help.introTip, false);

  canvas.focus();
}

function returnToHub() {
  if (activeEngine && currentClass && activeEngine.getScore() > 0 && gameOverlay.classList.contains('hidden')) {
    state = recordRunResult(currentClass.id, { score: activeEngine.getScore(), levelNum: currentLevelNum, won: false }).state;
  }
  setSeed(null);
  activeEngine = null;
  currentClass = null;
  currentDailyInfo = null;
  currentBeatTarget = null;
  paused = false;
  hideOverlay();
  helpModal.classList.add('hidden');
  gameView.classList.add('hidden');
  hubView.classList.remove('hidden');
  renderHub();
}

function togglePause(forceState) {
  if (!activeEngine) return;
  if (!paused && !gameOverlay.classList.contains('hidden')) return;
  paused = typeof forceState === 'boolean' ? forceState : !paused;
  pauseBtn.textContent = paused ? '▶' : '⏸';
  if (paused) {
    showOverlayHtml(`
      <div class="overlay-title">Paused</div>
      <div class="overlay-sub">${currentClass.name} · Score: ${activeEngine.getScore().toLocaleString()}</div>
      <button class="overlay-cta" data-action="resume">Resume</button>
      <button class="nav-btn" data-action="restart">Restart</button>
      <button class="nav-btn" data-action="hub">Class Hub</button>
    `);
  } else {
    hideOverlay();
    canvas.focus();
  }
}

// =========================================================================
// MOBILE TOUCH GESTURES DIRECTLY ON CANVAS (Drag / Tap / Swipe Down)
// =========================================================================
let touchStartX = 0, touchStartY = 0, touchLastX = 0, touchStartTime = 0, touchMoved = false;

canvas.addEventListener('touchstart', (e) => {
  if (!activeEngine || paused || e.touches.length !== 1) return;
  e.preventDefault();
  const t = e.touches[0];
  touchStartX = touchLastX = t.clientX;
  touchStartY = t.clientY;
  touchStartTime = performance.now();
  touchMoved = false;
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  if (!activeEngine || paused || e.touches.length !== 1) return;
  e.preventDefault();
  const t = e.touches[0];
  const dx = t.clientX - touchLastX;
  const stepPx = 26;
  if (Math.abs(dx) >= stepPx) {
    activeEngine.action(dx > 0 ? 'right' : 'left');
    touchLastX = t.clientX;
    touchMoved = true;
  }
  if (t.clientY - touchStartY > 36 && Math.abs(t.clientX - touchStartX) < 35) {
    activeEngine.action('down');
    touchStartY = t.clientY;
    touchMoved = true;
  }
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  if (!activeEngine || paused) return;
  const elapsed = performance.now() - touchStartTime;
  const t = e.changedTouches[0];
  const totalDy = t.clientY - touchStartY;
  const totalDx = Math.abs(t.clientX - touchStartX);
  if (!touchMoved && elapsed < 240 && totalDx < 16 && Math.abs(totalDy) < 16) {
    activeEngine.action('rotate');
  } else if (elapsed < 220 && totalDy > 65 && totalDx < 45) {
    activeEngine.action('drop');
  }
});

// UI Button Listeners
vipBtn.addEventListener('click', () => Platform.purchaseRemoveAds());
restoreBtn.addEventListener('click', () => Platform.restorePurchases());
window.addEventListener('ziglo:adfree-changed', () => {
  syncVipButtons();
  if (!themeModal.classList.contains('hidden')) openThemeModal();
});
themeToggleBtn.addEventListener('click', openThemeModal);
closeThemeModal.addEventListener('click', () => themeModal.classList.add('hidden'));
hubMuteBtn.addEventListener('click', () => { toggleSound(); syncMuteButtons(); });
gameMuteBtn.addEventListener('click', () => { toggleSound(); syncMuteButtons(); });
backToHubBtn.addEventListener('click', returnToHub);
helpBtn.addEventListener('click', openHelpModal);
closeHelpModal.addEventListener('click', closeHelp);
helpGotItBtn.addEventListener('click', closeHelp);
closeLevelModal.addEventListener('click', () => levelModal.classList.add('hidden'));
coachClose.addEventListener('click', () => coachBubble.classList.add('hidden'));
toggleBtnsBtn.addEventListener('click', () => {
  state = setShowButtonsPref(!state.showButtons);
  applyControlsVisibility();
});
pauseBtn.addEventListener('click', () => togglePause());
restartBtn.addEventListener('click', () => {
  if (currentClass) {
    startSession(currentClass.id, currentLevelNum, {
      seed: currentDailyInfo ? currentDailyInfo.seed : null,
      dailyInfo: currentDailyInfo,
      beatTarget: currentBeatTarget
    });
  }
});
holdTapBtn.addEventListener('click', () => { if (activeEngine && !paused) activeEngine.action('hold'); canvas.focus(); });

// Press-and-hold auto-repeat (DAS/ARR) for ←, →, ↓ on iPad, Android, & Desktop mouse/touch
let holdBtnTimeout = null;
let holdBtnInterval = null;

function stopBtnRepeat() {
  clearTimeout(holdBtnTimeout);
  clearInterval(holdBtnInterval);
  holdBtnTimeout = null;
  holdBtnInterval = null;
}

document.querySelectorAll('.ctrl-btn').forEach((btn) => {
  const act = btn.dataset.act;
  const repeatable = act === 'left' || act === 'right' || act === 'down';

  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (!activeEngine || paused) return;
    activeEngine.action(act);
    canvas.focus();
    if (repeatable) {
      stopBtnRepeat();
      holdBtnTimeout = setTimeout(() => {
        holdBtnInterval = setInterval(() => {
          if (activeEngine && !paused) activeEngine.action(act);
          else stopBtnRepeat();
        }, act === 'down' ? 60 : 85);
      }, 190);
    }
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
    btn.addEventListener(ev, stopBtnRepeat);
  });
});

window.addEventListener('blur', stopBtnRepeat);

window.addEventListener('keydown', (e) => {
  if (!activeEngine) return;
  if (e.key === '?' || e.key === '/') {
    e.preventDefault();
    if (helpModal.classList.contains('hidden')) openHelpModal();
    else closeHelp();
    return;
  }
  if (!helpModal.classList.contains('hidden')) return;
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    e.preventDefault();
    togglePause();
    return;
  }
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    startSession(currentClass.id, currentLevelNum, {
      seed: currentDailyInfo ? currentDailyInfo.seed : null,
      dailyInfo: currentDailyInfo,
      beatTarget: currentBeatTarget
    });
    return;
  }
  if (paused) return;

  const map = {
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'rotate', w: 'rotate', W: 'rotate',
    ArrowDown: 'down', s: 'down', S: 'down',
    ' ': 'drop',
    c: 'hold', C: 'hold', Shift: 'hold',
    q: 'special1', Q: 'special1', f: 'special1', F: 'special1',
    e: 'special2', E: 'special2'
  };
  if (map[e.key]) {
    e.preventDefault();
    activeEngine.action(map[e.key]);
  }
});

// Animated Falling-Shard Background for the Hub
const BG_COLORS = ['#22d3ee', '#f97316', '#facc15', '#ec4899', '#a855f7', '#10b981'];
const bgShards = Array.from({ length: 18 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  size: 16 + Math.random() * 22,
  vy: 18 + Math.random() * 28,
  rot: Math.random() * Math.PI * 2,
  vrot: (Math.random() - 0.5) * 0.6,
  color: BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)]
}));

function resizeBg() {
  hubBgCanvas.width = window.innerWidth;
  hubBgCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeBg);
resizeBg();

function drawHubBg(dt) {
  if (activeEngine) return;
  const s = dt / 1000;
  bgCtx.clearRect(0, 0, hubBgCanvas.width, hubBgCanvas.height);
  for (const sh of bgShards) {
    sh.y += sh.vy * s;
    sh.rot += sh.vrot * s;
    if (sh.y > hubBgCanvas.height + 40) {
      sh.y = -40;
      sh.x = Math.random() * hubBgCanvas.width;
    }
    bgCtx.save();
    bgCtx.translate(sh.x, sh.y);
    bgCtx.rotate(sh.rot);
    bgCtx.fillStyle = sh.color;
    bgCtx.globalAlpha = 0.22;
    bgCtx.beginPath();
    bgCtx.roundRect(-sh.size / 2, -sh.size / 2, sh.size, sh.size, 5);
    bgCtx.fill();
    bgCtx.restore();
  }
}

// 60 FPS Loop
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(50, now - lastTime);
  lastTime = now;
  if (activeEngine) {
    if (!paused) activeEngine.update(dt);
    activeEngine.draw(ctx);
  } else {
    drawHubBg(dt);
  }
  requestAnimationFrame(loop);
}

// Check for incoming "?class=...&seed=...&beat=..." Friend Challenge link!
function checkIncomingChallenge() {
  const params = new URLSearchParams(window.location.search);
  const clsId = params.get('class');
  const seed = params.get('seed');
  const beat = Number(params.get('beat') || 0);
  if (clsId && CLASSES.some((c) => c.id === clsId)) {
    startSession(clsId, null, {
      seed: seed ? Number(seed) : null,
      beatTarget: beat > 0 ? beat : null
    });
  }
}

// Register Offline Service Worker for iOS Home Screen & blukolic.github.io
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applyTheme(state.theme);
applyControlsVisibility();
syncMuteButtons();
renderHub();
checkIncomingChallenge();
requestAnimationFrame(loop);
