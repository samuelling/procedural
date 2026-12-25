// bar.js: Safari's bar folds away on an iPhone, over a world that fills the screen.
//
// Safari makes its bar small only when a page is scrolled, and these worlds have nothing to scroll: they lie still, and take every finger for
// themselves. So the frame's own page is a little taller than the screen, behind the world, which stays where it is; and while the bar is there,
// a finger that goes up over the world (the thumb that walks, or the one that looks) is let through to Safari as well. That scrolls the little
// bit, and the bar goes. The world does not lose the finger: Safari calls it off for the page (pointercancel), so from there on its way is told
// here. Once the bar is gone nothing is let through, and if it is fetched back (a tap at the top edge) it all begins again.
//
// Only in Safari's tabs on an iPhone. The world's own page is not changed, and none of this is counted.
{
  const f = document.querySelector('iframe'), root = document.documentElement;
  if (/iPhone|iPod/.test(navigator.userAgent) && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches)) {
    const css = document.createElement('style'), tall = document.createElement('i'); let bar = false, let_ = null, felt = 0, down = false;
    css.textContent = 'html.iph{height:auto;overflow-y:scroll;touch-action:pan-y;overscroll-behavior:none}html.iph body{height:calc(100vh + 120px);overflow:visible;touch-action:pan-y}#tall{position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none}';
    document.head.append(css); tall.id = 'tall'; document.body.append(tall); root.classList.add('iph');
    // how high the screen would be without the bar tells whether it is there. Back again, the page goes to its top, to have the way to go once more; but
    // not from under a finger (in the smallest world what is touched is gone the next moment, and nobody tells of the finger lifting: hence the time)
    const look = () => { bar = tall.offsetHeight - innerHeight > 8; if (let_ && !let_.isConnected) over(); if (let_) let_.disabled = !bar; if (bar && scrollY > 4 && performance.now() - felt > (down ? 5000 : 600)) scrollTo(0, 0); };
    // a phone tells of a new size before it knows it: look again, and have a world that the frame fits to the screen (onresize) fitted again
    const soon = () => { for (const t of [0, 120, 350, 800]) setTimeout(() => { look(); if (window.onresize) onresize(); }, t); };
    for (const e of ['resize', 'orientationchange', 'pageshow']) addEventListener(e, soon); if (window.visualViewport) visualViewport.addEventListener('resize', soon);
    // (the 2 kB world writes itself a new page once it is unpacked, and everything laid over the old one is gone with it: then once more)
    const over = () => {
      const w = f.contentWindow, d = w.document, T = new Map(), P = []; if (let_ && let_.isConnected && let_.ownerDocument === d) return; let_ = d.createElement('style'); let_.textContent = 'canvas{touch-action:pan-y!important}'; d.head.append(let_); look();
      const tell = (type, q, t) => q.el.dispatchEvent(new w.PointerEvent(type, { pointerId: q.id, pointerType: 'touch', isPrimary: q.first, clientX: t.clientX, clientY: t.clientY, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointermove' ? 1 : 0, bubbles: true, cancelable: true, composed: true }));
      const on = (type, g, passive = true) => w.addEventListener(type, g, { capture: true, passive });
      on('pointerdown', (e) => { if (e.pointerType !== 'touch') return; P.push(e); if (P.length > 9) P.shift(); });
      for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) on(k, (e) => { felt = performance.now(); down = e.touches.length > 0; });
      on('touchstart', (e) => { if (bar) for (const t of e.changedTouches) if (t.target.nodeName === 'CANVAS') { const p = P.filter((p) => p.target === t.target && Math.hypot(p.clientX - t.clientX, p.clientY - t.clientY) < 2).pop(); T.set(t.identifier, { el: t.target, x: t.clientX, y: t.clientY, id: p ? p.pointerId : t.identifier, first: p ? p.isPrimary : false }); } });
      // which way a finger sets out decides: up, and it is Safari's too; any other way, and it is the world's alone
      on('touchmove', (e) => { let mine = false; for (const t of e.changedTouches) { const q = T.get(t.identifier); if (!q) continue; const x = t.clientX - q.x, y = t.clientY - q.y; if (q.up === undefined && (x || y)) q.up = y < 0 && -y > Math.abs(x) * .6; if (!q.up) mine = true; else if (q.off) tell('pointermove', q, t); } if (mine && e.cancelable) e.preventDefault(); }, false);
      on('pointercancel', (e) => { for (const q of T.values()) if (q.id === e.pointerId && q.up && !q.off && e.isTrusted) { q.off = true; e.stopImmediatePropagation(); } });
      for (const k of ['touchend', 'touchcancel']) on(k, (e) => { for (const t of e.changedTouches) { const q = T.get(t.identifier); T.delete(t.identifier); if (q && q.off) tell('pointerup', q, t); } });
    };
    f.addEventListener('load', over); if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank') over();
    look(); soon(); setInterval(look, 1000);
  }
}
