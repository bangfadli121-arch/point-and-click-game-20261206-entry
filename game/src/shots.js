// Deterministic screenshot states: ?shot=start|play|end&seed=1
// Each shot is a real render of the game's own code, frozen in time.
import { LINES } from './dialog.js';
import { showDialogue, hasItem, HOTSPOTS } from './state.js';

export function applyShot(state, shot) {
  state.frozen = true;
  if (shot === 'start') {
    state.timeLeft = 720;
    showDialogue(state, 'Tock', LINES.intro);
    state.hovered = null;
  } else if (shot === 'play') {
    // Mid-game: two gears found, two objects in the satchel, a hint on screen.
    state.flags.paintingOpen = true;
    state.flags.drawerOpen = true;
    state.flags.gear2Found = true;
    state.gearsFound = 2;
    if (!hasItem(state, 'brass-key')) state.items.push('brass-key');
    if (!hasItem(state, 'gear')) state.items.push('gear');
    if (!hasItem(state, 'note')) state.items.push('note');
    state.score = 225;
    state.clicks = 7;
    state.timeLeft = 527; // 8:47 to midnight
    showDialogue(state, 'Tock', LINES.windowBefore);
    state.hovered = HOTSPOTS.find((h) => h.id === 'window') || null;
  } else if (shot === 'end') {
    state.flags.paintingOpen = true;
    state.flags.drawerOpen = true;
    state.flags.gear2Found = true;
    state.flags.gear3Found = true;
    state.gearsFound = 3;
    if (!hasItem(state, 'brass-key')) state.items.push('brass-key');
    if (!hasItem(state, 'gear')) state.items.push('gear');
    if (!hasItem(state, 'note')) state.items.push('note');
    state.score = 512;
    state.clicks = 11;
    state.timeLeft = 318; // 5:18 to spare
    state.won = true;
    showDialogue(state, 'Tock', LINES.win);
    state.hovered = null;
  }
}
