# python3 audit/see.py FOLDER out.jpg 'k|js|label' ... : scenes of the test page as pictures on one sheet (headless). k: number of the scene (or 0), js: what to do then (S, turn_, up_ ...)
import sys, time, threading, http.server, socketserver, functools, os, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 340)); NF = int(os.environ.get('NF', 26)); COLS = int(os.environ.get('COLS', 2))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start(); L = []
def sheet():
    if not L: return
    R = -(-len(L) // COLS); S = Image.new('RGB', (COLS * W, R * H))
    for i, im in enumerate(L): S.paste(im, (i % COLS * W, i // COLS * H))
    S.save(sys.argv[2], quality=88)
HOOK = open('/home/claude/w200/test/hook.js').read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('ERR', str(e)[:600], flush=True)); seen = set(); pg.on('console', lambda m: (seen.add(m.text[:60]), print('CON', m.text[:1500], flush=True)) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and m.text[:60] not in seen else 0)
    pg.add_init_script(HOOK)
    os.environ.get('PHONE') and pg.add_init_script('localStorage.phone=1')
    t0 = time.time(); pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_function('window.S && S.ready === 2 && (S.surf || !S.scans)', polling=500); print('ready', int(time.time() - t0), 's', flush=True); pg.evaluate('S.still=1;S.fix=1;S.scale=1;document.body.classList.add("only")')
    for a in sys.argv[3:]:
        k, js, lab = (a.split('|') + ['', ''])[:3]; t = time.time()
        try:
            l = pg.evaluate('(k)=>aud_(k)', int(k)) if int(k) else ''; r = pg.evaluate('async()=>{' + js + '}') if js else ''
            pg.evaluate('async(n)=>{S.scale=.12;for(let i=0;i<n;i++){S.render(1/30);await new Promise(r=>setTimeout(r,0))}S.scale=1;for(let i=0;i<(+S.nf||12);i++){S.render(1/60);await new Promise(r=>setTimeout(r,0))}}', NF)
            d = pg.evaluate('()=>{S.render(1/60);const c=[...document.querySelectorAll("canvas")].find(c=>c.width>300)||document.querySelector("canvas");return c.toDataURL("image/jpeg",.9)}'); im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W, H)); ImageDraw.Draw(im).text((6, 5), (lab or str(l))[:90], fill=(255, 255, 0)); L.append(im); sheet(); print(f'{time.time() - t:.0f} s', lab, l, r if r else '', flush=True)
        except Exception as e: print(k, 'ERR', str(e)[:600], flush=True)
    try: print('programs', pg.evaluate('JSON.stringify([self.UN||0,NP,typeof BADP==="undefined"?0:BADP])')[:3000])
    except Exception as e: print('no count', str(e)[:200])
    b.close()
sheet()
