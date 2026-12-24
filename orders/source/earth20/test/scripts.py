# python3 test/scripts.py FOLDER [json of a journey]: what the scripts of a release hold on a phone, main thread and helpers together, as Chromium counts it (it clears up first)
import sys, time, threading, http.server, os, re, json; from playwright.sync_api import sync_playwright
ROOT = sys.argv[1].rstrip('/') + '/'; TRIP = sys.argv[2] if len(sys.argv) > 2 else ''
class Q(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split('?')[0].lstrip('/') or 'page.html'; f = ROOT + p; ok = os.path.isfile(f); b = open(f, 'rb').read() if ok else b''; m = re.match(r'bytes=(\d+)-(\d+)', s.headers.get('Range') or ''); a, e = (int(m[1]), int(m[2]) + 1) if m else (0, len(b)); s.send_response((206 if m else 200) if ok else 404); s.send_header('Content-Type', 'text/html; charset=utf-8' if p.endswith('html') else 'application/octet-stream'); s.send_header('Content-Length', str(e - a)); s.send_header('Cross-Origin-Opener-Policy', 'same-origin'); s.send_header('Cross-Origin-Embedder-Policy', 'require-corp'); m and s.send_header('Content-Range', f'bytes {a}-{e-1}/{len(b)}'); s.end_headers()
        try: s.wfile.write(b[a:e])
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); P = srv.server_address[1]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chromium', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-blink-features=ForceEagerMeasureMemory', '--enable-experimental-web-platform-features', '--site-per-process', '--enable-features=IsolateOrigins', '--no-sandbox'])
    c = b.new_context(viewport={'width': 100, 'height': 180}, screen={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    if TRIP: c.add_init_script("if(!sessionStorage.t0){sessionStorage.t0=1;sessionStorage.trip=" + repr(open(TRIP).read()) + '}')
    g = c.new_page(); E = []; g.set_default_timeout(200000); g.on('pageerror', lambda e: E.append(str(e)[:300])); t = time.time(); g.goto(f'http://127.0.0.1:{P}/')
    while time.time() - t < 200:
        g.wait_for_timeout(500)
        if g.evaluate("document.querySelectorAll('button').length>6 && !document.querySelector('main')?.offsetParent") or E: break
    up = time.time() - t; g.wait_for_timeout(int(float(os.environ.get('REST', 12)) * 1000))
    r = g.evaluate("performance.measureUserAgentSpecificMemory().then((r)=>({all:r.bytes,parts:r.breakdown.filter((x)=>x.bytes>1e6).map((x)=>[x.bytes,x.attribution.map((a)=>a.scope).join('+'),x.types.join('+')])}),(e)=>({err:String(e)}))")
    print(ROOT, 'up', round(up, 1), 's |', 'all', round(r.get('all', 0) / 1e6), 'MB', [(round(a / 1e6), s, k) for a, s, k in sorted(r.get('parts', []), reverse=True)], r.get('err', ''), '|', g.evaluate("document.body.innerText.slice(0,40)").replace('\n', ' | '), E[:3]); b.close()
srv.shutdown()
