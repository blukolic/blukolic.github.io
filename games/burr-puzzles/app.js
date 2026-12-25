/**
 * Burr Puzzles - 3D Mechanical Puzzle Suite
 * © 2026 Burr Puzzles. All rights reserved.
 */
(function verifyRuntimeEnvironment() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const proto = window.location && window.location.protocol;
  const allowedProtocols = ['file:', 'http:', 'https:', 'capacitor:', 'app:', 'ionic:'];
  if (proto && !allowedProtocols.includes(proto)) {
    console.warn('[Burr Puzzles] Unexpected runtime protocol:', proto);
  }
  window.__BURR_PUZZLES_APP__ = Object.freeze({ name: 'Burr Puzzles', version: '1.1' });
})();

// ==============================================================================
// 1. SOUND ENGINE (Web Audio API)
// ==============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = this.loadState();
  }
  loadState() {
    try {
      const val = localStorage.getItem('burrcraft_sound_enabled');
      return val !== null ? val === 'true' : true;
    } catch (e) {
      return true;
    }
  }
  setEnabled(enabled) {
    this.enabled = !!enabled;
    try {
      localStorage.setItem('burrcraft_sound_enabled', this.enabled ? 'true' : 'false');
    } catch (e) {}
    if (typeof updateSettingsUI === 'function') {
      try { updateSettingsUI(); } catch (e) {}
    }
  }
  toggle() {
    this.setEnabled(!this.enabled);
    if (this.enabled) {
      this.playPick();
    }
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
  playWoodenThunk() {
    if (!this.enabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const startFreq = 185 + Math.random() * 45;
    const endFreq = 50 + Math.random() * 14;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);

    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }
  playPick() {
    if (!this.enabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }
  playVictory() {
    if (!this.enabled) return;
    this.init();
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      const now = this.ctx.currentTime + idx * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }
}
const audio = new SoundEngine();

// ==============================================================================
// 1.5 NATIVE HAPTICS, PERSISTENCE & CELEBRATION ENGINES
// ==============================================================================
function isHapticsEnabled() {
  try {
    const val = localStorage.getItem('burrcraft_haptics_enabled');
    return val !== null ? val === 'true' : true;
  } catch (e) {
    return true;
  }
}

function setHapticsEnabled(enabled) {
  try {
    localStorage.setItem('burrcraft_haptics_enabled', enabled ? 'true' : 'false');
  } catch (e) {}
  if (typeof updateSettingsUI === 'function') {
    try { updateSettingsUI(); } catch (e) {}
  }
}

function toggleHaptics() {
  const next = !isHapticsEnabled();
  setHapticsEnabled(next);
  if (next) {
    triggerHaptic('medium');
  }
}

function triggerHaptic(type = 'light') {
  if (!isHapticsEnabled()) return;
  try {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.haptic) {
      window.webkit.messageHandlers.haptic.postMessage(type);
    } else if (navigator.vibrate) {
      navigator.vibrate(type === 'success' ? [40, 50, 80] : (type === 'heavy' ? 35 : 15));
    }
  } catch (e) {}
}

let currentPuzzleHintsUsed = 0;
let currentPuzzleFreeHintUsed = false;
let hasCompletedPuzzleSinceLastAd = false;
let cleanSnapCombo = 0;

