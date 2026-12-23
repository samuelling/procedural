# python3 tools/check.py page.html [wait] [out.png W H] : runs a packed page as visitors get it, reporting shader and script errors
import sys, time, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
page = sys.argv[1]; wait = float(sys.argv[2]) if len(sys.argv) > 2 else 20; out = sys.argv[3] if len(sys.argv) > 3 else None; W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (480, 270)
HOOK = """(()=>{const P=WebGL2RenderingContext.prototype,L=P.linkProgram,A=P.attachShader,S=P.shaderSource,m=new Map();P.shaderSource=function(s,t){m.set(s,t);return S.call(this,s,t)};P.attachShader=function(p,s){(p._s||=[]).push(s);return A.call(this,p,s)};
P.linkProgram=function(p){L.call(this,p);if(!this.getProgramParameter(p,35714)){for(const s of p._s)if(!this.getShaderParameter(s,35713)){const l=this.getShaderInfoLog(s),t=m.get(s);console.log('SHADER '+l.slice(0,400)+' ... '+t.slice(0,60));(window.__bad=window.__bad||[]).push(l+'\\n@@@@\\n'+t);}console.log('LINK '+this.getProgramInfoLog(p).slice(0,300));}};
window.__f=0;const R=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return R.call(window,t=>{window.__f++;f(t)})};})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": W, "height": H}); pg.set_default_timeout(600000); pg.add_init_script(HOOK); seen = []
    def add(x):
        if x not in seen and '404' not in x and len(seen) < 14: seen.append(x)
    pg.on("pageerror", lambda e: add('PE ' + str(e)[:600])); pg.on("console", lambda m: add(m.type + ': ' + m.text[:700]))
    t0 = time.time(); pg.goto(f"http://127.0.0.1:{port}/w/{page}"); pg.wait_for_timeout(int(wait * 1000)); f = pg.evaluate("window.__f")
    bad = pg.evaluate('window.__bad||[]')
    for i, t in enumerate(bad): open(f'/tmp/bad{i}.txt', 'w').write(t)
    if out: pg.screenshot(path=out)
    print(page, 'frames', f, 'in', round(time.time() - t0, 1), 's'); print('\n'.join(seen)); b.close()
srv.shutdown()
