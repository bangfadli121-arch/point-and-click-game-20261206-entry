// Bootstrap: HUD, inventory strip, overlays, the render loop and the timer.
import { freshState, ITEMS, formatTime, starCount, hideDialogue, showDialogue } from './state.js';
import { LINES } from './dialog.js';
import { render, buildLayout } from './render.js';
import { wireInput } from './input.js';
import { applyShot } from './shots.js';
import { isMuted, toggleMuted, playClick, playTick } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');
const layout = buildLayout(seed);

const state = freshState();
if (shot) applyShot(state, shot);

// ---- inventory icons (inline SVG, drawn by us) ----
const ICONS = {
  key:
    '<svg viewBox="0 0 34 34" fill="none" stroke="#ffd94d" stroke-width="2.4" stroke-linecap="round">' +
    '<circle cx="11" cy="11" r="6" fill="#c9a227"/>' +
    '<path d="M15 15 L28 28 M24 24 L28 20 M20 20 L24 16"/></svg>',
  gear:
    '<svg viewBox="0 0 34 34" fill="#c9a227" stroke="#7a5a10" stroke-width="1.6">' +
    '<path d="M17 6 L19 9 L22 7 L23 11 L27 11 L26 15 L30 17 L27 20 L28 24 L24 24 L22 28 L19 26 L17 29 L15 26 L12 28 L10 24 L6 24 L7 20 L4 17 L8 15 L7 11 L11 11 L12 7 L15 9 Z"/>' +
    '<circle cx="17" cy="17" r="4" fill="#8a6a1a"/></svg>',
  note:
    '<svg viewBox="0 0 34 34" fill="#f4ead0" stroke="#8a6a2a" stroke-width="1.6">' +
    '<rect x="8" y="4" width="18" height="26" rx="2"/>' +
    '<path d="M12 11 H22 M12 16 H22 M12 21 H18" stroke="#2c1a0c" stroke-width="1.6"/></svg>',
};

function renderInventory() {
  const slots = document.getElementById('slots');
  slots.innerHTML = '';
  const total = 6;
  for (let i = 0; i < total; i++) {
    const div = document.createElement('div');
    const id = state.items[i];
    if (!id) {
      div.className = 'slot empty';
      slots.appendChild(div);
      continue;
    }
    const item = ITEMS[id];
    div.className = 'slot' + (state.selectedItem === id ? ' selected' : '');
    div.title = item.name + ' — click to select, then click a spot in the room';
    div.innerHTML = ICONS[item.icon] + '<span class="slot-name">' + item.name + '</span>';
    div.addEventListener('click', () => {
      playClick();
      state.selectedItem = state.selectedItem === id ? null : id;
      renderInventory();
    });
    slots.appendChild(div);
  }
}

function renderHud() {
  document.getElementById('gears-count').textContent = state.gearsFound + '/3';
  document.getElementById('score-count').textContent = state.score;
  document.getElementById('clicks-count').textContent = state.clicks;
  document.getElementById('timer-count').textContent = formatTime(state.timeLeft);
}

function renderDialogue() {
  const box = document.getElementById('dialogue');
  // The win panel speaks for itself; keep the dialogue out of its way.
  if (state.dialogue && !state.won) {
    box.hidden = false;
    document.getElementById('dialogue-speaker').textContent = state.dialogue.speaker;
    document.getElementById('dialogue-text').textContent = state.dialogue.text;
  } else {
    box.hidden = true;
  }
}

function renderOverlays() {
  const win = document.getElementById('win-screen');
  const fail = document.getElementById('fail-screen');
  win.hidden = !state.won;
  fail.hidden = !state.lost;
  if (state.won) {
    const stars = starCount(state);
    document.getElementById('win-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    document.getElementById('win-score').textContent = state.score;
    document.getElementById('win-time').textContent = formatTime(state.timeLeft);
    document.getElementById('win-clicks').textContent = state.clicks;
  }
}

function syncDom() {
  renderHud();
  renderInventory();
  renderDialogue();
  renderOverlays();
}

wireInput(canvas, state, { onAction: syncDom });

document.getElementById('mute-btn').addEventListener('click', (event) => {
  const nowMuted = toggleMuted();
  event.currentTarget.textContent = nowMuted ? 'Sound: Off' : 'Sound: On';
});
document.getElementById('play-again-btn').addEventListener('click', () => window.location.reload());
document.getElementById('try-again-btn').addEventListener('click', () => window.location.reload());

// Opening line on a fresh game (not in shot mode).
if (!shot) showDialogue(state, 'Tock', LINES.intro);
syncDom();

// ---- timer + render loop ----
let lastTick = performance.now();
let lastWholeSecond = Math.ceil(state.timeLeft);

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  const t = now / 1000;

  if (!state.frozen && !state.won && !state.lost) {
    if (state.started) {
      state.timeLeft -= dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole > 0 && whole <= 10) playTick();
        renderHud();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.lost = true;
        showDialogue(state, 'Tock', LINES.fail);
        syncDom();
      }
    }
  }

  render(ctx, state, layout, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: the playtest drives the game through real clicks,
// but these let it read state and assert the puzzle advanced.
window.__clockmaker = { state };
