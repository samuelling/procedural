# summits that the elevation data cut off (towers of rock too slender for the radar, holes that were filled in flat) are put back at the height the map gives them.
# The originals are kept in pl/h0. python3 summits.py
import sys, os, math, pickle, shutil, numpy as np; sys.path.insert(0, '/home/claude/w20/pl'); from common import *
A, B = '/home/claude/w20/pl/h0/', '/home/claude/w20/pl/h/'
# how a summit falls away: [how far it is blunt, how steeply there, how steeply below]
WAY = {'fitzroy': (45, 1.2, 2.5), 'paine': (60, 1.0, 2.2), 'southgeorgia': (60, 1.0, 1.7), 'everest': (60, .9, 1.35), 'k2': (60, .9, 1.35), 'annapurna': (60, .9, 1.35)}
OWN = {'Monte Fitz Roy': (120, .85, 2.5), 'Aguja Poincenot': (40, 1.4, 2.8), 'Cerro Torre': (30, 1.5, 3.2), 'Torre Egger': (25, 1.6, 3.2), 'Cerro Paine Grande': (420, .55, 1.5), 'Cumbre Norte': (300, .6, 1.5), 'Cima Central': (260, .6, 1.5), 'Punta Bariloche': (220, .6, 1.5), 'Cerro Fortaleza': (120, .8, 2.), 'Torre Central': (55, .9, 3.2), 'Torre Sur': (55, .9, 3.2), 'Torre Norte': (50, 1., 3.2)}
MORE = {'paine': [('Torre Norte', -50.9478, -72.9862, 2260)]}
for k, W in WAY.items():
    p = [p for p in PL if p.k == k][0]
    if not os.path.exists(A + k + '.npy'): shutil.copy(B + k + '.npy', A + k + '.npy')
    H = np.load(A + k + '.npy'); kx = KX * math.cos(math.radians(p.ca)); n_ = 0; L = [(n, x, z, h) for n, t, x, z, h, w in pickle.load(open(f'/home/claude/w20/pl/v/{k}.pkl', 'rb'))['n'] if t == 0 and h] + [(n, (lo - p.co) * kx, (p.ca - la) * KY, h) for n, la, lo, h in MORE.get(k, [])]
    for n, x, z, h in L:
        r0, s0, s1 = OWN.get(n, W); ph = (hash_ := sum(ord(c) * 31 ** (i % 5) for i, c in enumerate(n))) % 628 / 100; done = 0
        for l in range(LV):
            c = p.c * 2 ** l; i, j = z / c + 255.5, x / c + 255.5; R = max(3, int(min(1800, max(0, h - 700) / s1 + r0) / c) + 2)
            if not (4 < i < 507 and 4 < j < 507): continue
            q = max(2, int(150 / c)); a, b = int(i), int(j); m = float(np.nanmax(H[l][max(0, a - q):a + q + 2, max(0, b - q):b + q + 2]))
            if h - m < 25 or (k not in ('paine', 'fitzroy', 'southgeorgia') and h - m > 360): continue
            I = np.arange(max(0, a - R), min(512, a + R + 2)); J = np.arange(max(0, b - R), min(512, b + R + 2)); X, Z = np.meshgrid((J - j) * c, (I - i) * c); d = np.hypot(X, Z); th = np.arctan2(Z, X); d = d * (1 + .20 * np.sin(3 * th + ph) + .11 * np.sin(7 * th + ph * 3) + .05 * np.sin(13 * th + ph * 5)) + .35 * c
            T = h - s0 * np.minimum(d, r0) - s1 * np.maximum(0, d - r0); P = H[l][I[0]:I[-1] + 1, J[0]:J[-1] + 1]; w = np.clip((T - P) / 60, 0, 1); P += np.maximum(0, T - P) * (w * w * (3 - 2 * w)); done = max(done, h - m)
        n_ += done > 0
    np.save(B + k + '.npy', H); print(k, n_, 'of', len(L), 'summits put back;', f'highest now {H.max():.0f}')

