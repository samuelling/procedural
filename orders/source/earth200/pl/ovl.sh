#!/bin/bash
cd /home/claude/w200/pl; for t in building building_part land_use infrastructure; do for i in 1 2 3 4 5 6; do python3 ov.py $t && break; echo "again $t"; sleep 2; done; done; echo ALLDONE
