// Dialogue lines. Tock the cat remembers what the player has already done,
// so hints change as the puzzle progresses.
export const LINES = {
  intro:
    'Mrrp! The Great Clock stopped at eleven forty-seven, and midnight is coming. ' +
    'Its three gears are lost somewhere in this study. Find them, fit them, and wind it — or the town sleeps in silence.',
  paintingBefore:
    'That landscape hides more than hills, human. Paintings in this house keep secrets.',
  paintingFound:
    'A brass key! It was tucked behind the painting all along. Something in this room is locked, I can smell it.',
  drawerLocked:
    'Locked tight. The drawer wants a small brass key — the kind paintings hide.',
  drawerOpened:
    'A gear! And a note in the old master\u2019s hand. One gear home, two to go.',
  bookshelfBefore:
    'The books lean like tired scholars. One of them is hiding something round and brassy.',
  bookshelfFound:
    'There — between the atlas and the almanac! The second gear. Only one left now.',
  windowBefore:
    'Moonlight is a fine detective. Look where it falls on the sill.',
  windowFound:
    'The third gear, asleep in the moonlight! Now — to the Great Clock, quickly!',
  clockNeedsGears:
    'The Great Clock is hungry for gears. It needs three before it will tick again.',
  clockReady:
    'All three gears! Fit them in, wind the key, and listen for the chime!',
  win:
    'Purrr… Listen! The Great Clock lives again. You did it, human. Best clockmaker\u2019s friend I ever had.',
  fail:
    'Midnight… and the clock still sleeps. Don\u2019t fret — the gears are still here. Try again.',
  catIdle: [
    'Mrrp. I supervise. You fetch.',
    'My tail says the window is interesting tonight.',
    'I once caught a gear. It did not run far.',
    'The clockmaker used to hum while he worked. I remember the tune.',
    'If you get stuck, follow the moonlight. Or the smell of brass.',
  ],
};

export function hintFor(state) {
  if (state.won) return LINES.win;
  if (state.gearsFound === 3) return LINES.clockReady;
  if (!state.flags.paintingOpen) return LINES.paintingBefore;
  if (!state.flags.drawerOpen) return LINES.drawerLocked;
  if (!state.flags.gear2Found) return LINES.bookshelfBefore;
  if (!state.flags.gear3Found) return LINES.windowBefore;
  return LINES.clockReady;
}
