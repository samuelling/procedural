// 20 kB: a world is a family. One tree grown from its row of numbers by the worlds' own grower; the sliders are those numbers.
import { $, $$, sheet, still, clamp, mix, INK, DIM, UI } from './page.js'; import { g, shot } from './gl.js'; import { tree, upload } from './plant.js'; import { leafNo } from './kinds.js'; import { plant } from './plantdraw.js';
// the four rows as they stand in the 20 kB page (engine/main20.js); the leaf is a name here
const SP = {
  spruce: [23, .27, -1, 'spruce', .92, 1, 1, [165, .08, 1.66, .150, -.30, .10], [19, .06, .75, .30, -.25, .12]],
  birch: [18, .17, -3, 'birch', .78, 1, 0, [26, .28, .75, .22, .5, .35], [8, .2, .7, .36, -.35, .4], [9, .15, .9, .3, -.4, .4]],
  oak: [19, .42, -4, 'oak', .95, 1, 0, [13, .26, 1.0, .36, .55, .8], [9, .25, .85, .36, .35, .8], [10, .15, .9, .32, .2, .6]],
  beech: [22, .36, -8, 'beech', .88, 1, 0, [17, .30, .85, .30, .6, .45], [9, .2, .8, .38, .25, .5], [10, .1, .9, .32, .0, .4]],
};
const cv = $('#tree'), copy = (s) => s.map((x) => Array.isArray(x) ? x.slice() : x); let S = copy(SP.oak), base = S, seed = 14, kind = 'oak', mesh = null, a = .5, t0 = 0, grown = 1, dirty = 1, run = false, last = 0, T = 0, view = 23, tall = 23;
const SL = [['n', 0], ['a', 2], ['l', 3], ['u', 4], ['c', 5]], num = (v) => Math.abs(v) >= 10 ? String(Math.round(v)) : String(+v.toFixed(2)).replace(/^(-?)0\./, '$1.');
const free = () => { if (mesh) { g.deleteVertexArray(mesh.a); g.deleteBuffer(mesh.b); mesh = null; } };
const build = (lod) => {
  free(); const s = copy(S), k = clamp(grown, .12, 1); s[3] = leafNo(s[3]); if (k < 1) { s[0] *= k; s[1] *= k; s[7][0] = Math.max(5, s[7][0] * (.25 + .75 * k)); s[4] *= .6 + .4 * k; } const M = tree(s, seed, lod); if (k === 1) { tall = 0; for (let i = 1; i < M.v.length; i += 13) if (M.v[i] > tall) tall = M.v[i]; tall = Math.max(tall * 1.07, 9); } mesh = upload(M); dirty = 0;
};
const row = () => { const f = (x, i, j) => { const k = i === 7 ? SL.findIndex((q) => q[1] === j) : -1; return k < 0 ? num(x) : `<b data-k="${SL[k][0]}">${num(x)}</b>`; }; $('#row').innerHTML = '[' + S.map((x, i) => Array.isArray(x) ? '[' + x.map((v, j) => f(v, i, j)).join(', ') + ']' : typeof x === 'string' ? `<i>${x}</i>` : num(x)).join(', ') + ']'; };
const ask = sheet(cv, (cv, w, h, d) => {
  if (!g) return; if (dirty) build(grown < 1 && dirty !== 2 ? 1 : 0); const W = cv.width, H = cv.height, top = view;
  shot(cv, () => plant(mesh, [leafNo(S[3])], a, top, W, H, { foot: .06, t: T, tilt: .05 }));
  // someone to measure by
  const c = cv.getContext('2d'), u = H / top, y = H * (1 - .06), x = W * .5 + Math.min(W * .36, 9 * u), m = 1.7 * u; c.fillStyle = INK; c.beginPath(); c.arc(x, y - m * .92, m * .075, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - m * .1, y - m * .82, m * .2, m * .42, m * .07); c.fill(); c.beginPath(); c.roundRect(x - m * .085, y - m * .45, m * .075, m * .45, m * .03); c.roundRect(x + m * .01, y - m * .45, m * .075, m * .45, m * .03); c.fill();
});
const loop = (n) => { if (!run) return; const dt = Math.min(.05, (n - last) / 1e3); last = n; T += dt; if (!held) a += dt * .22; view += ((grown < 1 ? S[0] * 1.2 : tall) - view) * (1 - Math.exp(-dt * 4)); if (grown < 1) { grown = still ? 1 : Math.min(1, grown + dt / .9); dirty = grown < 1 ? 1 : 2; } ask(); requestAnimationFrame(loop); };
let held = 0, px = 0; const go = () => { if (still) { grown = 1; dirty = 2; view = S[0] * 1.2; ask(); return; } if (!run && ask.seen()) run = true, last = performance.now(), requestAnimationFrame(loop); };
cv.addEventListener('seen', (e) => { if (e.detail) go(); else run = false; }); cv.style.touchAction = 'pan-y';
cv.addEventListener('pointerdown', (e) => { held = 1; px = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (held) a += (e.clientX - px) * .01, px = e.clientX, ask(); }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => held = 0);
const sync = () => { SL.forEach(([k, j]) => { const e = $(`#g-${k}`), v = S[7][j]; e.value = k === 'n' ? Math.log(v) : v; $(`#g-${k}-v`).textContent = num(v); }); row(); };
const pick = (k) => { kind = k; base = SP[k]; S = copy(base); grown = still ? 1 : .12; dirty = 1; $$('#kinds button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); sync(); go(); ask(); };
$$('#kinds button').forEach((b) => b.addEventListener('click', () => pick(b.dataset.k)));
SL.forEach(([k, j]) => $(`#g-${k}`).addEventListener('input', (e) => { const v = +e.target.value; S[7][j] = k === 'n' ? Math.round(Math.exp(v)) : v; if (k === 'c' && S[8]) for (let q = 8; q < S.length; q++) S[q][5] = base[q][5] * v / base[7][5]; $(`#g-${k}-v`).textContent = num(S[7][j]); row(); $(`#row [data-k=${k}]`)?.classList.add('lit'); grown = 1; dirty = 2; ask(); }));
$('#another').addEventListener('click', () => { seed = seed % 997 + 7; grown = still ? 1 : .55; dirty = 1; go(); ask(); });
if (g) { cv.addEventListener('webglcontextlost', () => 0); pick('oak'); } else $('#tree-no').hidden = false;
