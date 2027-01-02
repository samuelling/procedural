# bare ground for the cities whose heights came from radar (which sees roofs): python3 bare.py look|make [keys]
import sys, os; A_ = sys.argv[1:]; sys.argv = sys.argv[:1]; os.environ.setdefault('CURL_CA_BUNDLE', os.path.expanduser('~/.ccr/ca-bundle.crt')); os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
from common import *; import cv2, rasterio; from rasterio.warp import transform; from rasterio.windows import from_bounds; from scipy import ndimage as nd
GE = '/vsicurl/https://s3.opengeohub.org/global/dtm/v1.2/gedtm_rf_m_30m_s_20060101_20151231_go_epsg.4326.3855_v1.2.tif'; RAW = '/home/claude/w200/raw/bare/'
def gedtm(p):                # the world's bare ground at 30 m (GEDTM30, CC BY 4.0), a window round the place
    f = RAW + p.k + '_ge.npz'
    if not os.path.exists(f):
        h = N / 2 * p.c * 8 * 1.06; a, o = h / KY, h / (KX * math.cos(math.radians(p.ca)))
        with rasterio.open(GE) as d: w = from_bounds(p.co - o, p.ca - a, p.co + o, p.ca + a, d.transform).round_offsets().round_lengths(); g = d.read(1, window=w, boundless=True, fill_value=0).astype('f4'); t = d.window_transform(w)
        np.savez_compressed(f, g=g, t=np.array(t)[:6])
    z = np.load(f); return z['g'], z['t']
def sample(g, t, la, lo, cell):      # a north-up picture at the middles of the cells, averaged over a cell where it is finer
    px = abs(t[4]) * KY; k = cell / px; G = np.where(np.abs(g) > 9000, 0, g).astype('f4'); G = cv2.GaussianBlur(G, (0, 0), k * .42) if k > 1.2 else G
    X, Y = np.meshgrid(((lo - t[2]) / t[0] - .5).astype('f4'), ((la - t[5]) / t[4] - .5).astype('f4')); return cv2.remap(G, X, Y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def hk(p, la, lo, cell):      # Hong Kong's own survey, 5 m (Lands Department): metres over the chart's zero, which lies 1.23 m below the middle of the sea
    clean(); D = np.load('/home/claude/w200/raw/hk/clean.npy', mmap_mode='r'); LA, LO = np.meshgrid(la, lo, indexing='ij'); x, y = transform('EPSG:4326', 'EPSG:2326', LO.ravel(), LA.ravel()); x = (np.array(x).reshape(LA.shape) - 799997.5) / 5 - .5; y = (799997.5 + 9601 * 5 - np.array(y).reshape(LA.shape)) / 5 - .5
    x0, x1, y0, y1 = max(0, int(x.min()) - 20), min(12751, int(x.max()) + 20), max(0, int(y.min()) - 20), min(9601, int(y.max()) + 20); B = np.array(D[y0:y1, x0:x1]); ok = (B != 0).astype('f4'); k = cell / 5
    if k > 1.2: B, ok = cv2.GaussianBlur(B, (0, 0), k * .42), cv2.GaussianBlur(ok, (0, 0), k * .42)
    R = lambda a, v: cv2.remap(a, (x - x0).astype('f4'), (y - y0).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=v); b, o = R(B, 0), R(ok, 0); return b / np.maximum(o, 1e-3), o
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)).astype('f4')
B_ = lambda a, s: cv2.GaussianBlur(a.astype('f4'), (0, 0), max(s, .3), borderType=cv2.BORDER_REPLICATE)
def delta(p, la, lo):          # DeltaDTM v1.1 (CC BY 4.0), bare ground of all coasts below 30 m; nan where it says nothing
    import glob; V = np.full((len(la), len(lo)), np.nan, 'f4')
    for f in glob.glob(RAW + 'DeltaDTM*.tif'):
        with rasterio.open(f) as d:
            b = d.bounds
            if b.right < lo.min() or b.left > lo.max() or b.top < la.min() or b.bottom > la.max(): continue
            g = d.read(1).astype('f4'); t = d.transform; bad = (g == d.nodata) | ~np.isfinite(g) | (np.abs(g) > 200); X, Y = np.meshgrid(((lo - t.c) / t.a - .5).astype('f4'), ((la - t.f) / t.e - .5).astype('f4'))
            R = lambda a: cv2.remap(a.astype('f4'), X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0); w = R(~bad); V = np.where(w > .6, R(np.where(bad, 0, g)) / np.maximum(w, 1e-3), V)
    return V
