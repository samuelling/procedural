# python3 test/look.py FOLDER JOURNEY.json out.png [js] : a release that begins at the end of a journey; every word of the console, and a picture
import sys, time, threading, http.server, os, re; from playwright.sync_api import sync_playwright
ROOT = sys.argv[1].rstrip('/') + '/'; W, H = int(os.environ.get('W', 480)), int(os.environ.get('H', 270))
class Q(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split('?')[0].lstrip('/') or 'page.html'; f = ROOT + p; ok = os.path.isfile(f); b = open(f, 'rb').read() if ok else b''; m = re.match(r'bytes=(\d+)-(\d+)', s.headers.get('Range') or ''); a, e = (int(m[1]), int(m[2]) + 1) if m else (0, len(b)); s.send_response((206 if m else 200) if ok else 404); s.send_header('Content-Type', 'text/html; charset=utf-8' if p.endswith('html') else 'application/octet-stream'); s.send_header('Content-Length', str(e - a)); m and s.send_header('Content-Range', f'bytes {a}-{e-1}/{len(b)}'); s.end_headers()
        try: s.wfile.write(b[a:e])
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); P = srv.server_address[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); touch = bool(os.environ.get('TOUCH'))
    c = b.new_context(viewport={'width': W, 'height': H}, has_touch=touch, is_mobile=touch); c.add_init_script("if(!sessionStorage.t0){sessionStorage.t0=1;sessionStorage.trip=" + repr(open(sys.argv[2]).read()) + '}')
    os.environ.get('HOOK') and c.add_init_script(path=os.environ['HOOK']); g = c.new_page(); L = []; g.set_default_timeout(250000); g.on('pageerror', lambda e: L.append('ERROR ' + str(e)[:400])); g.on('console', lambda m: L.append(m.type + ' ' + m.text[:400])); t = time.time(); g.goto(f'http://127.0.0.1:{P}/')
    while time.time() - t < 200:
        g.wait_for_timeout(500)
        if g.evaluate("document.querySelectorAll('button').length>6 && !document.querySelector('main')?.offsetParent"): break
    g.wait_for_timeout(int(float(os.environ.get('REST', 40)) * 1000)); 
    if len(sys.argv) > 4: print(g.evaluate(sys.argv[4]))
    print('there', round(time.time() - t), 's', g.evaluate("document.body.innerText.slice(0,60)").replace('\n', ' | ')); sys.argv[3] != '-' and g.screenshot(path=sys.argv[3], timeout=250000); M = [l for l in L if 'performance' not in l.lower() and 'gpu stall' not in l.lower()]; print(len(L), 'words from the console, of which worth reading', len(M), M[:12]); b.close()
srv.shutdown()
