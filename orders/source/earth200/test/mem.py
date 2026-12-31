# python3 test/mem.py webkit|chromium [place ...] : how much memory the page takes on a phone (393 x 852 points, 3 to 1), at the start and on the way to each place.
# Every texture and buffer of the graphics card is counted; and of the processes, what they hold and what they held at the most
import sys, time, threading, http.server, os, re, subprocess; from playwright.sync_api import sync_playwright
ROOT = os.environ.get('ROOT', '/home/claude/w200/rel/'); W, H, R = int(os.environ.get('W', 393)), int(os.environ.get('H', 852)), float(os.environ.get('R', 3))
class Q(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split('?')[0].lstrip('/') or 'page.html'; f = ROOT + p
        if not os.path.isfile(f): s.send_response(404); s.send_header('Content-Length', '0'); s.end_headers(); return
        b = open(f, 'rb').read(); m = re.match(r'bytes=(\d+)-(\d+)', s.headers.get('Range') or ''); a, e = (int(m[1]), int(m[2]) + 1) if m else (0, len(b)); s.send_response(206 if m else 200); s.send_header('Content-Type', 'text/html; charset=utf-8' if p.endswith('html') else 'application/octet-stream'); s.send_header('Content-Length', str(e - a)); m and s.send_header('Content-Range', f'bytes {a}-{e-1}/{len(b)}'); s.end_headers()
        try: s.wfile.write(b[a:e])
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); P = srv.server_address[1]
LEDGER = r'''(() => { const G = WebGL2RenderingContext.prototype, T = new Map(), B = new Map(), at = {}, bb = {}; let unit = 0; const F = { 32856: 4, 33326: 4, 34836: 16, 34842: 8, 33190: 4, 33189: 2, 33328: 8, 33321: 1, 33323: 2, 33325: 2, 33327: 4, 35898: 4, 35901: 4, 33329: 1, 36012: 4 };
  const w = (n, f) => { const o = G[n]; G[n] = function (...a) { f.apply(this, a); return o.apply(this, a); }; }, bpp = (f) => { if (!F[f]) (self.UNK ||= new Set()).add(f); return F[f] || 4; };
  w('activeTexture', (u) => { unit = u; }); w('bindTexture', (t, x) => { at[t + '/' + unit] = x; }); w('deleteTexture', (x) => T.delete(x)); w('deleteBuffer', (x) => B.delete(x)); w('bindBuffer', (t, x) => { bb[t] = x; });
  const st = (t, l, f, W, H, D) => { let s = 0; for (let i = 0; i < l; i++) s += Math.max(1, W >> i) * Math.max(1, H >> i) * D * bpp(f); T.set(at[t + '/' + unit], [s, `${W}x${H}${D > 1 ? 'x' + D : ''} f${f} l${l}`]); peak(); };
  w('texStorage2D', (t, l, f, W, H) => st(t, l, f, W, H, 1)); w('texStorage3D', (t, l, f, W, H, D) => st(t, l, f, W, H, D)); w('bufferData', (t, d, u, o, n) => { const s = typeof d === 'number' ? d : d ? n ? n * (d.BYTES_PER_ELEMENT || 1) : d.byteLength : 0; B.set(bb[t], [s, (new Error().stack || '').split('\n').slice(2, 4).join('|').slice(0, 90)]); peak(); });
  const sum = (M) => [...M.values()].reduce((s, v) => s + v[0], 0); let pk = 0; const peak = () => { pk = Math.max(pk, sum(T) + sum(B)); }; self.LED = (n = 0) => { const r = { tex: sum(T) / 1e6 | 0, buf: sum(B) / 1e6 | 0, peak: pk / 1e6 | 0, nt: T.size, nb: B.size }; pk = 0; if (n) r.top = [...T.values()].sort((a, b) => b[0] - a[0]).slice(0, n).map((v) => (v[0] / 1e6).toFixed(1) + ' ' + v[1]), r.big = [...B.values()].sort((a, b) => b[0] - a[0]).slice(0, 8).map((v) => (v[0] / 1e6).toFixed(1)); return r; };
  const bad = []; addEventListener('error', (e) => bad.push(e.message)); self.BAD = bad; })()'''