def env(H, c, b, s0, win, pc, s1):    # the ground among houses: the broad lie of the land there, and under it the low parts (streets, yards, parks) within a short walk, smoothly joined
    W = np.maximum(B_(b, s0 / c), 1e-3); G0 = np.where(W > .03, B_(H * b, s0 / c) / W, H); r = np.where(b > .5, H - G0, 0); w = int(win / c) | 1; yy, xx = np.mgrid[-(w // 2):w // 2 + 1, -(w // 2):w // 2 + 1]; return G0 + B_(nd.percentile_filter(r, pc, footprint=(yy * yy + xx * xx) <= (win / c / 2) ** 2 + .1, mode='nearest'), s1 / c)
def clean():                   # flyovers, footbridges, piers' halls and a few whole blocks stand in Hong Kong's survey as if they were ground: once, at its own 5 m. What is narrower than a house on flat land is no ground, nor is a block with walls all round
    f = '/home/claude/w200/raw/hk/clean.npy'
    if os.path.exists(f): return
    T = np.load('/home/claude/w200/raw/hk/dtm.npy'); none = (T == 0) | (T < -20); T = np.where(none, 0, T - 1.23).astype('f4'); el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); op = lambda A, n: cv2.morphologyEx(A, cv2.MORPH_OPEN, el(n), borderType=cv2.BORDER_REPLICATE)
    for n, d, g0 in ((11, 1, .16), (21, 4, .12)): O = op(T, n); g = np.hypot(*np.gradient(B_(O, 8))) / 5; T = T + (O - T) * ss(g0, g0 / 2, g) * ss(d, d + 1, T - O)
    O = cv2.resize(op(cv2.resize(T, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), 45), T.shape[::-1], interpolation=cv2.INTER_LINEAR); G = np.hypot(*np.gradient(T)) / 5; G = cv2.dilate(G.astype('f4'), np.ones((5, 5), 'u1')); L, k = nd.label((T - O > 4) & (O < 7) & (T < 34)); cut = 0
    for i, q in enumerate(nd.find_objects(L), 1):
        m = L[q] == i
        if m.sum() * 25 > 2e5 or m.sum() < 8: continue
        q = tuple(slice(max(0, s.start - 3), s.stop + 3) for s in q); m = L[q] == i; rim = nd.binary_dilation(m, iterations=2) & ~m
        if (T[q] - O[q] < 3.5)[rim].mean() > .7 and (G[q] > .6)[rim].mean() > .55: big = nd.binary_dilation(m, iterations=3); T[q] = np.where(big, np.minimum(T[q], O[q] + .3), T[q]); cut += 1
    print('blocks taken away', cut, 'of', k); np.save(f, np.where(none & (T < .01), 0, np.where(np.abs(T) < .01, .01, T)).astype('f4'))
def town(r, l): return cv2.resize((r['k'][l] == 3).astype('f4'), (N, N), interpolation=cv2.INTER_LINEAR)
sl = lambda G, c: np.hypot(*np.gradient(G)) / c * 100
def make(k):
    import pickle, shutil; p = [q for q in PL if q.k == k][0]; F, F0 = f'h/{k}.npy', f'h0/{k}.npy'; os.path.exists(F0) or shutil.copy(F, F0); H = np.load(F0); O = H.copy(); r = pickle.load(open(f'r/{k}.pkl', 'rb')); best = None; say = []
    for l in range(LV):
        c = p.c * 2 ** l; la, lo = grid(p, l); raw = H[l]; b = (town(r, l) > .5).astype('f4'); m = ss(.3, .65, B_(b, 48 / c)); wet = r['w'][l] > .5
        if k == 'hongkong': T, o = hk(p, la, lo, c); q = ss(.3, .8, o); T = np.where(o > .3, T, raw); O[l] = np.where(wet & (raw < 1), raw, T * q + raw * (1 - q)); O[l] = np.where((r['w'][l] < .3) & (O[l] < 2.2) & (raw < 8), 2.2, O[l])
        else:
            D = delta(p, la, lo); D = np.where(np.isfinite(D), D, 99); low = (D < 20) & (b > .5) & ~wet
            if best is None:           # which envelope agrees best with the coasts' own model where there is one
                R = []
                for a in [(s0, w, pc, s1) for s0 in (200, 300, 400) for w in (200, 300, 400, 500) for pc in (5, 10, 20) for s1 in (70, 90)]: e = (env(raw, c, b, *a) - D)[low]; R.append((np.percentile(np.abs(e - np.median(e)), 80), float(np.median(e)), a))
                best = min(R); say.append(best)
            E = np.minimum(env(raw, c, b, *best[2]) - best[1], raw + 1); q = B_(ss(28, 20, D), 1); q = np.where(wet, 0, q); O[l] = np.where(D < 90, np.minimum(D, 30), 0) * q + (E * m + raw * (1 - m)) * (1 - q)
        i = (b > .5) & ~wet; say.append(f'level {l}: slope in town {np.percentile(sl(raw, c)[i], 50):.1f}/{np.percentile(sl(raw, c)[i], 90):.1f} -> {np.percentile(sl(O[l], c)[i], 50):.1f}/{np.percentile(sl(O[l], c)[i], 90):.1f} %, lowered by {np.median((raw - O[l])[i]):.1f} m')
    np.save(F, O); print(k, *say, sep='\n   ', flush=True); return H, O
if __name__ == '__main__' and A_ and A_[0] == 'make':
    for k in A_[1:] or 'hongkong singapore dubai rio capetown giza istanbul'.split():
        H, O = make(k); c = 8; sh = lambda A, c: np.clip((.6 - np.gradient(A * 3, c)[1] * .5 + np.gradient(A * 3, c)[0] * .5) / np.sqrt(1 + np.gradient(A * 3, c)[0] ** 2 + np.gradient(A * 3, c)[1] ** 2) * 200, 0, 255).astype('u1'); cv2.imwrite(f'/tmp/bare_{k}.png', np.vstack([np.hstack([sh(H[l], 8 * 2 ** l), sh(O[l], 8 * 2 ** l)]) for l in (0, 2)]))
def relief(k):                 # the wide relief (16 m) over what the page itself will have after unpacking: packs the place, takes what it reads back
    import json, pickle; here = os.getcwd(); E = {'__name__': 'pack'}; os.chdir('/home/claude/w200/e'); exec(open('pack_pl.py').read(), E); Pk, P_ = E['Pk'], E['PL']; y = Pk([p for p in P_ if p.k == 'yosemite'][0]); assert y.blob(True) == open('/home/claude/w200/data/pl/yosemite.bin', 'rb').read(); R_ = {'__name__': 'relief'}; a, sys.argv = sys.argv, ['x']; exec(open('/home/claude/w200/sat/relief.py').read(), R_); sys.argv = a; os.chdir(here); M = 2048; J = '/home/claude/w200/x/fine2.json'
    for k in k:
        p = [q for q in P_ if q.k == k][0]; s = Pk(p); b = s.blob(); old = os.path.getsize(f'/home/claude/w200/data/pl/{k}.bin'); open(f'/home/claude/w200/data/pl/{k}.bin', 'wb').write(b); W = s.dR[0]; np.save(f'/home/claude/w200/fine/dH4/{k}.npy', s.dH.astype('f4')); np.save(f'/home/claude/w200/fine/wet4/{k}.npy', np.array(W) > 0)
        q = (np.arange(M) + .5) * 2 - 2048; la, lo = p.ca - q * p.c / KY, p.co + q * p.c / (KX * math.cos(math.radians(p.ca))); os.chdir('/home/claude/w200/pl2'); S, z, ok = R_['sample'](la, lo, p.c * 2); os.chdir(here); H0, H1 = np.load(f'h0/{k}.npy'), np.load(f'h/{k}.npy'); b0, b1 = R_['base'](H0, q), R_['base'](H1, q)
        if k == 'hongkong': T, o = hk(p, la, lo, 16); t = ss(.3, .8, o); S = np.where((S < 1) & (b1 < 1), S, T * t + S * (1 - t))
        else: S = b1 + (S - b0) * (1 - ss(.3, 1.2, B_(np.abs(b1 - b0), 2)))
        w = (np.array(W[3]) > 0).astype('u1')
        for l in (2, 1, 0): n = 512 >> (3 - l); c = cv2.resize((np.array(W[l]) > 0).astype('f4'), (n, n), interpolation=cv2.INTER_AREA) > .4; a_ = 256 - n // 2; w[a_:a_ + n, a_:a_ + n] = c
        was = os.path.getsize(f'/home/claude/w200/x/{k}_w.webp'); o = R_['put'](S - R_['base'](s.dH.astype('f4'), q), w, k + '_w.webp', 60); F = json.load(open(J)); print(k, 'place', old, '->', len(b), 'relief', F[k], was, '->', o, flush=True); F[k] = [F[k][0], o[0]]; json.dump(F, open(J, 'w'))
if __name__ == '__main__' and A_ and A_[0] == 'relief': relief(A_[1:] or 'hongkong singapore dubai rio capetown giza istanbul'.split())
