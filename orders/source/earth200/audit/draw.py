# python3 draw.py SEED out.json : random scenes of many kinds, drawn from the measured maps and GeoNames. A scene: kind, what it should be, and how to get there
import sys, json, math, numpy as np
seed = int(sys.argv[1]); R = np.random.default_rng(seed); W = '/home/claude/w200/'
C = {k: np.memmap(W + f'e/wc1_{k}.u1', dtype='u1', mode='r').reshape(10800, 21600) for k in ('tree', 'bare', 'built', 'crop', 'shrub', 'snow', 'water', 'wet', 'moss', 'mangrove')}
H8 = np.load(W + 'e/base8.npy'); T = [v for v in json.load(open('/tmp/gn/x/geonamescache/data/cities500.json')).values()]; PK = set(json.load(open(W + 'audit/packed.json'))); T = [{**v, 'latitude': round(v['latitude'] * 364) / 364, 'longitude': round(v['longitude'] * 364) / 364} for v in T if v['geonameid'] in PK];   # only towns that the world knows by name
LAND = {k: v['name'] for k, v in json.load(open('/tmp/gn/x/geonamescache/data/countries.json')).items()}
SP = json.load(open(W + 'data/spots.json')); PL = [l.rstrip('\n').split('|') for l in open(W + 'pl/places.txt') if l[0] != '#' and l.strip()]; city = {p[0]: p for p in PL if p[2] == 'c'}
M = np.load(W + 'e/wm1.npy', mmap_mode='r')
def fr(k, i, j): return C[k][i, j] / 255
def pt(i, j): return 90 - (i + .5) / 60, (j + .5) / 60 - 180
def relief(la, lo): i, j = int((90 - la) * 7.5), int((lo + 180) * 7.5); w = H8[max(0, i - 1):i + 2, max(0, j - 1):j + 2]; return float(w.max() - w.min()), float(w.max())
def near(la, lo, big=0):
    b = min((t for t in T if t['population'] >= big), key=lambda t: (t['latitude'] - la) ** 2 + ((t['longitude'] - lo + 540) % 360 - 180) ** 2 * math.cos(math.radians(la)) ** 2); d = 111 * math.hypot(b['latitude'] - la, ((b['longitude'] - lo + 540) % 360 - 180) * math.cos(math.radians(la))); return f"{d:.0f} km from {b['name']}, {LAND.get(b['countrycode'], b['countrycode'])}"