// Melinda Easter Egg Hunt Tracker (3 secrets: 'plinth', 'settings', 'heart')
function getMelindaEggs() {
  try {
    const raw = localStorage.getItem('burrcraft_melinda_eggs');
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function unlockMelindaEgg(eggId, message) {
  const eggs = getMelindaEggs().filter(e => e !== 'plinth');
  const isNew = !eggs.includes(eggId);
  if (isNew) {
    eggs.push(eggId);
    try {
      localStorage.setItem('burrcraft_melinda_eggs', JSON.stringify(eggs));
    } catch (e) {}
  }
  updateMelindaEggBadge();
  if (isNew) {
    triggerHaptic('success');
    audio.playPick();
    if (eggs.length >= 2) {
      showToast('💖 2/2 Melinda Secrets Found! "Crafted with ♥ for Melinda"', 4500);
    } else {
      showToast(`${message} (${eggs.length}/2 ♥)`, 3600);
    }
  } else if (message) {
    showToast(`${message} (${eggs.length}/2 ♥)`, 2400);
  }
}

function updateMelindaEggBadge() {
  const badge = document.getElementById('melinda-egg-badge');
  if (!badge) return;
  const count = getMelindaEggs().filter(e => e !== 'plinth').length;
  if (count > 0) {
    badge.textContent = `♥ ${count}/2`;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function isAutoSnapEnabled() {
  try {
    return localStorage.getItem('burrcraft_autosnap_enabled') === 'true';
  } catch (e) {
    return false;
  }
}

function toggleAutoSnap() {
  const next = !isAutoSnapEnabled();
  try {
    localStorage.setItem('burrcraft_autosnap_enabled', String(next));
  } catch (e) {}
  audio.playPick();
  triggerHaptic('light');
  updateSettingsUI();
  showToast(next ? '🧲 Auto-Snap ON' : '🧲 Auto-Snap OFF');
}

function getTimeUntilNextDaily() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

function getPuzzleStarsMap() {
  try {
    const raw = localStorage.getItem('burrcraft_stars_map');
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function savePuzzleStars(pid, stars) {
  try {
    const map = getPuzzleStarsMap();
    const prev = map[pid] || 0;
    if (stars > prev) {
      map[pid] = stars;
      localStorage.setItem('burrcraft_stars_map', JSON.stringify(map));
    }
  } catch (e) {}
}

function getDailyStreakData() {
  try {
    const rawStreak = Number(localStorage.getItem('burrcraft_daily_streak') || '0');
    const lastDate = localStorage.getItem('burrcraft_daily_last_date') || '';
    if (!lastDate || typeof window.getTodayDateKey !== 'function') {
      return { streak: rawStreak, lastDate };
    }
    const today = window.getTodayDateKey();
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yKey = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
    const isActive = (lastDate === today || lastDate === yKey);
    return { streak: isActive ? rawStreak : 0, lastDate };
  } catch (e) {
    return { streak: 0, lastDate: '' };
  }
}

function getDailySolvedHistory() {
  try {
    const raw = localStorage.getItem('burrcraft_daily_history');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordDailyBurrSolved() {
  if (typeof window.getTodayDateKey !== 'function') return 0;
  const today = window.getTodayDateKey();
  const history = getDailySolvedHistory();
  if (!history.includes(today)) {
    history.push(today);
    try {
      localStorage.setItem('burrcraft_daily_history', JSON.stringify(history.slice(-30)));
    } catch (e) {}
  }

  const { streak, lastDate } = getDailyStreakData();
  if (lastDate === today) return streak;

  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yKey = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
  const nextStreak = (lastDate === yKey) ? (streak + 1) : 1;

  try {
    localStorage.setItem('burrcraft_daily_streak', String(nextStreak));
    localStorage.setItem('burrcraft_daily_last_date', today);
  } catch (e) {}
  return nextStreak;
}

function getCraftsmanRank() {
  const totalSolved = getSolvedPuzzles().length + getEndlessSolvedCount();
  if (totalSolved >= 13) return '👑 Grand Architect';
  if (totalSolved >= 9) return '🏆 Master Craftsman';
  if (totalSolved >= 5) return '📐 Woodworker';
  if (totalSolved >= 2) return '🔨 Joiner';
  return '🪵 Apprentice';
}

function getCraftsmanProgress() {
  const total = getSolvedPuzzles().length + getEndlessSolvedCount();
  const tiers = [
    { min: 0, max: 2, next: '🔨 Joiner' },
    { min: 2, max: 5, next: '📐 Woodworker' },
    { min: 5, max: 9, next: '🏆 Master Craftsman' },
    { min: 9, max: 13, next: '👑 Grand Architect' }
  ];
  for (const t of tiers) {
    if (total < t.max) {
      const pct = Math.max(4, Math.min(100, Math.round(((total - t.min) / (t.max - t.min)) * 100)));
      return { total, target: t.max, pct, label: `${total} / ${t.max} to ${t.next}` };
    }
  }
  return { total, target: total, pct: 100, label: `👑 Max Rank (${total} solved)` };
}

function isCreamTheme() {
  try {
    return localStorage.getItem('burrcraft_studio_theme') === 'cream';
  } catch (e) {
    return false;
  }
}

function applyStudioTheme() {
  const cream = isCreamTheme();
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('theme-cream', cream);
  }
  if (typeof studioPlinthGroup !== 'undefined' && studioPlinthGroup) {
    studioPlinthGroup.children.forEach(child => {
      if (child.material && child.geometry && child.geometry.type === 'CylinderGeometry') {
        child.material.color.setHex(cream ? 0xe6dcc9 : 0x26211c);
      }
    });
  }
  if (typeof renderer !== 'undefined' && renderer) {
    renderer.toneMappingExposure = cream ? 0.80 : 1.08;
  }
  if (typeof scene !== 'undefined' && scene) {
    scene.environment = cream ? null : studioEnvMap;
  }
  if (hemiLight) hemiLight.intensity = cream ? 0.20 : 0.45;
  if (mainLight) mainLight.intensity = cream ? 0.78 : 1.35;
  if (rimLight) rimLight.intensity = cream ? 0.32 : 0.55;
  if (typeof trayGroup !== 'undefined' && trayGroup) {
    const trayHex = cream ? 0x5c3e24 : 0xe5a968;
    trayGroup.children.forEach(child => {
      if (child.material && child.userData && child.userData.isTrayOutline) {
        child.material.color.setHex(trayHex);
      }
    });
  }
  if (typeof targetOutlineGroup !== 'undefined' && targetOutlineGroup && typeof currentPuzzle !== 'undefined' && currentPuzzle) {
    buildTargetShapeOutline(currentPuzzle);
  }
  if (typeof isHintActive !== 'undefined' && isHintActive && typeof hintTargetSockets !== 'undefined' && hintTargetSockets && typeof hintTargetPiece !== 'undefined' && hintTargetPiece && typeof renderHintTargetHighlight === 'function') {
    renderHintTargetHighlight(hintTargetSockets, hintTargetPiece.type);
  }
  if (typeof selectedPiece !== 'undefined' && selectedPiece && typeof showCurrentSlotPreview === 'function') {
    showCurrentSlotPreview();
  }
  const btnTheme = document.getElementById('btn-setting-theme');
  if (btnTheme) {
    btnTheme.classList.toggle('active', cream);
    const span = btnTheme.querySelector('.toggle-text');
    if (span) span.textContent = cream ? '☀️ Cream' : '🌙 Dark';
    else btnTheme.textContent = cream ? '☀️ Cream' : '🌙 Dark';
  }
}

function toggleStudioTheme() {
  const next = isCreamTheme() ? 'dark' : 'cream';
  try {
    localStorage.setItem('burrcraft_studio_theme', next);
  } catch (e) {}
  audio.playPick();
  triggerHaptic('light');
  applyStudioTheme();
  showToast(next === 'cream' ? '☀️ Cream Studio Theme' : '🌙 Dark Walnut Theme');
}

function getSolvedPuzzles() {
  try {
    const raw = localStorage.getItem('burrcraft_solved_puzzles');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function getEndlessSolvedCount() {
  try {
    const raw = localStorage.getItem('burrcraft_endless_solved_count');
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch (e) {
    return 0;
  }
}

function markPuzzleSolved(pid) {
  try {
    const list = getSolvedPuzzles();
    if (!list.includes(pid)) {
      list.push(pid);
      localStorage.setItem('burrcraft_solved_puzzles', JSON.stringify(list));
      if (pid === 'tutorial' || pid === 'tutorial_2') {
        localStorage.setItem('burrcraft_tutorial_completed', 'true');
        localStorage.setItem('burrcraft_first_launch_seen', 'true');
      }
      if (typeof pid === 'string' && pid.startsWith('endless_')) {
        const nextCount = getEndlessSolvedCount() + 1;
        localStorage.setItem('burrcraft_endless_solved_count', String(nextCount));
      }
    }
  } catch (e) {}
  updateSelectorSolvedBadges();
  updateEndlessUI();
}

function updateSelectorSolvedBadges() {
  const solved = getSolvedPuzzles();
  const select = document.getElementById('puzzle-selector');
  if (select) {
    Array.from(select.options).forEach(opt => {
      // Strip any previous check or badge
      const baseText = opt.text.replace(/ (✅|⭐|✓)$/, '');
      if (solved.includes(opt.value)) {
        opt.text = `${baseText} ✅`;
      } else {
        opt.text = baseText;
      }
    });
  }

  // Update HUD solved check badge next to the selector
  const checkBadge = document.getElementById('solved-check-badge');
  if (checkBadge) {
    if (solved.includes(currentPuzzle)) {
      checkBadge.classList.remove('hidden');
    } else {
      checkBadge.classList.add('hidden');
    }
  }
}

// ==============================================================================
// FIRST LAUNCH & ALL PUZZLES COMPLETED DIALOGS
// ==============================================================================

function checkFirstLaunchWelcome() {
  try {
    localStorage.setItem('burrcraft_first_launch_seen', 'true');
  } catch (e) {}
}

function dismissFirstLaunchWelcome() {
  try {
    localStorage.setItem('burrcraft_first_launch_seen', 'true');
  } catch (e) {}
}

function checkAllPuzzlesCompleted() {
  if (typeof PUZZLE_ORDER === 'undefined') return;
  const solved = getSolvedPuzzles();
  const allSolved = PUZZLE_ORDER.every(pid => solved.includes(pid));
  if (allSolved) {
    const modal = document.getElementById('grand-finale-modal');
    if (modal) {
      setTimeout(() => {
        modal.classList.remove('hidden');
        launchVictoryConfetti();
        triggerHaptic('success');
      }, 700);
    }
  }
}

// ==============================================================================
// PUZZLE STATE PERSISTENCE SYSTEM
// Saves in-progress pieces, placements, timer, and completed assemblies per puzzle
// ==============================================================================

function getCanonicalSocketsForPiece(p, type = currentPuzzle) {
  if (typeof ALL_CANONICAL_SOLUTIONS === 'undefined') return null;
  const canon = ALL_CANONICAL_SOLUTIONS[type];
  if (!canon || !canon[p.id]) return null;
  const coords = canon[p.id];
  if (p.type === 'pyramid' || p.type === 'square_pyramid') {
    return coords.map(([L, i, j]) => activeSockets.find(s => s.L === L && s.i === i && s.j === j));
  } else {
    return coords.map(([i, j, k]) => activeSockets.find(s => s.i === i && s.j === j && s.k === k));
  }
}

function applyPiecePlacement(piece, targetSockets, currentCubes = null) {
  if (!piece || !targetSockets || targetSockets.length === 0) return;

  if (piece.type === 'cube') {
    const targetCoords = targetSockets.map(s => [s.i, s.j, s.k]);
    piece.currentCubes = currentCubes ? currentCubes.map(c => [...c]) : normalizeCubesCoords(targetCoords);
    normalizeCubes(piece.currentCubes);
  }

  targetSockets.forEach(s => s.occupiedBy = piece.id);
  piece.isPlaced = true;
  piece.placedSockets = targetSockets;

  piece.group.visible = true;
  piece.group.position.set(0, 0, 0);
  piece.group.children.forEach((mesh, idx) => {
    if (targetSockets[idx]) {
      mesh.position.copy(targetSockets[idx].pos);
    }
  });

  if (!placedPiecesHistory.includes(piece)) {
    placedPiecesHistory.push(piece);
  }
}

function getSavedProgressData(pid) {
  if (!pid) return null;
  try {
    const raw = localStorage.getItem(`burrcraft_progress_${pid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (e) {
    return null;
  }
}

function savePuzzleProgress(pid = currentPuzzle) {
  if (!pid || !activePieces || activePieces.length === 0) return;
  try {
    if (isTimerRunning && puzzleStartTime > 0) {
      elapsedSeconds = Math.max(elapsedSeconds, Math.floor((Date.now() - puzzleStartTime) / 1000));
    }

    const placedData = [];
    placedPiecesHistory.forEach(piece => {
      if (piece.isPlaced && piece.placedSockets && piece.placedSockets.length > 0) {
        placedData.push({
          id: piece.id,
          socketIds: piece.placedSockets.map(s => s.id),
          currentCubes: piece.currentCubes ? piece.currentCubes.map(c => [...c]) : null,
          currentDirIndex: typeof piece.currentDirIndex === 'number' ? piece.currentDirIndex : 0
        });
      }
    });

    const saveData = {
      puzzleId: pid,
      isCompleted: !!isCompleted,
      elapsedSeconds: Math.max(0, Number(elapsedSeconds) || 0),
      hintsUsed: Math.max(0, Number(currentPuzzleHintsUsed) || 0),
      placedPieces: placedData,
      updatedAt: Date.now()
    };

    localStorage.setItem(`burrcraft_progress_${pid}`, JSON.stringify(saveData));
    localStorage.setItem('burrcraft_current_puzzle', pid);
  } catch (e) {
    console.warn('Failed to save puzzle progress:', e);
  }
}

function flushBurrCraftSave() {
  try {
    if (isTimerRunning && puzzleStartTime > 0) {
      elapsedSeconds = Math.max(elapsedSeconds, Math.floor((Date.now() - puzzleStartTime) / 1000));
      const el = document.getElementById('puzzle-timer');
      if (el) el.textContent = formatSeconds(elapsedSeconds);
    }
    stopPuzzleTimer();
    if (currentPuzzle && activePieces && activePieces.length > 0) {
      savePuzzleProgress(currentPuzzle);
    }
  } catch (e) {}
}
window.flushBurrCraftSave = flushBurrCraftSave;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    flushBurrCraftSave();
  }
});
window.addEventListener('pagehide', flushBurrCraftSave);
window.addEventListener('beforeunload', flushBurrCraftSave);

function clearPuzzleProgress(pid = currentPuzzle) {
  try {
    localStorage.setItem(`burrcraft_progress_${pid}`, JSON.stringify({
      puzzleId: pid,
      isCompleted: false,
      elapsedSeconds: 0,
      hintsUsed: 0,
      placedPieces: [],
      updatedAt: Date.now()
    }));
  } catch (e) {}
}

function restorePuzzleProgress(type) {
  const meta = PUZZLE_METADATA[type];
  if (!meta) return;

  // Always stop any previous puzzle's running timer first so it can never overwrite the restored timer
  stopPuzzleTimer();

  const saveData = getSavedProgressData(type);
  const isSolved = getSolvedPuzzles().includes(type);
  const shouldBeCompleted = saveData ? !!saveData.isCompleted : isSolved;

  // Case 1: Completed Puzzle
  if (shouldBeCompleted) {
    if (saveData && saveData.placedPieces && saveData.placedPieces.length > 0) {
      saveData.placedPieces.forEach(item => {
        const piece = activePieces.find(p => p.id === item.id);
        const sockets = item.socketIds.map(sid => activeSockets.find(s => s.id === sid)).filter(Boolean);
        if (piece && !piece.isPlaced && sockets.length === item.socketIds.length && sockets.every(s => s.occupiedBy === null)) {
          if (typeof item.currentDirIndex === 'number') piece.currentDirIndex = item.currentDirIndex;
          applyPiecePlacement(piece, sockets, item.currentCubes);
        }
      });
    } else {
      // Assemble canonical solution
      activePieces.forEach(p => {
        const sockets = getCanonicalSocketsForPiece(p, type);
        if (sockets && sockets.every(Boolean) && sockets.every(s => s.occupiedBy === null)) {
          applyPiecePlacement(p, sockets);
        }
      });
    }

    elapsedSeconds = Math.max(0, Number(saveData && saveData.elapsedSeconds) || 0);
    currentPuzzleHintsUsed = Math.max(0, Number(saveData && saveData.hintsUsed) || 0);
    const el = document.getElementById('puzzle-timer');
    if (el) el.textContent = formatSeconds(elapsedSeconds);

    showVictoryUI(meta);
    return;
  }

  // Case 2: In-Progress Puzzle with saved placed pieces
  if (saveData && saveData.placedPieces && saveData.placedPieces.length > 0) {
    saveData.placedPieces.forEach(item => {
      const piece = activePieces.find(p => p.id === item.id);
      const sockets = item.socketIds.map(sid => activeSockets.find(s => s.id === sid)).filter(Boolean);
      if (piece && !piece.isPlaced && sockets.length === item.socketIds.length && sockets.every(s => s.occupiedBy === null)) {
        if (typeof item.currentDirIndex === 'number') piece.currentDirIndex = item.currentDirIndex;
        applyPiecePlacement(piece, sockets, item.currentCubes);
      }
    });

    elapsedSeconds = Math.max(0, Number(saveData.elapsedSeconds) || 0);
    currentPuzzleHintsUsed = Math.max(0, Number(saveData.hintsUsed) || 0);
    const el = document.getElementById('puzzle-timer');
    if (el) el.textContent = formatSeconds(elapsedSeconds);

    const placedCount = activePieces.filter(p => p.isPlaced).length;
    const totalCount = activePieces.length;
    const shapeName = meta ? `${meta.name} (${meta.totalUnits} ${meta.unitLabel})` : 'Target Shape';
    updateGuideText(`🖐️ Resumed <strong>${shapeName}</strong> (${placedCount} of ${totalCount} pieces placed). Tap a piece to continue!`);
    return;
  }

  // Case 3: Fresh puzzle (or saved timer with 0 pieces placed)
  elapsedSeconds = Math.max(0, Number(saveData && saveData.elapsedSeconds) || 0);
  currentPuzzleHintsUsed = Math.max(0, Number(saveData && saveData.hintsUsed) || 0);
  const el = document.getElementById('puzzle-timer');
  if (el) el.textContent = formatSeconds(elapsedSeconds);
  if (type === 'tutorial' || type === 'tutorial_2') {
    updateTutorialGuide();
  }
}

// Stopwatch Timer System
let timerInterval = null;
let puzzleStartTime = 0;
let elapsedSeconds = 0;
let isTimerRunning = false;

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function startPuzzleTimer() {
  if (isTimerRunning) return;
  isTimerRunning = true;
  puzzleStartTime = Date.now() - elapsedSeconds * 1000;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    elapsedSeconds = Math.floor((Date.now() - puzzleStartTime) / 1000);
    const el = document.getElementById('puzzle-timer');
    if (el) el.textContent = formatSeconds(elapsedSeconds);
  }, 1000);
}

function stopPuzzleTimer() {
  isTimerRunning = false;
  clearInterval(timerInterval);
}

function resetPuzzleTimer() {
  stopPuzzleTimer();
  elapsedSeconds = 0;
  const el = document.getElementById('puzzle-timer');
  if (el) el.textContent = '00:00';
}

// Victory Confetti Particle Engine
function launchVictoryConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  canvas.classList.add('active');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#dfa05d', '#b85d38', '#7c4a2d', '#ffe082', '#f0d5a3', '#8e3a59', '#e5a968', '#ffffff'];

  for (let i = 0; i < 115; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 18,
      vy: -Math.random() * 15 - 5,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.22,
      life: 1.0,
      decay: Math.random() * 0.007 + 0.005,
      shape: Math.random() > 0.4 ? 'rect' : 'circle'
    });
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeCount = 0;
    particles.forEach(p => {
      if (p.life <= 0) return;
      activeCount++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.38; // gravity
      p.vx *= 0.985;
      p.rot += p.rotSpeed;
      p.life -= p.decay;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (activeCount > 0) {
      requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.classList.remove('active');
    }
  }
  render();
}


// ==============================================================================
// ==============================================================================
// 2. PUZZLE CONFIGURATIONS & CANONICAL SOLUTIONS
// Loaded from separate puzzles.js to keep codebase clean, modular, and fast
// ==============================================================================

// ==============================================================================
// 3. GLOBAL APPLICATION STATE
// ==============================================================================
let currentPuzzle = 'tutorial';
try {
  const solvedList = getSolvedPuzzles();
  const tut1Done = solvedList.includes('tutorial') || localStorage.getItem('burrcraft_tutorial_completed') === 'true';
  const savedP = localStorage.getItem('burrcraft_current_puzzle');
  const firstUnsolved = (typeof PUZZLE_ORDER !== 'undefined')
    ? (PUZZLE_ORDER.find(pid => !solvedList.includes(pid)) || 'pyramid')
    : 'pyramid';

  if (savedP && typeof window.getTodayDateKey === 'function' && savedP === 'daily_' + window.getTodayDateKey() && typeof window.generateDailyBurr === 'function') {
    window.generateDailyBurr();
  } else if (savedP && savedP.startsWith('endless_')) {
    try {
      const savedEndless = JSON.parse(localStorage.getItem('burrcraft_active_endless') || 'null');
      if (savedEndless && savedEndless.id === savedP && savedEndless.meta && savedEndless.canon && typeof PUZZLE_METADATA !== 'undefined' && typeof ALL_CANONICAL_SOLUTIONS !== 'undefined') {
        PUZZLE_METADATA[savedP] = savedEndless.meta;
        ALL_CANONICAL_SOLUTIONS[savedP] = savedEndless.canon;
      }
    } catch (e) {}
  }

  if (savedP && typeof PUZZLE_METADATA !== 'undefined' && PUZZLE_METADATA[savedP]) {
    if ((savedP === 'tutorial' || savedP === 'tutorial_2') && solvedList.includes(savedP)) {
      currentPuzzle = firstUnsolved;
    } else {
      currentPuzzle = savedP;
    }
  } else if (tut1Done) {
    currentPuzzle = firstUnsolved;
  }
} catch (e) {}
let scene, camera, renderer, trayGroup, studioPlinthGroup, targetOutlineGroup, ghostGroup, socketHitMeshGroup, hintBeaconGroup, hintHighlightGroup, inspectorGuideGroup;
let mainLight = null, rimLight = null, underFillLight = null, hemiLight = null, studioEnvMap = null;
let snapParticles = null;
let snapParticleState = { active: false, startTime: 0, duration: 380, velocities: [] };
let cachedWoodTextures = null;
let cachedSharedCubeGeo = null;
let cachedRoundedCubeGeo = null;
let isOutlineVisible = true;
let isTopDownCamera = false;
let isHintActive = false;
let hintTargetSockets = null;
let hintTargetPiece = null;
let isDragging = false;
let isPinching = false;
let previousPointerPos = { x: 0, y: 0 };
let spherical = { radius: 12, theta: Math.PI / 4, phi: Math.PI / 3.2 };
const targetCenter = new THREE.Vector3(0, 1.2, 0);

let activeSockets = [];
let activePieces = [];
let selectedPiece = null;
let hasUserRotated = false;
let availableSlots = [];
let currentSlotIndex = 0;
let isCompleted = false;
let placedPiecesHistory = [];
let blockedPieceToLift = null;

// ==============================================================================
// 4. THREE.JS INITIALIZATION & STUDIO RENDERING PIPELINE
// ==============================================================================
function createStudioEnvironment(targetRenderer) {
  if (typeof THREE.PMREMGenerator !== 'function') return null;
  try {
    const pmrem = new THREE.PMREMGenerator(targetRenderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x161412);

    const addPanel = (color, intensity, pos, rot, scale) => {
      const geo = new THREE.PlaneGeometry(1, 1);
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.scale.set(scale[0], scale[1], 1);
      envScene.add(mesh);
    };

    // 3-softbox studio light tent for warm specular wrap on bevelled hardwood
    addPanel(0xfff4e4, 2.4, [0, 8, 4], [Math.PI / 2.6, 0, 0], [10, 6]);
    addPanel(0x9ec5ff, 1.4, [-8, 3, -5], [0, Math.PI / 3, 0], [7, 6]);
    addPanel(0xe0a458, 1.3, [7, 2, -6], [0, -Math.PI / 3, 0], [6, 5]);

    const envRT = pmrem.fromScene(envScene, 0.04);
    envScene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    pmrem.dispose();
    return envRT.texture;
  } catch (e) {
    return null;
  }
}

function getWoodTextures() {
  if (cachedWoodTextures) return cachedWoodTextures;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x / size;
      const ny = y / size;
      // Organic hardwood grain: warped rings + fine vessel pores
      const warp = Math.sin(nx * Math.PI * 2) * 0.14 + Math.sin(nx * Math.PI * 6 + ny * 2.0) * 0.04;
      const grain = Math.sin((ny * 18.0 + warp * 12.0) * Math.PI) * 0.5 + 0.5;
      const fine = Math.sin((ny * 64.0 + nx * 8.0) * Math.PI) * 0.5 + 0.5;
      const pore = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;

      const bumpVal = Math.floor(Math.max(0, Math.min(255, 118 + grain * 55 + fine * 22 - (pore > 0.92 ? 42 : 0))));
      const roughVal = Math.floor(Math.max(0, Math.min(255, 128 + (1 - grain) * 48 + pore * 24)));

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.5, 1.5);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.5, 1.5);

  // Soft radial contact shadow decal
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d');
  const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(8, 6, 5, 0.72)');
  grad.addColorStop(0.55, 'rgba(8, 6, 5, 0.34)');
  grad.addColorStop(1, 'rgba(8, 6, 5, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);

  // Engraved brass underside plaque for Melinda Easter Egg Hunt
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = 512;
  plaqueCanvas.height = 512;
  const pCtx = plaqueCanvas.getContext('2d');
  pCtx.fillStyle = '#241d17';
  pCtx.fillRect(0, 0, 512, 512);
  const pGrad = pCtx.createRadialGradient(256, 256, 30, 256, 256, 245);
  pGrad.addColorStop(0, '#c68b45');
  pGrad.addColorStop(0.85, '#9d682a');
  pGrad.addColorStop(1, '#5e3d18');
  pCtx.beginPath();
  pCtx.arc(256, 256, 236, 0, Math.PI * 2);
  pCtx.fillStyle = pGrad;
  pCtx.fill();
  pCtx.lineWidth = 8;
  pCtx.strokeStyle = '#f3cc8a';
  pCtx.stroke();

  pCtx.beginPath();
  pCtx.arc(256, 256, 212, 0, Math.PI * 2);
  pCtx.lineWidth = 3;
  pCtx.strokeStyle = 'rgba(30, 20, 12, 0.55)';
  pCtx.stroke();

  pCtx.fillStyle = '#23160c';
  pCtx.textAlign = 'center';
  pCtx.textBaseline = 'middle';
  pCtx.font = 'bold 42px -apple-system, BlinkMacSystemFont, "Segoe UI", serif';
  pCtx.fillText('I love you', 256, 205);
  pCtx.font = 'bold 54px -apple-system, BlinkMacSystemFont, "Segoe UI", serif';
  pCtx.fillText('Melinda', 256, 265);
  pCtx.fillStyle = '#8b261d';
  pCtx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", serif';
  pCtx.fillText('♥', 256, 330);

  const melindaPlaqueMap = new THREE.CanvasTexture(plaqueCanvas);
  if (THREE.sRGBEncoding) melindaPlaqueMap.encoding = THREE.sRGBEncoding;

  cachedWoodTextures = { bumpMap, roughnessMap, contactShadowMap, melindaPlaqueMap };
  return cachedWoodTextures;
}

function createWoodMaterial(colorHex, isSphere = false) {
  const tex = getWoodTextures();
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: isSphere ? 0.36 : 0.54,
    metalness: 0.02,
    bumpMap: tex ? tex.bumpMap : null,
    bumpScale: isSphere ? 0.008 : 0.014,
    roughnessMap: tex ? tex.roughnessMap : null,
    envMapIntensity: 0.45
  });
}

function createStudioPlinth() {
  const group = new THREE.Group();
  const tex = getWoodTextures();

  // Matte charcoal-slate woodworker turntable disc
  const plinthGeo = new THREE.CylinderGeometry(4.8, 5.1, 0.16, 48);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x221f1c,
    roughness: 0.88,
    metalness: 0.06,
    envMapIntensity: 0.55
  });
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -0.08;
  plinthMesh.receiveShadow = true;
  group.add(plinthMesh);

  // Chamfered brushed-brass inlay ring
  const inlayGeo = new THREE.RingGeometry(3.45, 3.53, 64);
  inlayGeo.rotateX(-Math.PI / 2);
  const inlayMat = new THREE.MeshStandardMaterial({
    color: 0xe0a458,
    roughness: 0.32,
    metalness: 0.72,
    envMapIntensity: 1.0
  });
  const inlayMesh = new THREE.Mesh(inlayGeo, inlayMat);
  inlayMesh.position.y = 0.002;
  group.add(inlayMesh);

  // Soft contact AO decal under puzzle footprint
  if (tex && tex.contactShadowMap) {
    const aoGeo = new THREE.PlaneGeometry(6.4, 6.4);
    aoGeo.rotateX(-Math.PI / 2);
    const aoMat = new THREE.MeshBasicMaterial({
      map: tex.contactShadowMap,
      transparent: true,
      opacity: 0.58,
      depthWrite: false
    });
    const aoMesh = new THREE.Mesh(aoGeo, aoMat);
    aoMesh.position.y = 0.001;
    group.add(aoMesh);
  }

  // Underside brass-engraved plaque ("I love you Melinda ♥") facing -Y
  const plaqueGeo = new THREE.CircleGeometry(1.18, 48);
  plaqueGeo.rotateX(Math.PI / 2);
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: tex ? tex.melindaPlaqueMap : null,
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.55,
    emissive: new THREE.Color(0x4a2a10),
    emissiveIntensity: 0.18
  });
  const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaqueMesh.position.y = -0.163;
  plaqueMesh.userData = { isMelindaPlinthEgg: true };
  group.add(plaqueMesh);

  return group;
}

function initSnapParticles() {
  const count = 14;
  const positions = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xf3c677,
    size: 0.16,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  snapParticles = new THREE.Points(geo, mat);
  snapParticles.visible = false;
  snapParticles.frustumCulled = false;
  scene.add(snapParticles);
}

function spawnSnapParticles(sockets, colorHex) {
  if (!snapParticles || !sockets || sockets.length === 0) return;
  const center = new THREE.Vector3();
  sockets.forEach(s => center.add(s.pos));
  center.divideScalar(sockets.length);

  const posAttr = snapParticles.geometry.attributes.position;
  const vels = [];
  for (let i = 0; i < posAttr.count; i++) {
    const angle = (i / posAttr.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const speed = 0.035 + Math.random() * 0.035;
    posAttr.setXYZ(i, center.x + (Math.random() - 0.5) * 0.4, center.y - 0.25, center.z + (Math.random() - 0.5) * 0.4);
    vels.push({
      vx: Math.cos(angle) * speed,
      vy: 0.015 + Math.random() * 0.03,
      vz: Math.sin(angle) * speed
    });
  }
  posAttr.needsUpdate = true;
  snapParticles.material.color.setHex(colorHex ? 0xf3c677 : 0xe0a458);
  snapParticles.material.opacity = 0.92;
  snapParticles.visible = true;
  snapParticleState = {
    active: true,
    startTime: performance.now(),
    duration: 380,
    velocities: vels
  };
}

function init3D() {
  const container = document.getElementById('canvas-container');

  scene = new THREE.Scene();
  const aspect = window.innerWidth / window.innerHeight;
  camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
  spherical.radius = 16.5;
  updateCameraPosition();

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
  if (THREE.ACESFilmicToneMapping) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  studioEnvMap = createStudioEnvironment(renderer);
  if (studioEnvMap && !isCreamTheme()) scene.environment = studioEnvMap;

  // WebGL context resilience
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    console.warn('WebGL context lost, pausing renderer...');
  }, false);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    console.log('WebGL context restored, recovering scene...');
    loadPuzzle(currentPuzzle);
  }, false);

  // 3-Point Studio Lighting
  const creamInit = isCreamTheme();
  hemiLight = new THREE.HemisphereLight(0xfff6eb, 0x2a2420, creamInit ? 0.20 : 0.45);
  scene.add(hemiLight);

  mainLight = new THREE.DirectionalLight(0xfff3e2, creamInit ? 0.78 : 1.35);
  mainLight.position.set(7, 13, 9);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 1024;
  mainLight.shadow.mapSize.height = 1024;
  mainLight.shadow.camera.near = 2;
  mainLight.shadow.camera.far = 32;
  mainLight.shadow.camera.left = -7;
  mainLight.shadow.camera.right = 7;
  mainLight.shadow.camera.top = 7;
  mainLight.shadow.camera.bottom = -7;
  mainLight.shadow.bias = -0.0005;
  mainLight.shadow.normalBias = 0.02;
  scene.add(mainLight);

  rimLight = new THREE.DirectionalLight(0x9ec5ff, creamInit ? 0.32 : 0.55);
  rimLight.position.set(-8, 6, -9);
  scene.add(rimLight);

  underFillLight = new THREE.PointLight(0xe5a968, 0.28, 18);
  underFillLight.position.set(0, 1.5, 0);
  scene.add(underFillLight);

  // Studio Turntable Plinth
  studioPlinthGroup = new THREE.Group();
  studioPlinthGroup.visible = false;

  trayGroup = new THREE.Group();
  scene.add(trayGroup);

  targetOutlineGroup = new THREE.Group();
  scene.add(targetOutlineGroup);

  ghostGroup = new THREE.Group();
  scene.add(ghostGroup);

  hintBeaconGroup = new THREE.Group();
  scene.add(hintBeaconGroup);

  hintHighlightGroup = new THREE.Group();
  scene.add(hintHighlightGroup);

  inspectorGuideGroup = new THREE.Group();
  scene.add(inspectorGuideGroup);

  socketHitMeshGroup = new THREE.Group();
  scene.add(socketHitMeshGroup);

  initSnapParticles();

  setupTouchControls();
  setupUIEvents();
  updateAdFreeUI();
  updateSettingsUI();
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
    window.webkit.messageHandlers.storeKit.postMessage({ action: 'check' });
  }

  loadPuzzle(currentPuzzle);

  window.addEventListener('resize', onWindowResize);
  animate();

  initLoveSplash();
}

function initLoveSplash() {
  const splash = document.getElementById('love-splash');
  if (!splash) {
    checkFirstLaunchWelcome();
    return;
  }

  const tvScreen = document.getElementById('tv-screen');
  let dismissed = false;
  let autoTimer = null;

  const dismissSplash = () => {
    if (dismissed) return;
    dismissed = true;
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }

    if (tvScreen) {
      tvScreen.classList.remove('tv-on');
      void tvScreen.offsetWidth;
      tvScreen.classList.add('tv-off');
    }

    // Wait for CRT collapse (~440ms), then fade out the black tube backdrop
    setTimeout(() => {
      splash.classList.add('fade-out');
      setTimeout(() => {
        if (splash.parentNode) splash.remove();
        checkFirstLaunchWelcome();
      }, 250);
    }, 420);
  };

  splash.addEventListener('click', dismissSplash, { once: true });
  splash.addEventListener('touchstart', dismissSplash, { once: true, passive: true });

  // 3-second total intro: ~0.44s TV-On + ~2.12s hold + ~0.44s TV-Off = 3.0s
  autoTimer = setTimeout(dismissSplash, 2560);
}

function updateCameraPosition() {
  const targetY = (typeof targetCenter !== 'undefined' && targetCenter) ? targetCenter.y : 1.4;
  const effectiveTarget = new THREE.Vector3(0, targetY, 0);
  camera.position.x = effectiveTarget.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
  camera.position.y = effectiveTarget.y + spherical.radius * Math.cos(spherical.phi);
  camera.position.z = effectiveTarget.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
  camera.lookAt(effectiveTarget);
}

// ==============================================================================
// 5. PUZZLE LOADER & BUILDERS
// ==============================================================================
function loadPuzzle(type) {
  clearAutoSnapTimeout();
  if (isInspectorActive) {
    closeJoineryInspector();
  }
  if (!PUZZLE_METADATA[type]) type = 'pyramid';

  // 1. Save progress of outgoing puzzle if it was active
  if (currentPuzzle && activePieces && activePieces.length > 0) {
    savePuzzleProgress(currentPuzzle);
  }

  currentPuzzle = type;
  try {
    localStorage.setItem('burrcraft_current_puzzle', type);
  } catch (e) {}

  isCompleted = false;
  currentPuzzleHintsUsed = 0;
  currentPuzzleFreeHintUsed = false;
  if (type === 'tutorial_2') {
    window._tut2 = { viewedHelp: true, usedHint: false, pulledOut: false, closedPiece: false };
  }
  try {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.adMob) {
      const isTut = (type === 'tutorial' || type === 'tutorial_2');
      window.webkit.messageHandlers.adMob.postMessage({ action: 'puzzleState', isTutorial: isTut, puzzleId: type });
    }
  } catch (e) {}
  if (typeof clearTutorialSpotlights === 'function') clearTutorialSpotlights();
  unselectPiece();
  updateSelectorSolvedBadges();

  if (trayGroup) trayGroup.visible = true;

  // Clear 3D Groups
  while (trayGroup.children.length > 0) trayGroup.remove(trayGroup.children[0]);
  while (ghostGroup.children.length > 0) ghostGroup.remove(ghostGroup.children[0]);
  while (socketHitMeshGroup.children.length > 0) socketHitMeshGroup.remove(socketHitMeshGroup.children[0]);
  while (hintBeaconGroup && hintBeaconGroup.children.length > 0) hintBeaconGroup.remove(hintBeaconGroup.children[0]);
  while (hintHighlightGroup && hintHighlightGroup.children.length > 0) hintHighlightGroup.remove(hintHighlightGroup.children[0]);
  while (targetOutlineGroup && targetOutlineGroup.children.length > 0) targetOutlineGroup.remove(targetOutlineGroup.children[0]);
  while (inspectorGuideGroup && inspectorGuideGroup.children.length > 0) inspectorGuideGroup.remove(inspectorGuideGroup.children[0]);

  activePieces.forEach(p => {
    if (p.group) scene.remove(p.group);
  });
  activePieces = [];
  activeSockets = [];
  placedPiecesHistory = [];
  blockedPieceToLift = null;

  // Reset UI
  const sel = document.getElementById('puzzle-selector');
  if (sel) {
    if (type.startsWith('endless_') && PUZZLE_METADATA[type]) {
      addEndlessOptionToSelector({ id: type, meta: PUZZLE_METADATA[type] });
    }
    sel.value = type;
  }
  if (typeof updatePuzzlePickerLabel === 'function') updatePuzzlePickerLabel(type);
  document.getElementById('workbench-pieces-view').style.display = 'block';
  document.getElementById('workbench-congrats-view').classList.add('hidden');
  document.getElementById('guide-banner').style.display = 'block';

  const meta = PUZZLE_METADATA[type];
  if (studioPlinthGroup) {
    studioPlinthGroup.visible = false;
  }
  if (meta.type === 'pyramid') {
    initPyramid();
  } else if (meta.type === 'square_pyramid') {
    initSquarePyramid();
  } else {
    initGridPuzzle(type);
  }

  buildTargetShapeOutline(type);

  // 2. Restore saved progress (in-progress pieces or completed state)
  restorePuzzleProgress(type);

  updateStats();
  renderPieceSelectorTray();
  updateHelpContent();
}

// ------------------------------------------------------------------------------
// Builder 1: 20-Sphere Tetrahedron Pyramid
// ------------------------------------------------------------------------------
function initPyramid() {
  targetCenter.set(0, 1.5, 0);
  const isPortrait = window.innerHeight > window.innerWidth;
  spherical.radius = isPortrait ? 22.0 : 14.5;
  updateCameraPosition();

  // Sockets (20 spheres)
  for (let L = 0; L < 4; L++) {
    const layerSize = 4 - L;
    for (let i = 0; i < layerSize; i++) {
      for (let j = 0; j < layerSize - i; j++) {
        const x = (i + j * 0.5 - 1.5 + L * 0.5) * D_SPHERE;
        const z = (j - 1.0 + L / 3) * TRI_H;
        const y = L * H_SPHERE;
        activeSockets.push({
          id: `s_${L}_${i}_${j}`,
          type: 'pyramid',
          L, i, j,
          pos: new THREE.Vector3(x, y, z),
          occupiedBy: null
        });
      }
    }
  }

  // Wooden Tray
  const shape = new THREE.Shape();
  shape.moveTo(0, 3.2);
  shape.lineTo(2.7, -1.55);
  shape.lineTo(-2.7, -1.55);
  shape.closePath();

  // Base socket rings on Layer 0 (no wooden slab clipping)
  const outerRingGeo = new THREE.RingGeometry(0.30, 0.44, 32);
  outerRingGeo.rotateX(-Math.PI / 2);
  const trayHex = isCreamTheme() ? 0x5c3e24 : 0xe5a968;
  const outerRingMat = new THREE.MeshBasicMaterial({ color: trayHex, transparent: true, opacity: 0.75, side: THREE.DoubleSide });

  const innerDiscGeo = new THREE.CircleGeometry(0.30, 32);
  innerDiscGeo.rotateX(-Math.PI / 2);
  const innerDiscMat = new THREE.MeshBasicMaterial({ color: 0x1b0e07, transparent: true, opacity: 0.8, side: THREE.DoubleSide });

  activeSockets.filter(s => s.L === 0).forEach(s => {
    const disc = new THREE.Mesh(innerDiscGeo, innerDiscMat);
    disc.position.set(s.pos.x, -0.18, s.pos.z);
    trayGroup.add(disc);

    const ring = new THREE.Mesh(outerRingGeo, outerRingMat);
    ring.position.set(s.pos.x, -0.178, s.pos.z);
    ring.userData.isTrayOutline = true;
    trayGroup.add(ring);
  });

  // Hitboxes
  const hitGeo = new THREE.SphereGeometry(R_SPHERE * 1.1, 16, 16);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  activeSockets.forEach(s => {
    const mesh = new THREE.Mesh(hitGeo, hitMat);
    mesh.position.copy(s.pos);
    mesh.userData = { socket: s };
    socketHitMeshGroup.add(mesh);
  });

  // Pieces
  const meta = PUZZLE_METADATA['pyramid'];
  activePieces = meta.pieces.map(cfg => {
    const group = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(R_SPHERE, 32, 32);
    const mat = createWoodMaterial(cfg.colorHex, true);

    for (let k = 0; k < cfg.count; k++) {
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { pieceId: cfg.id };
      group.add(mesh);
    }
    group.position.set(0, -10, 0);
    group.visible = false;
    scene.add(group);

    return {
      ...cfg,
      type: 'pyramid',
      currentDirIndex: 0,
      group,
      isPlaced: false,
      placedSockets: []
    };
  });
}

// ------------------------------------------------------------------------------
// Builder 2: 14-Sphere Square Pyramid (FCC Packing)
// ------------------------------------------------------------------------------
function initSquarePyramid() {
  targetCenter.set(0, 1.5, 0);
  const isPortrait = window.innerHeight > window.innerWidth;
  spherical.radius = isPortrait ? 22.0 : 14.5;
  updateCameraPosition();

  // 14 Sockets: Layer 0 (3x3=9), Layer 1 (2x2=4), Layer 2 (1 apex)
  for (let L = 0; L < 3; L++) {
    if (L === 0) {
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const x = (i - 1.0) * D_SPHERE;
          const z = (j - 1.0) * D_SPHERE;
          const y = 0.0;
          activeSockets.push({
            id: `sq_${L}_${i}_${j}`,
            type: 'square_pyramid',
            L, i, j,
            pos: new THREE.Vector3(x, y, z),
            occupiedBy: null
          });
        }
      }
    } else if (L === 1) {
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const x = (i - 0.5) * D_SPHERE;
          const z = (j - 0.5) * D_SPHERE;
          const y = H_SQ_PYRAMID;
          activeSockets.push({
            id: `sq_${L}_${i}_${j}`,
            type: 'square_pyramid',
            L, i, j,
            pos: new THREE.Vector3(x, y, z),
            occupiedBy: null
          });
        }
      }
    } else if (L === 2) {
      activeSockets.push({
        id: `sq_2_0_0`,
        type: 'square_pyramid',
        L: 2, i: 0, j: 0,
        pos: new THREE.Vector3(0, 2 * H_SQ_PYRAMID, 0),
        occupiedBy: null
      });
    }
  }

  // 9 Base socket rings (no wooden slab clipping)
  const ringGeo = new THREE.RingGeometry(0.32, 0.45, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: isCreamTheme() ? 0x5c3e24 : 0xe5a968, transparent: true, opacity: 0.75, side: THREE.DoubleSide });

  activeSockets.filter(s => s.L === 0).forEach(s => {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(s.pos.x, -0.35, s.pos.z);
    ring.userData.isTrayOutline = true;
    trayGroup.add(ring);
  });

  // Hitboxes
  const hitGeo = new THREE.SphereGeometry(R_SPHERE * 1.1, 16, 16);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  activeSockets.forEach(s => {
    const mesh = new THREE.Mesh(hitGeo, hitMat);
    mesh.position.copy(s.pos);
    mesh.userData = { socket: s };
    socketHitMeshGroup.add(mesh);
  });

  // Build Pieces from metadata
  const meta = PUZZLE_METADATA['square_pyramid'];
  const canon = ALL_CANONICAL_SOLUTIONS['square_pyramid'];

  activePieces = meta.pieces.map(cfg => {
    const group = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(R_SPHERE, 32, 32);
    const mat = createWoodMaterial(cfg.colorHex, true);

    for (let k = 0; k < cfg.count; k++) {
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { pieceId: cfg.id };
      group.add(mesh);
    }
    group.position.set(0, -10, 0);
    group.visible = false;
    scene.add(group);

    const canonOffsets = canon[cfg.id].map(([L, i, j]) => {
      const s = activeSockets.find(sk => sk.L === L && sk.i === i && sk.j === j);
      return s ? s.pos.clone() : new THREE.Vector3();
    });
    const avgOffset = new THREE.Vector3();
    canonOffsets.forEach(p => avgOffset.add(p));
    if (canonOffsets.length > 0) avgOffset.divideScalar(canonOffsets.length);
    const centeredOffsets = canonOffsets.map(p => p.clone().sub(avgOffset));

    return {
      ...cfg,
      type: 'square_pyramid',
      canonicalCoords: canon[cfg.id],
      canonicalOffsets: centeredOffsets,
      currentRotIndex: 0,
      group,
      isPlaced: false,
      placedSockets: []
    };
  });
}

// Creates a filleted, rounded-edge wooden block with soft spherical corners
function createRoundedCubeGeometry(size = CUBE_SIZE, radius = 0.20, segments = 6) {
  const geo = new THREE.BoxGeometry(size, size, size, segments, segments, segments);
  const pos = geo.attributes.position;
  const h = size / 2;
  const r = Math.min(radius, h * 0.45);
  const limit = h - r;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const u = Math.max(-limit, Math.min(limit, x));
    const v = Math.max(-limit, Math.min(limit, y));
    const w = Math.max(-limit, Math.min(limit, z));

    const dx = x - u;
    const dy = y - v;
    const dz = z - w;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist > 0) {
      const factor = r / dist;
      pos.setXYZ(i, u + dx * factor, v + dy * factor, w + dz * factor);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// ------------------------------------------------------------------------------
// Builder 3: Unified Grid Polycube & Burr Engine (7 Puzzles)
// ------------------------------------------------------------------------------
function initGridPuzzle(puzzleId) {
  const meta = PUZZLE_METADATA[puzzleId];
  const isHeart = (puzzleId === 'heart_burr');
  const isCelestial = (puzzleId === 'celestial_sphere');
  const isLarge = meta.gridSize[0] >= 4 || meta.gridSize[1] >= 4;
  targetCenter.set(0, isHeart ? 2.8 : (isCelestial ? 2.6 : (isLarge ? 2.65 : 2.35)), 0);
  const isPortrait = window.innerHeight > window.innerWidth;
  spherical.radius = isPortrait ? (isHeart ? 28.0 : (isLarge ? 27.5 : 23.5)) : (isHeart ? 18.0 : (isLarge ? 17.5 : 14.0));
  updateCameraPosition();

  const canon = ALL_CANONICAL_SOLUTIONS[puzzleId];
  const gX = meta.gridSize[0];
  const gY = meta.gridSize[1];
  const gZ = meta.gridSize[2];
  const offX = (gX - 1) / 2.0;
  const offZ = (gZ - 1) / 2.0;

  // 1. Generate active sockets from the union of canonical positions
  const socketCoords = new Set();
  Object.values(canon).forEach(pieceCoords => {
    pieceCoords.forEach(([i, j, k]) => {
      socketCoords.add(`${i}_${j}_${k}`);
    });
  });

  socketCoords.forEach(key => {
    const [i, j, k] = key.split('_').map(Number);
    const x = (i - offX) * CUBE_SPACING;
    const y = j * CUBE_SPACING + 0.5;
    const z = (k - offZ) * CUBE_SPACING;
    activeSockets.push({
      id: `c_${i}_${j}_${k}`,
      type: 'cube',
      i, j, k,
      pos: new THREE.Vector3(x, y, z),
      occupiedBy: null
    });
  });

  // Base socket outlines on the bottom layer (no wooden slab)
  const minJ = Math.min(...activeSockets.map(s => s.j));
  const squareBorderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.94, 0.94));
  squareBorderGeo.rotateX(-Math.PI / 2);
  const squareBorderMat = new THREE.LineBasicMaterial({ color: isCreamTheme() ? 0x5c3e24 : 0xe5a968, linewidth: 2 });

  activeSockets.filter(s => s.j === minJ).forEach(s => {
    const border = new THREE.LineSegments(squareBorderGeo, squareBorderMat);
    border.position.set(s.pos.x, 0.01, s.pos.z);
    border.userData.isTrayOutline = true;
    trayGroup.add(border);
  });

  // Tap Hitboxes
  const hitGeo = new THREE.BoxGeometry(CUBE_SPACING, CUBE_SPACING, CUBE_SPACING);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  activeSockets.forEach(s => {
    const mesh = new THREE.Mesh(hitGeo, hitMat);
    mesh.position.copy(s.pos);
    mesh.userData = { socket: s };
    socketHitMeshGroup.add(mesh);
  });

  const isRounded = (puzzleId === 'heart_burr' || puzzleId === 'celestial_sphere');
  if (isRounded && !cachedRoundedCubeGeo) {
    cachedRoundedCubeGeo = createRoundedCubeGeometry(CUBE_SIZE, 0.20, 6);
  }
  if (!isRounded && !cachedSharedCubeGeo) {
    cachedSharedCubeGeo = createRoundedCubeGeometry(0.975, 0.09, 3);
  }
  const sharedCubeGeo = isRounded ? cachedRoundedCubeGeo : cachedSharedCubeGeo;

  // 3. Build Polycube Pieces in deterministic flat workbench rest pose
  activePieces = meta.pieces.map(cfg => {
    const group = new THREE.Group();
    const cubeGeo = sharedCubeGeo;
    const mat = createWoodMaterial(cfg.colorHex, false);

    const restCubes = getDeterministicRestCubes(cfg.cubes);
    const currentCubes = restCubes.map(c => [...c]);

    currentCubes.forEach(c => {
      const mesh = new THREE.Mesh(cubeGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(c[0] * CUBE_SPACING, c[1] * CUBE_SPACING, c[2] * CUBE_SPACING);
      mesh.userData = { pieceId: cfg.id };
      group.add(mesh);
    });

    group.position.set(0, -10, 0);
    group.visible = false;
    scene.add(group);

    return {
      ...cfg,
      type: 'cube',
      restCubes,
      currentCubes,
      group,
      isPlaced: false,
      placedSockets: []
    };
  });
}


// ==============================================================================
// 5.5 3D TARGET SHAPE OUTLINE ENGINE (Blueprint Architecture)
// ==============================================================================
function buildTargetShapeOutline(type) {
  if (!targetOutlineGroup) return;
  while (targetOutlineGroup.children.length > 0) {
    targetOutlineGroup.remove(targetOutlineGroup.children[0]);
  }

  targetOutlineGroup.visible = isOutlineVisible;

  const meta = PUZZLE_METADATA[type];
  if (!meta) return;

  const cream = isCreamTheme();
  const amberBright = cream ? 0x2b1b0e : 0xffd166;
  const amberSubtle = cream ? 0x5e4026 : 0xe5a968;

  if (type === 'pyramid') {
    // -------------------------------------------------------------
    // 1. 20-Sphere Tetrahedron Outline (Regular Tetrahedron)
    // -------------------------------------------------------------
    const c1 = new THREE.Vector3(-1.8, 0, -1.0392);
    const c2 = new THREE.Vector3(1.8, 0, -1.0392);
    const c3 = new THREE.Vector3(0, 0, 2.0785);
    const apex = new THREE.Vector3(0, 2.9394, 0);

    // 6 Sharp Luminous Outer Edges of the Tetrahedron
    const edgesPts = [
      c1, c2,  c2, c3,  c3, c1,
      c1, apex,  c2, apex,  c3, apex
    ];
    const tetraLineGeo = new THREE.BufferGeometry().setFromPoints(edgesPts);
    const tetraLineMat = new THREE.LineBasicMaterial({
      color: amberBright,
      linewidth: 3,
      transparent: true,
      opacity: 0.95
    });
    targetOutlineGroup.add(new THREE.LineSegments(tetraLineGeo, tetraLineMat));

    // Mid-layer triangular perimeters
    const l1_1 = new THREE.Vector3(-1.2, H_SPHERE, -0.6928);
    const l1_2 = new THREE.Vector3(1.2, H_SPHERE, -0.6928);
    const l1_3 = new THREE.Vector3(0, H_SPHERE, 1.3856);
    const l2_1 = new THREE.Vector3(-0.6, 2 * H_SPHERE, -0.3464);
    const l2_2 = new THREE.Vector3(0.6, 2 * H_SPHERE, -0.3464);
    const l2_3 = new THREE.Vector3(0, 2 * H_SPHERE, 0.6928);

    const midPts = [
      l1_1, l1_2,  l1_2, l1_3,  l1_3, l1_1,
      l2_1, l2_2,  l2_2, l2_3,  l2_3, l2_1
    ];
    const midGeo = new THREE.BufferGeometry().setFromPoints(midPts);
    const midMat = new THREE.LineBasicMaterial({ color: amberSubtle, transparent: true, opacity: 0.40 });
    targetOutlineGroup.add(new THREE.LineSegments(midGeo, midMat));

    // Subtle spherical socket wireframes and translucent volume
    const sphereWireGeo = new THREE.SphereGeometry(R_SPHERE, 14, 14);
    const sphereWireMat = new THREE.MeshBasicMaterial({
      color: amberSubtle,
      wireframe: true,
      transparent: true,
      opacity: 0.20
    });
    const sphereGhostMat = new THREE.MeshBasicMaterial({
      color: 0xdfa05d,
      transparent: true,
      opacity: 0.06,
      depthWrite: false
    });

    activeSockets.forEach(s => {
      const wire = new THREE.Mesh(sphereWireGeo, sphereWireMat);
      wire.position.copy(s.pos);
      targetOutlineGroup.add(wire);

      const ghost = new THREE.Mesh(sphereWireGeo, sphereGhostMat);
      ghost.position.copy(s.pos);
      targetOutlineGroup.add(ghost);
    });

  } else if (type === 'square_pyramid') {
    // -------------------------------------------------------------
    // 2. 14-Sphere Square Pyramid Outline
    // -------------------------------------------------------------
    const c1 = new THREE.Vector3(-1.2, 0, -1.2);
    const c2 = new THREE.Vector3(1.2, 0, -1.2);
    const c3 = new THREE.Vector3(1.2, 0, 1.2);
    const c4 = new THREE.Vector3(-1.2, 0, 1.2);
    const apex = new THREE.Vector3(0, 2 * H_SQ_PYRAMID, 0);

    const edgesPts = [
      c1, c2,  c2, c3,  c3, c4,  c4, c1,
      c1, apex,  c2, apex,  c3, apex,  c4, apex
    ];
    const sqLineGeo = new THREE.BufferGeometry().setFromPoints(edgesPts);
    const sqLineMat = new THREE.LineBasicMaterial({
      color: amberBright,
      linewidth: 3,
      transparent: true,
      opacity: 0.95
    });
    targetOutlineGroup.add(new THREE.LineSegments(sqLineGeo, sqLineMat));

    // Mid-layer 1 square
    const m1 = new THREE.Vector3(-0.6, H_SQ_PYRAMID, -0.6);
    const m2 = new THREE.Vector3(0.6, H_SQ_PYRAMID, -0.6);
    const m3 = new THREE.Vector3(0.6, H_SQ_PYRAMID, 0.6);
    const m4 = new THREE.Vector3(-0.6, H_SQ_PYRAMID, 0.6);
    const midPts = [m1, m2,  m2, m3,  m3, m4,  m4, m1];
    const midGeo = new THREE.BufferGeometry().setFromPoints(midPts);
    const midMat = new THREE.LineBasicMaterial({ color: amberSubtle, transparent: true, opacity: 0.40 });
    targetOutlineGroup.add(new THREE.LineSegments(midGeo, midMat));

    const sphereWireGeo = new THREE.SphereGeometry(R_SPHERE, 14, 14);
    const sphereWireMat = new THREE.MeshBasicMaterial({
      color: amberSubtle,
      wireframe: true,
      transparent: true,
      opacity: 0.20
    });
    const sphereGhostMat = new THREE.MeshBasicMaterial({
      color: 0xdfa05d,
      transparent: true,
      opacity: 0.06,
      depthWrite: false
    });

    activeSockets.forEach(s => {
      const wire = new THREE.Mesh(sphereWireGeo, sphereWireMat);
      wire.position.copy(s.pos);
      targetOutlineGroup.add(wire);

      const ghost = new THREE.Mesh(sphereWireGeo, sphereGhostMat);
      ghost.position.copy(s.pos);
      targetOutlineGroup.add(ghost);
    });

  } else {
    // -------------------------------------------------------------
    // 3. Grid Polycube & Burr Target Shapes (7 Puzzles)
    // -------------------------------------------------------------
    const gX = meta.gridSize[0];
    const gZ = meta.gridSize[2];
    const offX = (gX - 1) / 2.0;
    const offZ = (gZ - 1) / 2.0;

    const edgeMap = new Map();
    function addEdge(v1, v2) {
      const k1 = `${v1[0]},${v1[1]},${v1[2]}`;
      const k2 = `${v2[0]},${v2[1]},${v2[2]}`;
      const key = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
      edgeMap.set(key, (edgeMap.get(key) || 0) + 1);
    }

    activeSockets.forEach(s => {
      const i = s.i;
      const j = s.j;
      const k = s.k;
      // 4 edges parallel to X
      for (let dj of [0, 1]) {
        for (let dk of [0, 1]) {
          addEdge([i, j + dj, k + dk], [i + 1, j + dj, k + dk]);
        }
      }
      // 4 edges parallel to Y
      for (let di of [0, 1]) {
        for (let dk of [0, 1]) {
          addEdge([i + di, j, k + dk], [i + di, j + 1, k + dk]);
        }
      }
      // 4 edges parallel to Z
      for (let di of [0, 1]) {
        for (let dj of [0, 1]) {
          addEdge([i + di, j + dj, k], [i + di, j + dj, k + 1]);
        }
      }
    });

    function gridToWorld(x, y, z) {
      return new THREE.Vector3(
        (x - offX - 0.5) * CUBE_SPACING,
        y * CUBE_SPACING,
        (z - offZ - 0.5) * CUBE_SPACING
      );
    }

    const outerLinePts = [];
    const innerLinePts = [];

    edgeMap.forEach((count, key) => {
      const [p1Str, p2Str] = key.split('|');
      const p1 = p1Str.split(',').map(Number);
      const p2 = p2Str.split(',').map(Number);
      const w1 = gridToWorld(p1[0], p1[1], p1[2]);
      const w2 = gridToWorld(p2[0], p2[1], p2[2]);

      if (count === 1 || count === 3) {
        outerLinePts.push(w1, w2);
      } else {
        innerLinePts.push(w1, w2);
      }
    });

    // 1. Sharp Glowing Exterior Outline of the Target 3D Solid
    if (outerLinePts.length > 0) {
      const outerGeo = new THREE.BufferGeometry().setFromPoints(outerLinePts);
      const outerMat = new THREE.LineBasicMaterial({
        color: amberBright,
        linewidth: 3,
        transparent: true,
        opacity: 0.95
      });
      targetOutlineGroup.add(new THREE.LineSegments(outerGeo, outerMat));
    }

    // 2. Subtle internal cell boundaries
    if (innerLinePts.length > 0) {
      const innerGeo = new THREE.BufferGeometry().setFromPoints(innerLinePts);
      const innerMat = new THREE.LineBasicMaterial({
        color: amberSubtle,
        transparent: true,
        opacity: 0.28
      });
      targetOutlineGroup.add(new THREE.LineSegments(innerGeo, innerMat));
    }

    // 3. Ethereal translucent volumetric ghost blocks
    const isRounded = (type === 'heart_burr' || type === 'celestial_sphere');
    const boxGeo = isRounded
      ? createRoundedCubeGeometry(CUBE_SIZE, 0.20, 6)
      : new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0xdfa05d,
      transparent: true,
      opacity: 0.08,
      depthWrite: false
    });
    activeSockets.forEach(s => {
      const mesh = new THREE.Mesh(boxGeo, ghostMat);
      mesh.position.copy(s.pos);
      targetOutlineGroup.add(mesh);
    });

    if (type === 'celestial_sphere') {
      // Ethereal glowing celestial rings (armillary sphere cage)
      const ringRadius = 2.15;
      const ringCenter = new THREE.Vector3(0, 2.0, 0);
      const ringSegments = 64;
      
      const celestialRingMat = new THREE.LineBasicMaterial({
        color: 0x64dfdf,
        transparent: true,
        opacity: 0.65,
        linewidth: 2
      });
      const eclipticRingMat = new THREE.LineBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.75,
        linewidth: 2
      });

      // 1. Celestial Equator (XZ plane)
      const equatorPts = [];
      for (let s = 0; s <= ringSegments; s++) {
        const theta = (s / ringSegments) * Math.PI * 2;
        equatorPts.push(new THREE.Vector3(
          ringCenter.x + Math.cos(theta) * ringRadius,
          ringCenter.y,
          ringCenter.z + Math.sin(theta) * ringRadius
        ));
      }
      targetOutlineGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(equatorPts), celestialRingMat));

      // 2. Prime Meridian (XY plane)
      const meridianXYPts = [];
      for (let s = 0; s <= ringSegments; s++) {
        const theta = (s / ringSegments) * Math.PI * 2;
        meridianXYPts.push(new THREE.Vector3(
          ringCenter.x + Math.cos(theta) * ringRadius,
          ringCenter.y + Math.sin(theta) * ringRadius,
          ringCenter.z
        ));
      }
      targetOutlineGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(meridianXYPts), celestialRingMat));

      // 3. Colure Meridian (YZ plane)
      const meridianYZPts = [];
      for (let s = 0; s <= ringSegments; s++) {
        const theta = (s / ringSegments) * Math.PI * 2;
        meridianYZPts.push(new THREE.Vector3(
          ringCenter.x,
          ringCenter.y + Math.sin(theta) * ringRadius,
          ringCenter.z + Math.cos(theta) * ringRadius
        ));
      }
      targetOutlineGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(meridianYZPts), celestialRingMat));

      // 4. Ecliptic Ring (tilted 23.4 degrees)
      const eclipticPts = [];
      const tilt = THREE.MathUtils.degToRad(23.4);
      for (let s = 0; s <= ringSegments; s++) {
        const theta = (s / ringSegments) * Math.PI * 2;
        const x = Math.cos(theta) * ringRadius;
        const z0 = Math.sin(theta) * ringRadius;
        const y = ringCenter.y + z0 * Math.sin(tilt);
        const z = ringCenter.z + z0 * Math.cos(tilt);
        eclipticPts.push(new THREE.Vector3(ringCenter.x + x, y, z));
      }
      targetOutlineGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eclipticPts), eclipticRingMat));
    }
  }
}

function getDeterministicRestCubes(cubes) {
  const rots = getAll24Rotations(cubes);
  if (!rots || rots.length === 0) return normalizeCubesCoords(cubes);
  let best = rots[0];
  let bestScore = null;
  for (const r of rots) {
    const maxY = Math.max(...r.map(c => c[1]));
    const maxZ = Math.max(...r.map(c => c[2]));
    const maxX = Math.max(...r.map(c => c[0]));
    const key = r.map(c => c.join(',')).join(';');
    const score = [maxY, maxZ, maxX, key];
    if (!bestScore ||
        score[0] < bestScore[0] ||
        (score[0] === bestScore[0] && score[1] < bestScore[1]) ||
        (score[0] === bestScore[0] && score[1] === bestScore[1] && score[2] < bestScore[2]) ||
        (score[0] === bestScore[0] && score[1] === bestScore[1] && score[2] === bestScore[2] && score[3] < bestScore[3])) {
      best = r;
      bestScore = score;
    }
  }
  return best.map(c => [...c]);
}

// ==============================================================================
// 6. WORKBENCH PIECE SELECTOR & UI
// ==============================================================================
function renderPieceSelectorTray() {
  const container = document.getElementById('piece-buttons');
  container.innerHTML = '';

  const meta = PUZZLE_METADATA[currentPuzzle];
  const unitLabel = meta ? meta.unitLabel : 'Units';

  const targetTutorialPieceId = (currentPuzzle === 'tutorial' && !selectedPiece)
    ? (activePieces.find(p => !p.isPlaced)?.id || null)
    : null;

  activePieces.forEach(p => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.dataset.id = p.id;
    const isTargetTutorial = (targetTutorialPieceId && p.id === targetTutorialPieceId);
    chip.className = `piece-chip ${selectedPiece === p ? 'selected' : ''} ${p.isPlaced ? 'placed' : ''} ${isTargetTutorial ? 'tutorial-pulse-chip' : ''}`;
    chip.innerHTML = `
      <span class="dot" style="background:${p.colorHex};"></span>
      <span>${p.count} ${unitLabel} (${p.name})</span>
    `;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;
    let touchHandled = false;

    chip.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length > 0) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
      touchMoved = false;
      touchHandled = false;
    }, { passive: true });

    chip.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 0) {
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > 6 || dy > 6) {
          touchMoved = true;
        }
      }
    }, { passive: true });

    chip.addEventListener('touchend', (e) => {
      if (touchMoved) {
        // Player was sliding/swiping through the tray, not tapping
        return;
      }
      touchHandled = true;
      e.preventDefault();
      e.stopPropagation();
      if (p.isPlaced) {
        unplacePiece(p);
      } else {
        selectPiece(p);
      }
      setTimeout(() => { touchHandled = false; }, 300);
    }, { passive: false });

    chip.addEventListener('click', (e) => {
      if (touchHandled || touchMoved) return;
      if (p.isPlaced) {
        unplacePiece(p);
      } else {
        selectPiece(p);
      }
    });
    container.appendChild(chip);

    if (isTargetTutorial || selectedPiece === p) {
      setTimeout(() => {
        chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }, 50);
    }
  });

  setTimeout(updateTrayScrollIndicators, 40);
}

function updateTrayScrollIndicators() {
  const list = document.getElementById('piece-buttons');
  if (!list) return;

  const wrapper = list.closest('.piece-tray-wrapper');
  const hint = document.getElementById('dock-slide-hint');
  const btnLeft = document.getElementById('btn-tray-left');
  const btnRight = document.getElementById('btn-tray-right');

  const maxScroll = list.scrollWidth - list.clientWidth;
  const hasOverflow = maxScroll > 8;

  if (hint) {
    hint.classList.toggle('hidden', !hasOverflow);
  }

  if (wrapper) {
    wrapper.classList.toggle('has-scroll-left', hasOverflow && list.scrollLeft > 6);
    wrapper.classList.toggle('has-scroll-right', hasOverflow && list.scrollLeft < maxScroll - 6);
  }

  if (btnLeft) {
    btnLeft.classList.toggle('hidden', !hasOverflow || list.scrollLeft <= 6);
  }
  if (btnRight) {
    btnRight.classList.toggle('hidden', !hasOverflow || list.scrollLeft >= maxScroll - 6);
  }
}

// ==============================================================================
// 7. PIECE SELECTION & 3D ROTATION
// ==============================================================================
function getPieceHoverY() {
  const meta = (typeof PUZZLE_METADATA !== 'undefined' && currentPuzzle) ? PUZZLE_METADATA[currentPuzzle] : null;
  let maxSocketY = 3.0;
  if (typeof activeSockets !== 'undefined' && activeSockets && activeSockets.length > 0) {
    maxSocketY = Math.max(...activeSockets.map(s => s.pos.y));
  }
  const isSphere = (meta && (meta.type === 'pyramid' || meta.type === 'square_pyramid'));
  const puzzleTopY = maxSocketY + (isSphere ? R_SPHERE : (CUBE_SIZE / 2));

  let downwardExtent = 1.0;
  if (typeof selectedPiece !== 'undefined' && selectedPiece && selectedPiece.type === 'cube' && selectedPiece.currentCubes) {
    const cubes = selectedPiece.currentCubes;
    const avgY = cubes.reduce((s, c) => s + c[1], 0) / cubes.length;
    const minY = Math.min(...cubes.map(c => c[1]));
    downwardExtent = (avgY - minY) * CUBE_SPACING + (CUBE_SIZE / 2);
  } else if (typeof selectedPiece !== 'undefined' && selectedPiece && (selectedPiece.type === 'pyramid' || selectedPiece.type === 'square_pyramid')) {
    downwardExtent = R_SPHERE;
  }

  // Clean floating clearance above puzzle cage & hint beacon so piece never overlaps guide or cone
  const clearance = (typeof isHintActive !== 'undefined' && isHintActive) ? 2.45 : 1.45;
  return puzzleTopY + downwardExtent + clearance;
}

const PYRAMID_DIRECTIONS = [
  { dL: 0, di: 1, dj: 0, vec: new THREE.Vector3(D_SPHERE, 0, 0) },
  { dL: 0, di: 0, dj: 1, vec: new THREE.Vector3(0.5 * D_SPHERE, 0, TRI_H) },
  { dL: 0, di: -1, dj: 1, vec: new THREE.Vector3(-0.5 * D_SPHERE, 0, TRI_H) },
  { dL: 1, di: 0, dj: 0, vec: new THREE.Vector3(0.5 * D_SPHERE, H_SPHERE, TRI_H / 3) },
  { dL: 1, di: -1, dj: 0, vec: new THREE.Vector3(-0.5 * D_SPHERE, H_SPHERE, TRI_H / 3) },
  { dL: 1, di: 0, dj: -1, vec: new THREE.Vector3(0, H_SPHERE, -2 * TRI_H / 3) }
];

function applyGridMatrixToVec3(v, mat) {
  const arr = [v.x, v.y, v.z];
  return new THREE.Vector3(
    arr[mat.p[0]] * mat.s[0],
    arr[mat.p[1]] * mat.s[1],
    arr[mat.p[2]] * mat.s[2]
  );
}

function updateFloatingPieceMesh(piece) {
  if (!piece || piece.isPlaced) return;

  const hoverY = getPieceHoverY();

  if (piece.type === 'cube') {
    const cubes = piece.currentCubes;
    const avgX = cubes.reduce((s, c) => s + c[0], 0) / cubes.length;
    const avgY = cubes.reduce((s, c) => s + c[1], 0) / cubes.length;
    const avgZ = cubes.reduce((s, c) => s + c[2], 0) / cubes.length;

    piece.group.children.forEach((mesh, idx) => {
      const c = cubes[idx];
      mesh.position.set(
        (c[0] - avgX) * CUBE_SPACING,
        (c[1] - avgY) * CUBE_SPACING,
        (c[2] - avgZ) * CUBE_SPACING
      );
    });

    piece.group.position.set(0, hoverY, 0);
    piece.group.visible = true;
  } else if (piece.type === 'square_pyramid') {
    const mat = GRID_ROTATION_MATRICES[piece.currentRotIndex || 0] || GRID_ROTATION_MATRICES[0];
    const baseOffsets = piece.canonicalOffsets || [];
    const rotated = baseOffsets.map(v => applyGridMatrixToVec3(v, mat));

    piece.group.children.forEach((mesh, idx) => {
      if (rotated[idx]) mesh.position.copy(rotated[idx]);
    });
    piece.group.position.set(0, hoverY, 0);
    piece.group.visible = true;
  } else {
    // Straight pyramid stick oriented along currentDirIndex
    const dir = PYRAMID_DIRECTIONS[piece.currentDirIndex || 0] || PYRAMID_DIRECTIONS[0];
    const count = piece.count;
    const half = (count - 1) * 0.5;
    piece.group.children.forEach((mesh, idx) => {
      mesh.position.copy(dir.vec).multiplyScalar(idx - half);
    });
    piece.group.position.set(0, hoverY, 0);
    piece.group.visible = true;
  }
}

function selectPiece(piece) {
  if (selectedPiece === piece) return;
  if (selectedPiece && !selectedPiece.isPlaced) {
    selectedPiece.group.visible = false;
    selectedPiece.group.position.set(0, -10, 0);
  }

  selectedPiece = piece;
  hasUserRotated = true;
  startPuzzleTimer();
  audio.playPick();

  const dock = document.getElementById('piece-dock');
  if (dock) dock.classList.remove('hidden');

  const workbench = document.getElementById('workbench-dock');
  if (workbench) workbench.classList.add('hidden');
  const utilBar = document.querySelector('.utility-bar');
  if (utilBar) utilBar.classList.add('hidden');

  const meta = PUZZLE_METADATA[currentPuzzle];
  const unitLabel = meta ? meta.unitLabel : 'Units';
  document.getElementById('piece-name').textContent = `${piece.name} (${piece.count} ${unitLabel})`;
  document.getElementById('piece-color-dot').style.background = piece.colorHex;

  renderPieceSelectorTray();
  updateFloatingPieceMesh(piece);

  clearGhostPreview();
  availableSlots = [];
  updateAvailableSlotsForPiece();

  if (currentPuzzle === 'tutorial' || currentPuzzle === 'tutorial_2') {
    if (currentPuzzle === 'tutorial' && !isHintActive) {
      provideHint();
    }
    updateTutorialGuide();
  }
}

let autoSnapTimeoutId = null;
function clearAutoSnapTimeout() {
  if (autoSnapTimeoutId !== null) {
    clearTimeout(autoSnapTimeoutId);
    autoSnapTimeoutId = null;
  }
}

function unselectPiece() {
  clearAutoSnapTimeout();
  const wasHolding = !!selectedPiece;
  if (selectedPiece && !selectedPiece.isPlaced) {
    selectedPiece.group.visible = false;
    selectedPiece.group.position.set(0, -10, 0);
    selectedPiece.group.quaternion.identity();
    selectedPiece.group.userData.rotAnim = null;
    if (selectedPiece.type === 'cube' && selectedPiece.restCubes) {
      selectedPiece.currentCubes = selectedPiece.restCubes.map(c => [...c]);
    } else if (selectedPiece.type === 'pyramid') {
      selectedPiece.currentDirIndex = 0;
    } else if (selectedPiece.type === 'square_pyramid') {
      selectedPiece.currentRotIndex = 0;
    }
  }
  selectedPiece = null;
  hasUserRotated = false;
  availableSlots = [];
  updateSlotStepperUI(0);

  const dock = document.getElementById('piece-dock');
  if (dock) dock.classList.add('hidden');

  const workbench = document.getElementById('workbench-dock');
  if (workbench) workbench.classList.remove('hidden');
  const utilBar = document.querySelector('.utility-bar');
  if (utilBar) utilBar.classList.remove('hidden');

  resetHintState();
  clearGhostPreview();
  renderPieceSelectorTray();
  if (currentPuzzle === 'tutorial' || currentPuzzle === 'tutorial_2') {
    if (currentPuzzle === 'tutorial_2' && wasHolding && window._tut2) {
      window._tut2.closedPiece = true;
    }
    updateTutorialGuide();
    return;
  }
  const placedCount = activePieces.filter(p => p.isPlaced).length;
  const totalPieces = activePieces.length;
  const meta = PUZZLE_METADATA[currentPuzzle];
  const shapeName = meta ? `${meta.name} (${meta.totalUnits} ${meta.unitLabel})` : 'Target Shape';
  if (placedCount > 0 && placedCount < totalPieces) {
    const remaining = totalPieces - placedCount;
    updateGuideText(`🪵 <strong>${placedCount}/${totalPieces} placed</strong> — ${remaining} left! Tap a piece below to continue.`);
  } else if (placedCount === 0) {
    updateGuideText(`📐 Target Shape: <strong>${shapeName}</strong>. Tap a piece below to start!`);
  }
}

function getCameraAlignedRotation(axis) {
  if (axis === 'Y') {
    return { fn: ([x, y, z]) => [z, y, -x], vec: new THREE.Vector3(0, 1, 0), angle: -Math.PI / 2 };
  }
  // Snap camera azimuth to nearest 90° quadrant so Flip (X) & Roll (Z) always match screen view
  const q = ((Math.round(spherical.theta / (Math.PI / 2)) % 4) + 4) % 4;
  if (axis === 'X') {
    if (q === 0) return { fn: ([x, y, z]) => [x, -z, y], vec: new THREE.Vector3(1, 0, 0), angle: Math.PI / 2 };
    if (q === 1) return { fn: ([x, y, z]) => [-y, x, z], vec: new THREE.Vector3(0, 0, -1), angle: Math.PI / 2 };
    if (q === 2) return { fn: ([x, y, z]) => [x, z, -y], vec: new THREE.Vector3(-1, 0, 0), angle: Math.PI / 2 };
    return { fn: ([x, y, z]) => [y, -x, z], vec: new THREE.Vector3(0, 0, 1), angle: Math.PI / 2 };
  }
  // axis === 'Z'
  if (q === 0) return { fn: ([x, y, z]) => [-y, x, z], vec: new THREE.Vector3(0, 0, 1), angle: Math.PI / 2 };
  if (q === 1) return { fn: ([x, y, z]) => [x, -z, y], vec: new THREE.Vector3(1, 0, 0), angle: Math.PI / 2 };
  if (q === 2) return { fn: ([x, y, z]) => [y, -x, z], vec: new THREE.Vector3(0, 0, -1), angle: Math.PI / 2 };
  return { fn: ([x, y, z]) => [x, z, -y], vec: new THREE.Vector3(-1, 0, 0), angle: Math.PI / 2 };
}

function triggerPieceRotationAnim(piece, worldAxis, totalAngle) {
  if (!piece || !piece.group) return;
  const startQuat = new THREE.Quaternion().setFromAxisAngle(worldAxis, -totalAngle);
  piece.group.quaternion.copy(startQuat);
  piece.group.userData.rotAnim = {
    startQuat,
    endQuat: new THREE.Quaternion(),
    startTime: performance.now(),
    duration: 120,
    isBounce: false
  };
}

function triggerSymmetryBounce(piece, worldAxis) {
  if (!piece || !piece.group) return;
  piece.group.userData.rotAnim = {
    axis: worldAxis.clone(),
    startTime: performance.now(),
    duration: 160,
    isBounce: true
  };
}

function rotateSelectedPiece(axis) {
  if (!selectedPiece) return;
  clearAutoSnapTimeout();

  hasUserRotated = true;
  const rotSpec = getCameraAlignedRotation(axis);

  if (selectedPiece.type === 'cube') {
    const startNorm = normalizeCubesCoords(selectedPiece.currentCubes);
    let cand = selectedPiece.currentCubes.map(c => [...c]);
    let stepsUsed = 0;

    for (let step = 1; step <= 4; step++) {
      cand = cand.map(rotSpec.fn);
      normalizeCubes(cand);
      const candNorm = normalizeCubesCoords(cand);
      if (!areCubeCoordsEqual(startNorm, candNorm)) {
        stepsUsed = step;
        break;
      }
    }

    if (stepsUsed === 0) {
      // Axis is completely symmetric for this piece: subtle 15° bounce feedback
      triggerSymmetryBounce(selectedPiece, rotSpec.vec);
      audio.playPick();
      triggerHaptic('light');
      return;
    }

    selectedPiece.currentCubes = cand;
    updateFloatingPieceMesh(selectedPiece);
    triggerPieceRotationAnim(selectedPiece, rotSpec.vec, rotSpec.angle * stepsUsed);
    audio.playPick();

    if (isHintActive) {
      const matched = checkHintOrientationMatch();
      if (matched && isAutoSnapEnabled() && currentPuzzle !== 'tutorial' && currentPuzzle !== 'tutorial_2') {
        const pieceRef = selectedPiece;
        autoSnapTimeoutId = setTimeout(() => {
          autoSnapTimeoutId = null;
          if (selectedPiece === pieceRef && !isCompleted && isHintActive && checkHintOrientationMatch()) {
            placeCurrentPiece();
          }
        }, 140);
      }
    } else {
      updateAvailableSlotsForPiece();
      if (availableSlots.length === 1 && isAutoSnapEnabled() && currentPuzzle !== 'tutorial' && currentPuzzle !== 'tutorial_2') {
        const pieceRef = selectedPiece;
        autoSnapTimeoutId = setTimeout(() => {
          autoSnapTimeoutId = null;
          if (selectedPiece === pieceRef && !isCompleted && !isHintActive && availableSlots.length === 1) {
            placeCurrentPiece();
          }
        }, 140);
      }
    }
  } else if (selectedPiece.type === 'pyramid') {
    const totalDirs = PYRAMID_DIRECTIONS.length;
    selectedPiece.currentDirIndex = ((selectedPiece.currentDirIndex || 0) + 1) % totalDirs;
    updateFloatingPieceMesh(selectedPiece);
    triggerPieceRotationAnim(selectedPiece, rotSpec.vec, Math.PI / 3);
    audio.playPick();
    if (isHintActive) {
      checkHintOrientationMatch();
    } else {
      updateAvailableSlotsForPiece();
    }
  } else if (selectedPiece.type === 'square_pyramid') {
    const baseOffsets = selectedPiece.canonicalOffsets || [];
    const curMat = GRID_ROTATION_MATRICES[selectedPiece.currentRotIndex || 0] || GRID_ROTATION_MATRICES[0];
    const curVecs = baseOffsets.map(v => applyGridMatrixToVec3(v, curMat));
    const curSig = curVecs.map(v => `${Math.round(v.x * 10)},${Math.round(v.y * 10)},${Math.round(v.z * 10)}`).sort().join('|');

    const stepQuat = new THREE.Quaternion().setFromAxisAngle(rotSpec.vec, rotSpec.angle);
    const targetVecs = curVecs.map(v => v.clone().applyQuaternion(stepQuat));

    let bestIdx = -1;
    let bestErr = Infinity;
    for (let idx = 0; idx < GRID_ROTATION_MATRICES.length; idx++) {
      const m = GRID_ROTATION_MATRICES[idx];
      const candVecs = baseOffsets.map(v => applyGridMatrixToVec3(v, m));
      let err = 0;
      for (let i = 0; i < candVecs.length; i++) {
        err += candVecs[i].distanceToSquared(targetVecs[i]);
      }
      if (err < bestErr) {
        bestErr = err;
        bestIdx = idx;
      }
    }

    if (bestIdx !== -1) {
      const nextMat = GRID_ROTATION_MATRICES[bestIdx];
      const nextVecs = baseOffsets.map(v => applyGridMatrixToVec3(v, nextMat));
      const nextSig = nextVecs.map(v => `${Math.round(v.x * 10)},${Math.round(v.y * 10)},${Math.round(v.z * 10)}`).sort().join('|');
      if (nextSig === curSig) {
        triggerSymmetryBounce(selectedPiece, rotSpec.vec);
        audio.playPick();
        triggerHaptic('light');
        return;
      }
      selectedPiece.currentRotIndex = bestIdx;
    }

    updateFloatingPieceMesh(selectedPiece);
    triggerPieceRotationAnim(selectedPiece, rotSpec.vec, rotSpec.angle);
    audio.playPick();
    if (isHintActive) {
      checkHintOrientationMatch();
    } else {
      updateAvailableSlotsForPiece();
    }
  }
}

function normalizeCubes(cubes) {
  const minX = Math.min(...cubes.map(c => c[0]));
  const minY = Math.min(...cubes.map(c => c[1]));
  const minZ = Math.min(...cubes.map(c => c[2]));
  cubes.forEach(c => {
    c[0] -= minX;
    c[1] -= minY;
    c[2] -= minZ;
  });
}

function normalizeCubesCoords(cubes) {
  const minX = Math.min(...cubes.map(c => c[0]));
  const minY = Math.min(...cubes.map(c => c[1]));
  const minZ = Math.min(...cubes.map(c => c[2]));
  const norm = cubes.map(c => [c[0] - minX, c[1] - minY, c[2] - minZ]);
  return norm.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

function areCubeCoordsEqual(c1, c2) {
  if (c1.length !== c2.length) return false;
  for (let idx = 0; idx < c1.length; idx++) {
    if (c1[idx][0] !== c2[idx][0] || c1[idx][1] !== c2[idx][1] || c1[idx][2] !== c2[idx][2]) {
      return false;
    }
  }
  return true;
}

// ==============================================================================
// 8. SLOT FINDING & CYCLING
// ==============================================================================
function getSocketsCentroid(sockets) {
  if (!sockets || sockets.length === 0) return null;
  const c = new THREE.Vector3();
  sockets.forEach(s => c.add(s.pos));
  return c.divideScalar(sockets.length);
}

let lastKnownSlotCount = 0;

function renderSlotDots(slotCount, activeIdx) {
  const dotsWrap = document.getElementById('slot-dots');
  const sublabel = document.getElementById('slot-sublabel');
  if (!dotsWrap) return;

  if (slotCount >= 2 && slotCount <= 8 && !isHintActive) {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < slotCount; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-dot-btn' + (i === activeIdx ? ' active' : '');
      btn.setAttribute('aria-label', `Spot ${i + 1} of ${slotCount}`);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectSlotIndex(i);
      });
      dotsWrap.appendChild(btn);
    }
    dotsWrap.classList.remove('hidden');
    if (sublabel) sublabel.classList.add('hidden');
  } else {
    dotsWrap.innerHTML = '';
    dotsWrap.classList.add('hidden');
    if (sublabel) sublabel.classList.remove('hidden');
  }
}

function updateSlotStepperUI(slotCount, forcedMode = null) {
  const stepper = document.getElementById('slot-stepper');
  const prevBtn = document.getElementById('btn-prev-slot');
  const nextBtn = document.getElementById('btn-next-slot');
  const badge = document.getElementById('slot-indicator');
  const sublabel = document.getElementById('slot-sublabel');
  if (!stepper) return;

  stepper.classList.remove('hidden', 'has-multiple', 'single-ready', 'no-slots', 'hint-mode', 'wrong-spot');

  if (forcedMode === 'wrong-spot') {
    stepper.classList.add('wrong-spot');
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (badge) badge.textContent = '⚠️ Wrong Spot';
    if (sublabel) sublabel.textContent = 'Lift this piece to clear the path';
    renderSlotDots(0, 0);
    lastKnownSlotCount = 0;
    return;
  }

  if (forcedMode === 'hint-matched' || (isHintActive && forcedMode !== 'hint-align' && slotCount > 0)) {
    stepper.classList.add('hint-mode');
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (badge) badge.textContent = '💡 Hint Spot Ready';
    if (sublabel) sublabel.textContent = 'Tap Place Piece below to lock it in';
    renderSlotDots(0, 0);
    lastKnownSlotCount = 0;
    return;
  }

  if (forcedMode === 'hint-align' || isHintActive) {
    stepper.classList.add('hint-mode');
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (badge) badge.textContent = '💡 Match the Cyan Glow';
    if (sublabel) sublabel.textContent = 'Rotate piece or tap 💡 Align above';
    renderSlotDots(0, 0);
    lastKnownSlotCount = 0;
    return;
  }

  if (slotCount > 1) {
    stepper.classList.add('has-multiple');
    if (lastKnownSlotCount <= 1) {
      stepper.classList.remove('slot-attention');
      void stepper.offsetWidth;
      stepper.classList.add('slot-attention');
    }
    if (prevBtn) prevBtn.disabled = false;
    if (nextBtn) nextBtn.disabled = false;
    if (badge) badge.textContent = `Spot ${currentSlotIndex + 1} of ${slotCount}`;
    if (sublabel) sublabel.textContent = 'Tap Prev / Next or tap the board';
    renderSlotDots(slotCount, currentSlotIndex);
  } else if (slotCount === 1) {
    stepper.classList.add('single-ready');
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (badge) badge.textContent = '✓ 1 Spot Ready';
    if (sublabel) sublabel.textContent = 'Tap Place or rotate for more angles';
    renderSlotDots(1, 0);
  } else {
    stepper.classList.add('no-slots');
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (badge) badge.textContent = 'Rotate to Fit';
    if (sublabel) sublabel.textContent = 'Use Turn, Flip, or Roll below';
    renderSlotDots(0, 0);
  }

  lastKnownSlotCount = slotCount;
}

function updateAvailableSlotsForPiece() {
  const prevSlot = (availableSlots && availableSlots[currentSlotIndex]) ? availableSlots[currentSlotIndex] : null;
  const prevCentroid = prevSlot ? getSocketsCentroid(prevSlot.sockets) : null;

  clearGhostPreview();
  if (!selectedPiece) {
    updateSlotStepperUI(0);
    return;
  }

  if (selectedPiece.type === 'pyramid') {
    findPyramidSlots();
  } else if (selectedPiece.type === 'square_pyramid') {
    findSquarePyramidSlots();
  } else {
    findCubeSlots();
  }

  const placeBtn = document.getElementById('btn-place');

  if (availableSlots.length === 0) {
    updateSlotStepperUI(0);
    if (placeBtn && !isHintActive) {
      placeBtn.textContent = 'Rotate to Fit';
      placeBtn.disabled = true;
      placeBtn.classList.remove('hint-pulse-btn');
      placeBtn.classList.remove('slot-ready');
    }
    updateGuideText(`🔄 Doesn't fit in this orientation! Twist with <strong>Turn</strong>, <strong>Flip</strong>, <strong>Roll</strong> to find an opening.`);
    return;
  }

  if (placeBtn && !isHintActive) {
    placeBtn.textContent = '✓ Place';
    placeBtn.disabled = false;
    placeBtn.classList.remove('hint-pulse-btn');
    placeBtn.classList.add('slot-ready');
  }

  // Spatial continuity: pick the slot closest to the previous ghost centroid instead of jumping to 0
  let nextIdx = 0;
  if (prevCentroid && availableSlots.length > 1) {
    let bestDistSq = Infinity;
    for (let i = 0; i < availableSlots.length; i++) {
      const c = getSocketsCentroid(availableSlots[i].sockets);
      if (!c) continue;
      const dSq = c.distanceToSquared(prevCentroid);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        nextIdx = i;
      }
    }
  }
  currentSlotIndex = nextIdx;
  updateSlotStepperUI(availableSlots.length);
  showCurrentSlotPreview();
}

// Triangular Pyramid Slots (filtered to piece's current 3D orientation)
function getPyramidSlotsForPiece(piece, ignoreOrientation = false) {
  if (!piece) return [];
  const length = piece.count;
  const dirIdx = piece.currentDirIndex || 0;
  const dirsToCheck = ignoreOrientation
    ? PYRAMID_DIRECTIONS
    : [PYRAMID_DIRECTIONS[dirIdx] || PYRAMID_DIRECTIONS[0]];

  const socketMap = new Map();
  activeSockets.forEach(s => {
    if (s.occupiedBy === null) socketMap.set(`${s.L}_${s.i}_${s.j}`, s);
  });

  const lines = [];
  const seenKeys = new Set();
  activeSockets.forEach(start => {
    if (start.occupiedBy !== null) return;
    dirsToCheck.forEach(dir => {
      const cand = [];
      let valid = true;
      for (let step = 0; step < length; step++) {
        const tL = start.L + step * dir.dL;
        const ti = start.i + step * dir.di;
        const tj = start.j + step * dir.dj;
        const target = socketMap.get(`${tL}_${ti}_${tj}`);
        if (!target) {
          valid = false;
          break;
        }
        cand.push(target);
      }
      if (valid) {
        const key = cand.map(s => s.id).sort().join('|');
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          lines.push({ key, sockets: cand });
        }
      }
    });
  });

  return lines;
}

function findPyramidSlots() {
  availableSlots = getPyramidSlotsForPiece(selectedPiece, false);
}

// Square Pyramid Slots (Oriented 3D vector match — chiral-safe, no canonical index-0 leak)
function findSquarePyramidSlots() {
  if (!selectedPiece) return;
  const baseOffsets = selectedPiece.canonicalOffsets;
  if (!baseOffsets || baseOffsets.length === 0) {
    availableSlots = [];
    return;
  }

  const mat = GRID_ROTATION_MATRICES[selectedPiece.currentRotIndex || 0] || GRID_ROTATION_MATRICES[0];
  const rotatedOffsets = baseOffsets.map(v => applyGridMatrixToVec3(v, mat));
  const anchorOffset = rotatedOffsets[0];
  const relOffsets = rotatedOffsets.map(v => v.clone().sub(anchorOffset));

  const openSockets = activeSockets.filter(s => s.occupiedBy === null);
  const validSlots = [];
  const seenKeys = new Set();

  for (const anchorSocket of openSockets) {
    const matched = [anchorSocket];
    let ok = true;
    for (let idx = 1; idx < relOffsets.length; idx++) {
      const expectedPos = anchorSocket.pos.clone().add(relOffsets[idx]);
      let found = null;
      for (const cand of openSockets) {
        if (cand.pos.distanceToSquared(expectedPos) < 0.04) {
          found = cand;
          break;
        }
      }
      if (!found || matched.includes(found)) {
        ok = false;
        break;
      }
      matched.push(found);
    }
    if (ok && matched.length === relOffsets.length) {
      const key = matched.map(s => s.id).sort().join('|');
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        validSlots.push({ sockets: matched });
      }
    }
  }

  availableSlots = validSlots;
}

// Dynamic Grid Polycube Slot Finder (O(1) Map lookup)
function getValidCubeSlots(cubes) {
  const validSlots = [];
  if (!activeSockets || activeSockets.length === 0) return validSlots;

  let minI = Infinity, maxI = -Infinity;
  let minJ = Infinity, maxJ = -Infinity;
  let minK = Infinity, maxK = -Infinity;
  const openSocketMap = new Map();

  for (const s of activeSockets) {
    if (s.i < minI) minI = s.i;
    if (s.i > maxI) maxI = s.i;
    if (s.j < minJ) minJ = s.j;
    if (s.j > maxJ) maxJ = s.j;
    if (s.k < minK) minK = s.k;
    if (s.k > maxK) maxK = s.k;
    if (s.occupiedBy === null) {
      openSocketMap.set(`${s.i}_${s.j}_${s.k}`, s);
    }
  }

  for (let i0 = minI; i0 <= maxI; i0++) {
    for (let j0 = minJ; j0 <= maxJ; j0++) {
      for (let k0 = minK; k0 <= maxK; k0++) {
        const candidateSockets = [];
        let valid = true;

        for (let idx = 0; idx < cubes.length; idx++) {
          const c = cubes[idx];
          const socket = openSocketMap.get(`${i0 + c[0]}_${j0 + c[1]}_${k0 + c[2]}`);
          if (!socket) {
            valid = false;
            break;
          }
          candidateSockets.push(socket);
        }

        if (valid && candidateSockets.length === cubes.length) {
          validSlots.push({ sockets: candidateSockets });
        }
      }
    }
  }
  return validSlots;
}

function findCubeSlots() {
  availableSlots = getValidCubeSlots(selectedPiece.currentCubes);
}

// ==============================================================================
// 9. HINT SYSTEM & 3D SOLVERS
// ==============================================================================

const GRID_ROTATION_MATRICES = (() => {
  const perms = [
    [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]
  ];
  const signs = [
    [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
    [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]
  ];
  const mats = [];
  perms.forEach(p => {
    const parity = (p[0] === 1 && p[1] === 0 && p[2] === 2) ||
                   (p[0] === 0 && p[1] === 2 && p[2] === 1) ||
                   (p[0] === 2 && p[1] === 1 && p[2] === 0) ? -1 : 1;
    signs.forEach(s => {
      if (s[0] * s[1] * s[2] * parity === 1) {
        mats.push({ p, s });
      }
    });
  });
  return mats;
})();

function getAll24Rotations(cubes) {
  const rotX = c => [c[0], -c[2], c[1]];
  const rotY = c => [c[2], c[1], -c[0]];
  const rotZ = c => [-c[1], c[0], c[2]];

  const rotations = [];
  const seen = new Set();

  let base = cubes.map(c => [...c]);
  for (let x = 0; x < 4; x++) {
    for (let y = 0; y < 4; y++) {
      for (let z = 0; z < 4; z++) {
        let c = base.map(p => [...p]);
        for (let i = 0; i < x; i++) c = c.map(rotX);
        for (let i = 0; i < y; i++) c = c.map(rotY);
        for (let i = 0; i < z; i++) c = c.map(rotZ);
        const norm = normalizeCubesCoords(c);
        const key = norm.map(p => p.join(',')).join(';');
        if (!seen.has(key)) {
          seen.add(key);
          rotations.push(norm);
        }
      }
    }
  }
  return rotations;
}

function doesPieceMatchSocketShape(piece, targetSockets) {
  if (!piece || !targetSockets || targetSockets.length === 0) return false;

  if (piece.type === 'cube') {
    if (!piece.cubes || targetSockets.length !== piece.cubes.length) return false;
    const targetNorm = normalizeCubesCoords(targetSockets.map(s => [s.i, s.j, s.k]));
    const rots = getAll24Rotations(piece.cubes);
    return rots.some(r => areCubeCoordsEqual(r, targetNorm));
  } else if (piece.type === 'pyramid') {
    return targetSockets.length === piece.count;
  } else if (piece.type === 'square_pyramid') {
    if (targetSockets.length !== piece.count) return false;
    const canon = ALL_CANONICAL_SOLUTIONS['square_pyramid'] && ALL_CANONICAL_SOLUTIONS['square_pyramid'][piece.id];
    if (!canon) return targetSockets.length === piece.count;
    const canonSockets = canon.map(([L, i, j]) => activeSockets.find(s => s.L === L && s.i === i && s.j === j)).filter(Boolean);
    if (canonSockets.length !== targetSockets.length) return false;

    const targetDists = [];
    for (let a = 0; a < canonSockets.length; a++) {
      for (let b = a + 1; b < canonSockets.length; b++) {
        targetDists.push(Math.round(canonSockets[a].pos.distanceTo(canonSockets[b].pos) * 100) / 100);
      }
    }
    targetDists.sort((x, y) => x - y);

    const curDists = [];
    for (let a = 0; a < targetSockets.length; a++) {
      for (let b = a + 1; b < targetSockets.length; b++) {
        curDists.push(Math.round(targetSockets[a].pos.distanceTo(targetSockets[b].pos) * 100) / 100);
      }
    }
    curDists.sort((x, y) => x - y);

    return curDists.every((d, idx) => Math.abs(d - targetDists[idx]) < 0.05);
  }
  return false;
}

// ------------------------------------------------------------------------------
// DEAD POCKET IDENTIFICATION UTILITY
// Detects disconnected clusters of empty sockets smaller than any unplaced piece
// ------------------------------------------------------------------------------
function findPiecesBorderingDeadPockets(candidatePieces, minPieceSize) {
  if (!activeSockets || activeSockets.length === 0 || !candidatePieces || candidatePieces.length === 0) return [];
  const emptySockets = activeSockets.filter(s => s.occupiedBy === null);
  if (emptySockets.length === 0) return [];

  const visited = new Set();
  const deadSocketIds = new Set();

  for (let s of emptySockets) {
    if (!visited.has(s.id)) {
      const comp = [];
      const q = [s];
      visited.add(s.id);
      while (q.length > 0) {
        const curr = q.shift();
        comp.push(curr);
        for (let other of emptySockets) {
          if (!visited.has(other.id)) {
            const dist = Math.abs((curr.i || 0) - (other.i || 0)) +
                         Math.abs((curr.j || 0) - (other.j || 0)) +
                         Math.abs((curr.k || 0) - (other.k || 0));
            if (dist === 1) {
              visited.add(other.id);
              q.push(other);
            }
          }
        }
      }
      if (comp.length < minPieceSize) {
        comp.forEach(sk => deadSocketIds.add(sk.id));
      }
    }
  }

  if (deadSocketIds.size === 0) return [];

  const borderers = [];
  for (let p of candidatePieces) {
    if (!p.placedSockets) continue;
    const borders = p.placedSockets.some(ps => {
      return emptySockets.some(es => 
        deadSocketIds.has(es.id) &&
        (Math.abs((ps.i || 0) - (es.i || 0)) +
         Math.abs((ps.j || 0) - (es.j || 0)) +
         Math.abs((ps.k || 0) - (es.k || 0)) === 1)
      );
    });
    if (borders) borderers.push(p);
  }
  return borderers;
}

// ------------------------------------------------------------------------------
// DYNAMIC 240-SOLUTION SOMA CUBE SOLVER ENGINE
// Ultra-fast bitwise exact-cover solver (< 1ms) supporting all 240 Soma solutions
// ------------------------------------------------------------------------------
let SOMA_PIECE_MASKS = null;

function initSomaMasks() {
  if (SOMA_PIECE_MASKS) return;
  const meta = PUZZLE_METADATA && PUZZLE_METADATA['cube'];
  if (!meta || !meta.pieces) return;

  SOMA_PIECE_MASKS = {};
  meta.pieces.forEach(p => {
    const cubes = p.cubes;
    const shapes = [];
    const seen = new Set();
    for (let rot of GRID_ROTATION_MATRICES) {
      const { p: perm, s: sign } = rot;
      const rCubes = cubes.map(c => [c[perm[0]] * sign[0], c[perm[1]] * sign[1], c[perm[2]] * sign[2]]);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      for (let c of rCubes) {
        if (c[0] < minX) minX = c[0];
        if (c[1] < minY) minY = c[1];
        if (c[2] < minZ) minZ = c[2];
      }
      const norm = rCubes.map(c => [c[0] - minX, c[1] - minY, c[2] - minZ])
        .sort((a,b) => a[0]-b[0] || a[1]-b[1] || a[2]-b[2]);
      const key = JSON.stringify(norm);
      if (!seen.has(key)) {
        seen.add(key);
        shapes.push(norm);
      }
    }

    SOMA_PIECE_MASKS[String(p.id)] = [];
    for (let s of shapes) {
      let maxX = 0, maxY = 0, maxZ = 0;
      for (let c of s) {
        if (c[0] > maxX) maxX = c[0];
        if (c[1] > maxY) maxY = c[1];
        if (c[2] > maxZ) maxZ = c[2];
      }
      for (let ox = 0; ox <= 2 - maxX; ox++) {
        for (let oy = 0; oy <= 2 - maxY; oy++) {
          for (let oz = 0; oz <= 2 - maxZ; oz++) {
            let mask = 0;
            const coords = [];
            for (let c of s) {
              const x = ox + c[0], y = oy + c[1], z = oz + c[2];
              mask |= (1 << (x + 3 * y + 9 * z));
              coords.push([x, y, z]);
            }
            SOMA_PIECE_MASKS[String(p.id)].push({ mask, coords });
          }
        }
      }
    }
  });
}

function solveSomaFast(placedData, unplacedPids) {
  initSomaMasks();
  if (!SOMA_PIECE_MASKS) return null;

  let occ = 0;
  for (let pl of placedData) {
    for (let c of pl.coords) {
      occ |= (1 << (c[0] + 3 * c[1] + 9 * c[2]));
    }
  }

  // Dead pocket prune
  const minSize = unplacedPids.includes('1') ? 3 : 4;
  const emptyBits = [];
  for (let i = 0; i < 27; i++) {
    if ((occ & (1 << i)) === 0) emptyBits.push(i);
  }
  const emptySet = new Set(emptyBits);
  const visited = new Set();
  for (let bit of emptyBits) {
    if (!visited.has(bit)) {
      let compSize = 0;
      const q = [bit];
      visited.add(bit);
      while (q.length > 0) {
        const curr = q.shift();
        compSize++;
        const x = curr % 3;
        const y = Math.floor(curr / 3) % 3;
        const z = Math.floor(curr / 9);
        const neighbors = [
          x > 0 ? curr - 1 : -1,
          x < 2 ? curr + 1 : -1,
          y > 0 ? curr - 3 : -1,
          y < 2 ? curr + 3 : -1,
          z > 0 ? curr - 9 : -1,
          z < 2 ? curr + 9 : -1
        ];
        for (let n of neighbors) {
          if (n !== -1 && emptySet.has(n) && !visited.has(n)) {
            visited.add(n);
            q.push(n);
          }
        }
      }
      if (compSize < minSize) return null;
    }
  }

  const sortedPids = unplacedPids.slice().sort((a, b) => {
    const la = SOMA_PIECE_MASKS[a] ? SOMA_PIECE_MASKS[a].length : 999;
    const lb = SOMA_PIECE_MASKS[b] ? SOMA_PIECE_MASKS[b].length : 999;
    return la - lb;
  });

  function dfs(pIdx, currentOcc) {
    if (pIdx === sortedPids.length) return [];
    const pid = sortedPids[pIdx];
    const placements = SOMA_PIECE_MASKS[pid];
    if (!placements) return null;
    for (let i = 0; i < placements.length; i++) {
      const pl = placements[i];
      if ((pl.mask & currentOcc) === 0) {
        const sub = dfs(pIdx + 1, currentOcc | pl.mask);
        if (sub !== null) {
          return [{ pieceId: pid, coords: pl.coords }].concat(sub);
        }
      }
    }
    return null;
  }

  return dfs(0, occ);
}

function findSolvablePlacementsForCurrentPuzzle(preferredPiece = null) {
  const meta = PUZZLE_METADATA[currentPuzzle];
  const canon = ALL_CANONICAL_SOLUTIONS[currentPuzzle];
  if (!meta) return null;

  const unplaced = activePieces.filter(p => !p.isPlaced);
  if (unplaced.length === 0) return null;

  const placed = activePieces.filter(p => p.isPlaced);
  const targetPref = (preferredPiece && !preferredPiece.isPlaced) ? preferredPiece : null;

  // ----------------------------------------------------------------------------
  // SPECIALIZED FAST SOLVER FOR SOMA CUBE ('cube')
  // Supports ALL 240 non-congruent solutions of the Soma Cube in < 1 ms!
  // ----------------------------------------------------------------------------
  if (currentPuzzle === 'cube') {
    const placedData = placed.map(p => ({
      piece: p,
      id: String(p.id),
      coords: p.placedSockets.map(sk => [sk.i, sk.j, sk.k])
    }));
    const unplacedPids = unplaced.map(p => String(p.id));

    const solution = solveSomaFast(placedData, unplacedPids);
    if (solution !== null) {
      const targetPiece = (targetPref && !targetPref.isPlaced) ? targetPref : unplaced[0];
      const targetStep = solution.find(s => s.pieceId === String(targetPiece.id)) || solution[0];
      const actualPiece = activePieces.find(p => String(p.id) === targetStep.pieceId) || targetPiece;
      const targetSockets = targetStep.coords.map(c => activeSockets.find(sk => sk.i === c[0] && sk.j === c[1] && sk.k === c[2])).filter(Boolean);
      if (targetSockets.length === targetStep.coords.length && targetSockets.every(sk => sk.occupiedBy === null)) {
        return { targetPiece: actualPiece, targetSockets };
      }
    }
    // If not solvable, return null! NEVER suggest a dead-end placement!
    return null;
  }

  // ----------------------------------------------------------------------------
  // 3D ROTATIONAL SYMMETRY MATCHER FOR ALL GRID / CUBE PUZZLES
  // Tests all 24 orientations of the canonical target shape against placed pieces
  // ----------------------------------------------------------------------------
  if ((meta.type === 'cube' || meta.type === 'grid') && meta.gridSize && canon) {
    const gX = meta.gridSize[0];
    const gY = meta.gridSize[1];
    const gZ = meta.gridSize[2];
    const cx = (gX - 1) / 2.0;
    const cy = (gY - 1) / 2.0;
    const cz = (gZ - 1) / 2.0;

    for (let { p, s } of GRID_ROTATION_MATRICES) {
      const variantSlots = {};
      let isVariantValid = true;

      for (let pieceId in canon) {
        const coords = canon[pieceId];
        const rotSockets = [];
        for (let c of coords) {
          const rx = c[0] - cx;
          const ry = c[1] - cy;
          const rz = c[2] - cz;
          const vec = [rx, ry, rz];
          const nx = Math.round(vec[p[0]] * s[0] + cx);
          const ny = Math.round(vec[p[1]] * s[1] + cy);
          const nz = Math.round(vec[p[2]] * s[2] + cz);
          const sock = activeSockets.find(sk => sk.i === nx && sk.j === ny && sk.k === nz);
          if (!sock) {
            isVariantValid = false;
            break;
          }
          rotSockets.push(sock);
        }
        if (!isVariantValid) break;
        variantSlots[pieceId] = rotSockets;
      }

      if (!isVariantValid) continue;

      let allPlacedMatch = true;
      for (let pl of placed) {
        const expected = variantSlots[String(pl.id)];
        if (!expected || expected.length !== pl.placedSockets.length) {
          allPlacedMatch = false;
          break;
        }
        const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
        if (!expected.every(sk => plSockIds.has(sk.id))) {
          allPlacedMatch = false;
          break;
        }
      }

      if (allPlacedMatch) {
        const targetPiece = (targetPref && !targetPref.isPlaced) ? targetPref : unplaced[0];
        const targetSockets = variantSlots[String(targetPiece.id)];
        if (targetSockets && targetSockets.every(sk => sk.occupiedBy === null)) {
          return { targetPiece, targetSockets };
        }
      }
    }
    return null;
  }

  // ----------------------------------------------------------------------------
  // SPHERE PUZZLE MATCHER: SQUARE PYRAMID (4 ROTATIONAL SYMMETRIES)
  // ----------------------------------------------------------------------------
  if (meta.type === 'square_pyramid' && canon) {
    for (let rot = 0; rot < 4; rot++) {
      const variantSlots = {};
      let isVariantValid = true;

      for (let pieceId in canon) {
        const coords = canon[pieceId];
        const rotSockets = [];
        for (let [L, i, j] of coords) {
          const side = 3 - L;
          let ri = i, rj = j;
          for (let r = 0; r < rot; r++) {
            const nextI = rj;
            const nextJ = (side - 1) - ri;
            ri = nextI;
            rj = nextJ;
          }
          const sock = activeSockets.find(sk => sk.L === L && sk.i === ri && sk.j === rj);
          if (!sock) {
            isVariantValid = false;
            break;
          }
          rotSockets.push(sock);
        }
        if (!isVariantValid) break;
        variantSlots[pieceId] = rotSockets;
      }

      if (!isVariantValid) continue;

      let allPlacedMatch = true;
      for (let pl of placed) {
        const expected = variantSlots[String(pl.id)];
        if (!expected || expected.length !== pl.placedSockets.length) {
          allPlacedMatch = false;
          break;
        }
        const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
        if (!expected.every(sk => plSockIds.has(sk.id))) {
          allPlacedMatch = false;
          break;
        }
      }

      if (allPlacedMatch) {
        const targetPiece = (targetPref && !targetPref.isPlaced) ? targetPref : unplaced[0];
        const targetSockets = variantSlots[String(targetPiece.id)];
        if (targetSockets && targetSockets.every(sk => sk.occupiedBy === null)) {
          return { targetPiece, targetSockets };
        }
      }
    }
    return null;
  }

  // ----------------------------------------------------------------------------
  // SPHERE PUZZLE MATCHER: TETRAHEDRON PYRAMID
  // ----------------------------------------------------------------------------
  if (meta.type === 'pyramid' && canon) {
    const variantSlots = {};
    for (let pieceId in canon) {
      const coords = canon[pieceId];
      variantSlots[pieceId] = coords.map(([L, i, j]) => activeSockets.find(sk => sk.L === L && sk.i === i && sk.j === j)).filter(Boolean);
    }

    let allPlacedMatch = true;
    for (let pl of placed) {
      const expected = variantSlots[String(pl.id)];
      if (!expected || expected.length !== pl.placedSockets.length) {
        allPlacedMatch = false;
        break;
      }
      const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
      if (!expected.every(sk => plSockIds.has(sk.id))) {
        allPlacedMatch = false;
        break;
      }
    }

    if (allPlacedMatch) {
      const targetPiece = (targetPref && !targetPref.isPlaced) ? targetPref : unplaced[0];
      const targetSockets = variantSlots[String(targetPiece.id)];
      if (targetSockets && targetSockets.every(sk => sk.occupiedBy === null)) {
        return { targetPiece, targetSockets };
      }
    }
    return null;
  }

  return null;
}

function clearHintHighlight() {
  if (!hintHighlightGroup) return;
  while (hintHighlightGroup.children.length > 0) {
    hintHighlightGroup.remove(hintHighlightGroup.children[0]);
  }
}

function clearHintBeacon() {
  if (!hintBeaconGroup) return;
  while (hintBeaconGroup.children.length > 0) {
    hintBeaconGroup.remove(hintBeaconGroup.children[0]);
  }
}

function showHintBeacon(targetSockets) {
  clearHintBeacon();
  if (!targetSockets || targetSockets.length === 0) return;

  const center = new THREE.Vector3();
  let maxY = -Infinity;
  targetSockets.forEach(s => {
    center.add(s.pos);
    if (s.pos.y > maxY) maxY = s.pos.y;
  });
  center.divideScalar(targetSockets.length);

  // Check all occupied puzzle blocks nearby to ensure the cone is not embedded inside higher pieces
  let highestObstacleY = maxY;
  if (activeSockets && activeSockets.length > 0) {
    activeSockets.forEach(s => {
      if (s.isOccupied) {
        const distXZ = Math.hypot(s.pos.x - center.x, s.pos.z - center.z);
        if (distXZ < 1.6 && s.pos.y > highestObstacleY) {
          highestObstacleY = s.pos.y;
        }
      }
    });
  }

  // Elevate baseY cleanly above target outline, leaving generous space below the floating piece
  const baseY = Math.max(maxY + 1.38, highestObstacleY + 1.35);
  const beacon = new THREE.Group();
  beacon.position.set(center.x, baseY, center.z);
  beacon.userData = { baseY };
  beacon.renderOrder = 9999;

  // 1. Bouncing Cone (pointing down)
  const cream = isCreamTheme();
  const coneGeo = new THREE.ConeGeometry(0.28, 0.52, 20);
  coneGeo.rotateX(Math.PI);
  const coneMat = new THREE.MeshStandardMaterial({
    color: cream ? 0x0b7a75 : 0x4ecdc4,
    emissive: cream ? 0x064e4b : 0x2a9d8f,
    emissiveIntensity: cream ? 0.45 : 0.95,
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0.96,
    depthTest: false,
    depthWrite: false
  });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.renderOrder = 9999;
  beacon.add(cone);

  // 2. Glowing Halo Ring at the top base of the cone
  const ringGeo = new THREE.RingGeometry(0.22, 0.34, 24);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: cream ? 0x14b8a6 : 0xa8f0ea,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthTest: false,
    depthWrite: false
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 0.26;
  ring.renderOrder = 9999;
  beacon.add(ring);

  // 3. Vertical Guide Beam from the cone tip down to the target slot center
  const beamDist = baseY - center.y;
  if (beamDist > 0.5) {
    const beamPoints = [
      new THREE.Vector3(0, -0.325, 0),
      new THREE.Vector3(0, -(beamDist - 0.05), 0)
    ];
    const beamGeo = new THREE.BufferGeometry().setFromPoints(beamPoints);
    const beamMat = new THREE.LineDashedMaterial({
      color: 0x4ecdc4,
      dashSize: 0.18,
      gapSize: 0.10,
      transparent: true,
      opacity: 0.8,
      depthTest: false,
      depthWrite: false
    });
    const beam = new THREE.Line(beamGeo, beamMat);
    beam.computeLineDistances();
    beam.renderOrder = 9998;
    beacon.add(beam);
  }

  hintBeaconGroup.renderOrder = 9999;
  hintBeaconGroup.add(beacon);
}

function renderHintTargetHighlight(targetSockets, type) {
  clearHintHighlight();
  if (!targetSockets || targetSockets.length === 0) return;

  const isSphere = (type === 'pyramid' || type === 'square_pyramid');
  const cream = isCreamTheme();
  const HINT_CYAN = cream ? 0x006d77 : 0x00e5ff;
  const HINT_GLOW = cream ? 0x005f73 : 0x0a4d57;

  if (isSphere) {
    const sphereGeo = new THREE.SphereGeometry(R_SPHERE * 1.06, 18, 18);
    const wireMat = new THREE.MeshBasicMaterial({
      color: HINT_CYAN,
      wireframe: true,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      depthWrite: false
    });
    const fillMat = new THREE.MeshBasicMaterial({
      color: HINT_GLOW,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });

    targetSockets.forEach(s => {
      const wire = new THREE.Mesh(sphereGeo, wireMat.clone());
      wire.position.copy(s.pos);
      wire.userData = { baseOpacity: 0.92 };
      wire.renderOrder = 9995;
      hintHighlightGroup.add(wire);

      const fill = new THREE.Mesh(sphereGeo, fillMat.clone());
      fill.position.copy(s.pos);
      fill.userData = { baseOpacity: 0.22 };
      hintHighlightGroup.add(fill);
    });
  } else {
    // Polycubes & Burrs: Sharp EdgesGeometry outline without messy diagonals
    const boxGeo = new THREE.BoxGeometry(CUBE_SIZE * 1.04, CUBE_SIZE * 1.04, CUBE_SIZE * 1.04);
    const edgesGeo = new THREE.EdgesGeometry(boxGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: HINT_CYAN,
      linewidth: 3,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      depthWrite: false
    });
    const fillMat = new THREE.MeshBasicMaterial({
      color: HINT_GLOW,
      transparent: true,
      opacity: cream ? 0.28 : 0.26,
      depthWrite: false
    });

    targetSockets.forEach(s => {
      const edgeMesh = new THREE.LineSegments(edgesGeo, edgeMat.clone());
      edgeMesh.position.copy(s.pos);
      edgeMesh.userData = { baseOpacity: 0.95 };
      edgeMesh.renderOrder = 9995;
      hintHighlightGroup.add(edgeMesh);

      const fill = new THREE.Mesh(boxGeo, fillMat.clone());
      fill.position.copy(s.pos);
      fill.userData = { baseOpacity: 0.20 };
      hintHighlightGroup.add(fill);
    });
  }

  hintHighlightGroup.renderOrder = 9995;
  showHintBeacon(targetSockets);
  if (typeof selectedPiece !== 'undefined' && selectedPiece) {
    updateFloatingPieceMesh(selectedPiece);
  }
}

let hintWasAlreadyMatched = false;

function resetHintState() {
  isHintActive = false;
  hintTargetPiece = null;
  hintTargetSockets = null;
  hintWasAlreadyMatched = false;
  clearHintHighlight();
  clearHintBeacon();
  const banner = document.getElementById('guide-banner');
  if (banner) banner.classList.remove('hint-active-banner');
  const btnHint = document.getElementById('btn-hint');
  if (btnHint) btnHint.classList.remove('active');
  const alignBtn = document.getElementById('btn-hint-align');
  if (alignBtn) alignBtn.classList.add('hidden');
}

function alignPieceToSockets(piece, targetSockets) {
  if (!piece || piece.type !== 'cube' || !targetSockets || targetSockets.length === 0) return false;

  const targetCoords = targetSockets.map(s => [s.i, s.j, s.k]);
  const targetNorm = normalizeCubesCoords(targetCoords);
  const rots = getAll24Rotations(piece.currentCubes);

  for (const r of rots) {
    if (areCubeCoordsEqual(r, targetNorm)) {
      piece.currentCubes = r.map(c => [...c]);
      normalizeCubes(piece.currentCubes);
      updateFloatingPieceMesh(piece);
      return true;
    }
  }
  return false;
}

function checkHintOrientationMatch() {
  if (!isHintActive || !hintTargetPiece || !hintTargetSockets) return false;

  const placeBtn = document.getElementById('btn-place');
  const slotBadge = document.getElementById('slot-indicator');

  if (hintTargetPiece.type === 'cube') {
    const targetCoords = hintTargetSockets.map(s => [s.i, s.j, s.k]);
    const targetNorm = normalizeCubesCoords(targetCoords);
    const pieceNorm = normalizeCubesCoords(hintTargetPiece.currentCubes);

    let isMatch = areCubeCoordsEqual(targetNorm, pieceNorm);
    let matchedSlots = isMatch ? [{ sockets: hintTargetSockets }] : [];

    // Adaptive matching: accept ANY valid geometric placement across all puzzles
    if (!isMatch) {
      const adaptiveSlots = getValidCubeSlots(hintTargetPiece);
      if (adaptiveSlots && adaptiveSlots.length > 0) {
        hintTargetSockets = adaptiveSlots[0].sockets;
        renderHintTargetHighlight(hintTargetSockets, 'cube');
        matchedSlots = adaptiveSlots;
        isMatch = true;
      }
    }

    if (isMatch) {
      availableSlots = matchedSlots;
      currentSlotIndex = 0;
      showGhostPreview(hintTargetSockets, hintTargetPiece.colorHex, 'cube', true);
      
      if (!hintWasAlreadyMatched) {
        audio.playPick();
        triggerHaptic('light');
        hintWasAlreadyMatched = true;
      }

      const alignBtn = document.getElementById('btn-hint-align');
      if (alignBtn) alignBtn.classList.add('hidden');
      if (placeBtn) {
        placeBtn.textContent = '✓ Place Piece';
        placeBtn.classList.remove('lift-warning-btn');
        placeBtn.classList.add('hint-pulse-btn');
        placeBtn.disabled = false;
        placeBtn.style.opacity = '1';
      }
      updateSlotStepperUI(matchedSlots.length, 'hint-matched');
      if (currentPuzzle === 'tutorial') {
        updateTutorialGuide();
      } else {
        updateGuideText(`✨ <strong style="color:#4ecdc4;">Aligned!</strong> <strong>${hintTargetPiece.name}</strong> fits — tap <strong>✓ Place Piece</strong>!`);
      }
      return true;
    } else {
      hintWasAlreadyMatched = false;
      availableSlots = [];
      clearGhostPreview();

      const alignBtn = document.getElementById('btn-hint-align');
      if (alignBtn) alignBtn.classList.remove('hidden');

      if (placeBtn) {
        placeBtn.textContent = 'Rotate to Match Outline';
        placeBtn.classList.remove('hint-pulse-btn');
        placeBtn.classList.remove('lift-warning-btn');
        placeBtn.disabled = true;
        placeBtn.style.opacity = '0.55';
      }
      updateSlotStepperUI(0, 'hint-align');
      if (currentPuzzle === 'tutorial') {
        updateTutorialGuide();
      } else {
        updateGuideText(`💡 <strong style="color:#4ecdc4;">Hint:</strong> Rotate to match cyan outline or tap <strong>💡 Align</strong>!`);
      }
      return false;
    }
  } else {
    // Spheres
    availableSlots = [{ sockets: hintTargetSockets }];
    currentSlotIndex = 0;
    showGhostPreview(hintTargetSockets, hintTargetPiece.colorHex, hintTargetPiece.type, true);
    
    if (!hintWasAlreadyMatched) {
      audio.playPick();
      triggerHaptic('light');
      hintWasAlreadyMatched = true;
    }

    if (placeBtn) {
      placeBtn.textContent = '✓ Place Piece';
      placeBtn.classList.remove('lift-warning-btn');
      placeBtn.classList.add('hint-pulse-btn');
      placeBtn.disabled = false;
      placeBtn.style.opacity = '1';
    }
    updateSlotStepperUI(1, 'hint-matched');
    updateGuideText(`✨ <strong style="color:#00f0ff;">Hint:</strong> Sockets glowing cyan — tap <strong>✓ Place Piece</strong>!`);
    return true;
  }
}

// ------------------------------------------------------------------------------
// TRUE BLOCKER IDENTIFICATION ENGINE
// Identifies which placed piece is in a WRONG spot, protecting pieces in GOOD spots!
// ------------------------------------------------------------------------------
function findTrueBlockerPiece() {
  const meta = PUZZLE_METADATA[currentPuzzle];
  const canon = ALL_CANONICAL_SOLUTIONS[currentPuzzle];
  const placed = activePieces.filter(p => p.isPlaced);
  if (placed.length === 0) return null;

  const unplaced = activePieces.filter(p => !p.isPlaced);

  // ----------------------------------------------------------------------------
  // SOMA CUBE TRUE BLOCKER ENGINE
  // Tests exact piece removals using the 240-solution solver!
  // ----------------------------------------------------------------------------
  if (currentPuzzle === 'cube') {
    const placedData = placed.map(p => ({
      piece: p,
      id: String(p.id),
      coords: p.placedSockets.map(sk => [sk.i, sk.j, sk.k])
    }));
    const unplacedPids = unplaced.map(p => String(p.id));

    // Level 1: Test single piece removals (restores solvability immediately!)
    const singleFixes = [];
    for (let item of placedData) {
      const kept = placedData.filter(d => d.id !== item.id);
      const testUnplaced = unplacedPids.concat([item.id]);
      if (solveSomaFast(kept, testUnplaced) !== null) {
        singleFixes.push(item.piece);
      }
    }

    if (singleFixes.length > 0) {
      const rev = placedPiecesHistory.slice().reverse();
      const blocker = rev.find(p => singleFixes.includes(p)) || singleFixes[singleFixes.length - 1];
      return blocker;
    }

    // Level 2: Test pair removals (when user put 2 pieces in wrong spots!)
    const badPidsInPairs = new Set();
    for (let i = 0; i < placedData.length; i++) {
      for (let j = i + 1; j < placedData.length; j++) {
        const a = placedData[i], b = placedData[j];
        const kept = placedData.filter(d => d.id !== a.id && d.id !== b.id);
        const testUnplaced = unplacedPids.concat([a.id, b.id]);
        if (solveSomaFast(kept, testUnplaced) !== null) {
          badPidsInPairs.add(a.id);
          badPidsInPairs.add(b.id);
        }
      }
    }

    if (badPidsInPairs.size > 0) {
      const rev = placedPiecesHistory.slice().reverse();
      const blocker = rev.find(p => badPidsInPairs.has(String(p.id))) || placed.find(p => badPidsInPairs.has(String(p.id)));
      if (blocker) return blocker;
    }

    // Level 3: Check dead pockets in case 3+ pieces are wrong
    const minPieceSize = Math.min(...unplaced.map(p => p.count || (p.cubes ? p.cubes.length : 4)));
    const deadBorderers = findPiecesBorderingDeadPockets(placed, minPieceSize);
    if (deadBorderers.length > 0) {
      const rev = placedPiecesHistory.slice().reverse();
      const blocker = rev.find(p => deadBorderers.includes(p)) || deadBorderers[deadBorderers.length - 1];
      return blocker;
    }

    // Fallback: most recently placed piece
    return placedPiecesHistory.length > 0
      ? placedPiecesHistory[placedPiecesHistory.length - 1]
      : placed[placed.length - 1];
  }

  // ----------------------------------------------------------------------------
  // GRID / CUBE PUZZLES ROTATIONAL SYMMETRY BLOCKER ENGINE
  // ----------------------------------------------------------------------------
  if ((meta.type === 'cube' || meta.type === 'grid') && meta.gridSize && canon) {
    const gX = meta.gridSize[0];
    const gY = meta.gridSize[1];
    const gZ = meta.gridSize[2];
    const cx = (gX - 1) / 2.0;
    const cy = (gY - 1) / 2.0;
    const cz = (gZ - 1) / 2.0;

    let bestGood = [];
    let bestBad = [];
    let maxGoodCount = -1;

    for (let { p, s } of GRID_ROTATION_MATRICES) {
      const variantSlots = {};
      let isVariantValid = true;

      for (let pieceId in canon) {
        const coords = canon[pieceId];
        const rotSockets = [];
        for (let c of coords) {
          const rx = c[0] - cx;
          const ry = c[1] - cy;
          const rz = c[2] - cz;
          const vec = [rx, ry, rz];
          const nx = Math.round(vec[p[0]] * s[0] + cx);
          const ny = Math.round(vec[p[1]] * s[1] + cy);
          const nz = Math.round(vec[p[2]] * s[2] + cz);
          const sock = activeSockets.find(sk => sk.i === nx && sk.j === ny && sk.k === nz);
          if (!sock) {
            isVariantValid = false;
            break;
          }
          rotSockets.push(sock);
        }
        if (!isVariantValid) break;
        variantSlots[pieceId] = rotSockets;
      }

      if (!isVariantValid) continue;

      const goodPieces = [];
      const badPieces = [];

      for (let pl of placed) {
        const expected = variantSlots[String(pl.id)];
        if (expected && expected.length === pl.placedSockets.length) {
          const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
          if (expected.every(sk => plSockIds.has(sk.id))) {
            goodPieces.push(pl);
            continue;
          }
        }
        badPieces.push(pl);
      }

      if (goodPieces.length > maxGoodCount) {
        maxGoodCount = goodPieces.length;
        bestGood = goodPieces;
        bestBad = badPieces;
      }
    }

    if (bestBad.length > 0) {
      // Check dead pockets among bad pieces first
      const minPieceSize = Math.min(...unplaced.map(p => p.count || (p.cubes ? p.cubes.length : 4)));
      const deadBorderers = findPiecesBorderingDeadPockets(bestBad, minPieceSize);
      if (deadBorderers.length > 0) {
        const rev = placedPiecesHistory.slice().reverse();
        const blocker = rev.find(p => deadBorderers.includes(p)) || deadBorderers[deadBorderers.length - 1];
        return blocker;
      }

      const revHistory = placedPiecesHistory.slice().reverse();
      const blocker = revHistory.find(p => bestBad.includes(p)) || bestBad[bestBad.length - 1];
      return blocker;
    }
  }

  // ----------------------------------------------------------------------------
  // SPHERE PUZZLES BLOCKER ENGINE (SQUARE PYRAMID & TETRAHEDRON)
  // ----------------------------------------------------------------------------
  if (meta.type === 'square_pyramid' && canon) {
    let bestGood = [];
    let bestBad = [];
    let maxGoodCount = -1;

    for (let rot = 0; rot < 4; rot++) {
      const variantSlots = {};
      let isVariantValid = true;

      for (let pieceId in canon) {
        const coords = canon[pieceId];
        const rotSockets = [];
        for (let [L, i, j] of coords) {
          const side = 3 - L;
          let ri = i, rj = j;
          for (let r = 0; r < rot; r++) {
            const nextI = rj;
            const nextJ = (side - 1) - ri;
            ri = nextI;
            rj = nextJ;
          }
          const sock = activeSockets.find(sk => sk.L === L && sk.i === ri && sk.j === rj);
          if (!sock) {
            isVariantValid = false;
            break;
          }
          rotSockets.push(sock);
        }
        if (!isVariantValid) break;
        variantSlots[pieceId] = rotSockets;
      }

      if (!isVariantValid) continue;

      const goodPieces = [];
      const badPieces = [];
      for (let pl of placed) {
        const expected = variantSlots[String(pl.id)];
        if (expected && expected.length === pl.placedSockets.length) {
          const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
          if (expected.every(sk => plSockIds.has(sk.id))) {
            goodPieces.push(pl);
            continue;
          }
        }
        badPieces.push(pl);
      }

      if (goodPieces.length > maxGoodCount) {
        maxGoodCount = goodPieces.length;
        bestGood = goodPieces;
        bestBad = badPieces;
      }
    }

    if (bestBad.length > 0) {
      const revHistory = placedPiecesHistory.slice().reverse();
      const blocker = revHistory.find(p => bestBad.includes(p)) || bestBad[bestBad.length - 1];
      return blocker;
    }
  }

  // Fallback for pyramid and any other types
  if (canon) {
    const goodPieces = [];
    const badPieces = [];
    for (let pl of placed) {
      const expectedCoords = canon[String(pl.id)];
      if (expectedCoords && expectedCoords.length === pl.placedSockets.length) {
        const expectedSockets = expectedCoords.map(([L, i, j]) => activeSockets.find(sk => sk.L === L && sk.i === i && sk.j === j)).filter(Boolean);
        const plSockIds = new Set(pl.placedSockets.map(sk => sk.id));
        if (expectedSockets.length === plSockIds.size && expectedSockets.every(sk => plSockIds.has(sk.id))) {
          goodPieces.push(pl);
          continue;
        }
      }
      badPieces.push(pl);
    }
    if (badPieces.length > 0) {
      const revHistory = placedPiecesHistory.slice().reverse();
      const blocker = revHistory.find(p => badPieces.includes(p)) || badPieces[badPieces.length - 1];
      return blocker;
    }
  }

  return placedPiecesHistory.length > 0
    ? placedPiecesHistory[placedPiecesHistory.length - 1]
    : placed[placed.length - 1];
}

function provideHint() {
  cleanSnapCombo = 0;
  const unplaced = activePieces.filter(p => !p.isPlaced);
  if (unplaced.length === 0) {
    updateGuideText(`🎉 All pieces are already placed!`);
    return;
  }

  if (isHintActive && hintTargetPiece && selectedPiece === hintTargetPiece && hintTargetSockets) {
    renderHintTargetHighlight(hintTargetSockets, hintTargetPiece.type);
    const isAlreadyGood = checkHintOrientationMatch();
    if (isAlreadyGood) {
      updateGuideText(`✨ <strong style="color:#00f0ff;">Aligned!</strong> Tap <strong>✓ Place Piece</strong>!`);
    } else {
      updateGuideText(`💡 <strong style="color:#00f0ff;">Hint:</strong> Turn, Flip, or Roll <strong>${hintTargetPiece.name}</strong> to match the cyan outline!`);
    }
    audio.playPick();
    return;
  }

  const hintResult = findSolvablePlacementsForCurrentPuzzle(selectedPiece || null);

  if (!hintResult) {
    resetHintState();
    clearGhostPreview();
    audio.playWoodenThunk();

    const blocker = findTrueBlockerPiece();

    if (blocker) {
      blockedPieceToLift = blocker;
      const dock = document.getElementById('piece-dock');
      if (dock) dock.classList.remove('hidden');
      const wb = document.getElementById('workbench-dock');
      if (wb) wb.classList.add('hidden');
      const ub = document.querySelector('.utility-bar');
      if (ub) ub.classList.add('hidden');

      document.getElementById('piece-name').textContent = `Wrong Spot: ${blocker.name}`;
      document.getElementById('piece-color-dot').style.background = blocker.colorHex;

      const placeBtn = document.getElementById('btn-place');
      if (placeBtn) {
        placeBtn.textContent = `↩️ Lift ${blocker.name}`;
        placeBtn.disabled = false;
        placeBtn.classList.remove('hint-pulse-btn');
        placeBtn.classList.add('lift-warning-btn');
        placeBtn.style.opacity = '1';
      }

      updateSlotStepperUI(0, 'wrong-spot');

      // Visually highlight the blocker piece with a warm alert glow
      if (blocker.group) {
        blocker.group.children.forEach(mesh => {
          if (mesh.material && mesh.material.emissive) {
            mesh.material.emissive.setHex(0xff3b30);
            mesh.material.emissiveIntensity = 0.65;
          }
        });
      }

      updateGuideText(`⚠️ <strong>${blocker.name}</strong> is in the wrong spot! Tap <strong>↩️ Lift ${blocker.name}</strong> below or tap it on the board to clear the path!`);
    } else {
      updateGuideText(`⚠️ <strong>Board is Blocked!</strong> Tap an existing piece on the board to lift it!`);
    }
    return;
  }

  const { targetPiece, targetSockets } = hintResult;
  const isNewPiece = selectedPiece !== targetPiece;

  if (isNewPiece) {
    selectPiece(targetPiece);
  }

  isHintActive = true;
  hintTargetPiece = targetPiece;
  hintTargetSockets = targetSockets;
  hintWasAlreadyMatched = false;

  renderHintTargetHighlight(targetSockets, targetPiece.type);

  const guideBanner = document.getElementById('guide-banner');
  if (guideBanner) {
    guideBanner.classList.add('hint-active-banner');
  }
  const btnHint = document.getElementById('btn-hint');
  if (btnHint) {
    btnHint.classList.add('active');
  }

  if (currentPuzzle !== 'tutorial' && currentPuzzle !== 'tutorial_2') {
    currentPuzzleHintsUsed++;
  }
  checkHintOrientationMatch();
  audio.playPick();
}

// ==============================================================================
// 10. PREVIEW, PLACEMENT & REMOVAL
// ==============================================================================
function selectSlotIndex(targetIdx) {
  if (availableSlots.length === 0) return;
  const clamped = ((targetIdx % availableSlots.length) + availableSlots.length) % availableSlots.length;
  if (clamped === currentSlotIndex) return;

  currentSlotIndex = clamped;
  audio.playPick();
  triggerHaptic('light');
  showCurrentSlotPreview();

  const placeBtn = document.getElementById('btn-place');
  if (placeBtn && !isHintActive) {
    placeBtn.textContent = '✓ Place';
    placeBtn.disabled = false;
  }

  if (isHintActive) {
    checkHintOrientationMatch();
  }
}

function cycleSlot(delta) {
  if (selectedPiece && selectedPiece.type === 'pyramid') {
    if (availableSlots.length === 0) {
      hasUserRotated = true;
      findPyramidSlots();
    }
  } else if (selectedPiece && selectedPiece.type === 'square_pyramid') {
    if (availableSlots.length === 0) {
      hasUserRotated = true;
      findSquarePyramidSlots();
    }
  }

  if (availableSlots.length === 0) return;

  currentSlotIndex = (currentSlotIndex + delta + availableSlots.length) % availableSlots.length;
  audio.playPick();
  triggerHaptic('light');
  showCurrentSlotPreview();

  const placeBtn = document.getElementById('btn-place');
  if (placeBtn && !isHintActive) {
    placeBtn.textContent = '✓ Place';
    placeBtn.disabled = false;
  }

  if (isHintActive) {
    checkHintOrientationMatch();
  }
}

function showCurrentSlotPreview() {
  if (availableSlots.length === 0 || !selectedPiece) return;

  const slot = availableSlots[currentSlotIndex];
  updateSlotStepperUI(availableSlots.length);

  showGhostPreview(slot.sockets, selectedPiece.colorHex, selectedPiece.type, isHintActive);

  if (!isHintActive) {
    if (availableSlots.length > 1) {
      updateGuideText(`Spot <strong>${currentSlotIndex + 1} of ${availableSlots.length}</strong> — tap <strong>◀ Prev / Next ▶</strong> to move it, or <strong>✓ Place</strong>.`);
    } else {
      updateGuideText(`<strong>1 matching spot</strong> ready — tap <strong>✓ Place</strong> to lock it in, or rotate for more angles.`);
    }
  }
}

function showGhostPreview(targetSockets, colorHex, type, isHint = false) {
  clearGhostPreview();
  if (!targetSockets || targetSockets.length === 0) return;

  const isSphere = (type === 'pyramid' || type === 'square_pyramid');
  const isRounded = (currentPuzzle === 'heart_burr' || currentPuzzle === 'celestial_sphere');
  const cream = isCreamTheme();
  const baseColor = new THREE.Color(
    isHint
      ? (cream ? 0x005f73 : 0x4ecdc4)
      : (cream ? 0x1e56a0 : 0x3b82f6)
  );

  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    transparent: true,
    opacity: isHint ? 0.82 : (cream ? 0.76 : 0.72),
    roughness: cream ? 0.32 : 0.22,
    metalness: 0.08,
    emissive: isHint
      ? new THREE.Color(cream ? 0x00414f : 0x4ecdc4)
      : new THREE.Color(cream ? 0x0f2d5c : 0x1d4ed8),
    emissiveIntensity: isHint ? (cream ? 0.42 : 0.65) : (cream ? 0.35 : 0.45),
    depthWrite: false
  });

  let geo;
  if (isSphere) {
    geo = new THREE.SphereGeometry(R_SPHERE, 32, 32);
  } else {
    if (isRounded && !cachedRoundedCubeGeo) cachedRoundedCubeGeo = createRoundedCubeGeometry(CUBE_SIZE, 0.20, 6);
    if (!isRounded && !cachedSharedCubeGeo) cachedSharedCubeGeo = createRoundedCubeGeometry(0.975, 0.09, 3);
    geo = isRounded ? cachedRoundedCubeGeo : cachedSharedCubeGeo;
  }

  const accentGeo = isSphere
    ? new THREE.RingGeometry(R_SPHERE * 0.95, R_SPHERE * 1.04, 32)
    : new THREE.EdgesGeometry(new THREE.BoxGeometry(0.985, 0.985, 0.985));
  if (isSphere) accentGeo.rotateX(Math.PI / 2);

  const normalEdge = cream ? 0x0d2147 : 0x93c5fd;
  const normalSphere = cream ? 0x0d2147 : 0x93c5fd;
  const hintEdge = cream ? 0x005f73 : 0x00e5ff;

  const accentMat = isSphere
    ? new THREE.MeshBasicMaterial({
        color: isHint ? hintEdge : normalSphere,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHint ? 0.95 : (cream ? 0.92 : 0.85)
      })
    : new THREE.LineBasicMaterial({
        color: isHint ? hintEdge : normalEdge,
        transparent: true,
        opacity: isHint ? 0.98 : (cream ? 0.95 : 0.62)
      });

  targetSockets.forEach(s => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(s.pos);
    mesh.userData = { baseEmissive: isHint ? 0.65 : 0.32, isHint };

    const accent = isSphere
      ? new THREE.Mesh(accentGeo, accentMat)
      : new THREE.LineSegments(accentGeo, accentMat);
    mesh.add(accent);

    ghostGroup.add(mesh);
  });
}

function clearGhostPreview() {
  while (ghostGroup.children.length > 0) {
    ghostGroup.remove(ghostGroup.children[0]);
  }
}

function placeCurrentPiece() {
  clearAutoSnapTimeout();
  if (blockedPieceToLift) {
    const toLift = blockedPieceToLift;
    blockedPieceToLift = null;
    unplacePiece(toLift);
    setTimeout(provideHint, 120);
    return;
  }

  if (!selectedPiece) {
    audio.playPick();
    return;
  }

  if (isHintActive && hintTargetSockets) {
    if (selectedPiece.type === 'cube') {
      const targetCoords = hintTargetSockets.map(s => [s.i, s.j, s.k]);
      const targetNorm = normalizeCubesCoords(targetCoords);
      const pieceNorm = normalizeCubesCoords(selectedPiece.currentCubes);
      if (!areCubeCoordsEqual(targetNorm, pieceNorm)) {
        audio.playPick();
        updateGuideText(`⚠️ Turn, Flip, or Roll <strong>${selectedPiece.name}</strong> to match the cyan outline first!`);
        return;
      }
    }
  }

  let targetSockets = null;
  if (isHintActive && hintTargetSockets && hintTargetSockets.length > 0) {
    targetSockets = hintTargetSockets;
  } else if (availableSlots.length > 0 && availableSlots[currentSlotIndex]) {
    targetSockets = availableSlots[currentSlotIndex].sockets;
  }

  if (!targetSockets || targetSockets.length === 0) {
    audio.playPick();
    return;
  }

  const piece = selectedPiece;
  const wasHintedPlacement = isHintActive;
  cleanSnapCombo = wasHintedPlacement ? 0 : (cleanSnapCombo + 1);

  if (piece.type === 'cube') {
    const targetCoords = targetSockets.map(s => [s.i, s.j, s.k]);
    piece.currentCubes = normalizeCubesCoords(targetCoords);
    normalizeCubes(piece.currentCubes);
  }

  targetSockets.forEach(s => s.occupiedBy = piece.id);
  piece.isPlaced = true;
  piece.placedSockets = targetSockets;
  placedPiecesHistory.push(piece);

  // Smooth weighted descent + 90ms micro-squash rebound
  const startY = piece.group.position.y;
  const dropDuration = 240;
  const settleDuration = 90;
  const animStart = performance.now();

  piece.group.visible = true;
  piece.group.children.forEach((mesh, idx) => {
    mesh.position.copy(targetSockets[idx].pos);
  });
  piece.group.position.set(0, startY, 0);
  piece.group.scale.set(1, 1, 1);

  let impactFired = false;
  function animateDescent(now) {
    if (!piece.isPlaced || !piece.group) return;
    const elapsed = now - animStart;

    if (elapsed < dropDuration) {
      const progress = elapsed / dropDuration;
      const ease = 1 - Math.pow(1 - progress, 3);
      piece.group.position.y = startY * (1 - ease);
      requestAnimationFrame(animateDescent);
      return;
    }

    if (!impactFired) {
      impactFired = true;
      piece.group.position.y = 0;
      audio.playWoodenThunk();
      triggerHaptic('heavy');
      spawnSnapParticles(targetSockets, piece.colorHex);
      if (cleanSnapCombo >= 2 && !isCompleted) {
        showToast(cleanSnapCombo >= 4 ? `🔥 ${cleanSnapCombo}x Master Snap!` : `✨ ${cleanSnapCombo}x Clean Snap!`);
      }
      // Smooth exponential golden seam flash (decayed in animate())
      piece.group.userData.flashIntensity = 0.55;
      piece.group.children.forEach(mesh => {
        if (mesh.material && mesh.material.emissive) {
          mesh.material.emissive.setHex(0xe0a458);
          mesh.material.emissiveIntensity = 0.55;
        }
      });
      checkVictoryCondition();
    }

    const settleProgress = Math.min(1.0, (elapsed - dropDuration) / settleDuration);
    if (settleProgress < 1.0) {
      const squash = Math.sin(settleProgress * Math.PI);
      piece.group.scale.set(1 + 0.025 * squash, 1 - 0.04 * squash, 1 + 0.025 * squash);
      requestAnimationFrame(animateDescent);
    } else if (piece.group) {
      piece.group.scale.set(1, 1, 1);
    }
  }
  requestAnimationFrame(animateDescent);

  resetHintState();
  clearGhostPreview();
  unselectPiece();
  updateStats();
  savePuzzleProgress(currentPuzzle);
}

function unplacePiece(piece) {
  if (!piece.isPlaced) return;

  placedPiecesHistory = placedPiecesHistory.filter(p => p !== piece);
  blockedPieceToLift = null;

  if (piece.group) {
    piece.group.scale.set(1, 1, 1);
    piece.group.userData.flashIntensity = 0;
    piece.group.children.forEach(mesh => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0x000000);
        mesh.material.emissiveIntensity = 0.0;
      }
    });
  }

  piece.placedSockets.forEach(s => s.occupiedBy = null);
  piece.placedSockets = [];
  piece.isPlaced = false;
  piece.group.visible = false;

  audio.playPick();
  updateStats();
  renderPieceSelectorTray();

  if (selectedPiece === piece) {
    unselectPiece();
  } else if (selectedPiece) {
    updateAvailableSlotsForPiece();
  }

  if (currentPuzzle === 'tutorial' || currentPuzzle === 'tutorial_2') {
    if (currentPuzzle === 'tutorial_2' && window._tut2) {
      window._tut2.pulledOut = true;
    }
    updateTutorialGuide();
  } else {
    updateGuideText(`Removed ${piece.name}. Tap a piece to place again.`);
  }
  savePuzzleProgress(currentPuzzle);
}

function clearBoard() {
  isCompleted = false;
  activePieces.forEach(p => {
    if (p.isPlaced) {
      p.placedSockets.forEach(s => s.occupiedBy = null);
      p.placedSockets = [];
      p.isPlaced = false;
      p.group.visible = false;
    }
  });
  activeSockets.forEach(s => s.occupiedBy = null);
  placedPiecesHistory = [];
  blockedPieceToLift = null;
  resetPuzzleTimer();
  currentPuzzleHintsUsed = 0;
  cleanSnapCombo = 0;
  if (currentPuzzle === 'tutorial_2') {
    window._tut2 = { viewedHelp: false, usedHint: false, pulledOut: false, closedPiece: false };
  }
  unselectPiece();
  updateStats();
  renderPieceSelectorTray();

  clearPuzzleProgress(currentPuzzle);

  const piecesView = document.getElementById('workbench-pieces-view');
  if (piecesView) piecesView.style.display = 'block';

  const congratsView = document.getElementById('workbench-congrats-view');
  if (congratsView) congratsView.classList.add('hidden');

  const guide = document.getElementById('guide-banner');
  if (guide) guide.style.display = 'block';

  const statVal = document.getElementById('placed-spheres');
  if (statVal) statVal.style.color = '#f8f9fa';

  if (currentPuzzle === 'tutorial' || currentPuzzle === 'tutorial_2') {
    updateTutorialGuide();
  }

  audio.playPick();
}

function undoLastMove() {
  if (!placedPiecesHistory || placedPiecesHistory.length === 0) {
    showToast('Nothing to undo yet');
    return;
  }
  cleanSnapCombo = 0;
  const lastPiece = placedPiecesHistory[placedPiecesHistory.length - 1];
  if (lastPiece && lastPiece.isPlaced) {
    unplacePiece(lastPiece);
    triggerHaptic('light');
    showToast(`↩️ Undid ${lastPiece.name}`);
  }
}

function updateStats() {
  const meta = PUZZLE_METADATA[currentPuzzle];
  const totalUnits = meta ? meta.totalUnits : activeSockets.length;
  const totalPieces = meta ? meta.totalPieces : activePieces.length;

  const placedUnits = activeSockets.filter(s => s.occupiedBy !== null).length;
  const placedPiecesCount = activePieces.filter(p => p.isPlaced).length;

  const statUnits = document.getElementById('placed-spheres');
  if (statUnits) statUnits.textContent = `${placedUnits} / ${totalUnits}`;

  const statPieces = document.getElementById('placed-pieces');
  if (statPieces) statPieces.textContent = `${placedPiecesCount} / ${totalPieces}`;

  const btnUndo = document.getElementById('btn-undo');
  if (btnUndo) {
    btnUndo.disabled = !(placedPiecesHistory && placedPiecesHistory.length > 0);
  }

  const paceEl = document.getElementById('live-stars-pace');
  if (paceEl) {
    const paceStars = currentPuzzleHintsUsed === 0 ? 3 : (currentPuzzleHintsUsed === 1 ? 2 : 1);
    paceEl.textContent = '⭐'.repeat(paceStars) + '☆'.repeat(3 - paceStars);
  }

  const topDailyLabel = document.getElementById('top-daily-label');
  const todayKey = typeof window.getTodayDateKey === 'function' ? window.getTodayDateKey() : '';
  const { streak, lastDate } = getDailyStreakData();
  const isDailySolvedToday = Boolean(todayKey && lastDate === todayKey);

  const dailyDot = document.getElementById('daily-unread-dot');
  if (dailyDot) {
    dailyDot.classList.toggle('hidden', isDailySolvedToday);
  }

  if (topDailyLabel) {
    if (isDailySolvedToday) {
      topDailyLabel.textContent = 'Daily ✓';
    } else if (streak > 0) {
      topDailyLabel.textContent = `Daily (${streak})`;
    } else {
      topDailyLabel.textContent = 'Daily';
    }
  }
}

function updateGuideText(html) {
  const el = document.getElementById('guide-text');
  if (el) el.innerHTML = html;
}

function clearTutorialSpotlights() {
  document.querySelectorAll('.tutorial-spotlight').forEach(el => {
    el.classList.remove('tutorial-spotlight');
  });
}

function getNextTutorialRotationMove(piece, targetSockets) {
  if (!piece || piece.type !== 'cube' || !piece.currentCubes || !targetSockets || targetSockets.length === 0) {
    return null;
  }
  const targetNorm = normalizeCubesCoords(targetSockets.map(s => [s.i, s.j, s.k]));
  const startNorm = normalizeCubesCoords(piece.currentCubes);
  if (areCubeCoordsEqual(startNorm, targetNorm)) return null;

  const keyOf = (arr) => arr.map(c => c.join(',')).join('|');
  const moves = [
    { axis: 'Y', btnId: 'btn-rotate-y', label: '⟳ Turn', fn: ([x, y, z]) => [z, y, -x] },
    { axis: 'X', btnId: 'btn-rotate-x', label: '⤹ Flip', fn: ([x, y, z]) => [x, -z, y] },
    { axis: 'Z', btnId: 'btn-rotate-z', label: '⤸ Roll', fn: ([x, y, z]) => [-y, x, z] }
  ];

  const queue = [{ cubes: startNorm, firstMove: null }];
  const visited = new Set([keyOf(startNorm)]);
  const targetKey = keyOf(targetNorm);

  while (queue.length > 0) {
    const { cubes, firstMove } = queue.shift();
    for (const m of moves) {
      const next = normalizeCubesCoords(cubes.map(m.fn));
      const k = keyOf(next);
      const chosenFirst = firstMove || m;
      if (k === targetKey) {
        return chosenFirst;
      }
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ cubes: next, firstMove: chosenFirst });
      }
    }
  }
  return moves[0];
}

