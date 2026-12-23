# python3 tools/wk.py url out.png W H [scale] [wait ms] [js] : a picture of a page in WebKit, the engine of Safari
import sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); sc = float(sys.argv[5]) if len(sys.argv) > 5 else 1; ms = int(sys.argv[6]) if len(sys.argv) > 6 else 2000; js = sys.argv[7] if len(sys.argv) > 7 else ''
with sync_playwright() as p:
    b = p.webkit.launch(headless=True); c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=sc, is_mobile=W < 700, has_touch=W < 700)
    pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:400])); pg.on("console", lambda m: errs.append(m.type + ': ' + m.text[:300]) if m.type == 'error' else None)
    pg.goto(url if url.startswith('http') else f"http://127.0.0.1:{port}/{url}", timeout=60000); pg.wait_for_timeout(ms)
    if js: print(pg.evaluate(js))
    pg.screenshot(path=out, timeout=60000); print('ok', errs[:5]); b.close()
srv.shutdown()
