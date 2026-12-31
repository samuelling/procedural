#!/bin/bash
# builds the dev page for the Mac
cd /home/claude/w200; cp /tmp/near.js test/near.js; bash test/go.sh s/main4.js 4 test/scenes4.txt | grep -v "^    at" | head -12; python3 - <<'E2'
p='/home/claude/w200/test/t20.html'; t=open(p).read(); n=open('/home/claude/w200/test/near.js').read()
t=t.replace("</body></html>","<script>"+n+"</script></body></html>"); open(p,'w').write(t); print(len(t))
E2
