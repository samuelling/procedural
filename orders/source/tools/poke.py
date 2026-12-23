# python3 tools/poke.py page.html : uses a packed page as a visitor would (rests the mouse on things, clicks, walks, opens every
# panel and presses what is in it) and says so if the picture ever stops moving
import sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
HOOK = "window.__f=0;{const R=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return R.call(window,t=>{window.__f++;f(t)})}}"
LINKS = """(()=>{const P=WebGL2RenderingContext.prototype,S=P.shaderSource,L=P.linkProgram,A=P.attachShader,C=P.compileShader;window.__P=[];
P.shaderSource=function(s,t){s.__t=t;return S.call(this,s,t)};P.attachShader=function(p,s){(p.__s??=[]).push(s);return A.call(this,p,s)};
P.linkProgram=function(p){window.__g=this;window.__P.push(p);return L.call(this,p)};
window.__bad=()=>{const g=window.__g;return window.__P.filter(p=>!g.getProgramParameter(p,g.LINK_STATUS)).map(p=>[g.getProgramInfoLog(p),...(p.__s||[]).map(s=>g.getShaderParameter(s,g.COMPILE_STATUS)?'':g.getShaderInfoLog(s)+'\\n'+(g.getShaderInfoLog(s).match(/0:(\\d+)/)?s.__t.split('\\n').slice(Math.max(0,+g.getShaderInfoLog(s).match(/0:(\\d+)/)[1]-2),+g.getShaderInfoLog(s).match(/0:(\\d+)/)[1]+1).join('\\n').slice(0,3000):''))].join('\\n').slice(0,4000))}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 460, "height": 230}); pg.set_default_timeout(90000); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.add_init_script(HOOK); pg.add_init_script(LINKS)
    pg.goto(f"http://127.0.0.1:{port}/w/{sys.argv[1]}", timeout=200000); bad = []
    t0 = time.time(); pg.wait_for_selector('nav button', timeout=170000); print('started in %.1f s' % (time.time() - t0), errs[:3], flush=True)
    def alive(what, n=3):
        t = time.time()
        try: k = pg.evaluate("window.__f"); pg.wait_for_function(f"window.__f>={k + n}", timeout=80000); print(f'{what}: {n} frames in {time.time() - t:.1f} s', flush=True)
        except Exception as e: print('STOPPED after', what, str(e)[:120], flush=True); bad.append(what); raise SystemExit(1)
        if errs: print('ERROR after', what, errs[:2], flush=True); errs.clear()
    try:
        alive('opening', 6); pg.mouse.move(230, 150); alive('mouse resting on the ground', 8); pg.mouse.move(120, 90); alive('mouse resting on something far', 8)
        pg.mouse.click(300, 120); alive('a click', 6); pg.mouse.move(330, 110); alive('looking', 4); pg.keyboard.down('w'); alive('walking', 8); pg.keyboard.up('w'); pg.keyboard.press('Space'); alive('jumping', 3)
        pg.evaluate("document.exitPointerLock&&document.exitPointerLock()"); alive('letting go')
        names = pg.evaluate("[...document.querySelectorAll('nav button,p button')].map(b=>b.textContent)")
        for i, n in enumerate(names):
            pg.evaluate(f"document.querySelectorAll('nav button,p button')[{i}].click()"); alive('button ' + n, 3); k = pg.evaluate("document.querySelectorAll('section button').length")
            for j in ([0, k // 2, k - 1] if k > 8 else range(k)):
                t = pg.evaluate(f"(()=>{{let q=document.querySelectorAll('section button')[{j}];if(!q){{document.querySelectorAll('nav button,p button')[{i}].click();q=document.querySelectorAll('section button')[{j}]}}if(!q)return'';const t=q.textContent;q.click();return t}})()"); alive(f'  {n} > {t[:40]}', 3)
        r = pg.evaluate("[...document.querySelectorAll('input[type=range]')].map(e=>{for(const v of [e.min||0,e.max]){e.value=v;e.oninput&&e.oninput({target:e})}return e.parentNode.innerText.slice(0,30)})"); alive('sliders to both ends ' + str(r)[:80], 4)
        r = pg.evaluate('[window.__P.length,window.__bad()]'); print('graphics programs', r[0], 'broken', len(r[1]), [x[:700] for x in r[1][:4]])
        print('fine', errs[:4])
    except SystemExit: print('errors', errs[:4])
    b.close()
srv.shutdown()
