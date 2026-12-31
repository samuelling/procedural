#!/bin/bash
# audit/up.sh scenes.json : build the test page and check that every name is defined; then it is sent by hand
cd /home/claude/w200; rm -f test/t20.html; ./mac.sh 2>&1 | grep -A6 ERROR | cut -c1-300; bash audit/page.sh "$1" | tail -1; python3 - <<'P'
import re
t=open('/home/claude/w200/test/t20.html').read(); m=max(re.findall(r'<script[^>]*>(.*?)</script>',t,re.S),key=len); open('/tmp/un/dev.js','w').write(m)
P
(cd /tmp/un; node u.mjs dev.js 2>&1 | head); node tools/holes.mjs s/*4.js s/common.js s/desk.js s/light.js s/sky.js; cp test/t20.html pub/index.html; mkdir -p /tmp/aud2; cp test/t20.html /tmp/aud2/index.html; ln -sfn /home/claude/w200/x /tmp/aud2/x; ln -sfn /home/claude/w200/m /tmp/aud2/m
