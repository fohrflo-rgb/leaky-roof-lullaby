// Eight nights under a leaky roof. Slots run from left to right; slot numbers from `shelf` on are the shelf, where nothing drips.
// beat: sixteen steps. wish: the note this leak wants (a second one from the moment the wind turns). size: drops until the note climbs.
export const SLOTS = 5, SHELF = 5;
export const NIGHTS = [
  { name: "The first drip", say: ["The roof is dripping again.", "Put something under it. Listen. Now it is a note."], after: "One drip, and she stopped wriggling.",
    leaks: [{ slot: 2, beat: "x...x...x...x...", wish: 2 }], vessels: [{ kind: "jar", base: 2, size: 9, slot: 6 }], goal: 14 },
  { name: "Two of them", say: ["Two drips tonight. A deep one and a bright one.", "Match the colour of the water to the lantern."], after: "Bom, ting. Bom, ting. She is counting.",
    leaks: [{ slot: 1, beat: "x.......x.......", wish: 0 }, { slot: 3, beat: "....x.x.....x.x.", wish: 4 }], vessels: [{ kind: "cup", base: 4, size: 8, slot: 5 }, { kind: "pot", base: 0, size: 8, slot: 7 }], goal: 22 },
  { name: "Let it fill", say: ["No cup we own sings that note.", "But water climbs. Let it fill, and the note climbs with it."], after: "Half full is a note as well.",
    leaks: [{ slot: 1, beat: "x...x...x...x...", wish: 3 }, { slot: 3, beat: "..x...x...x.x...", wish: 5 }], vessels: [{ kind: "jar", base: 2, size: 6, slot: 5 }, { kind: "cup", base: 4, size: 6, slot: 7 }], goal: 28 },
  { name: "One pot, two leaks", say: ["We have run out of pots.", "They take turns, though. Carry it across in between."], after: "Left, right, left, right. Like rocking her.",
    leaks: [{ slot: 1, beat: "x.x.x...........", wish: 1 }, { slot: 3, beat: "........x.x.x...", wish: 1 }], vessels: [{ kind: "pot", base: 1, size: 14, slot: 1 }], goal: 24 },
  { name: "The wind turns", say: ["Listen to the wind. It will turn in the night.", "When the lanterns change, change with them."], after: "The wind turned. She only turned over.",
    leaks: [{ slot: 0, beat: "x.....x.........", wish: [0, 2] }, { slot: 2, beat: "....x.....x.....", wish: [2, 4] }, { slot: 4, beat: "..x.....x...x.x.", wish: [4, 0] }], vessels: [{ kind: "pot", base: 0, size: 10, slot: 5 }, { kind: "jar", base: 2, size: 10, slot: 6 }, { kind: "cup", base: 4, size: 10, slot: 7 }], goal: 44, turnAt: 21 },
  { name: "Small cups", say: ["Grandmother's coffee cups. Very pretty. Very small.", "Tip them out before they run over."], after: "Nine tiny floods, and not one on the floor.",
    leaks: [{ slot: 1, beat: "x..x..x...x..x..", wish: 5 }, { slot: 3, beat: "..x..x..x...x...", wish: 7 }], vessels: [{ kind: "cup", base: 5, size: 4, slot: 5 }, { kind: "thimble", base: 7, size: 4, slot: 6 }], goal: 40 },
  { name: "Changing places", say: ["Three leaks, two pots, and a very light sleeper.", "Hush. Watch when they rest."], after: "I think I am better at this than the roof is.",
    leaks: [{ slot: 0, beat: "x...x...........", wish: 0 }, { slot: 2, beat: "..x...x...x...x.", wish: 4 }, { slot: 4, beat: "........x...x...", wish: 0 }], vessels: [{ kind: "pot", base: 0, size: 12, slot: 5 }, { kind: "cup", base: 4, size: 7, slot: 6 }], goal: 40 },
  { name: "The whole roof", say: ["Oh dear. That is the whole roof.", "Never mind. We know this song by now."], after: "They came to mend the roof today. She asked them to leave one hole.",
    leaks: [{ slot: 0, beat: "x.......x.......", wish: [0, 1] }, { slot: 1, beat: "....x.......x...", wish: [2, 3] }, { slot: 3, beat: "..x...x...x...x.", wish: [4, 5] }, { slot: 4, beat: ".......x.....x.x", wish: [7, 7] }], vessels: [{ kind: "pot", base: 0, size: 9, slot: 5 }, { kind: "jar", base: 2, size: 9, slot: 6 }, { kind: "cup", base: 4, size: 11, slot: 7 }, { kind: "thimble", base: 7, size: 9, slot: 8 }], goal: 70, turnAt: 34 },
];
