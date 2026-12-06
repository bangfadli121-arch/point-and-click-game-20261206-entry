// Procedural WebAudio sounds: no audio files, everything is synthesised.
let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (_e) {
    ctx = null;
  }
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (_e) {
    // Sound is decoration; never break the game.
  }
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.10);
}

export function playPickup() {
  tone(880, 0.12, 'sine', 0.12);
  tone(1318, 0.18, 'sine', 0.10, 0.09);
}

export function playUnlock() {
  tone(392, 0.1, 'square', 0.06);
  tone(523, 0.12, 'square', 0.06, 0.09);
  tone(659, 0.2, 'square', 0.06, 0.18);
}

export function playTick() {
  tone(1180, 0.04, 'sine', 0.035);
}

export function playWin() {
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, i * 0.13));
}

export function playMeow() {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t0);
    osc.frequency.linearRampToValueAtTime(920, t0 + 0.16);
    osc.frequency.linearRampToValueAtTime(540, t0 + 0.38);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 0.45);
  } catch (_e) {
    // ignore
  }
}
