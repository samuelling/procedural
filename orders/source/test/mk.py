# python3 test/mk.py script.js out.html 'js' 'js' ... : a page for trying a dev build on a real graphics card; keys 1-9 and a-z set scenes
import sys, json
js = open(sys.argv[1]).read().replace('</script', '<\\/script'); pre = sys.argv[3:]
import os
d = sys.argv[1][:-3] + '.dat'; dat = open(d).read() if os.path.exists(d) else ''
open(sys.argv[2], 'w').write('''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Forest rung, speed test</title></head><body>
<script>{const T=[];let last=0;const e=document.createElement('div');e.style.cssText='position:fixed;top:0;right:0;background:#000a;color:#fff;font:14px monospace;z-index:9;padding:4px';
const f=t=>{T.push(t-last);last=t;if(T.length>60)T.shift();const c=document.querySelector('canvas');if(!e.parentNode&&document.body)document.body.append(e);const s=[...T].sort((a,b)=>a-b);e.textContent=(1000/(T.reduce((a,b)=>a+b)/T.length)).toFixed(1)+' fps  p95 '+(s[s.length*.95|0]||0).toFixed(0)+' ms  '+(c?c.width+'x'+c.height:'')+(window.S?' q'+(S.q||1).toFixed(2):'')+(window.__e||'');requestAnimationFrame(f)};requestAnimationFrame(f);
window.onerror=(m)=>{window.__e=' '+m}; const P='''+json.dumps(pre)+''';addEventListener('keydown',e=>{const i='1234567890'.indexOf(e.key);if(i>=0&&P[i]){try{S.auto=0;S.still=0;(0,eval)(P[i])}catch(x){window.__e=' '+x}e.stopImmediatePropagation()}},true);addEventListener('load',()=>setTimeout(()=>{if(window.S){S.still=0;requestAnimationFrame(S.loop)}},100))}
</script>'''+dat+'''<script type="module">'''+js+'''</script></body></html>'''); print(sys.argv[2])
