// A planet on a floppy disk: the same piece of ground at any budget, what the rules put back, and how high bumps of each width stand.
import { $, $$, sheet, still, clamp, mix, smooth, fmt, BLUE, AMBER, INK, DIM, LINE, BG, UI } from './page.js'; import { g, shot } from './gl.js'; import { init, load, rules, made, view } from './relief.js'; import { worker, patch } from './work.js';
const cv = $('#rel'), sl = $('#rel-q'), ch = $('#rel-bars'), PAGE = MATTERQ, REAL = MATTER, LO = 2600, HI = 3.4; let ready = 0, mode = 'kept', from = [2, 0], to = [2, 0], mixv = 1, ang = .62, run = false, last = 0, held = 0, px = 0, want = 0, busy = 0, K = null, RB = null, RU = null, cut = 225, spare = 0, cur = 0, id = 0;
const q_ = () => LO * (HI / LO) ** (+sl.value / 100), at_ = (q) => 100 * Math.log(q / LO) / Math.log(HI / LO);
// which bumps are still there: the width at which seven tenths of their height is kept
const edge = (B) => { let p = 0; for (let l = 0; l < 8; l++) { const r = B[l] / RB[l]; if (r >= .7) return l ? 126 * 2 ** (l - 1 + clamp((.7 - p) / (r - p + 1e-6))) : 115; p = r; } return 16e3; };
const width = (m) => m < 1e3 ? `${Math.round(m / 10) * 10} metres` : `${(m / 1e3).toFixed(1).replace('.0', '')} kilometres`, high = (m) => m >= 10 ? `${Math.round(m)} m` : m >= 1 ? `${m.toFixed(1)} m` : `${Math.round(m * 100)} cm`;
// grounds 0 and 1 take turns; 2 is the real one
const swap = (slot, r) => { from = mixv < .5 ? from : to; to = [slot, r]; mixv = still ? 1 : 0; go(); };
const show = () => { if (!K) return; $('#rel-n').textContent = fmt(K.n); const e = edge(K.bands);
  $('#rel-say').innerHTML = mode === 'real' ? `This is what was measured: 331,776 heights, one every 45 metres. As plain numbers they take ${fmt(663552)} bytes.` : mode === 'rules' ? `Bumps wider than about ${width(e)} are the real ones. The narrower ones, tinted amber, are new: gullies and ledges of about the right height, not one of them where it was.` : `Bumps narrower than about ${width(e)} are gone. What is left is off by ${K.off < 10 ? K.off.toFixed(1) : Math.round(K.off)} metres on the whole.`; bars(); tell(); };
