# parts of buildings that would hang in the air: what is said to begin high up, but has nothing under it, is let down to the ground. Writes pl/v/*.pkl anew
import sys, pickle, glob, math, numpy as np; from shapely.geometry import Polygon; from shapely import STRtree
def poly(b):
    s = b['s']
    if s[0] == 'r': _, x, z, a, u, w = s; c, d = math.cos(a), math.sin(a); return Polygon([(x + p * u * c - q * w * d, z + p * u * d + q * w * c) for p, q in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
    return Polygon(np.array(s[2])).buffer(0)
for f in sorted(glob.glob('/home/claude/w200/pl/v/*.pkl')):
    v = pickle.load(open(f, 'rb')); B = v['b']; H = [i for i, b in enumerate(B) if b['m'] > 2.5]
    if not H: continue
    P = [poly(b) for b in B]; T = STRtree(P); n = 0
    for i in sorted(H, key=lambda i: B[i]['m']):
        b, p = B[i], P[i]; ok = 0; a = 0.
        for j in T.query(p):
            o = B[j]
            if j == i or o['m'] >= b['m'] - .4 or o['h'] < b['m'] - 2.6: continue
            a += p.intersection(P[j]).area
            if a > .22 * p.area: ok = 1; break
        if not ok: b['m'] = 0.; n += 1
    print(f.split('/')[-1], len(H), 'high parts,', n, 'let down', flush=True)
    if n: pickle.dump(v, open(f, 'wb'))
