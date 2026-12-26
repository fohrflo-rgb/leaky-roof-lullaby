// Films the trailer: a calm player at work. PW=<playwright> CHROME=<chromium> [FPS=30] node tools/film.mjs <url> <out.mp4>
import { camera } from "./camera.mjs"; import { choose, next } from "./player.mjs";
const [url, out] = process.argv.slice(2), { p, FPS, real, skip, frame, hold, to, finish, cuts } = await camera(url, out, { seconds: 150 });
const state = () => p.evaluate(() => { const s = window.game.state; return { n: s.n, phase: s.phase, sleep: s.sleep, goal: s.goal, step: s.step, turn: s.turn, vessels: s.vessels, leaks: s.leaks }; }), view = s => ({ step: s.step, turn: s.turn, l: { leaks: s.leaks }, vessels: s.vessels }), spot = slot => p.evaluate(slot => window.game.room.screen(slot, 0.45), slot);
async function act(a, pace = 0.32) { const s = await state(), v = s.vessels[a[1]], from = await spot(v.slot); await to(from.x + 4, from.y + 4, pace); await p.mouse.down(); if (a[0] === "tip") { await p.mouse.up(); await hold(0.1); return; } const g = await spot(a[2]); await to(g.x + 4, g.y + 4, pace + 0.08); await p.mouse.up(); await hold(0.06); }
/** Plays for some seconds, or until the night is over. */
async function play(seconds, pace) { for (let i = 0; i < seconds * FPS; ) { const s = await state(); if (s.phase !== "play") return true; const a = choose(view(s)); if (a) { const t = Date.now(); await act(a, pace); i += Math.round((pace * 2 + 0.2) * FPS); } else { await hold(0.12); i += Math.round(0.12 * FPS); } } return false; }
/** Starts a night that has been going on for a while. */
async function night(n, share, tune = 0.5) { cuts.push([]); await p.evaluate(n => window.game.start(n), n); await real(1200); await p.evaluate(([n, share]) => window.game.skipTo(share), [n, share]); }

cuts.push([]); await hold(2.4); const go = await p.locator("#begin").boundingBox(); await to(go.x + go.width / 2, go.y + go.height / 2, 0.8); await p.mouse.down(); await p.mouse.up(); await real(1500); await hold(5.4); await act(["move", 0, 2], 0.6); await hold(6);
await night(1, 0.3); await play(9, 0.34); await night(3, 0.35); await play(11, 0.3); await night(4, 0.36); await play(11, 0.32); await night(7, 0.62); await play(40, 0.3);
for (let i = 0; i < 16 * FPS; i++) { await frame(); if ((await state()).phase === "after") break; } await hold(1); const q = await p.locator("#next").boundingBox(); await to(q.x + q.width / 2, q.y + q.height / 2, 0.5); await p.mouse.down(); await p.mouse.up(); await p.evaluate(() => { document.getElementById("film-hand").style.display = "none"; }); await hold(4); await finish();