const need = () => { if (busy || !ready) { want = 1; return; } busy = 1; want = 0; worker.postMessage({ k: 'squeeze', q: q_(), id: 1 }); };
const weigh = () => { if (mode === 'rules' && K && RU?.id !== K.id) worker.postMessage({ k: 'bands', id: K.id, A: made(cur, K.A) }); };
worker.addEventListener('message', ({ data: m }) => {
  if (m.k === 'patch' && g) { RB = m.bands; init(); load(2, m.A); rules(2, 0, 225); ready = 1; $('#rel-wait').hidden = true; need(); }
  if (m.k === 'squeeze') { K = m; K.id = ++id; if (Math.abs(m.q / PAGE - 1) < .012) K.n = REAL; busy = 0; const s = spare; spare ^= 1; load(s, m.A); cut = Math.max(225, 1.8 * edge(K.bands)); rules(s, s, cut); cur = s; if (mode !== 'real') swap(s, mode === 'rules' ? 1 : 0); show(); if (want) need(); else weigh(); ask(); }
  if (m.k === 'bands' && K && m.id === K.id) { RU = m; bars(); tell(); }
});
const ask = sheet(cv, (cv, w, h, d) => { if (!ready || !g) return; const sa = from[0] < 2 ? from[0] : 0, sb = to[0] < 2 ? to[0] : 0; shot(cv, (W, H) => view(from[0], to[0], sa, sb, [smooth(0, 1, mixv), from[1], to[1], 1.3], ang, W, H, 1)); });
const loop = (n) => { if (!run) return; const dt = Math.min(.05, (n - last) / 1e3); last = n; if (mixv < 1) mixv = Math.min(1, mixv + dt / .45); if (!held && !still) ang += dt * .05; ask(); if (still && mixv >= 1) { run = false; return; } requestAnimationFrame(loop); };
const go = () => { ask(); if (!run && ask.seen()) run = true, last = performance.now(), requestAnimationFrame(loop); };
const call = () => { if (g) patch(); else $('#rel-wait').textContent = 'This needs WebGL 2, which this browser does not have.'; };
cv.addEventListener('seen', (e) => { if (e.detail) call(), go(); else run = false; });
cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', (e) => { held = 1; px = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (held) ang += (e.clientX - px) * .006, px = e.clientX, ask(); }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => held = 0);
const set = (m) => { mode = m; $$('#rel-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m))); if (ready) swap(m === 'real' ? 2 : cur, m === 'rules' ? 1 : 0); show(); weigh(); };
sl.addEventListener('input', () => { if (mode === 'real') set('kept'); need(); }); $$('#rel-mode button').forEach((b) => b.addEventListener('click', () => set(b.dataset.m))); sl.value = at_(PAGE);
$('#rel-page').addEventListener('click', () => { sl.value = at_(PAGE); if (mode === 'real') set('kept'); need(); });
// ---- the chart: how high the bumps of each width stand. A line for the real ground, a dot for what was kept, a dot for what the rules make of it
const FINE = [1.95, .92, .58, .38, .24], n = 13, W_ = (i) => 126 * 2 ** (7 - i);                      // (narrower than the map can hold: the page's own rule, measured on a finer grid)
let hot = 7; const geo = (w, h) => { const L = 50, B = h - 40, top = 12, bw = (w - L - 4) / n; return { L, B, top, bw, x: (i) => L + (i + .5) * bw, y: (v) => B - (B - top) * (Math.log(v) - Math.log(.12)) / (Math.log(600) - Math.log(.12)) }; };
const real = (i) => i < 8 ? RB[7 - i] : 0, kept = (i) => i < 8 ? mode === 'real' ? RB[7 - i] : K ? K.bands[7 - i] : 0 : 0, both = (i) => mode !== 'rules' ? 0 : i > 7 ? FINE[i - 8] : RU && K && RU.id === K.id ? RU.bands[7 - i] : 0;
const bars = sheet(ch, (cv, w, h, d) => {
  const c = cv.getContext('2d'), { L, B, top, bw, x, y } = geo(w, h); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); if (!RB) return;
  c.font = `12px ${UI}`; c.textBaseline = 'middle'; c.textAlign = 'right'; for (const [v, t] of [[1, '1 m'], [10, '10 m'], [100, '100 m']]) { c.fillStyle = DIM; c.fillText(t, L - 8, y(v)); c.fillStyle = LINE; c.fillRect(L, Math.round(y(v)), w - L, 1); } c.fillStyle = LINE; c.fillRect(L, B, w - L, 1);
  c.fillStyle = 'rgba(238,240,226,.08)'; c.fillRect(x(hot) - bw / 2, top, bw, B - top);
  c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 8; i++) c[i ? 'lineTo' : 'moveTo'](x(i), y(real(i))); c.stroke();
  const dot = (i, v, col, r) => { if (v < .12) return; c.beginPath(); c.arc(x(i), y(v), r + 2, 0, 7); c.fillStyle = BG; c.fill(); c.beginPath(); c.arc(x(i), y(v), r, 0, 7); c.fillStyle = col; c.fill(); };
  for (let i = 0; i < n; i++) { const k = kept(i), a = both(i); if (a > k * 1.03) { if (k >= .12) { c.fillStyle = AMBER; c.globalAlpha = .55; c.fillRect(x(i) - .75, y(a), 1.5, y(k) - y(a)); c.globalAlpha = 1; } dot(i, a, AMBER, 5); } dot(i, k, BLUE, 5); }
  c.fillStyle = DIM; const T = [[0, '16 km', 'center'], [4, '1 km', 'center'], [7, '130 m', 'center'], [10, '16 m', 'center'], [12, '4 m', 'center']]; for (const [i, t, al] of T) c.textAlign = al, c.fillText(t, x(i), B + 14); c.textAlign = 'left'; c.fillText('how wide the bumps are', L, B + 31);
});
const tell = () => { if (!RB) return; const i = hot, r = real(i), k = kept(i), a = both(i), s = `Bumps about ${width(W_(i))} wide: `; $('#bars-say').textContent = i > 7 ? s + (a ? `${high(a)} high by rule. The map was too coarse to know them.` : 'the map was too coarse to know them.') : s + `${high(r)} high in truth, ${k < .5 ? 'none' : high(k)} kept${a ? `, ${high(a)} with the rules` : ''}.`; };
const pick = (e) => { const r = ch.getBoundingClientRect(), { L, bw } = geo(r.width, r.height), i = clamp(Math.floor((e.clientX - r.left - L) / bw), 0, n - 1); if (i !== hot) hot = i, tell(), bars(); }; ch.addEventListener('pointermove', pick); ch.addEventListener('pointerdown', pick);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) call(), o.disconnect(); }, { rootMargin: '900px' }).observe(cv);
