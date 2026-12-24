// What the valley sounds like, made as it is heard: water by how far and how much of it, wind in needles or in leaves,
// steps on what lies underfoot, and voices placed round the listener that answer to the hour, the season and the ground.
import { random as R, min, max, exp, PI, cl, sin, cos, floor, sqrt } from './math.js';
let A, off, N, out, echo, brook, babble, roar, hiss, wind, needles, rain;                                  // the layers that never stop, each its own name: the packing renames what a dot reads, not what a word looks up
const param = (p, v, t = .4) => p.setTargetAtTime(v, A.currentTime, t);
const filt = (type, f, q = .7) => { const F = A.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; return F; }, vol = (v) => { const G = A.createGain(); G.gain.value = v; return G; };
const spot = (x, y, z, near = 6, wet = .25) => { const P = A.createPanner(); P.panningModel = 'HRTF'; P.distanceModel = 'inverse'; P.refDistance = near; P.positionX.value = x; P.positionY.value = y; P.positionZ.value = z; P.connect(out); if (wet) P.connect(vol(wet)).connect(echo); return P; };
const noise = (rate = 1) => { const s = A.createBufferSource(); s.buffer = N; s.loop = true; s.playbackRate.value = rate; s.start(0, R() * 3); return s; };
export const on = () => A.state === 'running';
const make = () => {
  A = new AudioContext(); const S = A.sampleRate, k = S * 4 | 0; N = A.createBuffer(1, k, S); const d = N.getChannelData(0); let b = 0, c = 0; for (let i = 0; i < k; i++) { const w = R() * 2 - 1; b = .985 * b + .12 * w; c = .8 * c + .2 * w; d[i] = (b + c * .8 + w * .25) * .5; }
  out = vol(.9); const press = A.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 5; out.connect(press).connect(A.destination);
  // the walls answer: a few late slaps and a tail
  const I = A.createBuffer(2, S * 3.2 | 0, S); for (let ch = 0; ch < 2; ch++) { const e = I.getChannelData(ch); for (let i = 0; i < e.length; i++) { const t = i / S; e[i] = (R() * 2 - 1) * (.10 * exp(-t * 1.7) * min(1, t * 9) + (.35 * exp(-(((t - .55 - ch * .13) / .012) ** 2)) + .22 * exp(-(((t - 1.15 + ch * .2) / .02) ** 2)))); } } echo = A.createConvolver(); echo.normalize = false; echo.buffer = I; const w = vol(.10); echo.connect(filt('lowpass', 2600)).connect(w).connect(out);
  const layer = (rate, place, ...F) => { let q = noise(rate); for (const f of F) q = q.connect(f); const G = vol(0); q.connect(G); const P = place ? A.createPanner() : 0; if (P) P.panningModel = 'HRTF', P.rolloffFactor = 0, G.connect(P).connect(out); else G.connect(out); return { gain: G.gain, P, F }; };
  brook = layer(1.1, 1, filt('bandpass', 900, .5), filt('highpass', 250)); babble = layer(.55, 1, filt('bandpass', 420, 3)); roar = layer(.6, 1, filt('lowpass', 420)); hiss = layer(1.4, 1, filt('highpass', 1700)); wind = layer(.5, 0, filt('bandpass', 340, .6)); needles = layer(1, 0, filt('bandpass', 2100, .5)); rain = layer(1.5, 0, filt('highpass', 2400));
};
// On from the start where the browser allows it, for a click on the way in counts there, and else from the first tap or key. Quiet while nobody looks at the page. The
// button (it alone has an id) turns the sound off and on, and its last word is kept in the name of the tab, so that it holds in the other worlds too.
const wake = () => off === 'quiet' || document.hidden ? A.suspend() : A.resume();
export const listen = () => { off = on() ? 'quiet' : ''; try { parent.name = off; } catch { } wake(); };
try { off = parent.name; } catch { } make(); wake(); document.onvisibilitychange = wake; ['click', 'touchend', 'keydown'].map((n) => addEventListener(n, (e) => e.target.id || wake()));
// one voice: notes of [start, length, from Hz, to Hz, loudness, buzz per second, how deep, wave]
const say = (notes, x, y, z, loud, near = 7) => { const P = spot(x, y, z, near, .5), t0 = A.currentTime + .05; let end = 0; for (const [t, l, f, h, v = 1, bz = 0, dp = 0, wave = 'sine'] of notes) { const o = A.createOscillator(), G = vol(0), a = t0 + t, e = a + l; end = max(end, e); o.type = wave; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(h, e); G.gain.setValueAtTime(0, a); G.gain.linearRampToValueAtTime(v * loud, a + min(.03, l * .3)); G.gain.setValueAtTime(v * loud, a + l * .6); G.gain.linearRampToValueAtTime(0, e); if (bz) { const m = A.createOscillator(), g = vol(f * dp); m.frequency.value = bz; m.connect(g).connect(o.frequency); m.start(a); m.stop(e); } o.connect(wave === 'sine' ? G : filt('lowpass', 5200)); if (wave !== 'sine') { const F = filt('bandpass', max(f, h) * 1.3, .8); o.disconnect(); o.connect(F).connect(G); } G.connect(P); o.start(a); o.stop(e); } setTimeout(() => P.disconnect(), (end - A.currentTime + 4) * 1e3); };
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// who calls: when (d day, n night, t twilight), where (letters of the habitat), months, how often, the call
const CALLS = [
  ['Steller’s jay', 'd', 'wmh', 0, 1, 3, () => rep(3 + R() * 4 | 0, (i) => [i * .17, .13, 3300, 2500, .5, 190, .35, 'sawtooth'])],
  ['mountain chickadee', 'dt', 'wh', 0, 1, 3, () => [[0, .3, 4350, 4250], [.38, .24, 3720, 3650], [.67, .26, 3700, 3620]]],
  ['American robin', 'dt', 'mw', .2, .6, 2.5, () => rep(7, (i) => { const f = 1900 + 1300 * R(); return [i * .32 + .1 * R(), .2, f, f * (.75 + .5 * R()), .8, 9, .03]; })],
  ['canyon wren', 'd', 'rwm', .2, .65, 1.2, () => { let t = 0; return rep(13, (i) => { const f = 5200 * .925 ** i; t += .09 + i * .014; return [t, .09 + i * .009, f, f * .8, 1 - i * .04]; }); }],
  ['acorn woodpecker', 'd', 'mw', 0, 1, 1.6, () => rep(4, (i) => [[i * .3, .13, 1300, 2000, .7, 120, .12, 'triangle'], [i * .3 + .15, .11, 2000, 1500, .6, 120, .12, 'triangle']]).flat()],
  ['black-headed grosbeak', 'dt', 'w', .33, .6, 1.5, () => rep(11, (i) => { const f = 1700 + 1700 * R(); return [i * .19, .16, f, f * (.7 + .6 * R()), .7]; })],
  ['raven', 'd', 'rhmw', 0, 1, .8, () => rep(2 + R() * 2 | 0, (i) => [i * .5, .28, 620, 480, .8, 70, .3, 'sawtooth'])],
  ['western gray squirrel', 'd', 'w', 0, 1, .5, () => rep(7, (i) => [i * .21, .05, 2300, 1500, .5, 300, .4, 'triangle'])],
  ['hermit thrush', 't', 'wh', .35, .62, 3, () => { const f = 2300 + 900 * R(); return [[0, .45, f, f, .7], ...rep(8, (i) => [.5 + i * .07, .1, f * (1.25 + .35 * (i % 3) / 2), f * (1.5 - .05 * i), .5])]; }],
  ['great horned owl', 'nt', 'wm', 0, 1, 1.2, () => [[0, .2, 300, 300], [.3, .12, 310, 310, .8], [.48, .5, 330, 290], [1.3, .42, 300, 280], [1.95, .45, 300, 275]]],
  ['coyote', 'n', 'mw', 0, 1, .35, () => [[0, 1.5, 420, 980, 1, 5, .015], [1.4, 1.3, 980, 560, .8, 6, .02], ...rep(6, (i) => [2.9 + i * .22, .14, 700 + 500 * R(), 1300 * R() + 500, .6])]],
];
let wait = 0, stepped = 0, chirp = 0, frog = 0, boom = 0; export let heard = ['', 0];
// s: everything that decides the sound: brook [x, z, loudness], falls [x, y, z, loudness], wind, needles, rain, day, twilight, year, hab, yaw, walk, ground, frogs, bugs, storm
export const hear = (dt, s) => {
  if (!on()) return; const L = A.listener, f = [sin(s.yaw), 0, -cos(s.yaw)]; L.forwardX ? (L.forwardX.value = f[0], L.forwardZ.value = f[2], L.upY.value = 1, L.upZ.value = 0) : L.setOrientation(...f, 0, 1, 0);
  const at = ({ P }, x, y, z) => { const l = sqrt(x * x + y * y + z * z) || 1; P.positionX.value = x / l; P.positionY.value = y / l; P.positionZ.value = z / l; };
  at(brook, s.brook[0], -.4, s.brook[1]); at(babble, s.brook[0], -.4, s.brook[1]); at(roar, ...s.falls); at(hiss, ...s.falls); param(brook.gain, s.brook[2] * .5); param(babble.gain, s.brook[2] * .7 * (.7 + .5 * R()), .2); param(roar.gain, s.falls[3] * 1.5); param(hiss.gain, s.falls[3] ** 1.6 * .5);
  param(wind.gain, .10 * s.wind, .8); param(wind.F[0].frequency, 240 + 260 * s.wind, 1); param(needles.gain, .16 * s.wind * s.needles, .6); param(rain.gain, .16 * s.rain);
  if ((wait -= dt) < 0) { wait = (s.day > .4 ? 1 + 5 * R() * R() * 2 : s.twilight > .3 ? .8 + 3 * R() : 5 + 14 * R()) * (1 + 4 * s.rain); const T = s.twilight > .4 ? 't' : s.day > .5 ? 'd' : 'n', C = CALLS.filter((c) => c[1].includes(T) && c[2].includes(s.hab) && (c[3] < s.year && s.year < c[4] || c[4] - c[3] === 1)); let u = R() * C.reduce((a, c) => a + c[5], 0); for (const c of C) if ((u -= c[5]) < 0) { const a = R() * 6.283, d = c[0] === 'coyote' ? 160 : 12 + 45 * R(); say(c[6](), cos(a) * d, 3 + 9 * R(), sin(a) * d, .16, c[0] === 'coyote' || c[0] === 'raven' ? 40 : 14); heard = [c[0], 4]; break; } }
  heard[1] -= dt; if (s.frogs > .05 && (frog -= dt) < 0) { frog = .05 + .25 * R() / s.frogs; const a = R() * 6.283, d = 8 + 40 * R(), q = 1900 + 700 * R(); say([[0, .12, q * .8, q, .5, 85, .3, 'triangle'], [.17, .16, q, q * 1.15, .6, 85, .3, 'triangle']], s.brook[0] * .3 + cos(a) * d, 0, s.brook[1] * .3 + sin(a) * d, .05 * s.frogs, 14); }
  if (s.bugs > .05 && (chirp -= dt) < 0) { chirp = .12 + .5 * R(); const a = floor(R() * 5) * 1.3, d = 9 + 6 * sin(a * 7); say(rep(4, (i) => [i * .024, .018, 2950 + a * 60, 2900 + a * 60, .7]), cos(a) * d, 0, sin(a) * d, .035 * s.bugs, 10); }
  if (s.storm && (boom -= dt) < 0) { boom = 9 + 22 * R(); const q = noise(.22 + .1 * R()), G = vol(0), t = A.currentTime + .6 + 2 * R(), P = spot(R() * 400 - 200, 300, R() * 400 - 200, 300, 1.4); q.connect(filt('lowpass', 170)).connect(G).connect(P); G.gain.setValueAtTime(0, t); for (let i = 0; i < 7; i++) G.gain.linearRampToValueAtTime((i ? .5 + .9 * R() : 2.4) * exp(-i * .35) * 1.6, t + .05 + i * .4); G.gain.linearRampToValueAtTime(0, t + 5); q.stop(t + 5.2); heard = ['', 0]; s.flash(); }
  if ((stepped += s.walk) > .74) { stepped = 0; const [f, q, v, l] = [[420, .7, .10, .13], [900, .5, .07, .16], [1500, 1.2, .06, .05], [2300, .5, .12, .20], [700, .8, .25, .3], [650, .6, .10, .12]]['ngrswd'.indexOf(s.ground)], n = noise(.7 + .5 * R()), G = vol(0), t = A.currentTime; n.connect(filt('bandpass', f * (.85 + .3 * R()), q)).connect(G).connect(out); G.gain.setValueAtTime(v * 1.7, t); G.gain.exponentialRampToValueAtTime(.001, t + l); n.stop(t + l + .05); }
};