def procs(root):
    out = subprocess.run(['ps', '-eo', 'pid,ppid,rss,args'], capture_output=True, text=True).stdout.splitlines()[1:]; L = [(int(a), int(b), int(c), d) for a, b, c, d in (l.split(None, 3) for l in out)]; S = {root}; n = 0
    while n != len(S): n = len(S); S |= {a for a, b, *_ in L if b in S}
    return [(a, c, d) for a, b, c, d in L if a in S]
def mem(pid, k='VmHWM'):
    try: return int(re.search(k + r':\s+(\d+)', open(f'/proc/{pid}/status').read())[1]) // 1000
    except Exception: return 0
def clear(pid):
    try: open(f'/proc/{pid}/clear_refs', 'w').write('5')
    except Exception: pass
with sync_playwright() as p:
    wk = sys.argv[1] == 'webkit'; b = p.webkit.launch() if wk else p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=3000'])
    c = b.new_context(viewport={'width': W, 'height': H}, screen={'width': W, 'height': H}, device_scale_factor=R, has_touch=True, is_mobile=True); c.add_init_script(LEDGER); T = os.environ.get('TRIP'); T and c.add_init_script("if(!sessionStorage.t0){sessionStorage.t0=1;sessionStorage.trip=" + repr(open(f'/tmp/mem/{T}.json').read()) + '}'); D_ = os.environ.get('SET'); D_ and c.add_init_script(D_); g = c.new_page(); E = []; g.set_default_timeout(280000); g.on('pageerror', lambda e: E.append(str(e)[:400])); g.on('crash', lambda *a: E.append('CRASH')); me = os.getpid()
    big = lambda: [(a, d.split()[0].split('/')[-1] + ' ' + (re.search(r'--type=[\w-]+', d) or [''])[0]) for a, r, d in procs(me) if r > 90000 and 'python' not in d.split()[0] and 'node' not in d.split()[0]]
    def say(t, n=0):
        led = g.evaluate(f'LED({n})'); print(f'{t:26s} card {led["tex"]}+{led["buf"]} MB (at the most {led["peak"]}), {led["nt"]} textures {led["nb"]} buffers | processes', ', '.join(f'{d} {mem(a, "VmRSS")} (most {mem(a)})' for a, d in big()), flush=True)
        if n: print('   ', ' ; '.join(led['top'])); print('    buffers', led['big'])
        for a, _ in big(): clear(a)
    t = time.time(); g.goto(f'http://127.0.0.1:{P}/')
    while time.time() - t < 280:
        g.wait_for_timeout(700)
        if g.evaluate("document.querySelectorAll('button').length>6 && !document.querySelector('main')?.offsetParent") or E: break
    print('up', round(time.time() - t, 1), 's coarse', g.evaluate("[matchMedia('(pointer:coarse)').matches, screen.width, devicePixelRatio, document.querySelector('canvas').width, document.querySelector('canvas').height]"), E[:2]); g.wait_for_timeout(int(float(os.environ.get('FIRST', 9)) * 1000)); say('start', 24); print('   ', g.evaluate("document.body.innerText.slice(0,200)").replace('\n', ' | '), '| noted', g.evaluate('(sessionStorage.trip||"-").slice(-8)'))
    for q in sys.argv[2:]:
        g.evaluate("document.querySelectorAll('nav button')[0].click()"); g.wait_for_timeout(900); g.evaluate("""(q)=>{const i=document.querySelector('section input[type=search]');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}""", q); t = time.time()
        while time.time() - t < float(os.environ.get('REST', 45)): g.wait_for_timeout(1500)
        say(q, 10 if os.environ.get('TOP') else 0); print('   ', g.evaluate("document.body.innerText.slice(0,90)").replace('\n', ' | '))
    g.screenshot(path='/tmp/mem/last.png', timeout=280000); print('errors', E[:4], g.evaluate('[...(self.UNK||[])]')); b.close()
srv.shutdown()
