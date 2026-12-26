// One whispering voice, if the files are there. Without them the game is complete, only quieter.
import { context, bus } from "./sound.js"; import list from "./voices.json";
const ready = new Map(); let now = null;
const load = name => { if (!ready.has(name)) ready.set(name, fetch(`${import.meta.env.BASE_URL}voices/${name}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => context().decodeAudioData(b)).catch(() => null)); return ready.get(name); };
export const fetchNight = n => { if (context()) Object.keys(list).filter(k => k.startsWith(`${n}-`)).forEach(load); };
export function say(name) { hush(); const long = list[name] ?? 0; if (!context() || !long) return 0; const me = now = { stop: false }; load(name).then(b => { if (!b || me.stop) return; const s = context().createBufferSource(), g = context().createGain(); s.buffer = b; g.gain.value = 1; s.connect(g); g.connect(bus().out); s.start(); me.source = s; }); return long; }
export function hush() { if (!now) return; now.stop = true; try { now.source?.stop(); } catch { /* already over */ } now = null; }
