#!/bin/bash
# pack2.sh : the 20 kB rung as visitors get it (run from the folder that holds s/, tools/ and data/)
node tools/build.mjs s/main20.js 2 v20.html 0 --round --hash | tail -1 && node tools/cmpack.mjs v20.html.js p20.html 0.00055 0.039 1.02 2.64 7678 4569  0 7 386 172 10 4 20 14 3 56 224 84 1 22 2 402 12 6 340 2 38 26 98 1 0 42 && ls -la p20.html
