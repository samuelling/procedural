# every real shop near where one starts gets its piece of a real wall: the wall that looks at the street of its address, and its turn along that wall. python3 front.py [places]
import sys, unicodedata; from shops import *; from prep_pl import tab, polys, lines; import shapely; from shapely import STRtree; from scipy.spatial import cKDTree
RC = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'residential': 5, 'unclassified': 5, 'living_street': 5, 'unknown': 6, 'service': 6, 'pedestrian': 7, 'footway': 8, 'path': 9, 'steps': 10}
AB = {'st': 'street', 'ave': 'avenue', 'av': 'avenue', 'rd': 'road', 'blvd': 'boulevard', 'sq': 'square', 'pl': 'place', 'dr': 'drive', 'ln': 'lane', 'hwy': 'highway', 'pkwy': 'parkway', 'ct': 'court', 'w': 'west', 'e': 'east', 'n': 'north', 's': 'south', 'bd': 'boulevard', 'str': 'strasse', 'cad': 'caddesi', 'sok': 'sokak', 'sk': 'sokak', 'cd': 'caddesi', 'c': 'carrer', 'r': 'rue'}
def words(s): s = ''.join(ch for ch in unicodedata.normalize('NFKD', s.lower()) if not unicodedata.combining(ch)); return [AB.get(w, w) for w in re.findall(r"[^\W\d_]+|\d+(?:st|nd|rd|th)", s)]
GEN = set('street avenue road boulevard square place drive lane west east north south strasse caddesi sokak carrer rue via de la del di the du des platz gasse straat ulica calle rua court highway parkway terrace'.split())
def same(addr, street):
    a, b = set(words(addr)) - GEN, set(words(street)) - GEN
    return bool(a & b) if a and b else None