function updateTutorialGuide() {
  clearTutorialSpotlights();
  if (currentPuzzle !== 'tutorial' && currentPuzzle !== 'tutorial_2') return;
  const guideBanner = document.getElementById('guide-banner');
  if (guideBanner && guideBanner.style.display === 'none') {
    guideBanner.style.display = 'block';
  }

  const placedCount = activePieces.filter(p => p.isPlaced).length;
  if (isCompleted) {
    const nextBtn = document.getElementById('btn-next-puzzle');
    if (nextBtn) nextBtn.classList.add('tutorial-spotlight');
    const msg = currentPuzzle === 'tutorial'
      ? `🎉 <strong>Tutorial 1 Complete!</strong> Tap the glowing <strong>Next Puzzle ➔</strong> button below for Tutorial 2 (Hints &amp; Removing Pieces)!`
      : `🎉 <strong>All Tutorials Complete!</strong> You know every control—tap <strong>Next Puzzle ➔</strong> to begin the collection!`;
    updateGuideText(msg);
    return;
  }

  // Tutorial 2: Gentle contextual nudges (no forced multi-step UI gate)
  if (currentPuzzle === 'tutorial_2') {
    const placeBtn = document.getElementById('btn-place');
    const isMatch = placeBtn && !placeBtn.disabled && (placeBtn.textContent === '✓ Place Piece' || placeBtn.textContent === '✓ Place');

    if (!selectedPiece) {
      if (placedCount === 0) {
        const nextUnplaced = activePieces.find(p => !p.isPlaced);
        if (nextUnplaced) {
          const chip = document.querySelector(`.piece-chip[data-id="${nextUnplaced.id}"]`);
          if (chip) chip.classList.add('tutorial-spotlight');
        }
        updateGuideText(`🪵 Tap any piece below to begin building the <strong>4-Piece Tower</strong>!`);
      } else if (placedCount >= 1 && window._tut2 && !window._tut2.pulledOut) {
        updateGuideText(`🔧 Tip: Placed a piece in the wrong spot? Tap it directly on the <strong>3D board</strong> to lift it out.`);
      } else {
        updateGuideText(`🪵 Keep going! Tap a piece below or tap <strong>💡 Hint</strong> anytime for a free blueprint.`);
      }
      return;
    }

    if (isMatch) {
      if (placeBtn) placeBtn.classList.add('tutorial-spotlight');
      updateGuideText(`✨ <strong style="color:#4ecdc4;">Ready!</strong> Tap <strong>✓ Place</strong> (or tap the glowing preview) to lock it in!`);
    } else {
      updateGuideText(`🔄 Twist with <strong>Turn</strong>, <strong>Flip</strong>, or <strong>Roll</strong> to fit into the tower!`);
    }
    return;
  }

  const placeBtn = document.getElementById('btn-place');
  const isMatch = placeBtn && !placeBtn.disabled && placeBtn.textContent === '✓ Place Piece';

  if (!selectedPiece) {
    const targetPieceId = placedCount === 0 ? '1' : '2';
    const trayChip = document.querySelector(`.piece-chip[data-id="${targetPieceId}"]`);
    if (trayChip) trayChip.classList.add('tutorial-spotlight');

    if (placedCount === 0) {
      updateGuideText(`👆 <strong style="color:#ffd166;">Step 1 of 6:</strong> Tap the glowing <strong>Golden Teak</strong> piece in the tray below to pick it up!`);
    } else if (placedCount === 1) {
      updateGuideText(`👆 <strong style="color:#ffd166;">Step 4 of 6:</strong> Nice lock! Now tap the glowing <strong>Dark Walnut</strong> piece below (drag empty space anytime to spin the 3D view).`);
    } else {
      const nextBtn = document.getElementById('btn-next-puzzle');
      if (nextBtn) nextBtn.classList.add('tutorial-spotlight');
      updateGuideText(`🎉 <strong>Tutorial Complete!</strong> Tap <strong>Next Puzzle ➔</strong> to start the collection!`);
    }
  } else {
    if (isMatch) {
      if (placeBtn) placeBtn.classList.add('tutorial-spotlight');
      if (selectedPiece.id === '1') {
        updateGuideText(`✨ <strong style="color:#00f0ff;">Step 3 of 6:</strong> Cyan outline matched! Tap the glowing <strong>✓ Place Piece</strong> button (or tap the cyan shape) to lock it in!`);
      } else {
        updateGuideText(`✨ <strong style="color:#00f0ff;">Step 6 of 6:</strong> Perfect fit! Tap <strong>✓ Place Piece</strong> to complete your first 3D burr cube!`);
      }
    } else {
      const nextMove = getNextTutorialRotationMove(selectedPiece, hintTargetSockets);
      if (nextMove) {
        const rotBtn = document.getElementById(nextMove.btnId);
        if (rotBtn) rotBtn.classList.add('tutorial-spotlight');
        const stepNum = selectedPiece.id === '1' ? 'Step 2 of 6' : 'Step 5 of 6';
        updateGuideText(`🔄 <strong style="color:#00f0ff;">${stepNum}:</strong> Tap the glowing <strong>${nextMove.label}</strong> button below to match the cyan outline!`);
      } else {
        updateGuideText(`🔄 <strong style="color:#00f0ff;">Rotate:</strong> Use <strong>⟳ Turn</strong>, <strong>⤹ Flip</strong>, or <strong>⤸ Roll</strong> to match the cyan outline!`);
      }
    }
  }
}

