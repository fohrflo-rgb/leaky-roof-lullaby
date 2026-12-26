// Plays the real game with a real mouse on a frozen clock. PW=<playwright> CHROME=<chromium> node e2e/play.mjs nights|hands <url> [from,to]
import assert from "node:assert/strict"; import { createRequire } from "node:module"; import { choose } from "../tools/player.mjs"; const { chromium } = createRequire(import.meta.url)(process.env.PW), [what, url, range = "0,7"] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROME, args: (process.env.GL ?? "--use-angle=vulkan --enable-features=Vulkan --ignore-gpu-blocklist").split(" ") }), err = [];
async function open(o = {}) {
  const p = await (await b.newContext({ viewport: { width: 760, height: 560 }, reducedMotion: "reduce", ...o })).newPage(); p.on("pageerror", e => err.push(String(e))); p.on("console", m => m.type() === "error" && err.push(m.text()));
  await p.addInitScript(() => { window.AudioContext = class extends OfflineAudioContext { constructor() { super(2, 48000, 48000); } get currentTime() { return performance.now() / 1000; } resume() { return Promise.resolve(); } }; });
  await p.clock.install({ time: 0 }); await p.goto(url + "#test"); await p.waitForFunction(() => window.game); await p.clock.pauseAt(60000); return p;
}
const state = p => p.evaluate(() => { const s = window.game.state; return { ...s, leaks: s.leaks.map(({ soon, ...k }) => k) }; }), spot = (p, slot) => p.evaluate(slot => window.game.room.screen(slot, 0.45), slot), go = (p, ms) => p.clock.runFor(ms);
const view = s => ({ step: s.step, turn: s.turn, l: { leaks: s.leaks }, vessels: s.vessels });
async function act(p, a, finger) {
  const s = await state(p), v = s.vessels[a[1]], from = await spot(p, v.slot); if (a[0] === "tip") { finger ? await p.touchscreen.tap(from.x, from.y) : await p.mouse.click(from.x, from.y); return; }
  const to = await spot(p, a[2]); await p.mouse.move(from.x, from.y); await p.mouse.down(); await p.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2); await go(p, 60); await p.mouse.move(to.x, to.y); await go(p, 60); await p.mouse.up();
}
if (what === "nights") {
  const [from, to] = range.split(",").map(Number); await Promise.all([0, 1].map(async part => { const p = await open(); await p.click("#begin"); for (let n = from + part; n <= to; n += 2) {
    await p.evaluate(n => window.game.start(n), n); let acts = 0, t = 0; for (; t < 110; t += 0.9) { await go(p, 900 - 120); const s = await state(p); if (s.phase !== "play") break; const a = choose(view(s)); if (a) { await act(p, a); acts++; } else await go(p, 120); }
    const s = await state(p); console.log(n + 1, s.phase, Math.round(t), "s", acts, "Griffe"); assert.notEqual(s.phase, "play", `night ${n + 1} was not sung to sleep`);
  } }));
} else {
  const p = await open(); assert.equal((await state(p)).phase, "title"); await p.click("#begin"); await go(p, 500); let s = await state(p); assert.equal(s.vessels[0].slot, 6);
  await act(p, ["move", 0, 2]); s = await state(p); assert.equal(s.vessels[0].slot, 2); await go(p, 9000); s = await state(p); assert.ok(s.sleep > 3, "drops became notes"); const before = s.vessels[0].drops; assert.ok(before > 0); await act(p, ["tip", 0]); assert.equal((await state(p)).vessels[0].drops, 0);
  await act(p, ["move", 0, 7]); assert.equal((await state(p)).vessels[0].slot, 7); // back to the rug, now with the keyboard
  await p.focus("#scene"); await p.keyboard.press("8"); await p.keyboard.press("Space"); await p.keyboard.press("3"); await p.keyboard.press("Space"); assert.equal((await state(p)).vessels[0].slot, 2); await go(p, 6000); await p.keyboard.press("Enter"); assert.ok((await state(p)).vessels[0].drops <= 1);
  for (let i = 0; i < 40 && (await state(p)).phase === "play"; i++) { await go(p, 1000); } for (let i = 0; i < 20 && (await state(p)).phase !== "after"; i++) await go(p, 1000); assert.equal((await state(p)).phase, "after"); await p.click("#next"); assert.equal((await state(p)).n, 1);
  await p.click("#open-nights"); assert.equal(await p.locator("#nights li button:not([disabled])").count(), 2); await p.keyboard.press("Escape");
  const m = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await m.tap("#begin"); await go(m, 600); await act(m, ["move", 0, 2]); assert.equal((await state(m)).vessels[0].slot, 2); await go(m, 5000); assert.ok((await state(m)).vessels[0].drops > 0); await act(m, ["tip", 0], true); assert.equal((await state(m)).vessels[0].drops, 0); assert.ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}
assert.deepEqual(err, []); console.log(what, "fehlerfrei"); await b.close();
