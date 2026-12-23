# Draws the diagrams of lang/pics.js and saves them small: python3 lang/pics.py [only]   (cwd: w)
import subprocess, sys, io, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
from PIL import Image
OUT = '/home/claude/procedural/orders/language/pics/'; only = sys.argv[1] if len(sys.argv) > 1 else ''
open('/tmp/pics_build.mjs', 'w').write('''import * as esbuild from '/home/claude/w/node_modules/esbuild/lib/main.js'; import fs from 'fs'; import path from 'path'; const here = '/home/claude/w/lang', S = '/home/claude/w/s', own = { gl: 'gl.js', tex: 'leaves.js' };
await esbuild.build({ entryPoints: [here + '/pics.js'], bundle: true, format: 'iife', target: 'es2021', outfile: '/tmp/pics.out.js', define: { TIER: '4', DEV: 'false' }, loader: { '.json': 'json', '.glsl': 'text' }, plugins: [{ name: 'w', setup(b) { b.onResolve({ filter: /^\\.\\/\\w+\\.js$/ }, (a) => { const n = a.path.slice(2, -3), l = path.join(here, own[n] || n + '.js'); if (own[n]) return { path: l }; if (n === 'kinds') return { path: S + '/kinds4.js' }; if (a.resolveDir === here && fs.existsSync(l)) return { path: l }; if (n === 'land20') return { path: '/home/claude/procedural/orders/source/engine/land20.js' }; return { path: S + '/' + n + '.js' }; }); } }] });''')
subprocess.run(['node', '/tmp/pics_build.mjs'], check=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); pg = b.new_page(viewport={"width": 700, "height": 600}); pg.set_default_timeout(200000)
    pg.on("pageerror", lambda e: print('PE', str(e)[:900])); pg.on("console", lambda m: print(m.type, m.text[:900]) if m.type == 'error' else None)
    pg.set_content('<body style="margin:0;background:#000"></body>'); pg.add_script_tag(path='/tmp/pics.out.js'); pg.wait_for_function("document.title==='done'")
    for id in pg.evaluate("[...document.querySelectorAll('canvas[id]')].map(c=>c.id)"):
        if only and only not in id: continue
        import base64; d = pg.evaluate("(i)=>document.getElementById(i).toDataURL('image/png')", id); im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'); im.resize((480, 360), Image.LANCZOS).save(OUT + id + '.webp', quality=80, method=6); im.save(f'/tmp/pics_{id}.png'); print(id, end=' ')
    b.close()