function showVictoryUI(meta) {
  isCompleted = true;
  stopPuzzleTimer();

  const pieceDock = document.getElementById('piece-dock');
  if (pieceDock) pieceDock.classList.add('hidden');

  const workbench = document.getElementById('workbench-dock');
  if (workbench) workbench.classList.remove('hidden');

  const utilBar = document.querySelector('.utility-bar');
  if (utilBar) utilBar.classList.add('hidden');

  const piecesView = document.getElementById('workbench-pieces-view');
  if (piecesView) piecesView.style.display = 'none';

  const congratsView = document.getElementById('workbench-congrats-view');
  if (congratsView) congratsView.classList.remove('hidden');

  const titleEl = document.getElementById('congrats-title');
  const descEl = document.getElementById('congrats-desc');
  if (titleEl && meta) titleEl.textContent = meta.winTitle || `${meta.name} Complete!`;
  if (descEl && meta) descEl.textContent = meta.winDesc || `All ${meta.totalPieces} pieces (${meta.totalUnits} ${meta.unitLabel || 'Blocks'}) locked into place!`;

  const solved = getSolvedPuzzles();
  const allSolved = (typeof PUZZLE_ORDER !== 'undefined') && PUZZLE_ORDER.every(pid => solved.includes(pid));
  if (allSolved && descEl) {
    descEl.innerHTML = `🌟 <strong>Great Job and Stay tuned for more!</strong> All ${PUZZLE_ORDER.length} puzzles mastered.`;
  }

  const nextBtnEl = document.getElementById('btn-next-puzzle');
  if (nextBtnEl) {
    nextBtnEl.textContent = (typeof currentPuzzle === 'string' && currentPuzzle.startsWith('endless_'))
      ? '🎲 Next Endless ➔'
      : 'Next Puzzle ➔';
  }

  const totalUnits = meta ? meta.totalUnits : activeSockets.length;
  const statVal = document.getElementById('placed-spheres');
  if (statVal) {
    statVal.textContent = `${totalUnits} / ${totalUnits} (Solved!)`;
    statVal.style.color = '#e5a968';
  }

  const bestKey = 'burrcraft_best_' + currentPuzzle;
  const oldBest = localStorage.getItem(bestKey);
  const timeRecordEl = document.getElementById('congrats-time-record');
  if (timeRecordEl) {
    if (oldBest) {
      timeRecordEl.textContent = `⏱️ Solved • Best: ${formatSeconds(Number(oldBest))}`;
    } else {
      timeRecordEl.textContent = `⏱️ Solved in ${formatSeconds(elapsedSeconds)}`;
    }
  }

  const guide = document.getElementById('guide-banner');
  if (guide) guide.style.display = 'none';
}

