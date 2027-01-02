# the layers of every place, ready to be packed: water that lies wide, kinds of ground, trees; streams as lines with their levels. python3 prep_pl.py [places]
import sys, json, pickle, re; from common import *; import cv2, pyarrow.parquet as pq, shapely, shapely.ops; from shapely import affinity; from shapely.geometry import box as sbox, LineString, MultiLineString, Polygon; from scipy import ndimage as nd
M = 256; os.makedirs('r', exist_ok=True)
def tab(p, k):
    f = f'pq/{p.k}_{k}.parquet'
    if not os.path.exists(f): return []
    t = pq.read_table(f)
    if 'geometry' not in t.schema.names: return []
    G = shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)); kx = KX * math.cos(math.radians(p.ca)); G = shapely.transform(G, lambda a: np.column_stack([(a[:, 0] - p.co) * kx, (p.ca - a[:, 1]) * KY])); d = t.drop(['geometry']).to_pylist()
    for r, g in zip(d, G): r['g'] = g
    return d
def polys(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon'] if g is not None and not g.is_empty else []
def lines(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'LineString'] if g is not None and not g.is_empty else []
def raster(G, n, c, ss=4):     # share of every cell covered; the cells' middles at (i - n/2) c
    A = np.zeros((n * ss, n * ss), 'u1'); s = ss / c * 16; o = (n / 2 + .5) * ss * 16 - 8
    for g in G:
        for q in polys(g):
            a = [np.round(np.asarray(r.coords)[:, :2] * s + o).astype('i4') for r in [q.exterior, *q.interiors]]; cv2.fillPoly(A, a, 1, shift=4) if len(a) == 1 else cv2.drawContours(A, [((r + 8) >> 4)[:, None] for r in a], -1, 1, -1)
    return cv2.resize(A.astype('f4'), (n, n), interpolation=cv2.INTER_AREA)
def at(H, p, x, z):            # measured height at places (metres from the middle), from the finest square that holds them
    r = np.full(len(x), np.nan)
    for k in range(LV - 1, -1, -1): c = p.c * 2 ** k; u = np.asarray(x) / c + N / 2; v = np.asarray(z) / c + N / 2; m = (u > 1) & (v > 1) & (u < N - 2) & (v < N - 2); r[m] = nd.map_coordinates(H[k], [v[m], u[m]], order=1)
    return r
def pava(y, w=None):           # the never rising line that lies nearest
    S = []
    for v in y:
        S.append([v, 1])
        while len(S) > 1 and S[-2][0] < S[-1][0]: a, m = S.pop(); b, k = S.pop(); S.append([(a * m + b * k) / (m + k), m + k])
    return np.concatenate([np.full(m, v) for v, m in S])
# the lines that run underground for more than a street's width (tun.py has asked the source): rivers under London and Barcelona, the shafts of Niagara's power stations
def buried(p, W, least=60):
    f = f'tun/{p.k}.json'
    if not os.path.exists(f) or os.environ.get('OPEN'): return set()
    T = set()
    for i, c, n, t in json.load(open(f)):
        m = re.search(r'tunnel=([a-z_]+)', t)
        if m and m.group(1) != 'no' or re.search(r'penstock|location=underground', t): T.add(i)
    G = [(r['id'], g) for r in W if r['id'] in T and r['g'].geom_type in ('LineString', 'MultiLineString') for g in lines(r['g'])]
    if not G: return set()
    tree = shapely.STRtree([g for _, g in G]); par = list(range(len(G)))
    def root(i):
        while par[i] != i: i = par[i]
        return i
    for i, (_, g) in enumerate(G):
        for j in tree.query(g, predicate='dwithin', distance=.5): par[root(int(j))] = root(i)
    ln = {}
    for i, (_, g) in enumerate(G): ln[root(i)] = ln.get(root(i), 0) + g.length
    return {k for i, (k, _) in enumerate(G) if ln[root(i)] >= least}
WIDE = 90
def icy(t, k, w, name):      # no trees grow on ice: the survey took crevasses and their shadows for them. And a glacier that ends in water is ice all over, up to the water: there the holes are closed
    m = (k == 5).astype('u1')
    if name == 'moreno' and m.sum() > 60:
        e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); q = cv2.morphologyEx(np.pad(np.maximum(m, (w > .5).astype('u1') * (cv2.dilate(m, e(7)) > 0)), 20, mode='edge'), cv2.MORPH_CLOSE, e(15))[20:-20, 20:-20]; k[(q > 0) & (w <= .5)] = 5
    t[k == 5] = 0
