// Small things every picture on the page uses.
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => (x = clamp((x - a) / (b - a)), x * x * (3 - 2 * x));
export const INK = '#eef0e2', DIM = '#a9b19c', BG = '#0b100b', AMBER = '#d08e22', LICHEN = '#a8c99a', BLUE = '#4aa3cf', LINE = 'rgba(238,240,226,.15)', DOT = "'Doto', ui-monospace, monospace", UI = "system-ui, -apple-system, 'Segoe UI', sans-serif";
export const fmt = (n) => Math.round(n).toLocaleString('en-US');
// (older Safaris cannot round a corner)
if (!CanvasRenderingContext2D.prototype.roundRect) { const f = function (x, y, w, h) { this.rect(x, y, w, h); return this; }; CanvasRenderingContext2D.prototype.roundRect = f; Path2D.prototype.roundRect = f; }
// a sheet fitted to its box, sharp on fine screens; f(ctx, w, h, dpr) paints it in CSS pixels. Returns a call that asks for a repaint
export const sheet = (cv, f, most = 2) => {
  let asked = 0, seen = false, w = 0, h = 0, d = 1;
  const paint = () => { asked = 0; if (!seen) { asked = 2; return; } if (w && h) f(cv, w, h, d); };
  const ask = () => { if (!asked) asked = 1, requestAnimationFrame(paint); };
  const fit = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; d = Math.min(most, devicePixelRatio || 1); w = r.width; h = r.height; const W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) cv.width = W, cv.height = H; ask(); };
  new ResizeObserver(fit).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && asked === 2) asked = 0, ask(); else if (seen) ask(); cv.dispatchEvent(new CustomEvent('seen', { detail: seen })); }, { rootMargin: '120px' }).observe(cv);
  ask.seen = () => seen; return ask;
};
// a drag over a sheet, in shares of its width and height. A finger that only wants to scroll the page past it changes nothing: a touch counts when it taps or moves sideways
export const drag = (el, f) => {
  el.style.touchAction = 'pan-y'; let on = false, live = false, x0 = 0, y0 = 0; const at = (e, k) => { const r = el.getBoundingClientRect(); f((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, k, e); };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; on = true; live = e.pointerType !== 'touch'; x0 = e.clientX; y0 = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) {} if (live) at(e, 0); });
  el.addEventListener('pointermove', (e) => { if (!on) return; if (!live && Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return; live = true; at(e, 1); });
  el.addEventListener('pointerup', (e) => { if (on) on = false, at(e, 2); }); el.addEventListener('pointercancel', () => on = false);
};
