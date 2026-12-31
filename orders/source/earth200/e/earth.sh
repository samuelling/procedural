#!/bin/bash
# the whole Earth anew: heights and cover (one after the other: they share scratch files)
cd /home/claude/w20/e; rm -f wm*.npy split.log; [ "$1" = all ] && python3 pyr.py > pyr.log 2>&1 || python3 pyr.py levels > pyr.log 2>&1; python3 enc_h.py 40 1 .3 .7 60 hts.pkl > enc_h.log 2>&1; [ "$1" = all ] && python3 prep_c.py > prep_c.log 2>&1; python3 pyr_c.py water tree built crop shrub bare snow wet > pyr_c.log 2>&1 && python3 enc_c.py 130 .8 cov.pkl > enc_c.log 2>&1; python3 split.py > split.log 2>&1; echo DONE >> split.log
