import numpy as np, tifffile, gzip, cv2, math, os
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
W = 8640; H = 4320
h = tifffile.imread('etopo60.tif').astype('f4'); print('etopo', h.shape, h.min(), h.max())
g = cv2.resize(h, (W, H), interpolation=cv2.INTER_AREA)
# the great lakes carry their beds: put back their surfaces, from the old lake table
lk = np.fromfile('lake.f4', 'f4').reshape(1800, 3600); L = cv2.resize(lk, (W, H), interpolation=cv2.INTER_NEAREST); q = (L > -9000) & (g < L); g[q] = L[q]; print('lake cells set to their surface', q.sum())
g.tofile('g_h.f4')
z = np.load('wc.npz')['a'].astype('f4') / 255; print('classes', z.mean((0, 1)).round(4))
tot = z.sum(-1); tree = z[..., 0] + z[..., 9]; print('covered', (tot > .5).mean())
def half(a): return cv2.resize(a, (2160, 1080), interpolation=cv2.INTER_AREA)
tree.tofile('g_tree.f4'); z[..., 7].copy().tofile('g_water5.f4')
for n, i in (('shrub', [1]), ('crop', [3]), ('built', [4]), ('bare', [5]), ('snow', [6]), ('wet', [8]), ('moss', [10])): half(sum(z[..., k] for k in i)).astype('f4').tofile(f'g_{n}.f4')
# climate, 10' to half a degree, temperatures brought down to the sea's level
def grid(f, c0):
    a = np.loadtxt(gzip.open(f)); G = np.full((1080, 2160, 12), np.nan, 'f4'); j = np.clip(np.round((90 - a[:, 0]) * 6 - .5).astype(int), 0, 1079); i = np.clip(np.round((a[:, 1] + 180) * 6 - .5).astype(int), 0, 2159); G[j, i] = a[:, 2:14]; return G
T = grid('tmp.gz', 0); P = grid('pre.gz', 0); hh = np.maximum(cv2.resize(h, (2160, 1080), interpolation=cv2.INTER_AREA), 0)
T0 = T + hh[..., None] * .006; m = (np.arange(12) + .5) / 12 * 2 * np.pi
def harm(X): return X.mean(-1), (X * np.cos(m)).mean(-1) * 2, (X * np.sin(m)).mean(-1) * 2
mt, tc, ts = harm(T0); pa = P.sum(-1); mp, pc, ps = harm(P); pc = pc / np.maximum(mp, 1); ps = ps / np.maximum(mp, 1); mt[np.isnan(T[..., 0])] = np.nan
def fill(a, s=1.2):      # spread the land's values over the sea, smoothly, and down to half a degree
    ok = ~np.isnan(a); i = distance_transform_edt(~ok, return_distances=False, return_indices=True); b = a[tuple(i)]; b = np.where(ok, b, gaussian_filter(b, 12)); return cv2.resize(gaussian_filter(b, s), (720, 360), interpolation=cv2.INTER_AREA)
mt = fill(mt); tc = fill(tc); ts = fill(ts); lp = fill(np.log2(np.maximum(pa, 8))); pc = fill(pc, 2); ps = fill(ps, 2)
la = 89.75 - np.arange(360) * .5; S = np.clip((-la - 58) / 6, 0, 1)[:, None]; mt = mt * (1 - S) + S * (-6 - (-la[:, None] - 60) * .75); tc = tc * (1 - S) + S * 9.; ts = ts * (1 - S) + S * 2; lp = lp * (1 - S) + S * 7.6     # Antarctica is not in the climate maps
for n, a in (('mt', mt), ('tc', tc), ('ts', ts), ('lp', lp), ('pc', pc), ('ps', ps)): a.astype('f4').tofile(f'c_{n}.f4'); print(n, a.min().round(2), a.max().round(2))
# the Moon and Mars, a quarter of a degree
mo = np.fromfile('moon16.img', '<i2').reshape(2880, 5760).astype('f4') * .5; ma = np.fromfile('mars16.img', '>i2').reshape(2880, 5760).astype('f4')
for n, a in (('moon', mo), ('mars', ma)): a = np.roll(a, 2880, 1); b = cv2.resize(a, (1440, 720), interpolation=cv2.INTER_AREA); b.tofile(f'g_{n}.f4'); print(n, b.min(), b.max())
# the places
from places import P as PL
import glob; C = {}
def cop(a, o):
    k = (a, o)
    if k not in C:
        f = f"cop/Copernicus_DSM_COG_10_{'N' if a >= 0 else 'S'}{abs(a):02d}_00_{'E' if o >= 0 else 'W'}{abs(o):03d}_00_DEM.tif"; C[k] = tifffile.imread(f).astype('f4') if os.path.exists(f) else None
    return C[k]
for n, la, lo, hw, c in PL:
    C.clear(); N = int(round(2 * hw * 1000 / c / 16)) * 16; k = np.arange(N) - N / 2 + .5; ky = 111132.; kx = 111320 * math.cos(math.radians(la)); LA = la - k * c / ky; LO = lo + k * c / kx; out = np.zeros((N, N), 'f4')
    for a in range(math.floor(LA.min()), math.floor(LA.max()) + 1):
        for o in range(math.floor(LO.min()), math.floor(LO.max()) + 1):
            t = cop(a, o)
            if t is None: continue
            j = np.nonzero(np.floor(LA) == a)[0]; i = np.nonzero(np.floor(LO) == o)[0]; s = max(1, c / 30 / 1.6); b = cv2.blur(t, (max(1, round(c / (kx / t.shape[1]))), max(1, round(c / 30)))) if c > 45 else t
            y = (a + 1 - LA[j]) * t.shape[0] - .5; x = (LO[i] - o) * t.shape[1] - .5; Y, X = np.meshgrid(y, x, indexing='ij'); out[np.ix_(j, i)] = map_coordinates(b, [Y, X], order=1, mode='nearest')
    out.tofile(f'p_{n}.f4'); print(n, N, out.min().round(), out.max().round(), end='; ')
