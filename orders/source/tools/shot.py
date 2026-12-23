# python3 tools/shot.py url out.png W H [scale] [full] [js] : a picture of an ordinary page
import sys, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); sc = float(sys.argv[5]) if len(sys.argv) > 5 else 1; full = len(sys.argv) > 6 and sys.argv[6] == '1'; js = sys.argv[7] if len(sys.argv) > 7 else ''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=sc, is_mobile=W < 700, has_touch=W < 700); pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: errs.append(m.type + ': ' + m.text[:200]) if m.type == 'error' else None)
    pg.goto(f"http://127.0.0.1:{port}/{url}"); pg.wait_for_timeout(1800)
    if js: print(pg.evaluate(js)); pg.wait_for_timeout(700)
    if full:   # let lazy pictures load
        n = pg.evaluate("document.documentElement.scrollHeight"); y = 0
        while y < n: pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(120); y += H
        pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(300)
    pg.screenshot(path=out, full_page=full); print('height', pg.evaluate("document.documentElement.scrollHeight"), 'wide', pg.evaluate("document.documentElement.scrollWidth"), errs[:4]); b.close()
srv.shutdown()
