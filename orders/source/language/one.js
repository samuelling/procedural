// The sentence. The forest of the 0.2 kB page drawn again, so that one word at a time can be taken out of it.
import { $, $$, still, sheet } from './page.js'; import { forest } from './forest.js'; import { SAY, SAME } from './words.js';
const cv = $('#one'), WORDS = Object.keys(SAY), on = Object.fromEntries(WORDS.map((w) => [w, 1])), now = { ...on };
let T = Date.now() / 3e3, last = 0, hero = 22, run = false;                 // the page's own clock
const ask = sheet(cv, (cv, w, h, d) => forest(cv.getContext('2d'), w, h, d, T, now, hero));
const loop = (n) => {
  if (!run) return; const dt = Math.min(.05, (n - last) / 1e3); last = n; let busy = 0; for (const w of WORDS) { const e = on[w] - now[w]; if (Math.abs(e) > .002) now[w] += e * (1 - Math.exp(-dt * 6)), busy = 1; else now[w] = on[w]; }
  T += dt / 3 * now.clock * (still ? 0 : 1); ask(); if (!busy && (still || !on.clock)) { run = false; return; } requestAnimationFrame(loop);
};
const start = () => { if (run || !ask.seen()) return; run = true; last = performance.now(); requestAnimationFrame(loop); };
cv.addEventListener('seen', (e) => { if (e.detail) start(); else run = false; });
// the tree that stays when all others go: the one nearest to the middle, not too far off
const middle = () => { let b = 9, r = 22; for (let i = 14; i < 34; i++) { const e = Math.abs(T * 9 / i % 9 - 3.4); if (e < b) b = e, r = i; } return r; };
let last_ = 'many', gone = false;
const show = (w) => {
  last_ = w; const S = SAY[w]; $('#say').innerHTML = on[w] ? S.with : S.without; $$('#line [data-w]').forEach((e) => e.classList.toggle('lit', e.dataset.w.split(' ').includes(w))); $('#cost').textContent = S.b;
  $$('.w').forEach((b) => { const k = b.dataset.w; b.setAttribute('aria-pressed', String(!!on[k])); b.classList.toggle('at', k === w); }); $('#back').hidden = WORDS.every((k) => on[k]); same(w);
};
$$('.w').forEach((b) => b.addEventListener('click', () => { const w = b.dataset.w; if (w === 'many' && on.many) hero = middle(); if (on[w]) for (const k of WORDS) on[k] = 1; on[w] ^= 1; gone = true; show(w); start(); }));
$('#back').addEventListener('click', () => { for (const k of WORDS) on[k] = 1; show(last_); start(); });
// ---- the same word on all five
const tabs = $$('#same-tabs button'), box = $('#same'); let shown = '';
function same(w) {
  if (shown === w) return; shown = w; tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.w === w))); const cards = [...box.children];
  SAME[w].forEach(([text, code], i) => { const c = cards[i], im = $('img', c); $('p', c).innerHTML = text; $('code', c).textContent = code; const src = `pics/${w}-${i}.webp`; if (im.getAttribute('src') !== src) im.src = src; });
}
tabs.forEach((b, i) => { b.addEventListener('click', () => same(b.dataset.w)); b.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); e.preventDefault(); } }); });
show('many');
