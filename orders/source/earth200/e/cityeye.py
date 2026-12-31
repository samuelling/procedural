# the photographer in town: among the pavements, paths, squares and banks near a given spot, where the thing one came for is seen, the view goes deep and nothing stands in one's face
import sys, math, pickle, numpy as np, cv2; sys.path.insert(0, '/home/claude/w200/pl'); from common import *; from prep_pl import at; from eye import layer, wet, KRV
WD = [15, 12.5, 11, 10, 9, 7.2, 5, 5.5, 2.4, 1.3, 3, 3, 3, 4.6, 6]
C, M = 2.5, 2048                                  # cells of the picture of the houses, how many
def houses(v):
    A = np.zeros((M, M), 'f4')
    for b in sorted(v['b'], key=lambda b: b['h']):
        if b['m'] > 3: continue
        s = b['s']
        if s[0] == 'r': _, x, z, a, u, w = s; c, d = math.cos(a), math.sin(a); P = np.array([[x + p * u * c - q * w * d, z + p * u * d + q * w * c] for p, q in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
        else: P = np.array(s[2])
        cv2.fillPoly(A, [np.round((P / C + M / 2) * 16).astype('i4')[:, None]], float(b['h']), cv2.LINE_8, 4)
    return A
def look(A, x, z): i = np.floor(x / C + M / 2).astype(int); j = np.floor(z / C + M / 2).astype(int); m = (i >= 0) & (j >= 0) & (i < M) & (j < M); o = np.zeros(x.shape, 'f4'); o[m] = A[j[m], i[m]]; return o
def town(p, H, r, v, R=260, aim=1., turn=35, clear=45, street=None, tall=0, verb=0):
    NA = p.lo < -52 and p.la > 14; A = houses(v); road = np.zeros((M, M), 'u1'); kx = KX * math.cos(math.radians(p.ca)); x0, z0 = (p.lo - p.co) * kx, (p.ca - p.la) * KY; tx, tz = (p.to - p.co) * kx, (p.ca - p.ta) * KY; W_ = wet(p, r); cand = []
    for w in v['r']:
        P = np.array(w['p'], 'f8'); wd = WD[w['k']] * (.82 if NA and 1 < w['k'] < 7 else 1)
        if np.hypot(P[:, 0] - x0, P[:, 1] - z0).min() > R + 900: continue
        if w['k'] < 7 or w['k'] > 12: cv2.polylines(road, [np.round((P / C + M / 2) * 16).astype('i4')[:, None]], False, 1, max(1, int(round((wd + 1.4) / C))), cv2.LINE_8, 4)
        if w['b'] & 1 or w['k'] in (0, 1, 13, 14): continue
        for a, b in zip(P[:-1], P[1:]):
            l = math.hypot(*(b - a))
            if l < .5: continue
            u = (b - a) / l; n = np.array([-u[1], u[0]])
            for t in np.arange(0, l, 7.):
                q = a + u * t
                if np.hypot(*(q - (x0, z0))) > R: continue
                for s in ((0,) if w['k'] in (7, 8, 9, 10, 11) else (-1, 1)): cand.append([*(q + n * s * (wd / 2 + 1.5)), math.atan2(u[0], -u[1]), w['k']])
    for a in np.arange(-R, R + 1, 13.):
        for b in np.arange(-R, R + 1, 13.):
            if a * a + b * b < R * R: cand.append([x0 + a, z0 + b, 0, 99])
    K = np.array(cand); X, Z = K[:, 0], K[:, 1]; hh = lambda x, z: at(H, p, x.ravel(), z.ravel()).reshape(x.shape).astype('f4')
    near = np.zeros(len(X), bool)
    for dx, dz in ((0, 0), (3, 0), (-3, 0), (0, 3), (0, -3)): near |= look(A, X + dx * 1.7, Z + dz * 1.7) > 0
    h = hh(X, Z); ok = ~near & (look(road, X, Z) == 0) & (layer(W_, p, X, Z, p.c) < .35) & np.isfinite(h) & (np.hypot(hh(X + 6, Z) - hh(X - 6, Z), hh(X, Z + 6) - hh(X, Z - 6)) / 12 < .4); K, X, Z, h = K[ok], X[ok], Z[ok], h[ok]
    if len(X) == 0: return None
    best = None; D = np.r_[np.arange(3, 60, 3.), np.arange(60, 200, 7.), np.geomspace(200, 9000, 60)]; F = np.radians(np.linspace(-29, 29, 19)); td = np.hypot(tx - X, tz - Z); ty = np.arctan2(tx - X, -(tz - Z)); th_ = float(np.nan_to_num(hh(np.array([tx]), np.array([tz])))[0]) + max(tall, float(look(A, np.array([tx]), np.array([tz]))[0]))
    for off in np.radians(np.arange(-turn, turn + 1, 7.)):
        yaw = ty + off; eye = h + 1.65 + p.up; a = yaw[:, None, None] + F[None, :, None]; xx = X[:, None, None] + np.sin(a) * D; zz = Z[:, None, None] - np.cos(a) * D; g = np.nan_to_num(hh(xx, zz), nan=0) - D * D * KRV; b = look(A, xx, zz); w = layer(W_, p, xx, zz, p.c) > .5; t = layer(r['t'], p, xx, zz, p.c * 2); th = layer(r['th'], p, xx, zz, p.c * 2); tr = np.where((t > .35) & (D > clear) & (b == 0), th * .9, 0)
        ga = np.arctan2(g - eye[:, None, None], D); ta = np.arctan2(g + np.maximum(b, tr) - eye[:, None, None], D); mx = np.maximum.accumulate(ta, 2); prev = np.concatenate([np.full(mx.shape[:2] + (1,), -1.2), mx[:, :, :-1]], 2)
        hit = np.where((b > 0) | (tr > 0), D, 9e3).min(2); dep = np.log(np.clip(hit, 4, 400) / 20); mid = dep[:, 4:15]; ext = np.clip(np.minimum(ga, 1) - prev, 0, .5); wat = (ext * w).sum(2).mean(1); sky = np.clip(mx[:, :, -1], 0, .9); bt = np.clip(np.arctan2(g + b - eye[:, None, None], D) - prev, 0, 1); seen = (np.where(b > 0, bt, 0)).sum(2); far = (np.where((b > 0) & (D > 60), bt, 0)).sum(2).mean(1); green = (np.where((tr > 0), np.clip(ta - prev, 0, 1), 0)).sum(2).mean(1)
        # is the thing seen? along the straight way to it
        s_ = np.linspace(.01, .985, 90)[None]; lx, lz = X[:, None] + (tx - X)[:, None] * s_, Z[:, None] + (tz - Z)[:, None] * s_; ld = td[:, None] * s_; lt = layer(r['t'], p, lx, lz, p.c * 2); lh = np.nan_to_num(hh(lx, lz)) + np.maximum(np.where(ld < td[:, None] - 30, look(A, lx, lz), 0), np.where((lt > .35) & (ld > clear) & (ld < td[:, None] - 30), layer(r['th'], p, lx, lz, p.c * 2) * .9, 0)); la = np.arctan2(lh - eye[:, None], ld).max(1); vis = np.clip((np.arctan2(th_ - eye, td) - la) / .10, 0, 1)
        S = 2.6 * vis * aim + .9 * mid.mean(1) + .7 * np.clip(mid.min(1), -1, 1) + 1.6 * np.clip(wat / .10, 0, 1) + 3.2 * np.clip(far, 0, .22) / .22 + .7 * np.clip(green, 0, .1) / .1 - 1.6 * (hit[:, 1:18] < 13).mean(1) - 1.6 * (hit < 26).mean(1) - 1.2 * np.clip(sky.mean(1) - .42, 0, 1) - 1.1 * np.abs(off) * aim - .9 * np.hypot(X - x0, Z - z0) / R
        if street is not None: S += street * np.where((K[:, 3] < 9) & (np.abs(np.cos(yaw - K[:, 2])) > .94), 1., 0)
        i = int(np.argmax(S))
        if best is None or S[i] > best['s']: best = dict(s=round(float(S[i]), 2), la=round(p.ca - Z[i] / KY, 6), lo=round(p.co + X[i] / kx, 6), yaw=float(yaw[i]) % (2 * math.pi), top=float(np.median(sky[i])), vis=round(float(vis[i]), 2), water=round(float(wat[i]), 3), depth=round(float(np.exp(mid[i].mean()) * 20)), far=round(float(far[i]), 3), kind=int(K[i, 3]), moved=round(float(np.hypot(X[i] - x0, Z[i] - z0))))
    return best
# where one looks for the spot, what one came to see and how tall that is, how far to search; w: what it is worth to stand by the water or in a street
CT = dict(watertown=((42.36375, -71.18150), (42.3622, -71.1747), 55, 420), harvard=((42.36905, -71.1236), (42.3702, -71.1187), 40, 220), boston=((42.3568, -71.0918), (42.3492, -71.0753), 241, 200), newyork=((40.7022, -73.9962), (40.7075, -74.0085), 280, 160), midtown=((40.7664, -73.9738), (40.7616, -73.9719), 426, 170), sanfran=((37.80185, -122.4190), (37.8265, -122.4229), 60, 40), chicago=((41.88795, -87.6225), (41.8889, -87.6264), 423, 110), london=((51.5005, -.1203), (51.5007, -.1246), 96, 160), paris=((48.8613, 2.2899), (48.85837, 2.29448), 330, 80), rome=((41.8912, 12.4896), (41.8902, 12.4922), 48, 110), venice=((45.4334, 12.3412), (45.4292, 12.3431), 63, 130), florence=((43.7631, 11.2650), (43.77312, 11.25597), 116, 90), prague=((50.0852, 14.4135), (50.0903, 14.4005), 95, 150), barcelona=((41.4140, 2.1530), (41.4036, 2.1744), 172, 120), amsterdam=((52.3727, 4.8838), (52.37446, 4.88395), 87, 200), istanbul=((41.0068, 28.9779), (41.0086, 28.9802), 56, 110), tokyo=((35.6593, 139.7004), (35.6607, 139.6985), 40, 60), singapore=((1.2868, 103.8543), (1.2834, 103.8607), 207, 120), sydney=((-33.8600, 151.2222), (-33.8568, 151.2153), 67, 130), kyoto=((34.99865, 135.7776), (34.9985, 135.7792), 46, 120), dubai=((25.1958, 55.2780), (25.1972, 55.2744), 828, 160), edinburgh=((55.9553, -3.1827), (55.9486, -3.1999), 30, 70), washington=((38.88930, -77.0486), (38.88948, -77.03524), 169, 40))
def city(p):
    H = np.load(f'/home/claude/w200/pl/h/{p.k}.npy'); r = pickle.load(open(f'/home/claude/w200/pl/r/{p.k}.pkl', 'rb')); v = pickle.load(open(f'/home/claude/w200/pl/v/{p.k}.pkl', 'rb')); q = CT.get(p.k)
    if not q: return None
    p.la, p.lo = q[0]; p.ta, p.to = q[1]; p.up = 0 if p.up <= 3 else p.up; return town(p, H, r, v, R=q[3], tall=q[2])
if __name__ == '__main__':
    import json; O = json.load(open('/home/claude/w200/e/city.json')) if __import__('os').path.exists('/home/claude/w200/e/city.json') else {}
    for p in PL:
        if p.grp != 'c' or p.k not in CT or len(sys.argv) > 1 and p.k not in sys.argv[1:]: continue
        b = city(p); O[p.k] = b and {k: float(x) for k, x in b.items()}; print(p.k, O[p.k], flush=True); json.dump(O, open('/home/claude/w200/e/city.json', 'w'))
