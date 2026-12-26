// A calm player for tests and films. Looks at the lanterns and the water, never at the code: returns ["tip", vessel] or ["move", vessel, slot] or null.
import { STEPS, note, wish, full } from "../src/rules.js";
export const next = (s, k) => { for (let i = 0; i < STEPS; i++) if (k.beat[(s.step + i) % STEPS]) return i; return 99; };
export function choose(s) {
  const soon = s.l.leaks.map(k => ({ k, in: next(s, k) })).sort((a, b) => a.in - b.in);
  for (const v of s.vessels) { const k = s.l.leaks.find(k => k.slot === v.slot), ahead = k && next(s, k); if (v.drops && k && ahead >= 2 && (full(v) || note(v) > wish(s, k)) && v.base <= wish(s, k)) return ["tip", v.id]; }
  for (const { k, in: d } of soon) {
    const here = s.vessels.find(v => v.slot === k.slot), w = wish(s, k), good = v => note(v) === w && !full(v), may = v => v.base <= w && v.base + 3 >= w; if (here && (good(here) || (note(here) < w && may(here)))) continue;
    const free = s.vessels.filter(v => v !== here && may(v) && !v.busy).filter(v => { const o = s.l.leaks.find(q => q.slot === v.slot); return !o || next(s, o) > d || !(v.base <= wish(s, o) && v.base + 3 >= wish(s, o)); }).sort((a, b) => good(b) - good(a) || Math.abs(note(a) - w) - Math.abs(note(b) - w))[0];
    if (free && d < 8) return ["move", free.id, k.slot];
  }
  return null;
}
