// Rain, drops, and a small night band that comes in one by one as the child falls asleep. Everything is synthesised.
let ctx, out, room, rainGain, quiet = false; const bells = [];
const SCALE = [0, 2, 4, 7, 9], ROOT = 57; // A, warm and low
export const hz = (n, oct = 0) => 440 * 2 ** ((ROOT + 12 * (Math.floor(n / 5) + oct) + SCALE[((n % 5) + 5) % 5] - 69) / 12);
export const context = () => ctx; export const now = () => ctx ? ctx.currentTime : performance.now() / 1000; export const bus = () => ({ out, room });
function noise(seconds, shape) { const n = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = shape(w, i / n, low += (w - low) * 0.12); } } return b; }
export function wake() {
  if (ctx) return ctx.resume(); ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = quiet ? 0 : 0.85; const press = ctx.createDynamicsCompressor(); press.threshold.value = -15; press.ratio.value = 3; out.connect(press).connect(ctx.destination);
  room = ctx.createConvolver(); room.buffer = noise(2.6, (w, t, low) => (low * 0.8 + w * 0.2 * (1 - t)) * (1 - t) ** 3); const wet = ctx.createGain(); wet.gain.value = 0.42; room.connect(wet).connect(out);
  const r = ctx.createBufferSource(), hi = ctx.createBiquadFilter(), lo = ctx.createBiquadFilter(); r.buffer = noise(4, (w, t, low) => { const k = Math.min(1, t * 20, (1 - t) * 20); return (w * 0.35 + low) * (0.55 + 0.45 * k); }); r.loop = true; hi.type = "highpass"; hi.frequency.value = 380; lo.type = "lowpass"; lo.frequency.value = 3600; rainGain = ctx.createGain(); rainGain.gain.value = 0.05; r.connect(hi).connect(lo).connect(rainGain).connect(out); r.start();
}
export function mute(on) { quiet = on; if (ctx) out.gain.setTargetAtTime(on ? 0 : 0.85, ctx.currentTime, 0.05); }
export function weather(v) { if (ctx) rainGain.gain.setTargetAtTime(v, ctx.currentTime, 1.6); }
const tone = (type, f, t, peak, rise, fall, to, pan = 0, slide = 0) => { const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + fall * 0.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + rise + fall); p.pan.value = pan; o.connect(g).connect(p); to.forEach(d => p.connect(d)); o.start(t); o.stop(t + rise + fall + 0.05); };
/** A drop in water: the little chirp of the bubble, then the vessel rings. */
export function drop(n, pan, t = now(), kind = "pot", loud = 1) {
  if (!ctx) return; const f = hz(n), both = [out, room]; tone("sine", f * 1.6, t, 0.09 * loud, 0.002, 0.09, both, pan, 2.4);
  const m = { pot: [[1, 0.26, 1.5], [2.76, 0.05, 0.5], [0.5, 0.09, 1.1]], jar: [[1, 0.24, 1.7], [2.02, 0.05, 0.9], [4.1, 0.025, 0.4]], cup: [[1, 0.2, 1.3], [2.9, 0.045, 0.45], [5.4, 0.02, 0.2]], thimble: [[1, 0.16, 1.6], [3.98, 0.05, 0.6]] }[kind] ?? [[1, 0.2, 1]];
  for (const [k, a, d] of m) tone("sine", f * k, t, a * loud, 0.004, d, both, pan);
}
export function thud(pan, t = now()) { if (!ctx) return; tone("sine", 120, t, 0.4, 0.003, 0.16, [out], pan, 0.5); tone("triangle", 260, t, 0.12, 0.002, 0.07, [out, room], pan, 0.6); }
export function spill(pan, t = now()) { if (!ctx) return; for (let i = 0; i < 5; i++) tone("sine", 500 + Math.random() * 900, t + i * 0.035, 0.06, 0.003, 0.08, [out, room], pan, 1.8); }
export function pour(pan, t = now()) { if (!ctx) return; for (let i = 0; i < 9; i++) tone("sine", 900 - i * 60 + Math.random() * 200, t + i * 0.028, 0.045, 0.004, 0.09, [out, room], pan, 1.5); }
export function clink(n, pan, t = now()) { if (!ctx) return; tone("sine", hz(n, 1) * 1.5, t, 0.05, 0.002, 0.25, [out, room], pan); tone("triangle", 190, t, 0.09, 0.002, 0.06, [out], pan, 0.7); }

// The band. Two bars per loop; four loops make the song. It only follows the clock of the rain.
const CHORDS = [[0, 2, 3], [-2, 0, 2], [-1, 1, 3], [-3, 0, 1]], TUNE = [7, null, 5, null, 4, null, 5, null, 2, null, null, null, 4, null, null, null];
export function band(step, share, t, len) {
  if (!ctx) return; const bar = Math.floor(step / 16) % 4, i = step % 16, c = CHORDS[bar];
  if (i === 0) c.forEach((n, k) => tone("sine", hz(n, -1), t, 0.035 + 0.03 * Math.min(1, share * 1.4), len * 3, len * 15, [out, room], (k - 1) * 0.4));
  if (share > 0.22 && (i === 0 || i === 8 || i === 11)) tone("triangle", hz(c[0], i === 11 ? 0 : -1), t, 0.13, 0.01, len * (i === 0 ? 6 : 3), [out], 0);
  if (share > 0.48 && i % 2 === 1) tone("sine", hz(c[(i >> 1) % 3] + 5), t, 0.035, 0.005, 0.9, [out, room], 0.5 - (i % 4) / 4);
  if (share > 0.72 && TUNE[i] != null) tone("sine", hz(TUNE[i] + (bar === 3 ? -2 : bar % 2), 0), t, 0.07, 0.03, len * 3.4, [out, room], -0.15, 1.0001);
}
/** When she sleeps: one slow chord upwards. */
export function asleep(t = now()) { if (ctx) [0, 2, 4, 5, 7, 9].forEach((n, i) => { tone("sine", hz(n), t + i * 0.19, 0.12, 0.01, 2.6, [out, room], i / 5 - 0.5); }); }
