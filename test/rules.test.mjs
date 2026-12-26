import test from "node:test"; import assert from "node:assert/strict"; import { fresh, rain, move, tip, STEPS } from "../src/rules.js"; import { NIGHTS, SHELF, SLOTS } from "../src/levels.js"; import { choose } from "../tools/player.mjs";
/** One action, then `pause` steps of nothing. */
export function play(level, pause = 3, max = 16 * 60) {
  const s = fresh(level); let rest = 0, acts = 0; const count = { right: 0, low: 0, wrong: 0, spill: 0, floor: 0 };
  while (!s.done && s.step < max) {
    if (rest) rest--; else { const act = choose(s); if (act) { act[0] === "tip" ? tip(s, act[1]) : move(s, act[1], act[2]); acts++; rest = pause; } }
    for (const h of rain(s)) count[h.kind]++;
  }
  return { loops: s.step / STEPS, acts, done: s.done, ...count };
}
test("every night can be sung to sleep by a slow player", () => { for (const n of NIGHTS) { const r = play(n); console.log(n.name.padEnd(20), JSON.stringify(r)); assert.ok(r.done, n.name); assert.ok(r.loops <= 26, n.name + " takes too long"); } });
test("doing nothing never helps", () => { for (const n of NIGHTS) { const s = fresh({ ...n, vessels: n.vessels.map((v, i) => ({ ...v, slot: SHELF + i })) }); for (let i = 0; i < 160; i++) rain(s); assert.equal(s.sleep, 0); assert.ok(!s.done); } });
test("water climbs, spills, and can be tipped out", () => { const s = fresh({ leaks: [{ slot: 0, beat: "xxxxxxxxxxxxxxxx", wish: 9 }], vessels: [{ base: 1, size: 2, slot: 0 }], goal: 99 }); const seen = []; for (let i = 0; i < 9; i++) seen.push(rain(s)[0]); assert.deepEqual(seen.map(h => h.note), [1, 1, 2, 2, 3, 3, 4, 4, 4]); assert.equal(seen[8].kind, "spill"); assert.ok(tip(s, 0)); assert.equal(rain(s)[0].kind, "floor"); rain(s); assert.equal(rain(s)[0].note, 1); });
test("a held vessel catches nothing, moving onto another swaps them", () => { const s = fresh({ leaks: [{ slot: 0, beat: "xxxxxxxxxxxxxxxx", wish: 1 }], vessels: [{ base: 1, size: 9, slot: 0 }, { base: 2, size: 9, slot: 1 }], goal: 99 }); assert.equal(rain(s, 0)[0].kind, "floor"); move(s, 1, 0); assert.deepEqual(s.vessels.map(v => v.slot), [1, 0]); assert.equal(rain(s)[0].note, 2); });
test("levels are well formed", () => { for (const n of NIGHTS) { for (const k of n.leaks) { assert.equal(k.beat.length, STEPS); assert.ok(k.slot < SLOTS); } assert.equal(new Set(n.vessels.map(v => v.slot)).size, n.vessels.length); } });
