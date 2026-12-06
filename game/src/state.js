// Game state and the puzzle chain. One click at a time, no combining
// everything with everything: each hotspot answers only its own question.
import { LINES, hintFor } from './dialog.js';
import { playClick, playPickup, playUnlock, playWin, playMeow } from './audio.js';

export const TIME_LIMIT = 720; // 12 minutes until midnight
export const WIN_SCORE_BONUS = 150;

export const ITEMS = {
  'winding-key': { id: 'winding-key', name: 'Winding Key', icon: 'key' },
  'brass-key': { id: 'brass-key', name: 'Brass Key', icon: 'key' },
  gear: { id: 'gear', name: 'Clock Gear', icon: 'gear' },
  note: { id: 'note', name: 'Old Note', icon: 'note' },
};

export const HOTSPOTS = [
  { id: 'painting', label: 'Landscape Painting', rect: [80, 110, 200, 160] },
  { id: 'clock', label: 'The Great Clock', rect: [470, 118, 160, 482] },
  { id: 'window', label: 'Moonlit Window', rect: [760, 110, 200, 212] },
  { id: 'bookshelf', label: 'Bookshelf', rect: [1020, 110, 220, 460] },
  { id: 'drawer', label: 'Desk Drawer', rect: [118, 458, 204, 102] },
  { id: 'cat', label: 'Tock the Cat', rect: [330, 372, 116, 108] },
];

export function freshState() {
  return {
    gearsFound: 0,
    items: ['winding-key'],
    selectedItem: null,
    flags: {
      paintingOpen: false,
      drawerOpen: false,
      gear2Found: false,
      gear3Found: false,
    },
    score: 0,
    clicks: 0,
    timeLeft: TIME_LIMIT,
    won: false,
    lost: false,
    dialogue: null, // { speaker, text }
    hovered: null,
    catIdleIndex: 0,
    started: false,
    frozen: false, // screenshots freeze the timer
  };
}

export function hasItem(state, id) {
  return state.items.includes(id);
}

function addItem(state, id) {
  if (!hasItem(state, id)) state.items.push(id);
}

export function showDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function hideDialogue(state) {
  state.dialogue = null;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

function addScore(state, points) {
  state.score += points;
}

// The heart of the game: what one click on a hotspot does.
export function clickHotspot(state, id) {
  if (state.won || state.lost || state.frozen) return;
  state.clicks += 1;
  state.started = true;

  switch (id) {
    case 'painting': {
      if (!state.flags.paintingOpen) {
        state.flags.paintingOpen = true;
        addItem(state, 'brass-key');
        addScore(state, 25);
        playPickup();
        showDialogue(state, 'Tock', LINES.paintingFound);
      } else {
        playClick();
        showDialogue(state, 'Tock', 'The painting hangs open now. Its secret is already yours.');
      }
      break;
    }
    case 'drawer': {
      if (!state.flags.drawerOpen) {
        if (hasItem(state, 'brass-key')) {
          state.flags.drawerOpen = true;
          state.gearsFound += 1;
          addItem(state, 'gear');
          addItem(state, 'note');
          addScore(state, 100);
          playUnlock();
          showDialogue(state, 'Tock', LINES.drawerOpened);
        } else {
          playClick();
          showDialogue(state, 'Tock', LINES.drawerLocked);
        }
      } else {
        playClick();
        showDialogue(state, 'Tock', 'The drawer is empty now — the gear and the note are with you.');
      }
      break;
    }
    case 'bookshelf': {
      if (!state.flags.gear2Found) {
        state.flags.gear2Found = true;
        state.gearsFound += 1;
        addScore(state, 100);
        playPickup();
        showDialogue(state, 'Tock', LINES.bookshelfFound);
      } else {
        playClick();
        showDialogue(state, 'Tock', 'Dusty atlases, sleepy almanacs — and no more gears hiding here.');
      }
      break;
    }
    case 'window': {
      if (!state.flags.gear3Found) {
        state.flags.gear3Found = true;
        state.gearsFound += 1;
        addScore(state, 100);
        playPickup();
        showDialogue(state, 'Tock', LINES.windowFound);
      } else {
        playClick();
        showDialogue(state, 'Tock', 'The moon keeps watch over the rooftops. Nothing left on the sill.');
      }
      break;
    }
    case 'clock': {
      if (state.gearsFound >= 3) {
        state.won = true;
        const timeBonus = Math.round(state.timeLeft / 10);
        addScore(state, WIN_SCORE_BONUS + timeBonus);
        playWin();
        showDialogue(state, 'Tock', LINES.win);
      } else {
        playClick();
        showDialogue(state, 'Tock', LINES.clockNeedsGears);
      }
      break;
    }
    case 'cat': {
      playMeow();
      if (state.gearsFound >= 3) {
        showDialogue(state, 'Tock', LINES.clockReady);
      } else if (state.dialogue && state.dialogue.text === LINES.intro) {
        showDialogue(state, 'Tock', hintFor(state));
      } else {
        const line = LINES.catIdle[state.catIdleIndex % LINES.catIdle.length];
        state.catIdleIndex += 1;
        showDialogue(state, 'Tock', line);
      }
      break;
    }
    default:
      playClick();
  }
  state.selectedItem = null;
}

export function starCount(state) {
  if (!state.won) return 0;
  if (state.score >= 500 && state.clicks <= 15) return 3;
  if (state.score >= 400) return 2;
  return 1;
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}
