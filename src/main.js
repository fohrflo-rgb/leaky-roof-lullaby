import "@fontsource-variable/literata/wght.css"; import "@fontsource-variable/literata/wght-italic.css"; import "@fontsource/caveat/latin-600.css"; import "./style.css";
import { NIGHTS, SHELF } from "./levels.js"; import { fresh, rain, move, tip, note, wish, full, STEPS } from "./rules.js"; import { createRoom } from "./room.js"; import * as sound from "./sound.js"; import { say, hush, fetchNight } from "./voices.js";

const $ = q => document.getElementById(q), room = createRoom($("scene")), KEY = "leaky-roof-lullaby", STEP = 0.29;
const saved = (() => { try { return { done: 0, sound: true, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { done: 0, sound: true }; } })(), keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private windows may refuse */ } };
let n = 0, s = fresh(NIGHTS[0]), phase = "title", zero = 0, held = null, cursor = null, carrying = null, run = 0, seen = { floor: 0, high: 0, low: 0 }, after = 0;
const now = () => sound.context() ? sound.now() : performance.now() / 1000, wait = ms => new Promise(f => setTimeout(f, ms)), panOf = slot => slot < SHELF ? (slot - 2) / 2.6 : (slot - 6.5) / 3;

async function speak(lines, first) { const mine = ++run, box = $("talk"); for (const [i, text] of lines.entries()) { box.textContent = text; box.classList.add("on"); const long = say(`${n}-${first + i}`); await wait(Math.max(long * 1000 + 450, 900 + text.length * 45)); if (mine !== run) return false; } box.classList.remove("on"); return true; }
function quietly() { run++; hush(); $("talk").classList.remove("on"); }
let helpTimer = 0; function help(text, ms = 5200) { const h = $("help"); clearTimeout(helpTimer); h.textContent = text; h.classList.toggle("on", !!text); $("status").textContent = text; if (text) helpTimer = setTimeout(() => h.classList.remove("on"), ms); }

function start(k) {
  quietly(); help(""); n = k; s = fresh(NIGHTS[n]); phase = "play"; held = carrying = null; cursor = null; seen = { floor: 0, high: 0, low: 0 }; room.set(s); room.mark(null); fetchNight(n); sound.weather(0.05); room.cover(false); $("title").hidden = $("next-row").hidden = true; $("bar").hidden = false; $("where").textContent = `Night ${n + 1} · ${NIGHTS[n].name}`; meter();
  zero = now() + (n ? 1.4 : 2.4); speak(NIGHTS[n].say, 0).then(ok => { if (ok && n === 0 && phase === "play" && s.vessels[0].slot !== 2) help("Drag the jar under the drip.", 9000); });
}
function meter() { const p = Math.min(100, s.sleep / s.l.goal * 100); $("sleep").firstElementChild.style.width = p + "%"; $("sleep").lastElementChild.style.left = p + "%"; $("sleep").setAttribute("aria-valuenow", Math.round(p)); }