def one(p):
    H = np.load(f'h/{p.k}.npy'); W = tab(p, 'water'); hw = N / 2 * p.c * 8; out = {}; B = sbox(-hw * 1.1, -hw * 1.1, hw * 1.1, hw * 1.1)
    still, riv, occ = [], [], []
    for r in W:
        g = r['g']
        if g.geom_type not in ('Polygon', 'MultiPolygon') or r['class'] in ('swimming_pool', 'wastewater', 'sewage', 'fountain', 'reflecting_pool') and p.k != 'washington' or r['class'] == 'wastewater': continue
        if not g.is_valid: g = g.buffer(0)
        g = g.intersection(B)
        if g.is_empty: continue
        (occ if r['subtype'] == 'ocean' else riv if r['class'] in ('river', 'stream', 'canal', 'drain', 'ditch') else still).append(g)
    R = shapely.union_all(riv) if riv else None; w2 = WIDE / 2; wide = None
    if R is not None and not R.is_empty: wide = R.buffer(-w2, 4).buffer(w2 * 1.25, 4).intersection(R)
    S = [g for g in still if g.area > (1500 if p.grp == 'c' else 500) * (p.c / 8) ** 2] + polys(wide) + occ; out['w'] = np.stack([raster(S, N, p.c * 2 ** k) for k in range(LV)]); out['sea'] = int(bool(occ))
    # ---- streams: the lines that have no wide water of their own
    L = {}; Hn = {}; hid = buried(p, W)
    for r in W:
        if r['g'].geom_type not in ('LineString', 'MultiLineString') or r['class'] not in ('river', 'stream', 'canal') or r['id'] in hid: continue
        for g in lines(r['g'].intersection(B)):
            L.setdefault((r['class'], r['name'] or ''), []).append(g)
    SR = p.c * N; inner = sbox(-SR * 1.5, -SR * 1.5, SR * 1.5, SR * 1.5); got = []
    for (cl, nm), G in L.items():
        m = shapely.ops.linemerge(MultiLineString(G), directed=True) if len(G) > 1 else G[0]
        for g in lines(m):
            if cl != 'river': g2 = g.intersection(inner)
            else: g2 = g
            for q in lines(g2):
                if q.length < (60 if nm else 220) * p.c / 8: continue
                d = np.arange(0, q.length, p.c * 1.5); d = np.append(d, q.length); P = shapely.get_coordinates(shapely.line_interpolate_point(q, d)); h = at(H, p, P[:, 0], P[:, 1])
                if np.isnan(h).any(): 
                    ok = ~np.isnan(h)
                    if ok.sum() < 4: continue
                    P, d, h = P[ok], d[ok], h[ok]
                # the level: the lowest ground close by, never rising downstream
                l = pava(nd.minimum_filter1d(h, 3)); 
                wd = np.full(len(d), {'river': 9., 'canal': 9., 'stream': 2.2}[cl])
                if R is not None and not R.is_empty: 
                    pt = shapely.points(P); ins = shapely.contains(R, pt); bd = shapely.distance(R.boundary, pt); wd = np.where(ins, np.clip(bd * 2, 3, 400), wd * .8); wd = nd.uniform_filter1d(wd, 5)
                got.append(dict(k=cl, n=nm, P=P, l=l, w=wd, len=q.length))
    # the mainstem of a wide water stays out of the lines
    keep = []
    for s in sorted(got, key=lambda s: -(s['len'] * (4 if s['k'] == 'river' else 1.6 if s['n'] else 1) * (1.8 if np.abs(s['P']).max(1).min() < SR / 2 else 1))):
        pt = shapely.points(s['P']); inw = np.zeros(len(pt), bool)
        for g in S: inw |= shapely.contains(g, pt) if g.area > 2e4 else False
        a = 0
        for i in range(1, len(pt) + 1):                       # pieces outside the wide water, with one point let in at each end
            if i == len(pt) or inw[i] != inw[a]:
                if not inw[a]:
                    u, v = max(0, a - 1), min(len(pt), i + 1)
                    if v - u > 5: keep.append(dict(k=s['k'], n=s['n'], P=s['P'][u:v], l=s['l'][u:v], w=s['w'][u:v]))
                a = i
    cap = 60; res = []
    for s in keep[:cap]:
        T = np.column_stack([s['P'], s['l'] * 2.2, s['w']]); r = np.abs(s['P']).max(1).min(); tol = 4 * p.c / 8 * max(1, r / (SR / 2)); 
        def dp(a, b):
            if b - a < 2: return []
            u = T[b, :3] - T[a, :3]; q = T[a + 1:b, :3] - T[a, :3]; e = np.linalg.norm(q - np.outer(np.clip(q @ u / max(u @ u, 1e-9), 0, 1), u), axis=1); i = int(e.argmax()); return dp(a, a + 1 + i) + [a + 1 + i] + dp(a + 1 + i, b) if e[i] > tol else []
        sys.setrecursionlimit(10000); I = [0] + dp(0, len(T) - 1) + [len(T) - 1]; res.append(dict(k={'river': 0, 'stream': 1, 'canal': 2}[s['k']], n=s['n'], p=[[round(float(s['P'][i][0]), 1), round(float(s['P'][i][1]), 1), round(float(s['l'][i]), 1), round(float(s['w'][i]), 1)] for i in I]))
    out['streams'] = res
    # ---- what covers the ground: 0 grass, 1 shrubs, 2 fields, 3 built over, 4 bare rock, 5 ice, 6 marsh, 7 moss, 8 sand
    z = np.load(f't/{p.k}.npz'); T = z['t'].astype('f4') / 255; TH = z['h'].astype('f4'); C = z['l'].astype('f4') / 255; wt = np.stack([cv2.resize(out['w'][k], (M, M), interpolation=cv2.INTER_AREA) for k in range(LV)]); T = np.where(wt > .5, 0, T)
    wc = C[:, 10] + C[:, 8]; cold = C[:, 5] > .5; T = np.where(cold | (abs(p.ca) > 70), 0, np.where(wc < .02, T * .35, T)); 
    q = np.stack([np.maximum(C[:, 1] * .8, .14), C[:, 0], C[:, 2], C[:, 3] * (C[:, 3] > .3), C[:, 4], C[:, 5] * 1.2, C[:, 7], C[:, 9]], 1); K = q.argmax(1).astype('u1')
    for k in range(LV):
        K[k] = cv2.medianBlur(K[k], 3) if p.grp != 'c' else K[k]
    lnd = tab(p, 'land'); sand = [r['g'] for r in lnd if r['class'] in ('beach', 'sand', 'dune') or r['subtype'] == 'sand']; ice = [r['g'] for r in lnd if r['subtype'] == 'glacier' or r['class'] == 'glacier']; rock = [r['g'] for r in lnd if r['class'] in ('bare_rock', 'scree', 'cliff', 'shingle')]
    for k in range(LV):
        c = p.c * 2 ** (k + 1)
        if rock: a = raster(rock, M, c) > .5; K[k][a] = 4; T[k][a] *= .3
        if sand: a = raster(sand, M, c) > .5; K[k][a] = 8
        if ice: a = raster(ice, M, c) > .5; K[k][a & (K[k] != 4)] = 5
        icy(T[k], K[k], wt[k], p.k)
    out['t'] = T; out['th'] = TH; out['k'] = K; pickle.dump(out, open(f'r/{p.k}.pkl', 'wb')); print(p.k, 'water', out['w'].mean((1, 2)).round(2), 'sea', out['sea'], 'streams', len(res), sum(len(s['p']) for s in res), 'kinds', np.bincount(K[0].ravel(), minlength=9) * 100 // (M * M), flush=True)
if __name__ == '__main__':
    only = sys.argv[1:]
    for p in PL:
        if only and p.k not in only: continue
        try: one(p)
        except Exception as e: import traceback; print(p.k, 'FAILED', repr(e)); traceback.print_exc(limit=3)