UNIT = 4.3
RAD = dict(midtown=1750, newyork=1300, london=2500, boston=1750, chicago=1350, sanfran=2050, rome=1700, florence=1450, barcelona=2400, sydney=1450, kyoto=1700, hongkong=1600, prague=1400, edinburgh=1300, paris=2100, harvard=1250, taipei=2000, istanbul=2450, capetown=2300, washington=1900, singapore=1600, tokyo=1500, amsterdam=1400, frankfurt=1400, rio=2400)
def fronts(p, R0=0):
    R0 = R0 or RAD.get(p.k, 1050); L = load(p)
    if len(L) < 12: return None
    kx = KX * math.cos(math.radians(p.ca)); eye = np.array([(p.lo - p.co) * kx, (p.ca - p.la) * KY]); city = p.grp == 'c'; RB = 2550 if city else 2250 * min(p.c / 8, 2)
    S = np.array([[l[0], l[1]] for l in L]); d = np.hypot(*(S - eye).T); near = (d < R0) & (np.abs(S).max(1) < RB)
    # walls
    P = []
    for r in tab(p, 'building'):
        if r['is_underground']: continue
        for q in polys(r['g']):
            c = q.centroid
            if math.hypot(c.x - eye[0], c.y - eye[1]) < R0 + 90 and q.area > 24: P.append(shapely.orient_polygons(q) if hasattr(shapely, 'orient_polygons') else shapely.geometry.polygon.orient(q))
    W = []
    for r in tab(p, 'segment'):
        k = RC.get(r['class'])
        if k is None or k > 9 or r['subtype'] in ('water', 'rail') or r['subclass'] in ('crosswalk', 'parking_aisle', 'driveway'): continue
        for g in lines(r['g']):
            if g.distance(shapely.Point(*eye)) < R0 + 60: W.append((g, 8 if r['subclass'] == 'sidewalk' else k, r['name'] or ''))
    if len(P) < 30 or not W: return None
    A, B, Id = [], [], []
    for i, q in enumerate(P):
        c = np.asarray(q.exterior.coords)[:, :2]; A.append(c[:-1]); B.append(c[1:]); Id.append(np.full(len(c) - 1, i))
    A, B, Id = np.concatenate(A), np.concatenate(B), np.concatenate(Id); E = B - A; ln = np.hypot(*E.T); ok = ln > 2.6; A, B, Id, E, ln = A[ok], B[ok], Id[ok], E[ok], ln[ok]; T = E / ln[:, None]; N = np.stack([T[:, 1], -T[:, 0]], 1); M = (A + B) / 2
    PT = STRtree(P); WG = [w[0] for w in W if w[1] < 8 or not w[2]]; main = [i for i, w in enumerate(W) if w[1] < 8]; WT = STRtree([W[i][0] for i in main]); WA = STRtree([w[0] for w in W])
    # does the outward side really lie outside? then: which street is before it, and is anything between
    t = M + N * 1.2; ins = PT.query(shapely.points(t), 'within'); blk = np.zeros(len(M), bool); blk[ins[0]] = True
    face = np.full(len(M), -1); fd = np.full(len(M), 99.); o = M + N * 7
    for tree, idx, lim in ((WT, main, 17), (WA, list(range(len(W))), 9)):
        q, dd = tree.query_nearest(shapely.points(o), max_distance=lim, return_distance=True, all_matches=False); u = face[q[0]] < 0; face[q[0][u]] = np.array(idx)[q[1][u]]; fd[q[0][u]] = dd[u]
    # a broad avenue: the wall looks at it over its trees, and nothing stands between
    big = [i for i, w in enumerate(W) if w[1] in (1, 2, 3, 4, 7)]; wide = np.zeros(len(M), bool)
    if big:
        BT = STRtree([W[i][0] for i in big]); q, dd = BT.query_nearest(shapely.points(o), max_distance=33, return_distance=True, all_matches=False); u = face[q[0]] < 0; a = q[0][u]; b = np.array(big)[q[1][u]]; c_ = np.array([shapely.get_coordinates(shapely.line_interpolate_point(W[j][0], shapely.line_locate_point(W[j][0], shapely.Point(*o[i]))))[0] for i, j in zip(a, b)]).reshape(-1, 2)
        if len(a):
            h_ = PT.query(shapely.linestrings(np.stack([M[a] + N[a] * .8, c_], 1)), 'intersects')[0]; ok_ = np.ones(len(a), bool); ok_[np.unique(h_)] = False; face[a[ok_]] = b[ok_]; fd[a[ok_]] = dd[u][ok_]; wide[a[ok_]] = True
    for i in np.nonzero(face >= 0)[0]:
        g = W[face[i]][0]; c = shapely.get_coordinates(shapely.line_interpolate_point(g, shapely.line_locate_point(g, shapely.Point(*o[i]))))[0]; v = c - M[i]
        if v @ N[i] < 1.: face[i] = -1
    f = np.nonzero(face >= 0)[0]; g = shapely.linestrings(np.stack([M[f] + N[f] * .8, M[f] + N[f] * 6.5], 1)); hit = PT.query(g, 'intersects')[0]; face[f[np.unique(hit)]] = -1; face[blk] = -1
    use = face >= 0; iu = np.nonzero(use)[0]
    if len(iu) < 10: return None
    # every shop to its wall
    KT = cKDTree(M[iu]); put = {}; lost = 0; home = PT.query(shapely.points(S), 'within'); inb = np.full(len(S), -1); inb[home[0]] = home[1]
    for s in np.nonzero(near)[0]:
        x = S[s]; c = iu[KT.query_ball_point(x, 46)]
        if not len(c): lost += 1; continue
        r = x - A[c]; al = np.clip((r * T[c]).sum(1), 0, ln[c]); q = A[c] + T[c] * al[:, None]; dd = np.hypot(*(x - q).T); cost = dd.copy(); ad = L[s][5]
        cost += np.where(Id[c] == inb[s], 0, 9 if inb[s] >= 0 else 0)
        if ad: m = np.array([same(ad, W[face[j]][2]) if W[face[j]][2] else None for j in c], object); cost += np.array([0 if v else 14 if v is False else 6 for v in m])
        cost += np.array([0, 0, 0, 0, 0, 0, 5, 0, 4, 7])[[W[face[j]][1] for j in c]] + np.where(ln[c] < UNIT, 4, 0); j = cost.argmin()
        if dd[j] > 34: lost += 1; continue
        put.setdefault(int(c[j]), []).append((float(al[j]), s))
    out = []; up = []
    for e, Q in put.items():
        cap = max(1, int(ln[e] / UNIT)); Q.sort(key=lambda t: -(L[t[1]][6] + (.3 if L[t[1]][4] else 0) + (.12 if L[t[1]][2] not in (5, 12, 16) else 0))); nm = set(); keep = []; rest = []
        for a, s in Q:
            n = L[s][3].lower()
            if n in nm: continue
            nm.add(n); (keep if len(keep) < cap else rest).append((a, s))
        keep.sort(); n = len(keep); w = ln[e] / n if n * UNIT > ln[e] - .5 else UNIT; a = np.array([k[0] for k in keep]); lo = w / 2 + w * np.arange(n); hi = ln[e] - w / 2 - w * np.arange(n)[::-1]
        if n * UNIT > ln[e] - .5: a = lo
        else:
            a = np.clip(a, lo, hi)
            for _ in range(60):
                g = np.diff(a); b = g < w - .01
                if not b.any(): break
                z = np.where(b, (w - g) / 2, 0); a[:-1] -= z; a[1:] += z; a = np.clip(a, lo, hi)
        for v, (_, s) in zip(a, keep): out.append((*(A[e] + T[e] * v), L[s][2], L[s][3], L[s][4]))
        for _, s in rest[:5]: up.append((*(A[e] + T[e] * ln[e] * .5), L[s][2] + 32, L[s][3], L[s][4]))
    # how much of its fronts a square of 128 m gives to shops, from all there are in it
    n = 40; G = np.zeros((n, n)); q = np.floor(S / 128 + n / 2).astype(int); m = ((q >= 0) & (q < n)).all(1); np.add.at(G, (q[m, 1], q[m, 0]), 1)
    return out, up, G, dict(shops=int(near.sum()), walls=len(iu), lost=lost, used=len(put))
if __name__ == '__main__':
    os.makedirs('sh', exist_ok=True); tot = [0, 0, 0]
    for p in PL:
        if len(sys.argv) > 1 and p.k not in sys.argv[1:]: continue
        t = time.time(); r = fronts(p)
        if r is None: continue
        pickle.dump(r, open(f'sh/{p.k}.pkl', 'wb')); print(p.k, len(r[0]), 'on the street', len(r[1]), 'above', r[3], round(time.time() - t, 1), 's', flush=True); tot[0] += len(r[0]); tot[1] += len(r[1])
    print(tot)
