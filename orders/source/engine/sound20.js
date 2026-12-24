// The valley's sounds, made as they are heard: water, wind and rain from one strip of noise; birds by day, crickets and an owl by night; footsteps.
import { random as R } from './math.js';
const A = new AudioContext(), N = A.createBuffer(1, 2e5, 48e3); N.getChannelData(0).forEach((_, i, d) => d[i] = R() * 2 - 1);
const noise = (f, t, at) => { const s = A.createBufferSource(), F = A.createBiquadFilter(), v = A.createGain(); s.buffer = N; s.loop = 1; F.type = t; F.frequency.value = f; v.gain.value = 0; s.connect(F).connect(v).connect(A.destination); s.start(0, R()); return at ? (v.gain.setValueAtTime(.12, A.currentTime), v.gain.exponentialRampToValueAtTime(.001, A.currentTime + .16), s.stop(A.currentTime + .2)) : v.gain; };
const bus = [noise(700, 'bandpass'), noise(260, 'lowpass'), noise(2600, 'highpass')];
// on from the first touch, for no browser lets a page be heard before one. The button turns it off and on, and its last word stays in the name of the tab, for the
// other worlds too. Nobody hears a page that is not looked at
const on = () => !A.state[7];        // running, not suspended or interrupted
export const listen = () => parent.name === 'quiet' || document.hidden ? A.suspend() : A.resume(), press = () => { parent.name = on() ? 'quiet' : ''; listen(); };
// a call: notes of [start, length, from Hz, to Hz]
const call = (a, vol, pan) => a.map(([t, l, f, h]) => { const o = A.createOscillator(), e = A.createGain(), p = A.createStereoPanner(); t += A.currentTime; p.pan.value = pan; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(h, t + l); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + l * .3); e.gain.linearRampToValueAtTime(0, t + l); o.connect(e).connect(p).connect(A.destination); o.start(t); o.stop(t + l); });
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const SONG = [
  () => rep(10, (i) => [i * .12, i > 8 ? .25 : .08, 4800 - i * 230, 3500 - i * 150]),                   // chaffinch
  () => rep(5, (i) => { const f = 1700 + 1500 * R(); return [i * .3, .25, f, f * (.8 + .5 * R())]; }),    // blackbird
  () => [[0, .28, 640, 560], [.42, .5, 520, 500]],                                                      // cuckoo
];
let t0 = 0, st = 0;
export const hear = (dt, water, wind, rain, day, walk) => {
  if (!on()) return; [.2 / (1 + water * .3), .35 * wind, .05 * rain].map((v, i) => bus[i].setTargetAtTime(v, A.currentTime, .3));
  if ((t0 -= dt) < 0) { const p = R() * 1.6 - .8, v = .01 + .04 * R() ** 3; day > .3 ? (t0 = .3 + R() * 4 * (1 + rain * 4), call(SONG[R() * 3 | 0](), v, p)) : (t0 = .6 + R(), call(R() < .06 ? [[0, .35, 370, 350], [.9, .9, 360, 330]] : rep(3, (i) => [i * .045, .03, 4300, 4250]), v * .5, p)); }
  if ((st += walk) > .8) st = 0, noise(500 + R() * 500, 'lowpass', 1);
};