function step(due) {
  const share = Math.min(1, s.sleep / s.l.goal); sound.band(s.step, phase === "play" ? share : 1, due, STEP); const hits = rain(s, held?.up ? held.id : carrying ?? -1);
  if (phase !== "play") { // she sleeps: nothing fills, nothing falls beside a pot any more
    s.sleep = s.l.goal; for (const h of hits) { if (h.vessel == null) continue; if (h.kind !== "spill") s.vessels[h.vessel].drops--; if (h.kind === "right") { room.hit(h); sound.drop(h.note, panOf(h.slot), due, s.vessels[h.vessel].kind, 0.55); } } room.update(); return;
  }
  for (const h of hits) {
    const pan = panOf(h.slot); room.hit(h);
    if (h.kind === "floor") { sound.thud(pan, due); if (++seen.floor === 3 && n < 3 && phase === "play") help("Something should stand under that drip."); }
    else if (h.kind === "spill") { sound.spill(pan, due); help("It is running over. Tap it to pour it out."); }
    else { sound.drop(h.note, pan, due, s.vessels[h.vessel].kind, h.kind === "right" ? 1 : 0.62); if (h.kind === "wrong" && ++seen.high % 5 === 1 && n !== 3) help(note(s.vessels[h.vessel]) > s.vessels[h.vessel].base ? "Too high now. Tap the vessel to pour it out." : "Too high for this lantern. Try another vessel."); if (h.kind === "low" && ++seen.low === 2 && n < 4) help("Too low. More water makes it higher."); }
  }
  if (hits.turned) { sound.asleep(due); help("The wind has turned. New lanterns."); } room.update(); if (hits.length) meter(); if (s.done && phase === "play") finish();
}
async function finish() {
  phase = "sleep"; const here = n; help(""); saved.done = Math.max(saved.done, n + 1); keep(); held = carrying = null; room.carry(null); sound.weather(0.022); after = STEPS * 2; await wait(900); if (n !== here || phase !== "sleep") return; sound.asleep(); await wait(1500); if (n !== here || phase !== "sleep") return;
  await speak([NIGHTS[n].after], NIGHTS[n].say.length); if (n !== here || phase !== "sleep") return; phase = "after"; $("talk").classList.add("on"); $("next").textContent = n + 1 < NIGHTS.length ? "Next night" : "Close the door quietly"; $("next-row").hidden = false; $("next").focus({ preventScroll: true });
}
function goodNight() { phase = "end"; room.cover(true); quietly(); $("next-row").hidden = $("bar").hidden = true; $("title").hidden = false; $("title").querySelector("h1").textContent = "Sleep well"; $("title").querySelector("p").textContent = "And leave one hole in the roof."; $("begin").textContent = "Back to the first night"; $("title").querySelector(".small").textContent = "Leaky Roof Lullaby. Every note was a drop of rain."; }

/** Seconds until the next drops of this leak land. */
const beat = i => { const k = s.l.leaks[i], out = [], t = now(); if (phase === "title" || phase === "end") return out; for (let j = 0; j < 12 && out.length < 4; j++) { const q = s.step + j; if (k.beat[q % STEPS]) out.push(zero + q * STEP - t); } return out; };
function loop() {
  requestAnimationFrame(loop); const t = now(); if (phase !== "title" && phase !== "end") { if (t - zero - s.step * STEP > 1.2) zero = t - s.step * STEP; // the tab was asleep
    while (zero + s.step * STEP <= t + 0.012) step(Math.max(t, zero + s.step * STEP)); }
  room.render(performance.now() / 1000, beat);
}

// ---- Hands
const scene = $("scene"), play = () => phase === "play";
function pour(id) { if (!tip(s, id)) return; room.tipped(id); room.update(); sound.pour(panOf(s.vessels[id].slot)); $("status").textContent = "Poured out."; }
function place(id, slot) { const v = s.vessels[id]; if (slot == null || slot === v.slot) { sound.clink(v.base, panOf(v.slot)); return; } move(s, id, slot); sound.clink(v.base, panOf(slot)); if (slot < SHELF) help(""); }
scene.onpointerdown = e => { if (!play() || held) return; cursor = carrying = null; room.mark(null); room.carry(null); const id = room.pick(e.clientX, e.clientY); if (id == null) return; held = { id, x: e.clientX, y: e.clientY, t: performance.now(), up: false, pointer: e.pointerId }; scene.setPointerCapture(e.pointerId); };
scene.onpointermove = e => { if (!held) { if (e.pointerType === "mouse") scene.style.cursor = play() && room.pick(e.clientX, e.clientY) != null ? "grab" : "default"; return; } if (e.pointerId !== held.pointer) return; if (!held.up && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 9) held.up = true; if (held.up) { scene.style.cursor = "grabbing"; room.carry(held.id, e.clientX, e.clientY); room.mark(room.slotAt(e.clientX, e.clientY)); } };
scene.onpointerup = e => { if (!held || e.pointerId !== held.pointer) return; const h = held; held = null; room.carry(null); room.mark(null); scene.style.cursor = "default"; if (!play()) return; if (h.up) place(h.id, room.slotAt(e.clientX, e.clientY)); else pour(h.id); };
scene.onpointercancel = () => { held = null; room.carry(null); room.mark(null); }; scene.oncontextmenu = e => e.preventDefault();
scene.onkeydown = e => {
  if (!play()) return; const k = e.key, dir = { ArrowLeft: -1, ArrowRight: 1 }[k], there = () => s.vessels.find(v => v.slot === cursor); if (cursor == null && (dir || k === " " || k === "Enter" || /^[1-9]$/.test(k))) { cursor = 2; }
  if (dir) { e.preventDefault(); cursor = (cursor + dir + SHELF + 4) % (SHELF + 4); } else if (/^[1-9]$/.test(k)) cursor = +k - 1; else if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); cursor = cursor == null ? 2 : cursor < SHELF ? SHELF + Math.min(3, cursor) : Math.min(4, cursor - SHELF); }
  else if (k === " ") { e.preventDefault(); if (carrying != null) { const id = carrying; carrying = null; place(id, cursor); } else if (there()) { carrying = there().id; sound.clink(s.vessels[carrying].base, panOf(cursor)); } } else if (k === "Enter") { e.preventDefault(); if (there()) pour(there().id); } else return;
  const p = room.screen(cursor, 0.75); if (carrying != null) room.carry(carrying, p.x, p.y); else room.carry(null); room.mark(cursor); const v = there(), leak = s.l.leaks.find(q => q.slot === cursor); $("status").textContent = `${cursor < SHELF ? "Place " + (cursor + 1) : "Rug " + (cursor - SHELF + 1)}. ${leak ? "Drips, wants note " + (wish(s, leak) + 1) + ". " : ""}${v ? v.kind + ", note " + (note(v) + 1) + (full(v) ? ", full" : "") + "." : "Empty."}${carrying != null ? " Carrying." : ""}`;
};
addEventListener("keydown", e => { if (e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey) $("sound").click(); });

