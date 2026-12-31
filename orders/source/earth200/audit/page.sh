#!/bin/bash
# audit/page.sh scenes.json : the muted test page with these scenes in it
cd /home/claude/w200; ./mac.sh | tail -2; python3 - "$1" <<'P'
import sys, json
p = '/home/claude/w200/test/t20.html'; t = open(p).read(); a = json.load(open(sys.argv[1])); assert t.count('/*AUD*/[]/*DUA*/') == 1
t = t.replace('/*AUD*/[]/*DUA*/', json.dumps(a, ensure_ascii=False).replace('</', '<\\/')); import re; m = max(re.finditer(r'<script[^>]*>(.*?)</script>', t, re.S), key=lambda m: len(m.group(1))); i = m.end(1); t = t[:i] + '\n;window.ev_=(s)=>eval(s);\n' + t[i:]; open(p, 'w').write(t); print(len(a), 'scenes,', len(t), 'letters')
P