# rocks that stand in the sea, too slender for the radar: where the satellites' map of water shows land by itself. la, lo, height, radius, how pointed
STACKS = {'apostles': [(-38.65143, 143.07674, 38, 10, 0), (-38.65522, 143.08166, 48, 31, 0), (-38.65586, 143.08356, 35, 9, 0), (-38.65669, 143.0836, 41, 12, 0), (-38.65822, 143.08824, 45, 23, 0), (-38.661, 143.0956, 46, 21, 0), (-38.66179, 143.0951, 34, 9, 0), (-38.6621, 143.09757, 45, 12, 0), (-38.6634, 143.10102, 36, 8, 0), (-38.66836, 143.10784, 46, 15, 0), (-38.66833, 143.10689, 39, 11, 0)], 'moher': [(52.97414, -9.43379, 67, 22, .3), (52.97134, -9.43041, 105, 30, .1)], 'bartolome': [(-.28473, -90.55703, 44, 11, .9)]}
# the coding of the heights rounds off what stands so steep and alone: they are drawn taller by as much as is lost (found by trying)
os.chdir('/home/claude/w20/e'); sys.argv = sys.argv[:1]; import pack_pl as K; K.C.fresh(); K.Pk([p for p in PL if p.k == 'yosemite'][0]).blob(True)
for k, L in STACKS.items():
    p = [p for p in PL if p.k == k][0]
    if not os.path.exists(A + k + '.npy'): shutil.copy(B + k + '.npy', A + k + '.npy')
    H0 = np.load(A + k + '.npy'); kx = KX * math.cos(math.radians(p.ca)); up = np.array([[h, h] for la, lo, h, r, pt in L], float); F = f'/home/claude/w20/pl/r/{k}.pkl'; F0 = f'/home/claude/w20/pl/h0/{k}.pkl'; os.path.exists(F0) or shutil.copy(F, F0); rr = pickle.load(open(F0, 'rb')); wm = rr['w']
    for it in range(10):
        H = H0.copy(); spots = {}
        for m, (la, lo, h, r, pt) in enumerate(L):
            x, z = (lo - p.co) * kx, (p.ca - la) * KY; ph = (la * 9137 + lo * 7411) % 6.28
            for l in range(2):
                c = p.c * 2 ** l; i, j = z / c + 255.5, x / c + 255.5; R = int((r + 30) / c) + 3; r_ = max(r, .95 * c)
                if not (R < i < 511 - R and R < j < 511 - R): continue
                I = np.arange(int(i) - R, int(i) + R + 2); J = np.arange(int(j) - R, int(j) + R + 2); X, Z = np.meshgrid((J - j) * c, (I - i) * c); th = np.arctan2(Z, X); d = np.hypot(X, Z) * (1 + .13 * np.sin(2 * th + ph) + .08 * np.sin(3 * th + ph * 2)); t = np.clip((r_ + c * .55 - d) / (c * 1.0), 0, 1); q = np.clip(1 - d / (r_ + c), 0, 1)
                T = up[m, l] * (t * (1 - pt) + pt * np.minimum(t, q ** .8 * 1.15)); P = H[l][I[0]:I[-1] + 1, J[0]:J[-1] + 1]; P[:] = np.maximum(P, T); wm[l][I[0]:I[-1] + 1, J[0]:J[-1] + 1][d < r_ + .5 * c] = 0; spots[m, l] = (slice(int(round(i)) - 2, int(round(i)) + 3), slice(int(round(j)) - 2, int(round(j)) + 3))
        np.save(B + k + '.npy', H); pickle.dump(rr, open(F, 'wb')); s = K.Pk(p); n = len(s.blob(False)); got = {q: float(s.dH[q[1]][v].max()) for q, v in spots.items()}
        for (m, l), g in got.items(): up[m, l] = np.clip(up[m, l] + (.9 if it < 3 else .45) * (L[m][2] - g), 10, 3.2 * L[m][2])
    print(k, len(L), 'rocks in the sea;', n, 'B; wanted', [q[2] for q in L], 'kept', [round(got.get((m, 0), 0)) for m in range(len(L))], [round(got.get((m, 1), 0)) for m in range(len(L))])
