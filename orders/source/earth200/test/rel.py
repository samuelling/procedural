# python3 test/rel.py chromium|webkit out.png [seconds] [js ...] : opens the page as visitors get it (rel/), from a server that can send parts of a file
import sys, time, threading, http.server, os, re; from playwright.sync_api import sync_playwright
W, H = int(os.environ.get('W', 480)), int(os.environ.get('H', 300)); ROOT = os.environ.get('ROOT', '/home/claude/w200/rel/'); LOG = []
class Q(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split('?')[0].lstrip('/') or 'page.html'; f = ROOT + p
        if not os.path.isfile(f): s.send_response(404); s.send_header('Content-Length', '0'); s.end_headers(); return
        b = open(f, 'rb').read(); m = re.match(r'bytes=(\d+)-(\d+)', s.headers.get('Range') or ''); LOG.append((p, m and m.groups())); a, e = (int(m[1]), int(m[2]) + 1) if m else (0, len(b)); s.send_response(206 if m else 200)
        s.send_header('Content-Type', 'text/html; charset=utf-8' if p.endswith('html') else 'application/octet-stream'); s.send_header('Content-Length', str(e - a)); m and s.send_header('Content-Range', f'bytes {a}-{e-1}/{len(b)}'); s.end_headers(); slow = float(os.environ.get('RATE', 0))
        try:
            for i in range(a, e, 65536): s.wfile.write(b[i:min(e, i + 65536)]); slow and not m and time.sleep(65536 / slow)
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); P = srv.server_address[1]
with sync_playwright() as p:
    b = p.webkit.launch() if sys.argv[1] == 'webkit' else p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=3000']); g = b.new_context(**{**p.devices['iPhone 15'], 'viewport': {'width': W, 'height': H}, 'device_scale_factor': int(os.environ.get('DPR', 1))}).new_page() if os.environ.get('PHONE') else b.new_page(viewport={'width': W, 'height': H}); g.set_default_timeout(300000); E = []
    if os.environ.get('LINKS'): g.add_init_script("const P=WebGL2RenderingContext.prototype,C=P.compileShader,L=P.linkProgram;P.compileShader=function(s){C.call(this,s);if(!this.getShaderParameter(s,35713)){const t=this.getShaderSource(s),m=this.getShaderInfoLog(s),k=+((m.match(/0:(\\d+)/)||[])[1]||1);console.error('COMPILE '+m.slice(0,500)+' LINE '+t.split('\\n')[k-1].slice(0,300))}};P.linkProgram=function(p){L.call(this,p);if(!this.getProgramParameter(p,35714))console.error('LINK '+this.getProgramInfoLog(p).slice(0,600))}")
    g.on('pageerror', lambda e: E.append(str(e)[:900])); g.on('console', lambda m: E.append(m.type + ' ' + m.text[:900]) if m.type in ('error', 'warning') and 'GL Driver' not in m.text and 'performance warning' not in m.text else None); t = time.time(); g.goto(f'http://127.0.0.1:{P}/'); lim = float(sys.argv[3]) if len(sys.argv) > 3 else 100; up = 0
    while time.time() - t < lim:
        g.wait_for_timeout(700)
        try: up = g.evaluate("document.querySelectorAll('button').length>6")
        except Exception as x: E.append(str(x)[:200])
        if up or E: break
    print('up' if up else 'not up', round(time.time() - t, 1), 's', E[:3], g.evaluate("document.body.innerText.slice(0,160)"))
    for i, js in enumerate(sys.argv[4:]): print(i, str(g.evaluate(js))[:600], flush=True)
    g.wait_for_timeout(int(1000 * float(os.environ.get('REST', 6)))); print(g.evaluate("document.body.innerText.slice(0,200)").replace('\n', ' | ')); g.screenshot(path=sys.argv[2], timeout=300000); print('errors', len(E), E[:4]); print('asked for', len(LOG), LOG[:6]); b.close()
