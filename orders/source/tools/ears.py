# python3 tools/ears.py page.html out.wav seconds 'js' ...: goes somewhere, turns the sound on, records what is heard
import sys, time, threading, http.server, socketserver, functools, base64, subprocess
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory='/home/claude')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
page, out, sec = sys.argv[1], sys.argv[2], float(sys.argv[3]); js = sys.argv[4:]
INIT = """const AC=window.AudioContext,mk=AC.prototype.createDynamicsCompressor;AC.prototype.createDynamicsCompressor=function(){const n=mk.call(this);const d=this.createMediaStreamDestination();n.connect(d);window.__rec=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:128000});window.__ch=[];__rec.ondataavailable=e=>__ch.push(e.data);window.__ac=this;return n};"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 160, "height": 100}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:600])); pg.on("console", lambda m: errs.append(m.text[:300]) if m.type == 'error' and '404' not in m.text else None)
    pg.add_init_script(INIT); pg.set_default_timeout(400000); pg.goto(f"http://127.0.0.1:{port}/w/{page}"); pg.wait_for_function("window.S && S.ready"); print('ready')
    for i, j in enumerate(js):
        pg.evaluate("(j)=>{clearInterval(window.__iv);S.scale=.25;S.auto=0;S.still=1;(0,eval)(j);for(let i=0;i<30;i++)S.render(.1);window.__h=[];window.__iv=setInterval(()=>{S.hear(.05,S.sn())},50)}", j)
        if not i: pg.evaluate("[...document.querySelectorAll('nav button')].find(b=>b.textContent=='Sound').click()")
        time.sleep(2); pg.evaluate("()=>{__ch.length=0;__rec.start()}"); t = time.time(); f0 = pg.evaluate("S.fr||0"); L = []
        while time.time() - t < sec: time.sleep(1); L.append(pg.evaluate("[S.t, __ac.state]"))
        d = pg.evaluate("""()=>new Promise(r=>{__rec.onstop=async()=>{const a=new Uint8Array(await new Blob(__ch).arrayBuffer());let s='';for(let i=0;i<a.length;i+=8000)s+=String.fromCharCode(...a.subarray(i,i+8000));r(btoa(s))};__rec.stop()})""")
        w = out.replace('.wav', f'{i}.webm'); open(w, 'wb').write(base64.b64decode(d)); print(j[:80], L[0], L[-1], len(d))
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-ac', '2', '-ar', '48000', w.replace('webm', 'wav')]); print(subprocess.run(['ffmpeg', '-v', 'info', '-i', w.replace('webm', 'wav'), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('volumedetect')[-1][-200:].strip() if 0 else '')
    print('\n'.join(errs[:10])); b.close()
srv.shutdown()