function checkVictoryCondition() {
  if (isCompleted) return;
  const meta = PUZZLE_METADATA[currentPuzzle];
  const totalUnits = meta ? meta.totalUnits : activeSockets.length;
  const allPiecesPlaced = activePieces.every(p => p.isPlaced);
  const placedUnits = activeSockets.filter(s => s.occupiedBy !== null).length;

  if (allPiecesPlaced || placedUnits >= totalUnits) {
    isCompleted = true;
    hasCompletedPuzzleSinceLastAd = true;
    currentPuzzleFreeHintUsed = false;
    stopPuzzleTimer();
    audio.playVictory();
    triggerHaptic('success');
    launchVictoryConfetti();
    markPuzzleSolved(currentPuzzle);

    if (currentPuzzle === 'heart_burr') {
      unlockMelindaEgg('heart', '❤️ Valentine Heart Solved!');
    }
    if (currentPuzzle === 'tutorial') {
      try {
        if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.adMob) {
          window.webkit.messageHandlers.adMob.postMessage({ action: 'tutorialCompleted' });
        }
      } catch (e) {}
    }

    const starsEarned = currentPuzzleHintsUsed === 0 ? 3 : (currentPuzzleHintsUsed === 1 ? 2 : 1);
    savePuzzleStars(currentPuzzle, starsEarned);
    if (typeof currentPuzzle === 'string' && currentPuzzle.startsWith('daily_')) {
      recordDailyBurrSolved();
    }

    const starsEl = document.getElementById('congrats-stars');
    if (starsEl) {
      starsEl.textContent = '⭐'.repeat(starsEarned) + '☆'.repeat(3 - starsEarned);
    }
    const rankEl = document.getElementById('congrats-rank-pill');
    if (rankEl) {
      const streakNow = getDailyStreakData().streak;
      const streakTxt = streakNow > 0 ? ` • 🔥 ${streakNow}d` : '';
      rankEl.textContent = `${getCraftsmanRank()}${streakTxt} • Saved!`;
    }
    const xpProg = getCraftsmanProgress();
    const congratsXpFill = document.getElementById('congrats-xp-fill');
    const congratsXpLabel = document.getElementById('congrats-xp-label');
    if (congratsXpFill) congratsXpFill.style.width = `${xpProg.pct}%`;
    if (congratsXpLabel) congratsXpLabel.textContent = xpProg.label;

    // Save and display personal best time
    const bestKey = 'burrcraft_best_' + currentPuzzle;
    const oldBest = localStorage.getItem(bestKey);
    let timeMsg = `⏱️ Solved in ${formatSeconds(elapsedSeconds)}`;
    if (!oldBest || elapsedSeconds < Number(oldBest)) {
      localStorage.setItem(bestKey, elapsedSeconds);
      timeMsg = `🏆 New Best Time: ${formatSeconds(elapsedSeconds)}!`;
    } else {
      timeMsg += ` • Best: ${formatSeconds(Number(oldBest))}`;
    }

    showVictoryUI(meta);

    const timeRecordEl = document.getElementById('congrats-time-record');
    if (timeRecordEl) {
      timeRecordEl.textContent = timeMsg;
    }

    savePuzzleProgress(currentPuzzle);
    checkAllPuzzlesCompleted();
  }
}

