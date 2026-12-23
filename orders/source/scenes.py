# python3 scenes.py page.html out.png W H frames 'js' 'js' ... : one screenshot per script, tiled; each script sets the scene
import sys, time, threading, http.server, socketserver, functools, io
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
page, out, W, H, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); js = sys.argv[6:]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--autoplay-policy=no-user-gesture-required"])
    import os; tc = bool(os.environ.get("TOUCH")); pg = b.new_page(viewport={"width": W, "height": H}, has_touch=tc, is_mobile=tc); errs = []; pg.set_default_timeout(900000)
    pg.on("pageerror", lambda e: errs.append('PE ' + str(e)[:1500])); pg.on("console", lambda m: errs.append(m.type + ': ' + m.text[:900]) if m.type in ('error', 'log') and '404' not in m.text else None)
    t = time.time(); pg.goto(f"http://127.0.0.1:{port}/w/{page}")
    try: pg.wait_for_function("window.S && S.ready", timeout=60000)
    except Exception as e: print('not ready', str(e)[:200])
    print('ready', round(time.time() - t, 1), 's'); ims = []
    for j in js:
        t = time.time()
        try:
            r = pg.evaluate("async (a)=>{const [j,n]=a;S.still=1;S.hold=1;S.auto=0;const v=await (0,eval)(j);S.hold=0;S.renew&&S.renew();S.render(1e-6);S.render(0);S.hold=1;for(let i=0;i<n;i++){S.render(1/60);if(i%4==3)await new Promise(r=>setTimeout(r,0))}if(S.after){(0,eval)(S.after);S.after=0}const g=document.querySelector('canvas').getContext('webgl2');g.finish();return [typeof v=='object'?JSON.stringify(v):v,g.getError()]}", [j, n])
            if r and (r[0] is not None or r[1]): print('->', r)
        except Exception as e: print('ERR', str(e)[:500]); break
        ims.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')); print(round(time.time() - t, 1), 's', j[:90], flush=True)
    k = len(ims) or sys.exit('\n'.join(errs[:10])); cols = 1 if k == 1 else 2; S = Image.new('RGB', (W * cols, H * -(-k // cols)))
    for i, im in enumerate(ims): S.paste(im, (i % cols * W, i // cols * H))
    S.save(out); print('\n'.join(errs[:10])); b.close()
srv.shutdown()
