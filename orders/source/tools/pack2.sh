#!/bin/bash
# pack2.sh : the 20 kB rung as visitors get it (run from the folder that holds s/, tools/ and data/)
node tools/build.mjs s/main20.js 2 v20.html 0 --round --hash | tail -1 && node tools/cmpack.mjs v20.html.js p20.html 0.00062 0.042 1.02 2.64 7678 6339  0 7 386 168 10 4 18 14 3 56 224 84 1 22 0 298 12 6 404 2 38 26 98 1 && ls -la p20.html
