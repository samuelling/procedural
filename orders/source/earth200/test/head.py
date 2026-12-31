# python3 test/head.py out.png [js ...] : opens the test page here, without a graphics card, small; says what goes wrong and takes a picture after each piece of script
import sys, time, threading, http.server, functools, os; from playwright.sync_api import sync_playwright
os.makedirs('/tmp/hd', exist_ok=True); W, H = int(os.environ.get('W', 480)), int(os.environ.get('H', 300)); P = 8123 + os.getpid() % 500
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def translate_path(s, p): p = p.split('?')[0]; return '/home/claude/w200/' + {'/': os.environ.get('PAGE', 'test/t20.html'), '/world.bin': os.environ.get('BIN', 'data/world.bin')}.get(p, 'none')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', P), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=3000']); g = b.new_page(viewport={'width': W, 'height': H}); E = []
    g.on('pageerror', lambda e: E.append(str(e)[:1500])); g.on('console', lambda m: E.append(m.text[:1500]) if m.type in ('error', 'warning') and 'GL Driver' not in m.text and 'performance warning' not in m.text else None); t = time.time(); g.goto(f'http://127.0.0.1:{P}/')
    while time.time() - t < float(os.environ.get('T', 240)):
        g.wait_for_timeout(500)
        if g.evaluate('!!(window.S&&S.ready>1)') or E: break
    print('start', round(time.time() - t, 1), 's', E[:3]); 
    for i, js in enumerate(sys.argv[2:] or ['1']):
        t = time.time()
        try: r = g.evaluate('async()=>{S.still=1;S.loop&&0;const f=(n)=>{for(let i=0;i<n;i++)S.render(1/60)};' + (js if 'return' in js else 'f(3);return ' + js) + '}')
        except Exception as x: r = 'ERR ' + str(x)[:900]
        f = sys.argv[1].replace('.png', f'{i}.png' if len(sys.argv) > 3 else '.png'); (lambda u: open(f.replace('.png','.jpg'),'wb').write(__import__('base64').b64decode(u.split(',')[1])))(g.evaluate("(document.querySelector('canvas')||cv).toDataURL('image/jpeg',.9)")); print(i, str(r)[:1200], round(time.time() - t, 1), 's')
    print('errors', len(E), E[:4]); b.close()