// ==============================================================================
// 10B. 3D JOINERY INSPECTOR (EXPLODED ASSEMBLY VIEW)
// ==============================================================================
let isInspectorActive = false;
let isAutoExploding = false;
let autoExplodeTimer = 0;
let explodeDisplacements = [];
let lastExplodeFactor = 0;

function calculateExplosionVectors() {
  explodeDisplacements = [];
  if (!activePieces || activePieces.length === 0) return;

  const puzzleCenter = targetCenter.clone();
  const defaultDirs = [
    new THREE.Vector3(1, 0.4, 0.4).normalize(),
    new THREE.Vector3(-1, 0.4, -0.4).normalize(),
    new THREE.Vector3(0.4, 1, -0.4).normalize(),
    new THREE.Vector3(-0.4, -1, 0.4).normalize(),
    new THREE.Vector3(0.4, -0.4, 1).normalize(),
    new THREE.Vector3(-0.4, 0.4, -1).normalize()
  ];

  const dirs = [];
  activePieces.forEach((p, idx) => {
    if (!p.placedSockets || p.placedSockets.length === 0) return;

    const center = new THREE.Vector3();
    p.placedSockets.forEach(s => center.add(s.pos));
    center.divideScalar(p.placedSockets.length);

    let dir = center.clone().sub(puzzleCenter);
    if (dir.length() < 0.1) {
      dir.copy(defaultDirs[idx % defaultDirs.length]);
    } else {
      dir.normalize();
    }
    // Keep pieces from diving straight down into the base area
    if (dir.y < -0.2) dir.y = -0.2;
    dir.normalize();
    dirs.push({ piece: p, dir, idx });
  });

  // Separate any two pieces whose explosion vectors are too close so they never overlap
  for (let i = 0; i < dirs.length; i++) {
    for (let j = i + 1; j < dirs.length; j++) {
      if (dirs[i].dir.dot(dirs[j].dir) > 0.85) {
        const ortho = new THREE.Vector3(
          (j % 2 === 0 ? 1 : -1) * 0.45,
          0.35,
          (i % 2 === 0 ? -1 : 1) * 0.45
        );
        dirs[j].dir.add(ortho).normalize();
      }
    }
  }

  dirs.forEach(({ piece, dir }, order) => {
    explodeDisplacements.push({
      piece,
      normal: dir,
      maxDistance: 2.85 + (order % 2) * 0.35
    });
  });
}

function setExplosionFactor(factor) {
  const f = Math.max(0, Math.min(1, factor));

  // Audio & haptic feedback when slamming shut
  if (lastExplodeFactor > 0.05 && f <= 0.02) {
    audio.playWoodenThunk();
    triggerHaptic('heavy');
  } else if (Math.abs(f - lastExplodeFactor) > 0.12) {
    triggerHaptic('light');
  }
  lastExplodeFactor = f;

  explodeDisplacements.forEach(item => {
    if (item.piece && item.piece.group) {
      const offset = item.normal.clone().multiplyScalar(f * item.maxDistance);
      item.piece.group.position.copy(offset);
    }
  });
}

function autoSolveCurrentPuzzle() {
  clearBoard();
  if (typeof activePieces !== 'undefined' && activePieces) {
    activePieces.forEach(p => {
      const socks = getCanonicalSocketsForPiece(p);
      if (socks && socks.length > 0 && socks.every(Boolean)) {
        applyPiecePlacement(p, socks);
      }
    });
  }
  selectedPiece = null;
  updateStats();
  checkVictoryCondition();
}
window.autoSolveCurrentPuzzle = autoSolveCurrentPuzzle;

