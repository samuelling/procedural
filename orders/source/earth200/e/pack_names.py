# the towns of the world (GeoNames, CC BY 4.0): picked so that every stretch of land has its own, country by country, from west to east. python3 pack_names.py [how many]
import sys, os, json, math; sys.path[:0] = ['/home/claude/w200/e', '/home/claude/w200/pl']; from pk import *; from scipy.spatial import cKDTree
G = '/tmp/gn/x/geonamescache/data/'; D = json.load(open(G + 'cities500.json')); LAND = {k: v['name'] for k, v in json.load(open(G + 'countries.json')).items()}; N = int(sys.argv[1]) if len(sys.argv) > 1 else 50000
P = sorted((v for v in D.values() if v['countrycode'] in LAND and v['population'] >= 500), key=lambda v: -v['population'])
def cart(la, lo): a, b = math.radians(la), math.radians(lo); return (6371 * math.cos(a) * math.cos(b), 6371 * math.cos(a) * math.sin(b), 6371 * math.sin(a))
X = np.array([cart(v['latitude'], v['longitude']) for v in P]); pop = np.array([max(v['population'], 300) for v in P])
SP = json.load(open('/home/claude/w200/data/spots.json')); must = np.zeros(len(P), bool); TX = cKDTree(X)
for q in SP:             # in and round the measured places all of them
    for j in TX.query_ball_point(cart(q[1], q[2]), 3.2): must[j] = True
from common import PL
for q in PL:             # and the suburbs of the cities that stand house by house
    if q.grp == 'c':
        for j in TX.query_ball_point(cart(q.ca, q.co), 16): must[j] |= P[j]['population'] >= 4000
if os.path.exists('own_towns.json'):      # and towns that somebody misses: [[land, province, name], ...]
    OWN = {tuple(t) for t in json.load(open('own_towns.json'))}
    for j, v in enumerate(P): must[j] |= (v['countrycode'], v['admin1code'], v['name']) in OWN
def pick(k):               # the larger first; none stands closer to one already there than its size allows
    r = k * np.where(pop > 1e5, 1.1, np.where(pop > 2e4, 1.6, np.where(pop > 8e3, 2.9, np.where(pop > 2500, 7.5, 12.)))); T = cKDTree(X); ok = np.zeros(len(P), bool); dead = np.zeros(len(P), bool)
    for i in range(len(P)):
        if dead[i]: continue
        ok[i] = True
        for j in T.query_ball_point(X[i], r.max()):
            if j > i and not must[j] and np.dot(X[i] - X[j], X[i] - X[j]) < r[j] ** 2: dead[j] = True
    return ok
lo_, hi_ = .1, 6.
for _ in range(9):
    k = (lo_ * hi_) ** .5; ok = pick(k); n = int(ok.sum())
    if n > N: lo_ = k
    else: hi_ = k
ok = pick(hi_); L = [v for v, o in zip(P, ok) if o]; by = {}
for v in L: by.setdefault(v['countrycode'], []).append(v)
R = 182; lat = lambda v: int(round((v['latitude'] + 90) * R)); lon = lambda v: int(round((v['longitude'] + 180) * R)); size = lambda v: int(min(31, max(0, round((math.log10(max(v['population'], 400)) - 2.6) * 5))))
def un(a, b, v): return C.un(int(a), int(b), int(v))
def word(f, s):
    for c in s.encode('utf8'): C.ch(f, c)
    C.ch(f, 0)
TB = np.zeros(8 << 21, 'u4')
def town(l, s):
    for c in s.encode('utf8'): C.tx(l, c)
    C.tx(l, 0)
begin(); C.tx0(ptr(TB)); C.rw(8, len(by)); nn = 0; cost = [0, 0, 0, 0]
for ci, c in enumerate(sorted(by)):
    q = sorted(by[c], key=lambda v: (lon(v), lat(v))); la = [lat(v) for v in q]; m = min(la); k = max(1, (max(la) - m).bit_length()); word(4, LAND[c]); C.rw(16, len(q)); C.rw(16, m); C.rw(5, k); p = 0; e = 0; s0 = 0; y0 = 0
    for i, v in enumerate(q):
        a0 = C.at(); x = lon(v); un(90, min(63, e), x - p); e = x - p if i else 0; p = x; a1 = C.at(); y = lat(v) - m; h = max(0, k - 5); un(91, min(31, y0), y >> h); C.rw(h, y & (1 << h) - 1) if h else 0; y0 = y >> h; a2 = C.at(); s = size(v); un(92, s0, s); s0 = s; a3 = C.at(); town(ci, v['name']); nn += 1; a4 = C.at(); cost = [cost[0] + a1 - a0, cost[1] + a2 - a1, cost[2] + a3 - a2, cost[3] + a4 - a3]
b = end(); open('/home/claude/w200/data/towns.bin', 'wb').write(b.tobytes()); print(cost, sum(len(v['name']) for v in L)); print(nn, 'towns', len(b), 'B', round(len(b) / nn, 2), 'a town; smallest', min(v['population'] for v in L), 'spacing', round(hi_, 2))
