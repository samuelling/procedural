# python3 tools/hands.py page.html : tries the controls of a test page with a real mouse and keyboard
import sys, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"])
    pg = b.new_page(viewport={"width": 240, "height": 200}); pg.set_default_timeout(600000); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(f"http://127.0.0.1:{port}/w/{sys.argv[1]}", timeout=200000); pg.wait_for_function("window.S && S.ready"); pg.evaluate("S.auto=0;S.scale=.5;S.still=0;requestAnimationFrame(S.loop);0"); pg.wait_for_timeout(9000)
    st = lambda: pg.evaluate("[S.x,S.z,S.yaw,S.pitch,S.t,S.j||0,S.eye||0,document.pointerLockElement?1:0].map(v=>+v.toFixed(3))")
    print('start', st()); pg.mouse.move(120, 60); pg.mouse.click(120, 60); pg.wait_for_timeout(2500); print('click', st())
    pg.mouse.move(180, 60); pg.wait_for_timeout(1500); print('mouse 60 right', st()); pg.mouse.move(180, 30); pg.wait_for_timeout(1500); print('mouse 30 up', st())
    pg.keyboard.down('w'); pg.wait_for_timeout(5000); pg.keyboard.up('w'); print('w 5 s', st())
    pg.keyboard.down('Space'); hi = 0
    for i in range(12): pg.wait_for_timeout(150); hi = max(hi, st()[5])
    pg.keyboard.up('Space'); print('jump, highest', hi); pg.evaluate("document.exitPointerLock()"); pg.wait_for_timeout(800); print('free', st(), errs[:4]); b.close()
srv.shutdown()