function openJoineryInspector() {
  if (!isCompleted) return;
  isInspectorActive = true;
  isAutoExploding = false;
  autoExplodeTimer = 0;
  lastExplodeFactor = 0;

  const isPortrait = window.innerHeight > window.innerWidth;
  spherical.radius = Math.max(spherical.radius, isPortrait ? 20.5 : 16.0);
  updateCameraPosition();

  calculateExplosionVectors();

  const pieceDock = document.getElementById('piece-dock');
  if (pieceDock) pieceDock.classList.add('hidden');

  const piecesView = document.getElementById('workbench-pieces-view');
  if (piecesView) piecesView.style.display = 'none';

  const workbench = document.getElementById('workbench-dock');
  if (workbench) workbench.classList.remove('hidden');

  const utilBar = document.querySelector('.utility-bar');
  if (utilBar) utilBar.classList.add('hidden');

  const congrats = document.getElementById('workbench-congrats-view');
  if (congrats) congrats.classList.add('hidden');

  const insp = document.getElementById('workbench-inspector-view');
  if (insp) insp.classList.remove('hidden');

  if (trayGroup) trayGroup.visible = false;
  if (targetOutlineGroup) targetOutlineGroup.visible = false;
  if (studioPlinthGroup) studioPlinthGroup.visible = false;

  // Build dashed assembly guide lines from centroid to exploded positions
  if (inspectorGuideGroup) {
    while (inspectorGuideGroup.children.length > 0) inspectorGuideGroup.remove(inspectorGuideGroup.children[0]);
    const guideMat = new THREE.LineDashedMaterial({
      color: 0xe0a458,
      dashSize: 0.18,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.35
    });
    explodeDisplacements.forEach(item => {
      if (!item.piece || !item.piece.placedSockets || item.piece.placedSockets.length === 0) return;
      const c = new THREE.Vector3();
      item.piece.placedSockets.forEach(s => c.add(s.pos));
      c.divideScalar(item.piece.placedSockets.length);
      const end = c.clone().addScaledVector(item.normal, item.maxDistance);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([c, end]);
      const line = new THREE.Line(lineGeo, guideMat);
      line.computeLineDistances();
      inspectorGuideGroup.add(line);
    });
    inspectorGuideGroup.visible = true;
  }

  const slider = document.getElementById('explode-slider');
  if (slider) slider.value = 0;
  setExplosionFactor(0);

  const autoBtn = document.getElementById('btn-auto-explode');
  if (autoBtn) {
    autoBtn.textContent = '▶ Auto Animate';
    autoBtn.classList.remove('active');
  }

  audio.playPick();
  triggerHaptic('light');
}
window.openJoineryInspector = openJoineryInspector;
window.setExplosionFactor = setExplosionFactor;
window.toggleAutoExplode = toggleAutoExplode;
window.closeJoineryInspector = closeJoineryInspector;

function closeJoineryInspector() {
  isInspectorActive = false;
  isAutoExploding = false;
  setExplosionFactor(0);

  if (trayGroup) trayGroup.visible = true;
  if (targetOutlineGroup) targetOutlineGroup.visible = isOutlineVisible;
  if (studioPlinthGroup) studioPlinthGroup.visible = true;
  if (inspectorGuideGroup) {
    while (inspectorGuideGroup.children.length > 0) inspectorGuideGroup.remove(inspectorGuideGroup.children[0]);
    inspectorGuideGroup.visible = false;
  }

  const insp = document.getElementById('workbench-inspector-view');
  if (insp) insp.classList.add('hidden');

  const congrats = document.getElementById('workbench-congrats-view');
  if (congrats) congrats.classList.remove('hidden');

  audio.playWoodenThunk();
  triggerHaptic('medium');
}

function toggleAutoExplode() {
  isAutoExploding = !isAutoExploding;
  const autoBtn = document.getElementById('btn-auto-explode');
  if (autoBtn) {
    autoBtn.textContent = isAutoExploding ? '⏸ Pause' : '▶ Auto Animate';
    autoBtn.classList.toggle('active', isAutoExploding);
  }
  triggerHaptic('light');
  audio.playPick();
}

function resetExplodeToClosed() {
  isAutoExploding = false;
  const autoBtn = document.getElementById('btn-auto-explode');
  if (autoBtn) {
    autoBtn.textContent = '▶ Auto Animate';
    autoBtn.classList.remove('active');
  }

  const slider = document.getElementById('explode-slider');
  if (slider) slider.value = 0;
  setExplosionFactor(0);
}

// ==============================================================================
// 11. TOUCH, PINCH & RAYCAST CONTROLS
// ==============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownTime = 0;
let pointerDownPos = { x: 0, y: 0 };

function setupTouchControls() {
  const dom = renderer.domElement;
  isPinching = false;
  let touchStartDist = 0;

  function getDistance(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  }

  let isRotatingFloatingPiece = false;
  let floatSwipeStart = { x: 0, y: 0 };

  function onPointerDown(e) {
    if (e.touches && e.touches.length === 2) {
      isPinching = true;
      isDragging = false;
      isRotatingFloatingPiece = false;
      touchStartDist = getDistance(e.touches[0], e.touches[1]);
      return;
    }
    if (e.touches && e.touches.length > 2) return;

    isPinching = false;
    isDragging = true;
    isRotatingFloatingPiece = false;
    pointerDownTime = performance.now();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    previousPointerPos = { x: clientX, y: clientY };
    pointerDownPos = { x: clientX, y: clientY };

    // Direct Swipe-to-Rotate: if touch starts on the floating held piece, drag rotates it!
    if (selectedPiece && !selectedPiece.isPlaced && selectedPiece.group && selectedPiece.group.visible) {
      pointer.x = (clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(selectedPiece.group.children, true);
      if (hits.length > 0) {
        isRotatingFloatingPiece = true;
        floatSwipeStart = { x: clientX, y: clientY };
      }
    }
  }

  function onPointerMove(e) {
    if (!isDragging && !isPinching) return;
    if (e.cancelable && e.touches) {
      e.preventDefault();
    }

    if (e.touches && e.touches.length === 2) {
      if (!isPinching) {
        isPinching = true;
        isDragging = false;
        touchStartDist = getDistance(e.touches[0], e.touches[1]);
      } else {
        const currentDist = getDistance(e.touches[0], e.touches[1]);
        const distDiff = touchStartDist - currentDist;
        spherical.radius += distDiff * 0.035;
        spherical.radius = Math.max(7, Math.min(30, spherical.radius));
        updateCameraPosition();
        touchStartDist = currentDist;
      }
      return;
    }

    if (!isDragging || isPinching) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    if (isRotatingFloatingPiece && selectedPiece && !selectedPiece.isPlaced) {
      const sx = clientX - floatSwipeStart.x;
      const sy = clientY - floatSwipeStart.y;
      if (Math.abs(sx) >= 38) {
        rotateSelectedPiece('Y');
        floatSwipeStart = { x: clientX, y: clientY };
      } else if (Math.abs(sy) >= 38) {
        rotateSelectedPiece('X');
        floatSwipeStart = { x: clientX, y: clientY };
      }
      previousPointerPos = { x: clientX, y: clientY };
      return;
    }

    const deltaX = clientX - previousPointerPos.x;
    const deltaY = clientY - previousPointerPos.y;

    spherical.theta -= deltaX * 0.008;
    spherical.phi -= deltaY * 0.008;
    spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.18, spherical.phi));

    updateCameraPosition();
    previousPointerPos = { x: clientX, y: clientY };
  }

  function onPointerUp(e) {
    if (isPinching) {
      if (!e.touches || e.touches.length < 2) {
        isPinching = false;
      }
      return;
    }
    if (!isDragging) return;
    isDragging = false;

    const duration = performance.now() - pointerDownTime;
    const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    const distance = Math.hypot(clientX - pointerDownPos.x, clientY - pointerDownPos.y);

    if (duration < 350 && distance < 12) {
      handleTapOnBoard(clientX, clientY);
    }
  }

  function handleTapOnBoard(screenX, screenY) {
    pointer.x = (screenX / window.innerWidth) * 2 - 1;
    pointer.y = -(screenY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    // 1. Did user tap an already placed piece?
    const pieceIntersects = raycaster.intersectObjects(activePieces.filter(p => p.isPlaced).map(p => p.group), true);
    if (pieceIntersects.length > 0) {
      const pieceId = pieceIntersects[0].object.userData.pieceId;
      const clickedPiece = activePieces.find(p => p.id === pieceId);
      if (clickedPiece) {
        const wasBlocked = (blockedPieceToLift === clickedPiece);
        unplacePiece(clickedPiece);
        if (wasBlocked) {
          setTimeout(provideHint, 120);
        }
        return;
      }
    }

    // 2. Did user tap the ghost preview, beacon arrow, or highlight?
    if (selectedPiece) {
      const ghostIntersects = raycaster.intersectObjects(ghostGroup.children, true);
      const beaconIntersects = hintBeaconGroup ? raycaster.intersectObjects(hintBeaconGroup.children, true) : [];
      const highlightIntersects = hintHighlightGroup ? raycaster.intersectObjects(hintHighlightGroup.children, true) : [];
      if (ghostIntersects.length > 0 || beaconIntersects.length > 0 || highlightIntersects.length > 0) {
        placeCurrentPiece();
        return;
      }
    }

    // 3. Did user tap an open socket?
    if (selectedPiece && availableSlots.length > 0) {
      const socketIntersects = raycaster.intersectObjects(socketHitMeshGroup.children);
      if (socketIntersects.length > 0) {
        const targetSocket = socketIntersects[0].object.userData.socket;
        const matchingIndex = availableSlots.findIndex(slot => slot.sockets.some(s => s.id === targetSocket.id));
        if (matchingIndex !== -1) {
          currentSlotIndex = matchingIndex;
          audio.playPick();
          showCurrentSlotPreview();
        }
      }
    }
  }

  function onWheel(e) {
    spherical.radius += e.deltaY * 0.01;
    spherical.radius = Math.max(7, Math.min(30, spherical.radius));
    updateCameraPosition();
  }

  dom.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  dom.addEventListener('touchstart', onPointerDown, { passive: false });
  window.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('touchend', onPointerUp, { passive: false });
  window.addEventListener('touchcancel', () => {
    isDragging = false;
    isPinching = false;
  }, { passive: true });
  window.addEventListener('blur', () => {
    isDragging = false;
    isPinching = false;
  });

  dom.addEventListener('wheel', onWheel, { passive: true });
}

// ==============================================================================
// 12. HELP & MODAL SYSTEM
// ==============================================================================
function openHelpModal() {
  audio.playPick();
  updateHelpContent();
  const modal = document.getElementById('help-modal');
  if (modal) modal.classList.remove('hidden');
  if (currentPuzzle === 'tutorial_2' && window._tut2) {
    window._tut2.viewedHelp = true;
  }
}

function closeHelpModal() {
  audio.playPick();
  const modal = document.getElementById('help-modal');
  if (modal) modal.classList.add('hidden');
  if (currentPuzzle === 'tutorial_2') {
    updateTutorialGuide();
  }
}
window.openHelpModal = openHelpModal;
window.closeHelpModal = closeHelpModal;
window.updateHelpContent = updateHelpContent;

function updateHelpContent() {
  const objText = document.getElementById('help-objective-text');
  const tipsList = document.getElementById('help-tips-list');
  if (objText && tipsList) {
    const meta = PUZZLE_METADATA[currentPuzzle];
    if (meta) {
      objText.innerHTML = meta.objective || `Assemble all ${meta.totalPieces} interlocking pieces (${meta.totalUnits} ${meta.unitLabel || 'Blocks'}) to complete this custom 3D burr puzzle!`;
      const rawTips = Array.isArray(meta.tips) && meta.tips.length > 0
        ? meta.tips
        : [
            'Use <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to test all 24 3D orientations.',
            'Toggle <strong>Guide</strong> to inspect the target 3D silhouette.',
            'Tap <strong>💡 Hint</strong> if you get stuck on a tricky piece!'
          ];
      const tips = Array.from(new Set(rawTips.map(tip => {
        if (currentPuzzle !== 'cube' && (tip.includes('Corner V') || tip.includes('Right Screw'))) {
          const p0 = meta.pieces && meta.pieces[0] ? meta.pieces[0].name : 'the largest piece';
          return `Start by anchoring <strong>${p0}</strong> inside the glowing wireframe outline.`;
        }
        return tip;
      })));
      tipsList.innerHTML = tips.map(tip => `<li>${tip}</li>`).join('');
    }
  }

  const helpAdFreeSec = document.getElementById('help-adfree-section') || document.querySelector('.help-adfree-section');
  if (helpAdFreeSec) {
    helpAdFreeSec.classList.toggle('hidden', isAdFreeVIP());
  }
}

// ==============================================================================
// 12.2 SETTINGS MODAL & AUDIO/HAPTIC PREFERENCES
// ==============================================================================
function openSettingsModal() {
  audio.playPick();
  triggerHaptic('light');
  updateSettingsUI();
  const modal = document.getElementById('settings-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeSettingsModal() {
  audio.playPick();
  triggerHaptic('light');
  const modal = document.getElementById('settings-modal');
  if (modal) modal.classList.add('hidden');
}

function updateSettingsUI() {
  const btnSound = document.getElementById('btn-setting-sound');
  if (btnSound) {
    const sndOn = audio.enabled;
    btnSound.classList.toggle('active', sndOn);
    btnSound.classList.toggle('muted', !sndOn);
    btnSound.innerHTML = sndOn ? '🔊 ON' : '🔇 OFF';
  }

  const btnHaptics = document.getElementById('btn-setting-haptics');
  if (btnHaptics) {
    const hapOn = isHapticsEnabled();
    btnHaptics.classList.toggle('active', hapOn);
    btnHaptics.classList.toggle('muted', !hapOn);
    btnHaptics.innerHTML = hapOn ? '📳 ON' : '📴 OFF';
  }

  const btnAutoSnap = document.getElementById('btn-setting-autosnap');
  if (btnAutoSnap) {
    const snapOn = isAutoSnapEnabled();
    btnAutoSnap.classList.toggle('active', snapOn);
    btnAutoSnap.classList.toggle('muted', !snapOn);
    btnAutoSnap.innerHTML = snapOn ? '🧲 ON' : '🧲 OFF';
  }

  const isVip = isAdFreeVIP();
  const vipBadge = document.getElementById('setting-vip-badge');
  const vipDesc = document.getElementById('setting-vip-desc');
  const vipBtn = document.getElementById('btn-setting-vip');
  if (vipBadge) {
    vipBadge.textContent = isVip ? 'VIP Active' : 'Free Edition';
    vipBadge.classList.toggle('inactive', !isVip);
  }
  if (vipDesc) {
    vipDesc.textContent = isVip
      ? 'Lifetime Ad-Free active. Unlimited hints & instant switching.'
      : 'Remove all ads and unlock unlimited instant hints for $1.99.';
  }
  if (vipBtn) {
    vipBtn.textContent = isVip ? '⭐ VIP Perks' : '⭐ Go Ad-Free ($1.99)';
  }
}
window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;
window.updateSettingsUI = updateSettingsUI;

// ==============================================================================
// 12.5. MONETIZATION, ADS & AD-FREE VIP
// ==============================================================================
let adIntervalTimer = null;
let adAnimFrame = null;
let interstitialTimer = null;
let interstitialAnimFrame = null;
let toastTimeout = null;

function isAdFreeVIP() {
  if (window.BURRCRAFT_INITIAL_AD_FREE === true) return true;
  try {
    return localStorage.getItem('burrcraft_ad_free') === 'true';
  } catch (e) {
    return false;
  }
}

let vipPurchaseCheckTimer = null;

function setAdFree(enabled) {
  window.BURRCRAFT_INITIAL_AD_FREE = !!enabled;
  try {
    localStorage.setItem('burrcraft_ad_free', enabled ? 'true' : 'false');
  } catch (e) {}
  updateAdFreeUI();
  if (typeof updateHelpContent === 'function') {
    try { updateHelpContent(); } catch (e) {}
  }
  if (enabled) {
    closeAdFreeModal();
    closeRewardedAdPrompt();
    const interstitial = document.getElementById('interstitial-ad-overlay');
    if (interstitial) interstitial.classList.add('hidden');
    if (interstitialTimer) {
      clearInterval(interstitialTimer);
      interstitialTimer = null;
    }
    if (interstitialAnimFrame) {
      cancelAnimationFrame(interstitialAnimFrame);
      interstitialAnimFrame = null;
    }
    if (vipPurchaseCheckTimer) {
      clearInterval(vipPurchaseCheckTimer);
      vipPurchaseCheckTimer = null;
    }
  }
}

function updateAdFreeUI() {
  const isVip = isAdFreeVIP();
  const hudBtn = document.getElementById('btn-ad-free');
  const activeBanner = document.getElementById('ad-free-active-banner');
  const buyBtn = document.getElementById('btn-purchase-ad-free');

  if (hudBtn) {
    if (isVip) {
      hudBtn.classList.add('is-active-vip');
      hudBtn.innerHTML = '⭐ VIP';
      hudBtn.title = 'Burr Puzzles Ad-Free VIP (Active)';
    } else {
      hudBtn.classList.remove('is-active-vip');
      hudBtn.innerHTML = '⭐ <span id="ad-free-btn-label" class="ad-free-btn-label">No Ads</span>';
      hudBtn.title = 'Burr Puzzles Ad-Free VIP';
    }
  }

  if (activeBanner) {
    activeBanner.classList.toggle('hidden', !isVip);
  }

  if (buyBtn) {
    buyBtn.textContent = isVip ? '✓ Ad-Free VIP Active' : 'Unlock Ad-Free • $1.99';
    buyBtn.style.opacity = isVip ? '0.75' : '1';
  }

  const helpAdFreeSec = document.getElementById('help-adfree-section') || document.querySelector('.help-adfree-section');
  if (helpAdFreeSec) {
    helpAdFreeSec.classList.toggle('hidden', isVip);
  }

  if (typeof updateSettingsUI === 'function') {
    try { updateSettingsUI(); } catch (e) {}
  }
}

function showToast(msg, duration = 3000) {
  const toast = document.getElementById('ad-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, duration);
}

function openAdFreeModal() {
  updateAdFreeUI();
  const modal = document.getElementById('ad-free-modal');
  if (modal) modal.classList.remove('hidden');
  audio.playPick();
  triggerHaptic('light');
}

function closeAdFreeModal() {
  const modal = document.getElementById('ad-free-modal');
  if (modal) modal.classList.add('hidden');
  audio.playPick();
}

function openRewardedAdPrompt() {
  const modal = document.getElementById('rewarded-ad-modal');
  if (modal) modal.classList.remove('hidden');
  audio.playPick();
  triggerHaptic('light');
}

function closeRewardedAdPrompt() {
  const modal = document.getElementById('rewarded-ad-modal');
  if (modal) modal.classList.add('hidden');
  audio.playPick();
}

function handleHintRequest() {
  const unplaced = activePieces.filter(p => !p.isPlaced);
  if (unplaced.length === 0) {
    updateGuideText(`🎉 All pieces are already placed!`);
    return;
  }

  // Stage 2 Hint: If cyan outline is already active for selectedPiece, auto-rotate to match!
  if (isHintActive && hintTargetPiece && selectedPiece === hintTargetPiece && hintTargetSockets && hintTargetPiece.type === 'cube' && !checkHintOrientationMatch()) {
    if (alignPieceToSockets(selectedPiece, hintTargetSockets)) {
      checkHintOrientationMatch();
      audio.playPick();
      triggerHaptic('light');
      showToast('✨ Auto-aligned! Tap ✓ Place or the cyan piece!');
      return;
    }
  }

  // Tutorials always grant instant free hints so players can learn
  if (currentPuzzle === 'tutorial' || currentPuzzle === 'tutorial_2') {
    if (currentPuzzle === 'tutorial_2' && window._tut2) {
      window._tut2.usedHint = true;
    }
    provideHint();
    updateTutorialGuide();
    return;
  }

  // If already Ad-Free VIP, provide hint immediately without ads
  if (isAdFreeVIP()) {
    provideHint();
    showToast('💡 Ad-Free VIP: Instant Hint Applied!');
    return;
  }

  openRewardedAdPrompt();
}

function startRewardedAdVideo(onReward) {
  // Check if native Google Mobile Ads SDK bridge is active in iOS
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.adMob) {
    window.onGoogleRewardedSuccess = () => {
      triggerHaptic('success');
      audio.playPick();
      if (onReward) onReward();
    };
    window.onGoogleRewardedFallback = () => {
      runSimulatedRewardedAd(onReward);
    };
    window.webkit.messageHandlers.adMob.postMessage({ action: 'showRewarded' });
    return;
  }

  runSimulatedRewardedAd(onReward);
}

function runSimulatedRewardedAd(onReward) {
  const overlay = document.getElementById('ad-player-overlay');
  const countdownEl = document.getElementById('ad-countdown');
  const claimBtn = document.getElementById('btn-ad-claim');
  const progressBar = document.getElementById('ad-progress-bar');
  if (!overlay || !countdownEl || !claimBtn || !progressBar) {
    if (onReward) onReward();
    return;
  }

  const wasAudioEnabled = audio.enabled;
  audio.enabled = false;

  overlay.classList.remove('hidden');
  claimBtn.classList.add('hidden');
  countdownEl.classList.remove('hidden');
  countdownEl.textContent = 'Reward in 5s';
  progressBar.style.width = '0%';

  let secondsLeft = 5;
  const startTime = Date.now();
  const totalDuration = 5000;

  if (adIntervalTimer) clearInterval(adIntervalTimer);
  if (adAnimFrame) cancelAnimationFrame(adAnimFrame);

  function updateAdProgress() {
    const elapsed = Date.now() - startTime;
    const pct = Math.min(100, (elapsed / totalDuration) * 100);
    progressBar.style.width = `${pct}%`;
    if (elapsed < totalDuration) {
      adAnimFrame = requestAnimationFrame(updateAdProgress);
    }
  }
  adAnimFrame = requestAnimationFrame(updateAdProgress);

  adIntervalTimer = setInterval(() => {
    secondsLeft--;
    if (secondsLeft > 0) {
      countdownEl.textContent = `Reward in ${secondsLeft}s`;
    } else {
      clearInterval(adIntervalTimer);
      adIntervalTimer = null;
      countdownEl.classList.add('hidden');
      claimBtn.classList.remove('hidden');
      audio.enabled = wasAudioEnabled;
      triggerHaptic('success');
      audio.playPick();
    }
  }, 1000);

  function onClaim() {
    claimBtn.removeEventListener('click', onClaim);
    overlay.classList.add('hidden');
    audio.enabled = wasAudioEnabled;
    triggerHaptic('medium');
    if (onReward) onReward();
  }
  claimBtn.addEventListener('click', onClaim, { once: true });
}

function showInterstitialAdBreak(onFinished) {
  // Check if native Google Mobile Ads SDK bridge is active in iOS
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.adMob) {
    window.onGoogleInterstitialDismissed = () => {
      triggerHaptic('light');
      if (onFinished) onFinished();
    };
    window.onGoogleInterstitialFallback = () => {
      runSimulatedInterstitialAd(onFinished);
    };
    window.webkit.messageHandlers.adMob.postMessage({ action: 'showInterstitial' });
    return;
  }

  runSimulatedInterstitialAd(onFinished);
}

function runSimulatedInterstitialAd(onFinished) {
  const overlay = document.getElementById('interstitial-ad-overlay');
  const skipBtn = document.getElementById('btn-interstitial-skip');
  const progressBar = document.getElementById('interstitial-progress-bar');
  if (!overlay || !skipBtn || !progressBar) {
    if (onFinished) onFinished();
    return;
  }

  overlay.classList.remove('hidden');
  skipBtn.classList.remove('can-skip');
  skipBtn.textContent = 'Skip in 3s';
  progressBar.style.width = '0%';

  let secondsLeft = 3;
  const startTime = Date.now();
  const totalDuration = 3000;

  if (interstitialTimer) clearInterval(interstitialTimer);
  if (interstitialAnimFrame) cancelAnimationFrame(interstitialAnimFrame);

  function updateProgress() {
    const elapsed = Date.now() - startTime;
    const pct = Math.min(100, (elapsed / totalDuration) * 100);
    progressBar.style.width = `${pct}%`;
    if (elapsed < totalDuration) {
      interstitialAnimFrame = requestAnimationFrame(updateProgress);
    }
  }
  interstitialAnimFrame = requestAnimationFrame(updateProgress);

  let hasDismissed = false;
  function dismiss() {
    if (hasDismissed) return;
    hasDismissed = true;
    if (interstitialTimer) {
      clearInterval(interstitialTimer);
      interstitialTimer = null;
    }
    if (interstitialAnimFrame) {
      cancelAnimationFrame(interstitialAnimFrame);
      interstitialAnimFrame = null;
    }
    overlay.classList.add('hidden');
    triggerHaptic('light');
    if (onFinished) onFinished();
  }

  skipBtn.onclick = () => {
    if (skipBtn.classList.contains('can-skip')) {
      dismiss();
    }
  };

  interstitialTimer = setInterval(() => {
    secondsLeft--;
    if (secondsLeft === 1) {
      skipBtn.classList.add('can-skip');
      skipBtn.textContent = 'Skip Ad ➔';
    } else if (secondsLeft <= 0) {
      dismiss();
    } else {
      skipBtn.textContent = `Skip in ${secondsLeft}s`;
    }
  }, 1000);
}

let puzzleSwitchCount = 0;
let lastInterstitialTimestamp = 0;
const INTERSTITIAL_COOLDOWN_MS = 30 * 1000;
const INTERSTITIAL_SWITCH_INTERVAL = 1;

function requestPuzzleSwitch(targetType) {
  if (targetType === currentPuzzle) return;

  // Never show interstitials on tutorials or for VIPs
  const isTut = (id) => (id === 'tutorial' || id === 'tutorial_2');
  if (isAdFreeVIP() || isTut(targetType) || isTut(currentPuzzle)) {
    loadPuzzle(targetType);
    return;
  }

  puzzleSwitchCount++;
  const now = Date.now();
  const timeSinceLast = now - lastInterstitialTimestamp;
  const meetsCadence = (puzzleSwitchCount % INTERSTITIAL_SWITCH_INTERVAL === 0);
  const meetsCooldown = (lastInterstitialTimestamp === 0) || (timeSinceLast >= INTERSTITIAL_COOLDOWN_MS);

  if (meetsCadence && meetsCooldown) {
    lastInterstitialTimestamp = now;
    showInterstitialAdBreak(() => loadPuzzle(targetType));
  } else {
    loadPuzzle(targetType);
  }
}

function initiateAdFreePurchase() {
  if (isAdFreeVIP()) {
    showToast('⭐ Burr Puzzles Ad-Free VIP is already active!');
    return;
  }

  triggerHaptic('medium');
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
    window.webkit.messageHandlers.storeKit.postMessage({ action: 'purchase' });
    showToast('Connecting to App Store...');

    // Active polling fallback: Query native StoreKit entitlement every 1s for 30s
    // to instantly catch purchase completion without needing any app reset/restart.
    if (vipPurchaseCheckTimer) clearInterval(vipPurchaseCheckTimer);
    let checksLeft = 30;
    vipPurchaseCheckTimer = setInterval(() => {
      if (isAdFreeVIP() || checksLeft <= 0) {
        clearInterval(vipPurchaseCheckTimer);
        vipPurchaseCheckTimer = null;
        return;
      }
      checksLeft--;
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
        window.webkit.messageHandlers.storeKit.postMessage({ action: 'check' });
      }
    }, 1000);
  } else {
    // Development / Browser fallback
    setAdFree(true);
    showToast('⭐ Ad-Free VIP Unlocked (Preview Mode)!');
  }
}

// Background-to-foreground & focus listeners to immediately synchronize VIP state
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
      window.webkit.messageHandlers.storeKit.postMessage({ action: 'check' });
    }
    updateAdFreeUI();
  }
});
window.addEventListener('focus', () => {
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
    window.webkit.messageHandlers.storeKit.postMessage({ action: 'check' });
  }
  updateAdFreeUI();
});

function restoreAdFreePurchases() {
  triggerHaptic('light');
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.storeKit) {
    window.webkit.messageHandlers.storeKit.postMessage({ action: 'restore' });
    showToast('Restoring App Store purchases...');
  } else {
    showToast('No prior purchases found in preview mode.');
  }
}

// Global bridges for native StoreKit manager
window.setAdFree = function(val) {
  setAdFree(!!val);
};

window.onStoreKitMessage = function(msg) {
  showToast(msg);
};

// ==============================================================================
// 12.5 ENDLESS 3D BURR GENERATOR & VICTORY SHARE
// ==============================================================================
let selectedEndlessTier = 'medium';
let lastEndlessTier = 'medium';

function updateEndlessUI() {
  const pill = document.getElementById('endless-solved-pill');
  if (pill) {
    pill.textContent = `🏆 Endless Solved: ${getEndlessSolvedCount()}`;
  }
}

function openEndlessModal() {
  audio.playPick();
  triggerHaptic('light');
  updateEndlessUI();
  const modal = document.getElementById('endless-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeEndlessModal() {
  audio.playPick();
  triggerHaptic('light');
  const modal = document.getElementById('endless-modal');
  if (modal) modal.classList.add('hidden');
}

function selectEndlessTier(tier) {
  selectedEndlessTier = tier || 'medium';
  audio.playPick();
  triggerHaptic('light');
  document.querySelectorAll('.endless-tier-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tier === selectedEndlessTier);
  });
}

function addEndlessOptionToSelector(gen) {
  const select = document.getElementById('puzzle-selector');
  if (!select || !gen || !gen.id) return;
  let existing = Array.from(select.options).find(o => o.value === gen.id);
  if (!existing) {
    existing = document.createElement('option');
    existing.value = gen.id;
    const labelName = (gen.meta && gen.meta.name) ? gen.meta.name : 'Endless 3D Burr';
    existing.text = `🎲 ${labelName}`;
    const endlessTriggerOpt = Array.from(select.options).find(o => o.value === '__endless__');
    if (endlessTriggerOpt) {
      select.insertBefore(existing, endlessTriggerOpt);
    } else {
      select.appendChild(existing);
    }
  }
  select.value = gen.id;
}

