// Synthesized retro-modern Web Audio SFX with musical rising pentatonic combo chimes
let enabled = true;
let ctx = null;
let lastToneTime = 0;
let comboStreak = 0;
let lastClearTime = 0;

// C-major pentatonic scale frequencies for joyful, non-fatiguing combo climbs
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isSoundEnabled() {
  return enabled;
}

export function toggleSound() {
  enabled = !enabled;
  if (enabled) playTone(523.25, 0.07, 'sine', 0.08);
  return enabled;
}

export function playTone(freq, dur = 0.08, type = 'triangle', vol = 0.08, bypassThrottle = false) {
  if (!enabled) return;
  const now = performance.now();
  if (!bypassThrottle && now - lastToneTime < 22) return;
  lastToneTime = now;
  const ac = ensureCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch (_) {}
}

export function playChord(freqs, dur = 0.18, type = 'triangle', vol = 0.06) {
  if (!enabled) return;
  freqs.forEach((f, idx) => {
    setTimeout(() => playTone(f, dur, type, vol, true), idx * 38);
  });
}

function playComboClear(isBig = false) {
  const now = performance.now();
  if (now - lastClearTime < 5500) comboStreak = Math.min(PENTATONIC.length - 1, comboStreak + 1);
  else comboStreak = 0;
  lastClearTime = now;

  const base = PENTATONIC[comboStreak];
  if (isBig) {
    playChord([base, base * 1.25, base * 1.5, base * 2], 0.22, 'triangle', 0.075);
  } else {
    playChord([base, base * 1.25, base * 1.5], 0.16, 'triangle', 0.065);
  }
}

export const SFX = {
  move: () => playTone(280, 0.028, 'triangle', 0.045),
  rotate: () => playTone(440, 0.045, 'triangle', 0.055),
  lock: () => playTone(175, 0.055, 'triangle', 0.075),
  clear: () => playComboClear(false),
  bigClear: () => playComboClear(true),
  blast: () => playTone(92, 0.22, 'sawtooth', 0.11),
  melt: () => playChord([480, 640], 0.12, 'sine', 0.07),
  flip: () => playChord([330, 494, 659], 0.14, 'sine', 0.075),
  perk: () => playChord([523.25, 659.25, 783.99, 1046.5], 0.2, 'triangle', 0.08),
  win: () => playChord([523.25, 659.25, 783.99, 1046.5, 1318.51], 0.28, 'triangle', 0.085),
  hazard: () => playTone(120, 0.15, 'sawtooth', 0.085),
  gameOver: () => playChord([330, 277, 220], 0.24, 'sawtooth', 0.065)
};
