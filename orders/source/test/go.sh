#!/bin/bash
# go.sh main.js tier scenes.txt : dev build -> test page
cd /home/claude/w; rm -f c.html.dat; node tools/build.mjs $1 $2 c.html 0 --dev; mapfile -t A < $3; python3 test/mk.py c.html.js test/t20.html "${A[@]}"
