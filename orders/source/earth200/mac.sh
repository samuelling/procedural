#!/bin/bash
# builds the test page: test/t20.html (and data/world.bin with "data")
cd /home/claude/w200; [ "$1" = data ] && { python3 e/spots.py; node tools/pack20.mjs; }; cp tools/near.js /tmp/near.js; bash tools/mac.sh 2>&1 | grep -v "^test\|^[0-9]*$" | head -12; ls -la test/t20.html | awk '{print $5}'
