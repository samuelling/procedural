#!/bin/bash
# pack3.sh : the 200 kB rung as visitors get it
cd /home/claude/w && node tools/build.mjs s/main3.js 3 v.html 0 --round | tail -1 && node tools/cmpack.mjs v.html.js p200.html .00063 .050 1.03 2.76 4718 6339  0 340 386 198 10 4 26 14 3 52 98 178 1 22 0 424 12 6 1 2 --data data/d200.bin && ls -la p200.html