const label = () => { $("sound").textContent = saved.sound ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", saved.sound); };
$("sound").onclick = () => { saved.sound = !saved.sound; keep(); label(); sound.wake(); sound.mute(!saved.sound); };
$("next").onclick = () => { $("talk").classList.remove("on"); if (n + 1 < NIGHTS.length) start(n + 1); else goodNight(); scene.focus({ preventScroll: true }); };
$("begin").onclick = () => { sound.wake(); sound.mute(!saved.sound); start(phase === "end" || saved.done >= NIGHTS.length ? 0 : saved.done); scene.focus({ preventScroll: true }); };
$("open-nights").onclick = () => { $("nights").querySelector("ol").replaceChildren(...NIGHTS.map((v, i) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = `${i + 1}. ${v.name}`; b.disabled = i > saved.done; if (i === n) b.setAttribute("aria-current", "true"); b.onclick = () => { $("nights").close(); start(i); }; li.append(b); return li; })); $("nights").showModal(); };

// The first picture: a night that already sings.
function cover() { s = fresh(NIGHTS[7]); s.l.leaks.forEach((k, i) => { move(s, i, k.slot); s.vessels[i].drops = i === 1 ? 6 : 4; }); room.set(s); room.cover(true); if (saved.done) $("begin").textContent = saved.done < NIGHTS.length ? "Back upstairs" : "Back to the first night"; }
label(); cover(); requestAnimationFrame(loop);
if (import.meta.env.DEV || location.hash === "#test") window.game = { room, start, NIGHTS, act: a => a[0] === "tip" ? pour(a[1]) : place(a[1], a[2]), skipTo(share) { s.sleep = s.l.goal * share; if (s.l.turnAt && s.sleep >= s.l.turnAt) s.turn = 1; for (const k of s.l.leaks) { const v = s.vessels.find(v => v.base <= wish(s, k) && v.base + 3 >= wish(s, k) && !s.l.leaks.some(q => q.slot === v.slot)); if (v) { move(s, v.id, k.slot); v.drops = (wish(s, k) - v.base) * v.size + 1; } } room.update(); meter(); zero = now() - s.step * STEP + 0.4; }, get state() { return { n, phase, step: s.step, sleep: s.sleep, goal: s.l.goal, turn: s.turn, vessels: s.vessels.map(v => ({ ...v, note: note(v), full: full(v) })), leaks: s.l.leaks.map(k => ({ ...k, wants: wish(s, k), soon: beat(k.id) })) }; } };