function generateAndLoadEndlessPuzzle(tierOverride) {
  const tier = tierOverride || selectedEndlessTier || 'medium';
  if (typeof window.generateEndlessBurr !== 'function') {
    showToast('Endless Generator is still loading. Please try again.');
    return;
  }
  const gen = window.generateEndlessBurr(tier);
  if (!gen || !gen.id) {
    showToast('Could not generate a puzzle. Please try again.');
    return;
  }
  lastEndlessTier = tier;
  try {
    localStorage.setItem('burrcraft_active_endless', JSON.stringify({ id: gen.id, meta: gen.meta, canon: gen.canon }));
  } catch (e) {}
  closeEndlessModal();
  addEndlessOptionToSelector(gen);
  requestPuzzleSwitch(gen.id);
}

function shareVictoryResult() {
  audio.playPick();
  triggerHaptic('light');
  const meta = PUZZLE_METADATA[currentPuzzle];
  const puzzleName = meta ? meta.name : 'Burr Puzzle';
  const blocks = meta ? meta.totalUnits : activeSockets.length;
  const timeStr = formatSeconds(elapsedSeconds);
  const stars = currentPuzzleHintsUsed === 0 ? 3 : (currentPuzzleHintsUsed === 1 ? 2 : 1);
  const starsEmoji = '⭐'.repeat(stars);
  const { streak } = getDailyStreakData();
  const rank = getCraftsmanRank();

  const shareText = currentPuzzle.startsWith('daily_')
    ? `🪵 Burr Puzzles • ${puzzleName}\n${starsEmoji} • ⏱️ ${timeStr} • 🔥 ${streak}-Day Streak\n${rank}`
    : `🪵 Burr Puzzles • ${puzzleName} (${blocks} blocks)\n${starsEmoji} • ⏱️ ${timeStr} • ${rank}`;

  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.share) {
    window.webkit.messageHandlers.share.postMessage({
      puzzleName,
      blocks,
      timeStr,
      shareText
    });
    return;
  }
  if (navigator.share) {
    navigator.share({
      title: 'Burr Puzzles',
      text: shareText
    }).catch(() => {});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareText).then(() => {
      showToast('📤 Result copied to clipboard!');
    }).catch(() => {
      showToast('📤 ' + shareText);
    });
  } else {
    showToast('📤 ' + shareText);
  }
}

function updatePuzzlePickerLabel(type = currentPuzzle) {
  const labelEl = document.getElementById('puzzle-picker-label');
  if (!labelEl) return;
  const icons = {
    tutorial: '🎓',
    tutorial_2: '🛠️',
    pyramid: '🔮',
    tricross: '🪵',
    cube: '🧊',
    classic_burr: '⚔️',
    square_pyramid: '🟡',
    slothouber: '🧱',
    altekruse: '🪢',
    halfhour_cube: '⏳',
    star_burr: '🌟',
    heart_burr: '❤️',
    celestial_sphere: '🌐',
    pagoda_burr: '🏮',
    twin_arch: '🌉',
    mobius_knot: '♾️'
  };
  const icon = icons[type] || (type && type.startsWith('daily_') ? '📅' : (type && type.startsWith('endless_') ? '🎲' : '🧩'));
  labelEl.textContent = `${icon} Puzzles`;
}

function renderPuzzleCollectionModal() {
  const container = document.getElementById('puzzle-collection-list');
  if (!container) return;
  const solved = getSolvedPuzzles();
  const starsMap = getPuzzleStarsMap();

  const rankEl = document.getElementById('collection-rank-badge');
  if (rankEl) rankEl.textContent = getCraftsmanRank();
  const xpProg = getCraftsmanProgress();
  const colXpFill = document.getElementById('collection-xp-fill');
  const colXpLabel = document.getElementById('collection-xp-label');
  if (colXpFill) colXpFill.style.width = `${xpProg.pct}%`;
  if (colXpLabel) colXpLabel.textContent = xpProg.label;

  const { streak, lastDate } = getDailyStreakData();
  const streakEl = document.getElementById('collection-streak-badge');
  if (streakEl) streakEl.textContent = `🔥 ${streak}-Day Streak`;

  const todayKey = typeof window.getTodayDateKey === 'function' ? window.getTodayDateKey() : '';
  const dailyBadge = document.getElementById('daily-card-badge');
  const dailySub = document.getElementById('daily-card-sub');
  if (dailyBadge && dailySub) {
    const dailyId = todayKey ? `daily_${todayKey}` : '';
    const dailySaved = dailyId ? getSavedProgressData(dailyId) : null;
    const dailyPlaced = (dailySaved && !dailySaved.isCompleted && Array.isArray(dailySaved.placedPieces)) ? dailySaved.placedPieces.length : 0;
    if (todayKey && lastDate === todayKey) {
      dailyBadge.textContent = '✅ Done';
      dailySub.textContent = `Solved today! Next Daily in ${getTimeUntilNextDaily()}`;
    } else if (dailyPlaced > 0) {
      dailyBadge.textContent = 'Resume ➔';
      dailySub.textContent = `${dailyPlaced} piece${dailyPlaced === 1 ? '' : 's'} placed — tap to continue`;
    } else {
      dailyBadge.textContent = 'Play ➔';
      dailySub.textContent = "Play today's shared 3D puzzle";
    }
  }

  const weekGrid = document.getElementById('daily-week-grid');
  if (weekGrid) {
    const hist = new Set(getDailySolvedHistory());
    if (lastDate) hist.add(lastDate);
    const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const dots = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const isDone = hist.has(key);
      const isToday = offset === 0;
      dots.push(`<span class="daily-day-dot ${isDone ? 'done' : ''} ${isToday ? 'today' : ''}" title="${key}">${isDone ? '✓' : dayLetters[d.getDay()]}</span>`);
    }
    weekGrid.innerHTML = dots.join('');
  }

  const icons = {
    tutorial: '🎓',
    tutorial_2: '🛠️',
    pyramid: '🔮',
    tricross: '🪵',
    cube: '🧊',
    classic_burr: '⚔️',
    square_pyramid: '🟡',
    slothouber: '🧱',
    altekruse: '🪢',
    halfhour_cube: '⏳',
    star_burr: '🌟',
    heart_burr: '❤️',
    celestial_sphere: '🌐',
    pagoda_burr: '🏮',
    twin_arch: '🌉',
    mobius_knot: '♾️'
  };

  const groups = [
    { title: 'Getting Started', ids: ['tutorial', 'tutorial_2'] },
    { title: 'Classic Mechanical Burrs', ids: ['tricross', 'classic_burr', 'altekruse', 'star_burr'] },
    { title: 'Polycube & Sphere Challenges', ids: ['cube', 'slothouber', 'halfhour_cube', 'pyramid', 'square_pyramid'] },
    { title: 'Sculpted Masterpieces', ids: ['heart_burr', 'celestial_sphere'] },
    { title: 'New Interlocking Sculptures', ids: ['pagoda_burr', 'twin_arch', 'mobius_knot'] }
  ];

  // Keep any active or saved in-progress Endless puzzle accessible in the collection drawer
  let activeEndlessId = (currentPuzzle && currentPuzzle.startsWith('endless_') && PUZZLE_METADATA[currentPuzzle]) ? currentPuzzle : null;
  if (!activeEndlessId) {
    try {
      const savedEndless = JSON.parse(localStorage.getItem('burrcraft_active_endless') || 'null');
      if (savedEndless && savedEndless.id && savedEndless.meta && savedEndless.canon) {
        const endlessProg = getSavedProgressData(savedEndless.id);
        if (endlessProg && !endlessProg.isCompleted && Array.isArray(endlessProg.placedPieces) && endlessProg.placedPieces.length > 0) {
          PUZZLE_METADATA[savedEndless.id] = savedEndless.meta;
          ALL_CANONICAL_SOLUTIONS[savedEndless.id] = savedEndless.canon;
          activeEndlessId = savedEndless.id;
        }
      }
    } catch (e) {}
  }
  if (activeEndlessId) {
    groups.unshift({ title: 'Saved Endless Puzzle', ids: [activeEndlessId] });
  }

  container.innerHTML = groups.map(group => {
    const itemsHtml = group.ids.map(pid => {
      const meta = PUZZLE_METADATA[pid];
      if (!meta) return '';
      const isSolved = solved.includes(pid);
      const isActive = currentPuzzle === pid;
      const icon = icons[pid] || '🎲';
      const bestStars = starsMap[pid] || 0;
      const savedProg = getSavedProgressData(pid);
      const savedPlaced = (savedProg && !savedProg.isCompleted && Array.isArray(savedProg.placedPieces))
        ? savedProg.placedPieces.length
        : 0;
      const statusText = isSolved
        ? (bestStars > 0 && bestStars < 3
            ? `${'⭐'.repeat(bestStars)} <span class="replay-stars-pill">Replay for 3★</span>`
            : (bestStars >= 3 ? '⭐⭐⭐' : '✅ Solved'))
        : (savedPlaced > 0
            ? `<span class="in-progress-pill">${isActive ? 'Playing' : 'Saved'} · ${savedPlaced}/${meta.totalPieces}</span>`
            : (isActive ? 'Playing' : ''));
      return `
        <button type="button" class="collection-item ${isActive ? 'active' : ''}" data-puzzle-id="${pid}">
          <span class="collection-item-left">
            <span class="collection-item-icon">${icon}</span>
            <span class="collection-item-info">
              <span class="collection-item-name">${meta.name}</span>
              <span class="collection-item-meta">${meta.totalPieces} pieces • ${meta.totalUnits} ${meta.unitLabel || 'Blocks'}</span>
            </span>
          </span>
          <span class="collection-item-status">${statusText}</span>
        </button>
      `;
    }).join('');
    return `
      <div>
        <div class="collection-group-title">${group.title}</div>
        <div class="collection-group-grid">${itemsHtml}</div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.collection-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-puzzle-id');
      closePuzzleCollectionModal();
      if (pid && pid !== currentPuzzle) {
        requestPuzzleSwitch(pid);
      }
    });
  });
}

function openPuzzleCollectionModal() {
  renderPuzzleCollectionModal();
  const modal = document.getElementById('puzzle-collection-modal');
  if (modal) modal.classList.remove('hidden');
  audio.playPick();
  triggerHaptic('light');
}

function closePuzzleCollectionModal() {
  const modal = document.getElementById('puzzle-collection-modal');
  if (modal) modal.classList.add('hidden');
  audio.playPick();
}

// ==============================================================================
// 13. UI EVENT LISTENERS
// ==============================================================================
function setupUIEvents() {
  const btnPicker = document.getElementById('btn-puzzle-picker');
  if (btnPicker) btnPicker.addEventListener('click', openPuzzleCollectionModal);

  const btnColX = document.getElementById('btn-collection-x');
  if (btnColX) btnColX.addEventListener('click', closePuzzleCollectionModal);

  const btnColEndless = document.getElementById('btn-collection-endless');
  if (btnColEndless) {
    btnColEndless.addEventListener('click', () => {
      closePuzzleCollectionModal();
      openEndlessModal();
    });
  }

  const startDailyChallenge = () => {
    closePuzzleCollectionModal();
    if (typeof window.generateDailyBurr === 'function') {
      const daily = window.generateDailyBurr();
      if (daily && daily.id) {
        requestPuzzleSwitch(daily.id);
      }
    }
  };

  const btnPlayDaily = document.getElementById('btn-play-daily');
  if (btnPlayDaily) {
    btnPlayDaily.addEventListener('click', startDailyChallenge);
  }

  const btnTopDaily = document.getElementById('btn-top-daily');
  if (btnTopDaily) {
    btnTopDaily.addEventListener('click', startDailyChallenge);
  }

  const btnUndo = document.getElementById('btn-undo');
  if (btnUndo) {
    btnUndo.addEventListener('click', undoLastMove);
  }

  const colModal = document.getElementById('puzzle-collection-modal');
  if (colModal) {
    colModal.addEventListener('click', (e) => {
      if (e.target === colModal) closePuzzleCollectionModal();
    });
  }

  const pSelect = document.getElementById('puzzle-selector');
  if (pSelect) {
    pSelect.addEventListener('change', (e) => {
      if (e.target.value === '__endless__') {
        e.target.value = currentPuzzle;
        openEndlessModal();
        return;
      }
      requestPuzzleSwitch(e.target.value);
    });
  }

  updateSelectorSolvedBadges();

  const btnHelp = document.getElementById('btn-help');
  if (btnHelp) {
    btnHelp.addEventListener('click', () => {
      const settingsModal = document.getElementById('settings-modal');
      if (settingsModal) settingsModal.classList.add('hidden');
      openHelpModal();
    });
  }

  const btnHelpX = document.getElementById('btn-help-x');
  if (btnHelpX) btnHelpX.addEventListener('click', closeHelpModal);

  const btnHelpClose = document.getElementById('btn-help-close');
  if (btnHelpClose) btnHelpClose.addEventListener('click', closeHelpModal);

  const btnSettings = document.getElementById('btn-settings');
  if (btnSettings) btnSettings.addEventListener('click', openSettingsModal);

  const btnSettingsX = document.getElementById('btn-settings-x');
  if (btnSettingsX) btnSettingsX.addEventListener('click', closeSettingsModal);

  const btnSettingsClose = document.getElementById('btn-settings-close');
  if (btnSettingsClose) btnSettingsClose.addEventListener('click', closeSettingsModal);

  const helpModal = document.getElementById('help-modal');
  if (helpModal) {
    helpModal.addEventListener('click', (e) => {
      if (e.target.id === 'help-modal') closeHelpModal();
    });
  }

  const settingsModal = document.getElementById('settings-modal');
  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => {
      if (e.target.id === 'settings-modal') closeSettingsModal();
    });
  }

  const adFreeModal = document.getElementById('ad-free-modal');
  if (adFreeModal) {
    adFreeModal.addEventListener('click', (e) => {
      if (e.target.id === 'ad-free-modal') closeAdFreeModal();
    });
  }

  const rewardedModal = document.getElementById('rewarded-ad-modal');
  if (rewardedModal) {
    rewardedModal.addEventListener('click', (e) => {
      if (e.target.id === 'rewarded-ad-modal') closeRewardedAdPrompt();
    });
  }

  const endlessModal = document.getElementById('endless-modal');
  if (endlessModal) {
    endlessModal.addEventListener('click', (e) => {
      if (e.target.id === 'endless-modal') closeEndlessModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('help-modal');
      if (modal && !modal.classList.contains('hidden')) {
        closeHelpModal();
      }
      const adFree = document.getElementById('ad-free-modal');
      if (adFree && !adFree.classList.contains('hidden')) {
        closeAdFreeModal();
      }
      const rewarded = document.getElementById('rewarded-ad-modal');
      if (rewarded && !rewarded.classList.contains('hidden')) {
        closeRewardedAdPrompt();
      }
      const welcome = document.getElementById('welcome-modal');
      if (welcome && !welcome.classList.contains('hidden')) {
        dismissFirstLaunchWelcome();
      }
      const finale = document.getElementById('grand-finale-modal');
      if (finale && !finale.classList.contains('hidden')) {
        finale.classList.add('hidden');
      }
      const endless = document.getElementById('endless-modal');
      if (endless && !endless.classList.contains('hidden')) {
        closeEndlessModal();
      }
    }
  });

  function bindBtn(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    let touchHandled = false;
    el.addEventListener('touchend', (e) => {
      touchHandled = true;
      e.preventDefault();
      e.stopPropagation();
      fn(e);
      setTimeout(() => { touchHandled = false; }, 300);
    }, { passive: false });
    el.addEventListener('click', (e) => {
      if (touchHandled) return;
      fn(e);
    });
  }

  const handleCamResetOrToggle = () => {
    isTopDownCamera = !isTopDownCamera;
    const btnToggleCam = document.getElementById('btn-toggle-cam');
    if (btnToggleCam) {
      const span = btnToggleCam.querySelector('span');
      if (span) span.textContent = isTopDownCamera ? 'Top' : '3D';
      else btnToggleCam.textContent = isTopDownCamera ? 'Top' : '3D';
      btnToggleCam.classList.toggle('active', isTopDownCamera);
    }
    const isPortrait = window.innerHeight > window.innerWidth;
    if (isTopDownCamera) {
      spherical.phi = 0.08;
      spherical.theta = 0;
    } else {
      spherical.phi = Math.PI / 3.2;
      spherical.theta = Math.PI / 4;
      spherical.radius = isPortrait ? 17.5 : 13.5;
    }
    updateCameraPosition();
    audio.playPick();
  };

  bindBtn('btn-toggle-cam', handleCamResetOrToggle);
  bindBtn('btn-reset-cam', handleCamResetOrToggle);
  bindBtn('btn-rotate-y', () => rotateSelectedPiece('Y'));
  bindBtn('btn-rotate-x', () => rotateSelectedPiece('X'));
  bindBtn('btn-rotate-z', () => rotateSelectedPiece('Z'));
  bindBtn('btn-hint', handleHintRequest);
  bindBtn('btn-hint-align', () => {
    if (isHintActive && hintTargetPiece && selectedPiece === hintTargetPiece && hintTargetSockets && hintTargetPiece.type === 'cube') {
      if (alignPieceToSockets(selectedPiece, hintTargetSockets)) {
        checkHintOrientationMatch();
        audio.playPick();
        triggerHaptic('light');
        showToast('✨ Aligned! Tap ✓ Place or the cyan shape!');
      }
    }
  });
  bindBtn('btn-prev-slot', () => cycleSlot(-1));
  bindBtn('btn-next-slot', () => cycleSlot(1));
  bindBtn('btn-place', placeCurrentPiece);
  bindBtn('btn-return', unselectPiece);
  bindBtn('btn-reset-puzzle', clearBoard);
  bindBtn('btn-play-again', clearBoard);
  bindBtn('btn-setting-sound', () => audio.toggle());
  bindBtn('btn-setting-haptics', () => toggleHaptics());
  bindBtn('btn-setting-autosnap', () => toggleAutoSnap());
  bindBtn('btn-setting-theme', () => toggleStudioTheme());
  applyStudioTheme();
  bindBtn('btn-setting-vip', () => {
    closeSettingsModal();
    openAdFreeModal();
  });
  bindBtn('btn-setting-restore', () => {
    restoreAdFreePurchases();
  });

  // Settings 3-tap Melinda Easter Egg + helpful remaining-secrets clues
  let melindaTapCount = 0;
  let melindaTapTimer = null;
  bindBtn('btn-melinda-secret', () => {
    const eggs = getMelindaEggs().filter(e => e !== 'plinth');
    if (eggs.includes('settings')) {
      audio.playPick();
      if (!eggs.includes('heart')) {
        showToast(`💝 Secret (${eggs.length}/2 ♥) — Next: solve the ❤️ Heart!`, 3600);
      } else {
        showToast('💖 All 2/2 Melinda Secrets found! Always ♥', 3600);
      }
      return;
    }
    melindaTapCount++;
    if (melindaTapTimer) clearTimeout(melindaTapTimer);
    melindaTapTimer = setTimeout(() => { melindaTapCount = 0; }, 1600);
    if (melindaTapCount >= 3) {
      melindaTapCount = 0;
      unlockMelindaEgg('settings', '💝 For Melinda — Always!');
    } else {
      audio.playPick();
      showToast(`♥ ${melindaTapCount}/3...`, 900);
    }
  });
  updateMelindaEggBadge();
  bindBtn('btn-toggle-outline', () => {
    isOutlineVisible = !isOutlineVisible;
    if (targetOutlineGroup) targetOutlineGroup.visible = isOutlineVisible;
    const btnOutline = document.getElementById('btn-toggle-outline');
    if (btnOutline) {
      const span = btnOutline.querySelector('span');
      if (span) span.textContent = isOutlineVisible ? 'Guide' : 'Off';
      else btnOutline.textContent = isOutlineVisible ? 'Guide' : 'Off';
      btnOutline.classList.toggle('active', isOutlineVisible);
    }
    audio.playPick();
  });
  bindBtn('btn-next-puzzle', () => {
    if (currentPuzzle && currentPuzzle.startsWith('endless_') && typeof window.generateEndlessBurr === 'function') {
      generateAndLoadEndlessPuzzle(lastEndlessTier || 'random');
      return;
    }
    const curIdx = PUZZLE_ORDER.indexOf(currentPuzzle);
    const nextIdx = (curIdx + 1) % PUZZLE_ORDER.length;
    requestPuzzleSwitch(PUZZLE_ORDER[nextIdx]);
  });
  bindBtn('btn-share-victory', shareVictoryResult);
  bindBtn('btn-endless-generator', openEndlessModal);
  bindBtn('btn-endless-close', closeEndlessModal);
  bindBtn('btn-generate-endless', () => generateAndLoadEndlessPuzzle());
  document.querySelectorAll('.endless-tier-btn').forEach(btn => {
    btn.addEventListener('click', () => selectEndlessTier(btn.dataset.tier));
  });
  bindBtn('btn-inspect-joinery', openJoineryInspector);
  bindBtn('btn-close-inspector', closeJoineryInspector);
  bindBtn('btn-auto-explode', toggleAutoExplode);
  bindBtn('btn-reset-explode', resetExplodeToClosed);

  const explodeSlider = document.getElementById('explode-slider');
  if (explodeSlider) {
    explodeSlider.addEventListener('input', (e) => {
      if (isAutoExploding) {
        toggleAutoExplode();
      }
      const val = Number(e.target.value) / 100;
      setExplosionFactor(val);
    });
  }
  bindBtn('btn-welcome-start', dismissFirstLaunchWelcome);
  bindBtn('btn-finale-close', () => {
    const modal = document.getElementById('grand-finale-modal');
    if (modal) modal.classList.add('hidden');
    audio.playPick();
  });
  bindBtn('btn-tray-left', () => {
    const list = document.getElementById('piece-buttons');
    if (list) list.scrollBy({ left: -140, behavior: 'smooth' });
    audio.playPick();
    setTimeout(updateTrayScrollIndicators, 220);
  });
  bindBtn('btn-tray-right', () => {
    const list = document.getElementById('piece-buttons');
    if (list) list.scrollBy({ left: 140, behavior: 'smooth' });
    audio.playPick();
    setTimeout(updateTrayScrollIndicators, 220);
  });

  // Ad & In-App Purchase Button Bindings
  bindBtn('btn-ad-free', openAdFreeModal);
  bindBtn('btn-ad-free-modal-close', closeAdFreeModal);
  bindBtn('btn-rewarded-ad-close', closeRewardedAdPrompt);
  bindBtn('btn-rewarded-ad-cancel', closeRewardedAdPrompt);
  bindBtn('btn-watch-ad', () => {
    closeRewardedAdPrompt();
    startRewardedAdVideo(() => {
      provideHint();
      showToast('💡 Free Hint Unlocked!');
    });
  });
  bindBtn('btn-hint-go-adfree', () => {
    closeRewardedAdPrompt();
    openAdFreeModal();
  });
  bindBtn('btn-interstitial-go-adfree', () => {
    const overlay = document.getElementById('interstitial-ad-overlay');
    if (overlay) overlay.classList.add('hidden');
    if (interstitialTimer) clearInterval(interstitialTimer);
    if (interstitialAnimFrame) cancelAnimationFrame(interstitialAnimFrame);
    openAdFreeModal();
  });
  bindBtn('btn-help-go-adfree', () => {
    closeHelpModal();
    openAdFreeModal();
  });
  bindBtn('btn-purchase-ad-free', initiateAdFreePurchase);
  bindBtn('btn-restore-purchases', restoreAdFreePurchases);

  const listEl = document.getElementById('piece-buttons');
  if (listEl) {
    listEl.addEventListener('scroll', updateTrayScrollIndicators, { passive: true });
  }
}

function onWindowResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (!w || !h || w <= 0 || h <= 0) return;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  updateCameraPosition();
  updateTrayScrollIndicators();
}

function animate() {
  requestAnimationFrame(animate);

  // Subtle architectural blueprint pulse for target outline
  if (targetOutlineGroup && targetOutlineGroup.visible && targetOutlineGroup.children.length > 0) {
    const shimmer = 0.88 + 0.12 * Math.sin(Date.now() * 0.003);
    targetOutlineGroup.children.forEach(child => {
      if (child.isLineSegments && child.material && child.material.opacity > 0.5) {
        child.material.opacity = 0.95 * shimmer;
      }
    });
  }

  if (isCompleted && !isDragging) {
    spherical.theta += 0.004;
    spherical.phi += (Math.PI / 3.1 - spherical.phi) * 0.03;
    updateCameraPosition();
  }

  if (isInspectorActive && isAutoExploding) {
    autoExplodeTimer += 0.022;
    const factor = 0.5 - 0.5 * Math.cos(autoExplodeTimer);
    setExplosionFactor(factor);
    const slider = document.getElementById('explode-slider');
    if (slider) slider.value = Math.round(factor * 100);
  }

  // Smooth exponential decay of golden snap flash on placed pieces
  if (activePieces && activePieces.length > 0) {
    activePieces.forEach(p => {
      if (p.group && p.group.userData && p.group.userData.flashIntensity > 0.005 && blockedPieceToLift !== p) {
        p.group.userData.flashIntensity *= 0.86;
        const val = p.group.userData.flashIntensity < 0.01 ? 0 : p.group.userData.flashIntensity;
        if (val === 0) p.group.userData.flashIntensity = 0;
        p.group.children.forEach(mesh => {
          if (mesh.material && mesh.material.emissive) {
            if (val === 0) mesh.material.emissive.setHex(0x000000);
            mesh.material.emissiveIntensity = val;
          }
        });
      }
    });
  }

  // Update pooled snap sawdust/gold particles
  if (snapParticleState.active && snapParticles) {
    const t = Math.min(1, (performance.now() - snapParticleState.startTime) / snapParticleState.duration);
    if (t >= 1) {
      snapParticleState.active = false;
      snapParticles.visible = false;
      snapParticles.material.opacity = 0;
    } else {
      const posAttr = snapParticles.geometry.attributes.position;
      const vels = snapParticleState.velocities;
      for (let i = 0; i < posAttr.count; i++) {
        const v = vels[i];
        posAttr.setXYZ(
          i,
          posAttr.getX(i) + v.vx,
          posAttr.getY(i) + v.vy,
          posAttr.getZ(i) + v.vz
        );
        v.vy -= 0.0022;
      }
      posAttr.needsUpdate = true;
      snapParticles.material.opacity = (1 - t) * 0.92;
    }
  }

  if (selectedPiece && !selectedPiece.isPlaced && selectedPiece.group && selectedPiece.group.visible) {
    selectedPiece.group.position.y = getPieceHoverY() + Math.sin(Date.now() * 0.005) * 0.10;
    const anim = selectedPiece.group.userData.rotAnim;
    if (anim) {
      const elapsed = performance.now() - anim.startTime;
      const t = Math.min(1, elapsed / anim.duration);
      if (anim.isBounce) {
        const angle = Math.sin(t * Math.PI) * 0.26; // ~15 deg bounce
        selectedPiece.group.quaternion.setFromAxisAngle(anim.axis, angle);
      } else {
        const ease = 1 - Math.pow(1 - t, 3);
        selectedPiece.group.quaternion.copy(anim.startQuat).slerp(anim.endQuat, ease);
      }
      if (t >= 1) {
        selectedPiece.group.quaternion.identity();
        selectedPiece.group.userData.rotAnim = null;
      }
    }
  }

  if (ghostGroup && ghostGroup.children.length > 0) {
    const pulse = 0.72 + 0.20 * Math.sin(Date.now() * 0.006);
    ghostGroup.children.forEach(mesh => {
      if (mesh.material) {
        mesh.material.opacity = pulse;
        if (mesh.userData && mesh.userData.baseEmissive) {
          mesh.material.emissiveIntensity = mesh.userData.baseEmissive * (0.8 + 0.35 * Math.sin(Date.now() * 0.006));
        }
      }
    });
  }

  if (hintHighlightGroup && hintHighlightGroup.children.length > 0) {
    hintHighlightGroup.children.forEach(mesh => {
      if (mesh.userData && mesh.userData.baseOpacity !== undefined) {
        mesh.material.opacity = mesh.userData.baseOpacity * (0.80 + 0.25 * Math.sin(Date.now() * 0.007));
      } else if (mesh.material) {
        mesh.material.opacity = 0.65 + 0.25 * Math.sin(Date.now() * 0.007);
      }
    });
  }

  if (hintBeaconGroup && hintBeaconGroup.children.length > 0) {
    hintBeaconGroup.children.forEach(beacon => {
      if (beacon.userData && beacon.userData.baseY !== undefined) {
        beacon.position.y = beacon.userData.baseY + Math.sin(Date.now() * 0.007) * 0.22;
        beacon.rotation.y += 0.025;
      }
    });
  }

  try {
    renderer.render(scene, camera);
  } catch (e) {
    // Graceful recovery if WebGL encounters an orientation buffer transition
  }
}

window.addEventListener('DOMContentLoaded', init3D);
