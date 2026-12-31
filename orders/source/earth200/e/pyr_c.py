# the Earth's cover every 1' (ESA WorldCover shares), taken apart into levels like the heights: 1', 2', 4', and the rest every 8'
import numpy as np, sys, time; from pk import *; from pyr import halve
import os
for nm in sys.argv[1:]:
    t = time.time(); A = np.fromfile(f'c1_{nm}.u1', 'u1').reshape(10800, 21600); src = lambda a, b: A[a:b].astype('f4'); w, h = 21600, 10800
    for l in (1, 2, 3):
        out = halve(src, w, h, f'c{nm}{l}', ch=1080, cw=2160); w //= 2; h //= 2; LL = out[0]; src = (lambda M: lambda a, b: np.asarray(M[a:b]))(LL)
        if l > 1: os.remove(f'/home/claude/w200/raw/c{nm}{l - 1}_ll.f4')
    print(nm, round(time.time() - t), 's', [float(np.abs(o).mean().round(2)) for o in out], flush=True)
