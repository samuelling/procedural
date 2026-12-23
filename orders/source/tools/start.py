# python3 tools/start.py page.html [seconds] : opens a packed page and says what it shows until its buttons appear
import sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"])
    pg = b.new_page(viewport={"width": 460, "height": 230}); errs = []; pg.on("pageerror", lambda e: errs.append('E ' + str(e)[:600])); pg.on("console", lambda m: errs.append(m.type + ' ' + m.text[:600]) if m.type in ('error', 'warning') else None)
    t0 = time.time(); pg.goto(f"http://127.0.0.1:{port}/w/{sys.argv[1]}", timeout=200000); last = ''
    while time.time() - t0 < float(sys.argv[2] if len(sys.argv) > 2 else 60):
        t = pg.evaluate("(document.querySelector('#q')||{}).textContent+' '+((document.querySelector('#b')||{}).style||{}).width+' '+document.querySelectorAll('nav button').length")
        if t != last or errs: print('%.1f' % (time.time() - t0), t[:200], errs[:4], flush=True); errs.clear(); last = t
        if not t.endswith(' 0'): break
        time.sleep(.3)
    b.close()
srv.shutdown()
