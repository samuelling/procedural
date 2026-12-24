#!/bin/bash
# pack3.sh : the 200 kB rung as visitors get it (run from the folder that holds s/, tools/ and data/)
node tools/build.mjs s/main3.js 3 v.html 0 --round --hash | tail -1 && node tools/cmpack.mjs v.html.js p200.html 0.00044 0.038 1.02 2.51 4718 8509  0 38 386 0 10 4 26 14 3 1 98 178 1 22 84 424 12 6 28 326 7 42 48 2 212 292 --data data/d200.bin && ls -la p200.html
