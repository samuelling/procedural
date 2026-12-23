// 0.2 kB: a world is a number. One slider, one number, three jobs.
import { $, sheet, still } from './page.js'; import { forest } from './forest.js';
const cv = $('#num'), r = $('#num-i'), full = { many: 1, somewhere: 1, smaller: 1, paler: 1, again: 1, clock: 1 }; let i = 98 - +r.value + 10, T = Date.now() / 3e3, run = false, last = 0;
const ask = sheet(cv, (cv, w, h, d) => {
  const c = cv.getContext('2d');
  forest(c, w, h, d, T, full, i, (c, j, q, n) => { if (j !== i) { c.globalAlpha = q * .16; c.fillStyle = '#0b100b'; c.fill(n); return 1; } c.globalAlpha = 1; c.lineWidth = Math.max(.02, .018 / q); c.strokeStyle = '#b06a00'; c.lineJoin = 'round'; c.stroke(n); c.globalAlpha = q; c.fillStyle = '#0b100b'; c.fill(n); return 1; });
});
// (a tree that is just out of the picture gives way to the next one that is in it)
const seen = (j) => { const x = T * 9 / j % 9; return x > 1.5 && x < 7.5; }, pick = (j) => { for (let e = 0; e < 40; e++) for (const q of [j + e, j - e]) if (q > 9 && q < 99 && seen(q)) return q; return j; };
const say = (j) => { i = pick(j); const k = 9 / i; $('#num-eq').textContent = `9 ÷ ${i} = ${k.toFixed(2)}`; for (const e of document.querySelectorAll('#num-bars i')) e.style.width = k * 100 + '%'; r.setAttribute('aria-valuetext', `tree ${i}, ${k.toFixed(2)}`); ask(); };
const loop = (n) => { if (!run) return; const dt = Math.min(.05, (n - last) / 1e3); last = n; T += dt / 3; if (!seen(i)) say(108 - +r.value); ask(); requestAnimationFrame(loop); };
r.addEventListener('input', () => say(108 - +r.value)); cv.addEventListener('seen', (e) => { if (e.detail && !still) { if (!run) run = true, last = performance.now(), requestAnimationFrame(loop); } else run = false; }); say(108 - +r.value);
