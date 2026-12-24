# houses, streets and names of every place as short lists, ready to be packed. python3 prep_vec.py [places]
import sys, json, pickle; from common import *; from prep_pl import tab, polys, lines, at; import shapely, shapely.ops; from shapely.geometry import box as sbox, LineString, MultiLineString, Polygon; from shapely import affinity; from scipy.spatial import cKDTree; os.makedirs('v', exist_ok=True)
RC = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'residential': 5, 'unclassified': 5, 'living_street': 5, 'unknown': 6, 'service': 6, 'pedestrian': 7, 'footway': 8, 'path': 9, 'steps': 10, 'track': 11, 'cycleway': 12, 'bridleway': 9, 'standard_gauge': 13, 'narrow_gauge': 13, 'tram': 14, 'light_rail': 13, 'funicular': 14, 'monorail': 14}
RF = {None: 0, 'flat': 1, 'gabled': 2, 'hipped': 3, 'pyramidal': 4, 'dome': 5, 'onion': 5, 'round': 6, 'skillion': 7, 'mansard': 8, 'gambrel': 8, 'half_hipped': 3, 'saltbox': 2, 'cone': 4, 'half-hipped': 3, 'side_hipped': 3, 'quadruple_saltbox': 1, 'double_saltbox': 1}
# what a building is for, as far as its look depends on it: 1 no windows (garages, sheds), 2 halls for work, 3 churches, temples and the like, 4 a church whose tower nobody drew, 5 a roof on posts, 6 a pagoda
import re
USE = {**dict.fromkeys('garage garages carport shed hut shelter kiosk greenhouse toilets service boathouse guardhouse stable barn cowshed sty farm_auxiliary transformer_tower'.split(), 1), **dict.fromkeys('industrial warehouse manufacture parking hangar stadium grandstand sports_hall train_station'.split(), 2), **dict.fromkeys('church cathedral chapel mosque temple shrine synagogue monastery religious wayside_shrine'.split(), 3), 'roof': 5}
HOLY = re.compile(r'\b(church|cathedral|basilica|chapel|mosque|camii|camisi|cami|temple|synagogue|chiesa|duomo|basilique|cath[eé]drale|[eé]glise|igreja|bas[ií]lica|catedral|parr[oò]quia|kirche|kostel|chr[aá]m|abbey|minster|kerk|bas[ií]lique|santuario|oratorio|battistero|baptistery|campanile)\b|^(San|Santa|Santo|Santi|Sant|S\.) |[寺堂塔社宮]$', re.I)
def use(r, part=0):
    k = USE.get(r['class'] or '', 0) or (3 if r['subtype'] == 'religious' else 0); n = r['name'] or ''
    if re.search('重塔|八坂の塔|多宝塔|pagoda', n, re.I): return 3 if part else 6
    if not k and r['class'] in (None, 'public', 'civic', 'tower', 'museum') and n and HOLY.search(n) and not re.search(r'station|hotel|house|school|hall of|street|store|shop|center|centre|metro|parking', n, re.I): k = 3
    return 4 if k == 3 and not part and r['roof_shape'] in (None, 'gabled', 'hipped') and (r['class'] in ('church', 'chapel', 'cathedral') or re.search(r'church|cathedral|basilica|chapel|chiesa|duomo|[eé]glise|igreja|kirche|kostel|kerk|parr', n, re.I)) else k
def col(s):            # a colour as twelve bits and one, or nothing
    try:
        if s and s[0] == '#' and len(s) >= 7: return 1 + (int(s[1:3], 16) >> 4 << 8 | int(s[3:5], 16) >> 4 << 4 | int(s[5:7], 16) >> 4)
    except ValueError: pass
    return 0
def simp(q, tol, most):
    while True:
        r = q.simplify(tol, preserve_topology=True); n = len(r.exterior.coords) - 1
        if n <= most or tol > 12: return r
        tol *= 1.35
