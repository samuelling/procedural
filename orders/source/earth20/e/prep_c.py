# cover as shares of the dry part of every cell (so that a coast is told only once, by the water), smoothly carried on under the water; and what lies beyond the survey (open sea, Antarctica)
import numpy as np, cv2, time
t = time.time(); H, W = 10800, 21600; rd = lambda n: np.memmap(f'wc1_{n}.u1', 'u1', 'r', shape=(H, W)); S = 1080
names = set(open('wc1.done').read().split()); cov = np.zeros((60, 120), 'u1')
for nm in names: la = int(nm[1:3]) * (1 if nm[0] == 'N' else -1); lo = int(nm[4:7]) * (1 if nm[3] == 'E' else -1); cov[(90 - la - 3) // 3, (lo + 180) // 3] = 1
hm = np.memmap('../raw/h30.f4', 'f4', 'r', shape=(21600, 43200)); wa = np.array(rd('water')); out = cv2.resize(1 - cov, (W, H), interpolation=cv2.INTER_NEAREST) > 0
sea = np.empty((H, W), bool)
for y in range(0, H, 900): sea[y:y + 900] = cv2.resize((np.asarray(hm[2 * y:2 * y + 1800]) < 0).astype('f4'), (W, 900), interpolation=cv2.INTER_AREA) > .5
wa[out] = np.where(sea[out], 255, 0); wa[np.fromfile('nd1.u1', 'u1').reshape(H, W) > 0] = 255; wa.tofile('c1_water.u1'); del sea
def half(A): return cv2.resize(A, (A.shape[1] // 2, A.shape[0] // 2), interpolation=cv2.INTER_AREA)
D1 = np.concatenate([half(255. - wa[y:y + S].astype('f4')) for y in range(0, H, S)]); D = [D1]
for k in range(10): D.append(cv2.resize(D[-1], ((D[-1].shape[1] + 1) // 2, (D[-1].shape[0] + 1) // 2), interpolation=cv2.INTER_AREA))
for n in ('tree', 'built', 'crop', 'shrub', 'bare', 'snow', 'wet'):
    R = rd(n); M = rd('mangrove') if n == 'wet' else None
    def strip(y, z):
        a = R[y:z].astype('f4')
        if M is not None: a = np.minimum(255, a + M[y:z])
        a[out[y:z]] = 255 if n == 'snow' else 0; return np.minimum(a, 255. - wa[y:z])
    N = [np.concatenate([half(strip(y, y + S)) for y in range(0, H, S)])]
    for k in range(10): N.append(cv2.resize(N[-1], ((N[-1].shape[1] + 1) // 2, (N[-1].shape[0] + 1) // 2), interpolation=cv2.INTER_AREA))
    V = N[-1] / np.maximum(D[-1], 1)
    for k in range(9, -1, -1): V = cv2.resize(V, (N[k].shape[1], N[k].shape[0]), interpolation=cv2.INTER_LINEAR); V *= 7; V += N[k]; V /= D[k] + 7
    del N; f = open(f'c1_{n}.u1', 'wb')
    for y in range(0, H, S):
        a, b = max(0, y // 2 - 4), min(H // 2, (y + S) // 2 + 4); U = cv2.resize(V[a:b], (W, (b - a) * 2), interpolation=cv2.INTER_LINEAR)[y - 2 * a:y - 2 * a + S]; X = (strip(y, y + S) + 7 * U) / (262. - wa[y:y + S].astype('f4')); (np.clip(X, 0, 1) * 255 + .5).astype('u1').tofile(f)
    f.close(); print(n, float(V.mean().round(3)), round(time.time() - t), 's', flush=True); del V
