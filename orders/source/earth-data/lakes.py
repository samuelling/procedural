# lakes of the finely measured places: Copernicus makes every one of them perfectly flat, so they can be read off the heights
import numpy as np, re, json
from scipy import ndimage as nd
src = open('/home/claude/w/e/places.py').read(); P = [(m[0], *map(float, m[1:])) for m in re.findall(r"\('(\w+)',\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\)", src)]
SKIP = {'cairo', 'aswan', 'iguazu', 'istanbul', 'sanfran', 'paris', 'guilin', 'saguaro', 'halong', 'sydney'}            # rivers and airfields, which are flat too
out = {}; tot = 0
for n, la, lo, hw, c in P:
    if n in SKIP: continue
    A = np.fromfile(f'/home/claude/w/e/p_{n}.f4', '<f4'); N = int(round(len(A) ** .5)); A = A.reshape(N, N)
    wet = (A < .9).mean() > .015; f = (nd.maximum_filter(A, 3) - nd.minimum_filter(A, 3)) < .06; f &= A > (.3 if n == 'watertown' else .95 if wet else .05)
    L, k = nd.label(f); got = []; seen = np.zeros_like(f)
    for i, s in enumerate(nd.find_objects(L), 1):
        m = L[s] == i
        if m.sum() < 6: continue
        l = float(np.median(A[s][m])); core = L == i
        g = nd.binary_dilation(core, np.ones((3, 3)), 2, mask=np.abs(A - l) < .8) & ~seen
        a = g.sum() * c * c / 1e6
        if a < .09 or n == 'watertown' and 2 < l < 6 or n == 'newyork' and l < 30 or n == 'hongkong' and l < 10: continue
        # the same lake in several pieces: join what touches at one level
        for q in got:
            if abs(q[0] - l) < .6 and (nd.binary_dilation(q[1], np.ones((3, 3)), 2) & g).any(): q[1] |= g; q[2] += a; break
        else: got.append([l, g, a])
        seen |= g
    got = [q for q in got if q[2] >= .1]; got.sort(key=lambda q: -q[2]); got = got[:15]
    if got:
        print(n, N, [(round(q[0], 1), round(q[2], 2)) for q in got]); tot += len(got); M = np.zeros((N, N), 'u1')
        for i, q in enumerate(got): M[q[1] & (M == 0)] = i + 1
        M.tofile(f'/home/claude/w/e/k_{n}.u1'); out[n] = [round(q[0], 1) for q in got]
json.dump(out, open('/home/claude/w/e/lakes.json', 'w')); print(tot, 'lakes in', len(out), 'places')