def cell(test, la0, la1, n=400000):          # a random cell of a kind, spread evenly over the ground
    while True:
        s = R.uniform(math.sin(math.radians(la0)), math.sin(math.radians(la1)), n // 100); la = np.degrees(np.arcsin(s)); i = ((90 - la) * 60).astype(int).clip(0, 10799); j = R.integers(0, 21600, n // 100)
        for a, b in zip(i, j):
            if test(a, b): return pt(a, b)
hour = lambda a=8, b=17.5: round(float(R.uniform(a, b)), 2); day = lambda: round(float(R.random()), 3); yaw = lambda: round(float(R.uniform(0, 6.283)), 2)
S = []
def add(kind, what, la, lo, y=0, h=None, d=None, pitch=-.03, **k): S.append({'kind': kind, 'what': what, 'go': [what, round(float(la), 5), round(float(lo) % 360 - (360 if float(lo) % 360 > 180 else 0), 5), yaw(), pitch, y, h if h is not None else hour(), d if d is not None else day(), ''], **k})
dry = lambda i, j: M[i, j] == 0 and fr('water', i, j) < .02
def land(kind, what, test, la0, la1, **k): la, lo = cell(lambda i, j: dry(i, j) and test(i, j), la0, la1); add(kind, f"{what}, {near(la, lo)}", la, lo, **k)
def rnd(seq): return seq[int(R.integers(0, len(seq)))]
def off(la, lo, a, b): r, t = R.uniform(a, b), R.uniform(0, 6.283); return la + r * math.cos(t) / 111, lo + r * math.sin(t) / 111 / math.cos(math.radians(la))
# ---- nature on foot
land('temperate forest', 'broad-leaved or mixed forest', lambda i, j: fr('tree', i, j) > .7 and fr('wet', i, j) < .1, 33, 54)
land('conifer forest', 'northern conifer forest', lambda i, j: fr('tree', i, j) > .6 and fr('wet', i, j) < .2, 55, 65)
land('rain forest', 'tropical rain forest', lambda i, j: fr('tree', i, j) > .9, -8, 8)
land('savanna', 'savanna: grass with scattered trees', lambda i, j: .04 < fr('tree', i, j) < .22 and fr('bare', i, j) < .15 and fr('crop', i, j) < .15, -20, 12) if R.random() < 2 else 0
while not (-18 < S[-1]['go'][2] < 48): S.pop(); land('savanna', 'savanna: grass with scattered trees', lambda i, j: .04 < fr('tree', i, j) < .22 and fr('bare', i, j) < .15 and fr('crop', i, j) < .15, -20, 12)
land('desert', 'desert', lambda i, j: fr('bare', i, j) > .93, 15, 34)
land('steppe', 'dry grass and shrubs', lambda i, j: fr('tree', i, j) < .03 and fr('bare', i, j) < .4 and fr('crop', i, j) < .05 and fr('snow', i, j) < .01 and fr('moss', i, j) < .1, 32, 50)
land('tundra', 'tundra', lambda i, j: fr('tree', i, j) < .05 and fr('snow', i, j) < .05 and fr('bare', i, j) < .5, 66, 74, h=hour(9, 15), d=round(float(R.uniform(.42, .7)), 3))
land('high mountains', 'high mountains', lambda i, j: (lambda r: r[0] > 900 and r[1] > 2200)(relief(*pt(i, j))), 25, 55)
land('glaciers', 'glaciers and rock', lambda i, j: .25 < fr('snow', i, j) < .85 and relief(*pt(i, j))[0] > 400, 40, 78, h=hour(10, 15), d=round(float(R.uniform(.45, .65)), 3))
land('farmland', 'fields', lambda i, j: fr('crop', i, j) > .75 and fr('built', i, j) < .05, 25, 55)
land('wetland', 'marsh or swamp', lambda i, j: fr('wet', i, j) > .4, -35, 60)
def shore(i, j): return 5 < i < 10794 and 3 < j < 21596 and M[i, j] == 0 and M[i - 1:i + 2, j - 1:j + 2].any() and fr('snow', i, j) < .1
for n in ('sea coast', 'sea coast'):
    while True:
        la, lo = cell(shore, -50, 68); a = int((90 - la) * 7.5); b = int((lo + 180) * 7.5)
        if H8[max(0, a - 3):a + 4, max(0, b - 3):b + 4].min() < -20: break
    add(n, f"coast, {near(la, lo)}", la, lo, shore=1)
la, lo = cell(lambda i, j: shore(i, j) and H8[max(0, i // 8 - 6):i // 8 + 7, max(0, j // 8 - 6):j // 8 + 7].min() > 40, 25, 66); add('lake shore', f"lake or wide river, {near(la, lo)}", la, lo, shore=1)
# ---- where people live: invented towns
far = lambda t: all(abs(t['latitude'] - s[1]) + abs(t['longitude'] - s[2]) > .35 for s in SP)
def town(a, b, reg=None): return rnd([t for t in T if a <= t['population'] < b and far(t) and (reg is None or t['countrycode'] in reg)])
def say(t): return f"{t['name']}, {LAND.get(t['countrycode'], '')} ({t['population']:,} people)"
RICH = ('US', 'CA', 'AU', 'GB', 'NZ')
t = town(800, 4000); la, lo = off(t['latitude'], t['longitude'], .05, .35); add('village street', 'in ' + say(t), la, lo)
t = town(8000, 40000); la, lo = off(t['latitude'], t['longitude'], .1, .9); add('small town street', 'in ' + say(t), la, lo)
t = town(8000, 60000, RICH); la, lo = off(t['latitude'], t['longitude'], .3, 1.5); add('suburb street', 'in ' + say(t), la, lo)
t = town(150000, 900000); la, lo = off(t['latitude'], t['longitude'], .1, 1.5); add('big town street', 'in ' + say(t), la, lo)
t = town(1500000, 3e7); la, lo = off(t['latitude'], t['longitude'], 1, 9); add('large city, invented, from above', 'over ' + say(t), la, lo, y=round(float(R.uniform(90, 260))), pitch=-.22)
t = town(30000, 200000, ('DE', 'FR', 'IT', 'ES', 'PL', 'CZ', 'SE', 'JP', 'KR', 'TR', 'BR', 'MX', 'IN')); la, lo = off(t['latitude'], t['longitude'], 0, .6); add('town from above', 'over ' + say(t), la, lo, y=round(float(R.uniform(40, 120))), pitch=-.18)
t = town(5000, 60000); la, lo = off(t['latitude'], t['longitude'], .1, .7); add('town at night', 'in ' + say(t), la, lo, h=round(float(R.uniform(20.5, 23.5)), 2), y=float(rnd([0, 40])))
cold = [t for t in T if 5000 < t['population'] < 90000 and far(t) and 46 < t['latitude'] < 62 and t['countrycode'] in ('CA', 'SE', 'NO', 'FI', 'RU', 'PL', 'US', 'EE', 'LV', 'UA')]; t = rnd(cold); la, lo = off(t['latitude'], t['longitude'], .1, .7); add('town in winter', 'in ' + say(t), la, lo, d=round(float(R.uniform(.02, .12)), 3), h=hour(10, 14.5))
# ---- measured cities, away from the chosen viewpoints
K = list(city); k1, k2, k3 = [K[i] for i in R.permutation(len(K))[:3]]; q = {s[0]: s for s in SP}
for k, kind, y, p in ((k1, 'real city street', 0, 0), (k2, 'real city street', 0, 0), (k3, 'real city from above', round(float(R.uniform(80, 300))), -.25)): la, lo = off(q[k][1], q[k][2], .1, 1.4); add(kind, f"{city[k][1]}, at a random spot within 1.4 km of its middle", la, lo, y=y, pitch=p)
# ---- measured places, away from the chosen viewpoints
W_ = [p for p in PL if p[2] != 'c']
for _ in range(3): p = rnd(W_); la, lo = off(q[p[0]][1], q[p[0]][2], .3, 3.5); add('real place, off the viewpoint', f"{p[1]}: a random spot within 3.5 km", la, lo, y=float(rnd([0, 0, 60])))
p = rnd([p for p in W_ if any(w in p[-1].lower() + p[1].lower() for w in ('fall', 'fjord', 'yosemite', 'lauter', 'iguaz', 'victoria', 'niagara', 'plitvice', 'milford', 'canyon'))]); add('waterfall', f"a fall near {p[1]}", q[p[0]][1], q[p[0]][2], fall=int(R.integers(0, 6)))
# ---- weather, air, water, depth of time and space
la, lo = cell(lambda i, j: dry(i, j) and fr('tree', i, j) > .3, 30, 58); add('rain', f"rain over woods and fields, {near(la, lo)}", la, lo, sky=2)
for y in (round(float(R.uniform(900, 3000))), round(float(R.uniform(6000, 12000)))): la, lo = cell(lambda i, j: dry(i, j) and fr('snow', i, j) < .3, -45, 65); add('from the air', f"from {y} m, {near(la, lo, 20000)}", la, lo, y=y, pitch=-.35)
y = round(float(np.exp(R.uniform(math.log(5e4), math.log(8e5))))); la, lo = cell(lambda i, j: dry(i, j), -45, 65); add('from very high', f"from {y // 1000} km, {near(la, lo, 100000)}", la, lo, y=y, pitch=-.9)
while True:
    la, lo = cell(lambda i, j: M[i, j] == 1, -45, 60); h = H8[int((90 - la) * 7.5), int((lo + 180) * 7.5)]
    if -35 < h < -4: break
add('under the sea', f"on the sea floor about {-h:.0f} m down, {near(la, lo)}", la, lo, sink=1)
la, lo = cell(lambda i, j: dry(i, j) and fr('tree', i, j) > .5, -40, 60); add('another age', f"an age long ago where today is forest, {near(la, lo)}", la, lo, era=int(R.integers(1, 13)))
add('another world', 'standing on another world', 0, 0, world=int(R.integers(0, 15)))
la, lo = cell(lambda i, j: dry(i, j) and fr('tree', i, j) > .4, -35, 60); add('close up', f"zoomed into what is in front, {near(la, lo)}", la, lo, micro=round(float(R.uniform(1, 9)), 1), pitch=-.45)
if len(sys.argv) > 3:          # what the first round's findings were about, once more in other places
    for what, reg in (('Asia', ('IN', 'BD', 'ID', 'VN', 'TH', 'CN', 'PK', 'MM', 'PH', 'JP', 'KR', 'NP')), ('Africa', ('NG', 'KE', 'ET', 'GH', 'ML', 'MA', 'EG', 'TZ', 'SN', 'UG', 'ZA', 'DZ')), ('Latin America', ('MX', 'PE', 'CO', 'BR', 'BO', 'GT', 'AR', 'CL', 'EC', 'CU')), ('the Near East', ('TR', 'IR', 'IQ', 'SY', 'SA', 'YE', 'JO', 'OM')), ('Europe', ('IT', 'ES', 'GR', 'PT', 'NL', 'SE', 'RO', 'FR', 'DE', 'GB'))):
        t = town(4000, 300000, reg); la, lo = off(t['latitude'], t['longitude'], .05, .5); add('town street, ' + what, 'in ' + say(t), la, lo)
    def coast(t): i, j = int((90 - t['latitude']) * 60), int((t['longitude'] + 180) * 60); return M[max(0, i - 1):i + 2, max(0, j - 1):j + 2].any() and H8[max(0, i // 8 - 2):i // 8 + 3, max(0, j // 8 - 2):j // 8 + 3].min() < -5
    t = rnd([t for t in T if 6000 < t['population'] < 400000 and far(t) and coast(t)]); add('town by the sea, from above', 'over ' + say(t), t['latitude'], t['longitude'], y=round(float(R.uniform(60, 200))), pitch=-.2)
    t = rnd([t for t in T if 3000 < t['population'] < 200000 and far(t) and relief(t['latitude'], t['longitude'])[0] > 1100]); add('town in the mountains, from above', 'over ' + say(t), t['latitude'], t['longitude'], y=round(float(R.uniform(60, 200))), pitch=-.2)
    la, lo = cell(lambda i, j: dry(i, j) and .3 < fr('crop', i, j) < .8 and fr('built', i, j) < .05, -35, 55); add('countryside, from above', f"fields, hamlets and roads, {near(la, lo)}", la, lo, y=round(float(R.uniform(100, 350))), pitch=-.2)
    import re, subprocess
    P = json.load(open('/tmp/rivers.json')); w = [r for r in P if r['q'] > 8]; r = rnd(w); a, b = (lambda i: (r['P'][i], r['P'][i + 1]))(int(R.integers(0, len(r['P']) - 1))); add('great river, from above', f"the {r['name']}, {near((a[1] + b[1]) / 2, (a[0] + b[0]) / 2)}", (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, y=round(float(R.uniform(80, 400))), pitch=-.2)
    la, lo = cell(lambda i, j: dry(i, j) and fr('tree', i, j) > .3 and (lambda r: r[0] > 700)(relief(*pt(i, j))), -45, 60); add('mountain country, from the air', f"wooded mountains from {(y := round(float(R.uniform(500, 2500))))} m, {near(la, lo)}", la, lo, y=y, pitch=-.25)
order = R.permutation(len(S)); json.dump([S[i] for i in order], open(sys.argv[2], 'w'), ensure_ascii=False, indent=0); [print(n + 1, S[i]['kind'], '|', S[i]['what'], S[i]['go'][1:8], {k: v for k, v in S[i].items() if k not in ('kind', 'what', 'go')} or '') for n, i in enumerate(order)]
