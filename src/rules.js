// The rain keeps time. Every leak drips in its own pattern; whatever stands below it turns the drop into a note.
// A vessel climbs one note each time `size` drops have fallen into it, three times, then it is full.
export const STEPS = 16, RISE = 3;
export const parse = level => ({ ...level, leaks: level.leaks.map((k, i) => ({ id: i, beat: [...k.beat].map(c => c === "x"), wish: [].concat(k.wish), slot: k.slot })), vessels: level.vessels.map((v, i) => ({ id: i, ...v })) });

export function fresh(level) {
  const l = parse(level);
  return { l, step: 0, sleep: 0, best: 0, done: false, turn: 0, vessels: l.vessels.map(v => ({ ...v, drops: v.drops ?? 0, slot: v.slot, busy: 0 })) };
}
export const note = v => v.base + Math.min(RISE, Math.floor(v.drops / v.size));
export const full = v => v.drops >= v.size * (RISE + 1);
/** Which note a leak asks for. Some change their mind when the child is half asleep. */
export const wish = (s, k) => k.wish[Math.min(k.wish.length - 1, s.turn)];
export const at = (s, slot) => s.vessels.find(v => v.slot === slot && !v.busy);

/** Moves a vessel; if something stands there already, the two change places. */
export function move(s, id, slot) {
  const v = s.vessels[id], other = s.vessels.find(o => o.slot === slot && o !== v); if (other) other.slot = v.slot; v.slot = slot; return other ?? null;
}
/** Tips the water out. For `busy` steps the vessel catches nothing. */
export function tip(s, id, busy = 2) { const v = s.vessels[id]; if (!v.drops || v.busy) return false; v.drops = 0; v.busy = busy; return true; }

/** One step of the rain. Returns what the drops hit: { leak, slot, kind: "right" | "low" (still filling) | "wrong" | "spill" | "floor", note, vessel }. `held` is the vessel in the hand. */
export function rain(s, held = -1) {
  const hits = [], i = s.step % STEPS;
  for (const k of s.l.leaks) if (k.beat[i]) {
    const v = s.vessels.find(v => v.slot === k.slot && !v.busy && v.id !== held);
    if (!v) { hits.push({ leak: k.id, slot: k.slot, kind: "floor" }); continue; }
    if (full(v)) { hits.push({ leak: k.id, slot: k.slot, kind: "spill", note: note(v), vessel: v.id }); continue; }
    const n = note(v); hits.push({ leak: k.id, slot: k.slot, kind: n === wish(s, k) ? "right" : n < wish(s, k) ? "low" : "wrong", note: n, vessel: v.id }); v.drops++;
  }
  for (const v of s.vessels) if (v.busy) v.busy--;
  for (const h of hits) s.sleep = Math.max(0, s.sleep + { right: 1, low: 0, wrong: -0.25, spill: -1, floor: -1 }[h.kind]);
  s.best = Math.max(s.best, s.sleep); if (s.l.turnAt && s.turn === 0 && s.sleep >= s.l.turnAt) { s.turn = 1; hits.turned = true; } s.step++; if (s.sleep >= s.l.goal) s.done = true; return hits;
}
