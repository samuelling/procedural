# the shops of every town as one small file each: x/<place>_s.bin, gzipped: numbers (street level, above), a grid of 40 x 40 counts, kinds, places in quarter metres, names. python3 packs.py
import pickle, gzip, glob, os, numpy as np, zlib
from common import *; from front import RAD
EY = {p.k: [round((p.lo - p.co) * KX * math.cos(math.radians(p.ca))), round((p.ca - p.la) * KY)] for p in PL}
EAST = {p.k for p in PL if p.lo > 95 and p.la > 20}
tot = 0; tn = 0
def key(x, z):
    def sp(v): v &= 0xffff; v = (v | v << 8) & 0xff00ff; v = (v | v << 4) & 0xf0f0f0f; v = (v | v << 2) & 0x33333333; return (v | v << 1) & 0x55555555
    return sp(int(x // 16) + 1024) | sp(int(z // 16) + 1024) << 1
for f in sorted(glob.glob('sh/*.pkl')):
    k = os.path.basename(f)[:-4]; o, u, G, i = pickle.load(open(f, 'rb')); u = u if k in EAST else []; o.sort(key=lambda s: key(s[0], s[1])); u.sort(key=lambda s: key(s[0], s[1])); A = o + u
    X = np.array([round(s[0] * 4) for s in A], 'i2'); Z = np.array([round(s[1] * 4) for s in A], 'i2'); dx = np.diff(X, prepend=0).astype('i2'); dz = np.diff(Z, prepend=0).astype('i2')
    b = np.array([len(o), len(u)], 'u2').tobytes() + np.array(EY[k], 'i2').tobytes() + np.array([RAD.get(k, 1050)], 'i2').tobytes() + np.minimum(G, 255).astype('u1').tobytes() + np.array([s[2] for s in A], 'u1').tobytes()
    for d in (dx, dz): e = ((d << 1) ^ (d >> 15)).astype('u2'); b += (e & 255).astype('u1').tobytes() + (e >> 8).astype('u1').tobytes()
    b += '\n'.join(s[3].replace('\n', ' ') for s in A).encode('utf8'); c = zlib.compressobj(9, zlib.DEFLATED, 31, 9); z = c.compress(b) + c.flush(); open(f'../x/{k}_s.bin', 'wb').write(z); tot += len(z); tn += len(A)
print(tn, 'shops', tot, 'bytes', round(tot / tn, 2), 'each')
