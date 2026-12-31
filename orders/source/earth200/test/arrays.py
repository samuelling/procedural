# python3 test/arrays.py [place ...] : which typed arrays of a megabyte and more the page's own script keeps, by the line that made them (dev page, Chromium, small window, touch)
import sys, time, threading, http.server, os, re; from playwright.sync_api import sync_playwright
W, H = int(os.environ.get('W', 120)), int(os.environ.get('H', 220)); SW, SH = int(os.environ.get('SW', 390)), int(os.environ.get('SH', 844)); ROOT = os.environ.get('ROOT', '/home/claude/w200/'); HTML = os.environ.get('HTML', 'test/t20.html')
class Q(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split('?')[0].lstrip('/'); f = ROOT + (HTML if p in ('', 'index.html') else 'data/world.bin' if p.endswith('world.bin') else p)
        if not os.path.isfile(f): s.send_response(404); s.send_header('Content-Length', '0'); s.end_headers(); return
        b = open(f, 'rb').read(); m = re.match(r'bytes=(\d+)-(\d+)', s.headers.get('Range') or ''); a, e = (int(m[1]), int(m[2]) + 1) if m else (0, len(b)); s.send_response(206 if m else 200); s.send_header('Content-Type', 'text/html; charset=utf-8' if f.endswith('html') else 'application/octet-stream'); s.send_header('Content-Length', str(e - a)); m and s.send_header('Content-Range', f'bytes {a}-{e-1}/{len(b)}'); s.end_headers()
        try: s.wfile.write(b[a:e])
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); P = srv.server_address[1]
SPY = r'''(() => { const live = new Map(); let id = 0, made = 0; const R = new FinalizationRegistry((k) => live.delete(k)); for (const n of ['Float32Array', 'Uint8Array', 'Int32Array', 'Uint32Array', 'Float64Array', 'Uint16Array', 'Int16Array']) { const O = self[n]; self[n] = new Proxy(O, { construct(T, a, N) { const r = Reflect.construct(T, a, N === self[n] ? T : N); if (r.byteLength > 1e6 && !(a[0] instanceof ArrayBuffer) && !(self.SharedArrayBuffer && a[0] instanceof SharedArrayBuffer)) { const k = ++id; made += r.byteLength; live.set(k, [n, r.byteLength, (new Error().stack || '').split('\n').slice(2, 5).map((s) => s.trim().replace(/https?:\/\/[^)]*?\/([^/)]*)\)?$/, '$1').slice(0, 90)).join(' < ')]); R.register(r.buffer, k); } return r; } }); }
  self.LIVE = async () => { for (let i = 0; i < 4; i++) { self.gc && gc(); await new Promise((r) => setTimeout(r, 150)); } const m = new Map(); let s = 0; for (const [, [n, b, w]] of live) { const k = n + ' ' + w, q = m.get(k) || [0, 0]; q[0] += b; q[1]++; m.set(k, q); s += b; } const M = performance.memory; return { sum: s / 1e6 | 0, made: made / 1e6 | 0, heap: M ? M.usedJSHeapSize / 1e6 | 0 : 0, L: [...m].sort((a, b) => b[1][0] - a[1][0]).slice(0, 34).map(([k, [b, c]]) => (b / 1e6).toFixed(1) + ' MB in ' + c + ' ' + k) }; }; })()'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc --max-old-space-size=3000', '--enable-precise-memory-info'])
    c = b.new_context(viewport={'width': W, 'height': H}, screen={'width': SW, 'height': SH}, device_scale_factor=1, has_touch=True, is_mobile=True); c.add_init_script(SPY); T = os.environ.get('TRIP'); T and c.add_init_script("if(!sessionStorage.t0){sessionStorage.t0=1;sessionStorage.trip=" + repr(open(f'/tmp/mem/{T}.json').read()) + '}'); g = c.new_page(); E = []; g.set_default_timeout(280000); g.on('pageerror', lambda e: E.append(str(e)[:600])); g.on('console', lambda m: m.type == 'error' and E.append(m.text[:300])); t = time.time(); g.goto(f'http://127.0.0.1:{P}/')
    while time.time() - t < 280:
        g.wait_for_timeout(700)
        if g.evaluate("document.querySelectorAll('button').length>6 && !document.querySelector('main')?.offsetParent") or E: break
    print('up', round(time.time() - t, 1), 's coarse', g.evaluate("[matchMedia('(pointer:coarse)').matches, screen.width]"), E[:3], flush=True); g.wait_for_timeout(int(os.environ.get('SETTLE', 6000)))
    def say(n): r = g.evaluate('LIVE()'); print(f'{n}: large arrays {r["sum"]} MB, objects {r["heap"]} MB, made so far {r["made"]} MB'); print('   ' + '\n   '.join(r['L']), flush=True)
    say('start'); print('   ', g.evaluate("document.body.innerText.slice(0,160)").replace('\n', ' | '))
    for q in sys.argv[1:]:
        g.evaluate("document.querySelectorAll('nav button')[0].click()"); g.wait_for_timeout(500); g.evaluate("""(q)=>{const i=document.querySelector('section input[type=search]');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));[...i.parentNode.querySelectorAll('.g button')][0].click();if(innerWidth>=700)document.querySelectorAll('nav button')[0].click()}""", q); g.wait_for_timeout(int(float(os.environ.get('REST', 40)) * 1000)); say(q); print('   ', g.evaluate("document.body.innerText.slice(0,90)").replace('\n', ' | '))
    print('errors', E[:5]); b.close()
srv.shutdown()
