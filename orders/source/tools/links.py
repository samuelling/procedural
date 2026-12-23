# python3 tools/links.py page.html [seconds] : opens a packed page and lists every graphics program that does not link, and why
import sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
HOOK = """(()=>{const P=WebGL2RenderingContext.prototype,S=P.shaderSource,L=P.linkProgram,A=P.attachShader,C=P.compileShader;window.__P=[];
P.shaderSource=function(s,t){s.__t=t;return S.call(this,s,t)};P.attachShader=function(p,s){(p.__s??=[]).push(s);return A.call(this,p,s)};
P.linkProgram=function(p){window.__g=this;window.__P.push(p);return L.call(this,p)};
window.__bad=()=>{const g=window.__g;return window.__P.filter(p=>!g.getProgramParameter(p,g.LINK_STATUS)).map(p=>[g.getProgramInfoLog(p),...(p.__s||[]).map(s=>g.getShaderParameter(s,g.COMPILE_STATUS)?'':g.getShaderInfoLog(s)+'\\n'+(g.getShaderInfoLog(s).match(/0:(\\d+)/)?s.__t.split('\\n').slice(Math.max(0,+g.getShaderInfoLog(s).match(/0:(\\d+)/)[1]-2),+g.getShaderInfoLog(s).match(/0:(\\d+)/)[1]+1).join('\\n').slice(0,3000):''))].join('\\n').slice(0,4000))}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"])
    pg = b.new_page(viewport={"width": 460, "height": 230}); pg.set_default_timeout(200000); pg.add_init_script(HOOK); pg.goto(f"http://127.0.0.1:{port}/w/{sys.argv[1]}", timeout=200000)
    pg.wait_for_selector('nav button', timeout=200000); time.sleep(3)
    r = pg.evaluate("[window.__P.length,window.__bad()]"); print(r[0], 'programs,', len(r[1]), 'broken')
    for t in r[1]: print('----', t)
    b.close()
srv.shutdown()