def shape(q, tol, most=26):        # an outline: ('r', x, z, angle, width, length) or ('p', angle, points in its own frame)
    m = q.minimum_rotated_rectangle
    if m.geom_type != 'Polygon': return None
    c = np.asarray(m.exterior.coords)[:4]; e0, e1 = c[1] - c[0], c[2] - c[1]; l0, l1 = np.hypot(*e0), np.hypot(*e1)
    if min(l0, l1) < 1.5: return None
    if q.area / max(m.area, 1e-6) > .885:
        if l1 > l0: e0, l0, l1 = e1, l1, l0
        return ('r', *c.mean(0), math.atan2(e0[1], e0[0]) % math.pi, l0, l1)
    r = simp(q, tol, most); p = np.asarray(r.exterior.coords)[:-1]
    if len(p) < 3: return None
    if Polygon(p).exterior.is_ccw: p = p[::-1]
    d = np.roll(p, -1, 0) - p; L = np.hypot(*d.T); A = np.arctan2(d[:, 1], d[:, 0]); s = (np.exp(4j * A) * L).sum(); a = np.angle(s) / 4 % (math.pi / 2); return ('p', a, p)
def twins(L):                        # which ways run beside another of the same name that goes the other way
    P, D, I = [], [], []
    for i, (k, n, br, g, lk) in enumerate(L):
        if k > 5: continue
        c = np.asarray(g.coords)[:, :2]; m = max(1, int(g.length // 14)); s = (np.arange(m) + .5) * g.length / m; a = shapely.get_coordinates(shapely.line_interpolate_point(g, s)); b = shapely.get_coordinates(shapely.line_interpolate_point(g, np.minimum(g.length, s + 1.))); e = shapely.get_coordinates(shapely.line_interpolate_point(g, np.maximum(0, s - 1.))); d = b - e; d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]; P.append(a); D.append(d); I.append(np.full(m, i))
    out = np.zeros(len(L), bool)
    if not P: return out
    P = np.concatenate(P); D = np.concatenate(D); I = np.concatenate(I); T = cKDTree(P); hit = np.zeros(len(P), bool); N = T.query_ball_point(P, 42)
    for a, nb in enumerate(N):
        i = I[a]; k, n = L[i][:2]; lim = 42 if k < 2 else 28
        for b in nb:
            j = I[b]
            if j == i or L[j][1] != n and not (k < 2 and L[j][0] < 2) or D[a] @ D[b] > -.92: continue
            e = P[b] - P[a]; o = abs(e[0] * D[a][1] - e[1] * D[a][0])
            if 4 < o < lim and abs(e @ D[a]) < 16: hit[a] = True; break
    n1 = np.bincount(I, minlength=len(L)); h1 = np.bincount(I, hit, minlength=len(L)); return h1 > .5 * np.maximum(n1, 1)
# how high an ordinary house of a hundred square metres stands, where hardly any height is known
USUAL = dict(kyoto=6.8, arashiyama=6.4, istanbul=13.5, giza=13.5, capetown=7.2, tokyo=7.8)
def forum(p, r, q, la, lo):             # the Forum, the Palatine, the foot of the Colosseum: remains, most of them no higher than a man; its temples, arches and halls
    if not (41.8862 < la < 41.8936 and 12.4835 < lo < 12.4925) or math.hypot((la - 41.8902) * 111, (lo - 12.4922) * 82.9) < .1: return None
    n, c = (r['name'] or '').lower(), r['class']
    if 'arco' in n: return 19.
    if c in ('church', 'monastery', 'apartments', 'chapel'): return None
    if c == 'temple' and q.area > 150: return 13.
    if 'basilica' in n and q.area > 800: return 24. if 'massenzio' in n else 2.
    if n and q.area > 200 and any(w in n for w in ('curia', 'domus', 'casa', 'antiquarium', 'museo', 'farnese', 'palazzo')): return 9.
    return .7 + (abs(math.sin(la * 91237 + lo * 71311)) ** 2) * (3.2 if q.area < 400 else 2.)
# how high a building is, where what the map says of it cannot be true: heights guessed from pictures taken from above give towers a third of their own, and a few car parks are said to stand 140 metres tall. The number of its floors knows better
FL = {**dict.fromkeys('apartments residential hotel dormitory house terrace'.split(), 3.1), **dict.fromkeys('office commercial university hospital college government public retail civic school'.split(), 3.9)}
def tall_(r):
    h, f, k = r['height'], r['num_floors'], r['class'] or ''
    if not h: return h
    raw = abs(h * 100 - round(h * 100)) > 1e-4                 # a guess has many decimals, what somebody wrote down has not
    if f and 5 < f < 130 and h / f < (2.45 if raw else 1.9) and (raw or k in FL) and k not in ('greenhouse', 'fire_station', 'roof', 'service', 'church', 'industrial'): return f * (2.7 if k == 'parking' else FL.get(k, 3.4)) + 1.5
    if k in ('parking', 'garage', 'garages', 'train_station', 'shed', 'warehouse', 'supermarket') and h > 60 and (h / f > 9.9 if f else not r['name'] or re.search('park|garage|station|headhouse', r['name'], re.I)): return f * 3.6 + 1.2 if f else 15.
    return h
# (and what is called a garage or a hut, but stands like a house of flats, looks like one)
def use_(r, h, a): q = use(r); return 0 if q == 1 and h > 12 and a > 150 or q == 2 and h > 38 and a < 4000 else q
def one(p):
    H = np.load(f'h/{p.k}.npy'); city = p.grp == 'c'; c = p.c / 8; kx = KX * math.cos(math.radians(p.ca)); eye = np.array([(p.lo - p.co) * kx, (p.ca - p.la) * KY]); R = 2550 if city else 2250 * min(c, 2); B = tab(p, 'building'); out = {}; parts = {}
    for r in tab(p, 'building_part'): parts.setdefault(r['building_id'], []).append(r)
    L, hk, big = [], [], []
    for r in B:
        r['height'] = tall_(r); g = r['g']
        if r['is_underground'] or g.geom_type not in ('Polygon', 'MultiPolygon'): continue
        for q in polys(g):
            dd = math.hypot(q.centroid.x - eye[0], q.centroid.y - eye[1])
            if q.area < ((18 if dd < 500 else 34 if dd < 1300 else 55) if city else 13): continue
            x, z = q.centroid.coords[0]
            if max(abs(x), abs(z)) > R: continue
            h = r['height'] or (r['num_floors'] and r['num_floors'] * (9.2 if use(r) == 6 else 3.15) + 1.2) or (15. if use(r) == 6 else None); h = forum(p, r, q, p.ca - z / KY, p.co + x / kx) if h is None and p.k == 'rome' else h; L.append([q, h, r, x, z])
    # heights nobody wrote down: from the houses round about, else from what the radar saw above the ground, else by size
    if L:
        X = np.array([[l[3], l[4]] for l in L]); k = np.array([l[1] is not None for l in L]); hh = np.array([l[1] or 0 for l in L]); est = np.zeros(len(L)); D = f'd/{p.k}.npy'
        if os.path.exists(D): S = np.load(D); est = at(S, p, X[:, 0], X[:, 1]); est = np.nan_to_num(est)
        ar = np.array([l[0].area for l in L]); T = cKDTree(X[k]) if k.sum() > 20 else None; rng = np.random.default_rng(5)
        H0 = USUAL.get(p.k)
        for i in np.nonzero(~k)[0]:
            base = H0 * (max(ar[i], 25) / 100) ** .15 if H0 and ar[i] < 900 else 5.5 + 1.2 * math.log2(max(ar[i], 30) / 60) if ar[i] < 900 else 9.
            if T is not None:
                d, j = T.query(X[i], 6, distance_upper_bound=170); j = j[np.isfinite(d)]
                if H0 and len(j): j = j[np.abs(np.log(ar[k][j] / ar[i])) < .9]        # (who writes heights down writes down the tall ones)
                if len(j) > 2: m_ = float(np.median(hh[k][j])); base = ((base * 4 + m_) / 5 if H0 else m_) * rng.uniform(.88, 1.1)
                elif H0: base *= rng.uniform(.88, 1.1)
            if est[i] > 4: base = max(base * .5, min(est[i] * 1.25, 220)) if T is None or k.mean() < .25 else (base + est[i]) / 2
            L[i][1] = max(3., base)
    BL = []; npart = 0; cap = 5200
    order = sorted(range(len(L)), key=lambda i: -(L[i][1] * (3 if L[i][2]['name'] else 1)))
    for i in order:
        q, h, r, x, z = L[i]; ps = parts.get(r['id']) if r['has_parts'] else None; d = math.hypot(x - eye[0], z - eye[1])
        if ps and len(ps) < 700 and npart + len(ps) < cap and (h > 28 or r['name'] or d < 500):
            ok = 0
            for t in ps:
                for u in polys(t['g']):
                    if u.area < 1.5: continue
                    s = shape(u, .35, 40); hh_ = t['height'] or (t['num_floors'] and t['num_floors'] * 3.3) or h; mh = t['min_height'] or 0
                    if s is None or hh_ <= mh: continue
                    BL.append(dict(s=s, h=hh_, m=mh, rf=RF.get(t['roof_shape'], 0), rh=t['roof_height'] or 0, c=col(t['facade_color'] or r['facade_color']), rc=col(t['roof_color'] or r['roof_color']), x=u.centroid.x, z=u.centroid.y, q=use(r, 1))); ok += 1
            npart += ok
            if ok: continue
        s = shape(q, .55 if d < 350 else 1.1 if d < 900 else 1.9 if d < 1600 else 2.6, 40 if r['name'] and q.area > 1500 else 16 if d < 350 else 10 if d < 900 else 7)
        if s is None: continue
        BL.append(dict(s=s, h=h, m=r['min_height'] or 0, rf=RF.get(r['roof_shape'], 0), rh=r['roof_height'] or 0, c=col(r['facade_color']), rc=col(r['roof_color']), x=x, z=z, q=use_(r, h, q.area)))
    out['b'] = BL
    # ---- streets and ways: drawn together by kind and name; bridges by themselves
    S = {}; RAW_ = []; r0 = 256 * p.c * 1.05; rin = sbox(-r0, -r0, r0, r0) if not city else sbox(-2700, -2700, 2700, 2700); rmid = sbox(*(np.array([-1, -1, 1, 1]) * 512 * p.c * 1.0)); rout = sbox(*(np.array([-1, -1, 1, 1]) * 1024 * p.c * .95))
    for r in tab(p, 'segment'):
        k = RC.get(r['class'])
        if r['subtype'] == 'water' or r['class'] == 'subway' or r['subclass'] in ('sidewalk', 'crosswalk', 'parking_aisle') or k is None or r['subtype'] == 'rail' and k not in (13, 14): continue
        if r['subclass'] == 'driveway' and city: continue
        for g in lines(r['g']):
            F = [(f['values'], f['between'] or [0, 1]) for f in (r['road_flags'] or r['rail_flags'] or [])]; cut = sorted({0., 1., *[v for f in F for v in f[1] if any(t in ('is_bridge', 'is_tunnel') for t in f[0])]}); lev = max([l['value'] for l in (r['level_rules'] or []) if not l['between'] or l['between'][1] - l['between'][0] > .5] or [0])
            for a, b in zip(cut, cut[1:]):
                if b - a < 1e-6: continue
                m = (a + b) / 2; fl = {t for v, w in F if w[0] <= m <= w[1] for t in v}
                if 'is_tunnel' in fl: continue
                br = 'is_bridge' in fl; q = shapely.ops.substring(g, a, b, normalized=True) if len(cut) > 2 else g; reg = rin if k > 4 else rmid if k > 2 else rout
                q = q.intersection(reg)
                for u in lines(q):
                    if u.length > 3: RAW_.append((k, r['name'] or '', br, u, r['subclass'] == 'link'))
    half = twins(RAW_)                # the two halves of a divided road are each only half as wide
    for (k, n, br, u, lk), h in zip(RAW_, half): S.setdefault((k, n, int(br) + 2 * int(h or lk)), []).append(u)
    RD = []
    for (k, n, br), G in S.items():
        for g in lines(shapely.ops.linemerge(MultiLineString(G)) if len(G) > 1 else G[0]):
            d = shapely.distance(shapely.points(*eye), g)
            if not br & 1 and (g.length < (14 if k > 5 else 6) or city and k > 5 and (d > 1500 and k not in (13, 14) or g.length < (22 if d < 500 else 55))): continue
            s = g.simplify((.8 if d < 500 else 1.6 if d < 1200 else 2.6) * c if city or d < 900 else 3 * c if d < 3000 else 7 * c); RD.append(dict(k=k, n=n if k < 4 or k == 7 and g.length > 60 or k < 6 and d < 700 else '', b=br, p=np.asarray(s.coords)[:, :2]))
    ln = {}
    for r in RD: ln[r['n']] = ln.get(r['n'], 0) + LineString(r['p']).length
    top = set(sorted((n for n in ln if n), key=lambda n: -ln[n])[:420])
    for r in RD: r['n'] = r['n'] if r['n'] in top else ''
    out['r'] = RD
    # ---- names: summits, waters, falls, what stands out
    NM = {}; hw = 2048 * p.c * .97
    def nm(n, k, x, z, h, w):
        if not n or len(n) > 42 or max(abs(x), abs(z)) > hw: return
        q = NM.get((n, k))
        if q is None or w > q[5]: NM[(n, k)] = [n, k, x, z, h, w]
    for r in tab(p, 'land'):
        g = r['g']; k = {'peak': 0, 'volcano': 0, 'island': 4, 'islet': 4, 'beach': 5, 'glacier': 3, 'cape': 5, 'peninsula': 5, 'cliff': 6, 'valley': 7, 'ridge': 6, 'saddle': 6, 'rock': 6, 'stone': 6}.get(r['class'])
        if k is None: k = 3 if r['subtype'] == 'glacier' else None
        if k is None or not r['name']: continue
        x, z = (g.representative_point() if g.geom_type != 'Point' else g).coords[0]; e = r['elevation'] or 0; nm(r['name'], k, x, z, e, (e if k == 0 else 0) + (2000 if k in (3, 0) else math.sqrt(max(g.area, 1)) * 2 if k == 4 else 150))
    for r in tab(p, 'water'):
        g = r['g']
        if not r['name']: continue
        if r['class'] == 'waterfall': x, z = g.representative_point().coords[0]; nm(r['name'], 2, x, z, 0, 1800)
        elif g.geom_type in ('Polygon', 'MultiPolygon') and r['class'] not in ('river', 'stream', 'canal', 'swimming_pool', 'wastewater', 'basin'): g = shapely.clip_by_rect(g, -hw, -hw, hw, hw).buffer(0); (x, z) = g.representative_point().coords[0] if not g.is_empty else (1e9, 0); nm(r['name'], 1, x, z, 0, math.sqrt(max(g.area, 1)) * 3)
    for l in L:
        r = l[2]; cl = r['class'] or r['subtype'] or ''
        if r['name'] and (l[1] > 60 or cl in ('church', 'cathedral', 'castle', 'monument', 'museum', 'mosque', 'temple', 'synagogue', 'chapel', 'shrine', 'train_station', 'stadium', 'library', 'university', 'palace', 'tower', 'fort', 'government', 'parliament', 'theatre', 'monastery', 'religious', 'civic', 'basilica', 'lighthouse', 'hotel') and l[0].area > 250): nm(r['name'], 8, l[3], l[4], round(l[1]), 400 + l[1] * 9 + math.sqrt(l[0].area) * 6)
    for r in tab(p, 'infrastructure'):
        if r['name'] and r['class'] in ('bridge', 'viaduct', 'aqueduct', 'lighthouse', 'tower', 'ferris_wheel', 'dam', 'monument', 'pier', 'communication_tower'): x, z = r['g'].representative_point().coords[0]; nm(r['name'], 9, x, z, 0, 900)
    for r in tab(p, 'land_use'):
        if r['name'] and r['class'] in ('park', 'plaza', 'cemetery', 'garden', 'nature_reserve', 'zoo') and r['g'].area > 4000: x, z = r['g'].representative_point().coords[0]; nm(r['name'], 10, x, z, 0, 200 + math.sqrt(r['g'].area) * 2)
    V = sorted(NM.values(), key=lambda v: -v[5] * (1.6 if max(abs(v[2]), abs(v[3])) < 256 * p.c else 1) * (2 if v[1] in (0, 2) else 1)); Q = {}; F = []
    for v in V:
        lim = {0: 34, 1: 12, 2: 10, 3: 8, 8: 60 if city else 12, 9: 14, 10: 12}.get(v[1], 7)
        if Q.get(v[1], 0) < lim: Q[v[1]] = Q.get(v[1], 0) + 1; F.append(v)
    out['n'] = F; pickle.dump(out, open(f'v/{p.k}.pkl', 'wb')); nr = sum(b['s'][0] == 'r' for b in BL); print(p.k, 'houses', len(BL), 'plain', nr, 'corners', sum(len(b['s'][2]) for b in BL if b['s'][0] == 'p'), 'parts', npart, 'ways', len(RD), sum(len(r['p']) for r in RD), 'bridges', sum(r['b'] & 1 for r in RD), 'halves', sum(r['b'] > 1 for r in RD), 'names', len(F), flush=True)
if __name__ == '__main__':
    only = sys.argv[1:]
    for p in PL:
        if only and p.k not in only: continue
        try: one(p)
        except Exception as e: import traceback; print(p.k, 'FAILED', repr(e)); traceback.print_exc(limit=4)
