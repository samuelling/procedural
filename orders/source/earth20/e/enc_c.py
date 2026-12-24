# the Earth's cover: base every 8', middle pieces of 30 degrees (4', 2'), fine pieces of 10 degrees (1'). python3 enc_c.py q g [out]
import sys, time, pickle, cv2; from pk import *; from concurrent.futures import ProcessPoolExecutor
C.un.restype = ctypes.c_int
q1, g = map(float, sys.argv[1:3]); ALL = ['tree', 'crop', 'bare', 'shrub', 'built', 'snow', 'wet']; WQ = dict(tree=1., crop=1.1, bare=1.1, shrub=1.25, built=.7, snow=1.1, wet=1.4); FIN = []; BK = 15; SL = 1; MASK = 1.
def lv(n, l): return [np.memmap(f'{RAW}c{n}{l}_{b}.f4', 'f4', 'r', shape=((H >> l) // 2, (W >> l) // 2)) for b in range(3)]
L = {(n, l): lv(n, l) for n in ALL for l in (1, 2, 3)}
def st(n, l): return q1 * WQ[n] * g ** (l - 1)
def coded(R, P, n, l, k):              # the bands of one field, block by block: those without anything in them only say so
    h, w = R[0].shape; s = st(n, l); M = np.maximum(np.maximum(np.abs(R[0]), np.abs(R[1])), np.abs(R[2]) / 1.25) / s >= .64; hb, wb = h // BK, w // BK; e = M.reshape(hb, BK, wb, BK).any((1, 3)).astype(int); hide = np.ones((h, w), 'u1')
    for y in range(hb):
        for x in range(wb):
            c = (e[y, x - 1] if x else 0) + 2 * (e[y - 1, x] if y else 0) + 4 * (e[y - 1, x + 1] if y and x + 1 < wb else 0) + 8 * (e[y - 1, x - 1] if x and y else 0); C.un(60 + l, int(c + 16 * k), int(e[y, x]))
            if e[y, x]: hide[y * BK:y * BK + BK, x * BK:x * BK + BK] = 0
    bands(R, P, 0, 0, hide, s, MASK, .7 if P else 0, l)
WM = {1: np.memmap('c1_water.u1', 'u1', 'r', shape=(10800, 21600))}
def masks():
    if os.path.exists('wm8.npy'): return
    A = np.array(WM[1]).astype('u1'); F = (A > 127).astype('u1')
    for y in range(0, 10800, 1200):                                   # specks of one or two cells are left out: they cost much and show little
        a, b = max(0, y - 40), min(10800, y + 1240); n, lab, st_, _ = cv2.connectedComponentsWithStats(F[a:b], connectivity=4); k = st_[:, 4] < 3; k[0] = False; G = F[a:b].copy(); G[k[lab]] = 0; n, lab, st_, _ = cv2.connectedComponentsWithStats(1 - G, connectivity=4); k = st_[:, 4] < 2; k[0] = False; G[k[lab]] = 1; F[y:y + 1200] = G[y - a:y - a + 1200]
    np.save('wm1.npy', F)

    for k in (2, 4, 8, 16, 32, 64): B = np.add.reduceat(np.add.reduceat(A[: 10800 // k * k].astype('f4'), np.arange(0, 10800 // k * k, k), 0), np.arange(0, 21600 // k * k, k), 1) / k / k; np.save(f'wm{k}.npy', (B > 127.5).astype('u1'))
def wm(k): return np.load(f'wm{k}.npy', mmap_mode='r')
def kind(a, c, tag, cx=0, cy=0): a = np.ascontiguousarray(a).copy(); c = None if c is None else np.ascontiguousarray(c); C.kinds(ptr(a), a.shape[1], a.shape[0], ptr(c), c.shape[1] if c is not None else 0, c.shape[0] if c is not None else 0, cx, cy, 1, tag)
def mid(a):
    i, j = a; begin(('back', SL)); R = {}
    for l, m in ((3, 225), (2, 450)):
        kind(wm(2 ** (l - 1))[j * m * 2:j * m * 2 + m * 2, i * m * 2:i * m * 2 + m * 2], wm(2 ** l)[j * m:j * m + m, i * m:i * m + m], l)
        for k, n in enumerate(ALL): R[n, l] = [np.array(b[j * m:j * m + m, i * m:i * m + m]) for b in L[n, l]]; coded(R[n, l], R.get((n, l + 1)), n, l, k)
    return a, end().tobytes(), {n: [r.astype('f2') for r in R[n, 2]] for n in FIN}
def fine(a):
    i, j, P = a; begin(('back', SL)); kind(wm(1)[j * 600:j * 600 + 600, i * 600:i * 600 + 600], wm(2)[j * 300:j * 300 + 300, i * 300:i * 300 + 300], 1)
    for k, n in enumerate(FIN): R = [np.array(b[j * 300:j * 300 + 300, i * 300:i * 300 + 300]) for b in L[n, 1]]; coded(R, [p.astype('f4') for p in P[n]], n, 1, k)
    return a[:2], end().tobytes()
def prime():
    i, j = 18, 4; begin('fresh'); R = {}
    for l, m in ((3, 225), (2, 450)):
        y, x = j // 3 * m, i // 3 * m; kind(wm(2 ** (l - 1))[y * 2:y * 2 + m * 2, x * 2:x * 2 + m * 2], wm(2 ** l)[y:y + m, x:x + m], l)
        for k, n in enumerate(ALL): y, x = j // 3 * m, i // 3 * m; R[n, l] = [np.array(b[y:y + m, x:x + m]) for b in L[n, l]]; coded(R[n, l], R.get((n, l + 1)), n, l, k)
    b0 = end().tobytes(); C.wt(ptr(BUF)); kind(wm(1)[j * 600:j * 600 + 600, i * 600:i * 600 + 600], wm(2)[j * 300:j * 300 + 300, i * 300:i * 300 + 300], 1)
    for k, n in enumerate(FIN): Q = [r[150 * (j % 3):150 * (j % 3) + 150, 150 * (i % 3):150 * (i % 3) + 150].copy() for r in R[n, 2]]; R1 = [np.array(b[j * 300:j * 300 + 300, i * 300:i * 300 + 300]) for b in L[n, 1]]; coded(R1, Q, n, 1, k)
    b1 = end().tobytes(); C.keep(SL); return b0, b1
def dry(w8, n):                      # for every level of a whole picture: which cells need nothing, for there is only water all round
    A = w8.astype('u1'); o = []
    for l in range(n): h, w = A.shape; B = np.pad(A, ((0, h & 1), (0, w & 1)), constant_values=1); B = B[::2, ::2] & B[1::2, ::2] & B[::2, 1::2] & B[1::2, 1::2]; o.append(np.ascontiguousarray(cv2.erode(B, np.ones((3, 3), 'u1')))); A = B
    return o
def base():
    BL = 5; out = {}; begin('fresh'); HD = dry(np.array(wm(8)), BL)
    for k in (64, 32, 16, 8): kind(wm(k), wm(k * 2) if k < 64 else None, 0)
    print(' base water', C.at())
    for k, n in enumerate(ALL):
        A = np.array(np.memmap(f'{RAW}c{n}3_ll.f4', 'f4', 'r', shape=(1350, 2700))); a0 = C.at(); S = []; X = A.copy(); h, w = A.shape; q = st(n, 4)
        for l in range(BL):
            h, w = X.shape; ll = np.empty(((h + 1) // 2, (w + 1) // 2), 'f4'); b = [np.empty(((h + 1) // 2, w // 2), 'f4'), np.empty((h // 2, (w + 1) // 2), 'f4'), np.empty((h // 2, w // 2), 'f4')]; C.split(ptr(X), ctypes.c_long(w), ctypes.c_long(h), 1 if w % 2 == 0 else 0, ptr(ll), *[ptr(x) for x in b]); S.append((h, w, b)); X = ll
        X = np.ascontiguousarray(X); C.base(ptr(X), X.shape[1], X.shape[0], f(q * .8 ** BL * .6)); P = None
        for l in range(BL - 1, -1, -1):
            h, w, b = S[l]; hh, ww = (h + 1) // 2, (w + 1) // 2; R = [np.ascontiguousarray(np.pad(x, ((0, hh - x.shape[0]), (0, ww - x.shape[1])))) for x in b]; bands(R, P, 0, 0, HD[l], q * .8 ** l, 0, .7 if P else 0, min(l + 4, 3)); P = R; S[l] = (h, w, R)
        for l in range(BL - 1, -1, -1): C.wrap(1 - S[l][1] % 2); X = np.ascontiguousarray(join(X[:S[l][2][0].shape[0], :], S[l][2], q * .8 ** l)[:S[l][0], :S[l][1]])
        C.wrap(0); out[n] = X; print(' base', n, C.at() - a0, 'rmse', (X - A)[np.array(wm(8)) == 0].std().round(2))
    return end(), out
if __name__ == '__main__':
    t = time.time(); masks(); b, BA = base(); print('base', len(b)); OUT = {'c': b.tobytes()}; B = np.load('base8.npy') if os.path.exists('base8.npy') else np.array(np.memmap(RAW + 'h3_ll.f4', 'f4', 'r', shape=(1350, 2700))); hm = np.memmap(RAW + 'h30.f4', 'f4', 'r', shape=(H, W))
    pr = prime(); OUT['cm_p'], OUT['cf_p'] = pr; print('primer', [len(x) for x in pr], round(time.time() - t), 's')
    with ProcessPoolExecutor(2, initializer=prime) as ex:
        MR = {}
        for (i, j), s, R in ex.map(mid, [(i, j) for j in range(6) for i in range(12) if B[j * 225:j * 225 + 225, i * 225:i * 225 + 225].max() > -150]): OUT[f'cm{j * 12 + i}'] = s; MR[i, j] = R
        z = sum(len(v) for k, v in OUT.items() if k[:2] == 'cm'); print('middle', z, round(time.time() - t), 's', flush=True); F = n = 0
        jobs = [(i, j, {k: [r[150 * (j % 3):150 * (j % 3) + 150, 150 * (i % 3):150 * (i % 3) + 150] for r in v] for k, v in MR[i // 3, j // 3].items()}) for j in range(18) for i in range(36) if (i // 3, j // 3) in MR and (np.asarray(hm[j * 1200:j * 1200 + 1200:4, i * 1200:i * 1200 + 1200:4]) > 0).any()]
        for (i, j), s in ex.map(fine, jobs, chunksize=4): OUT[f'cf{j * 36 + i}'] = s; F += len(s); n += 1
    print('fine', F, n, 'pieces; all', len(b) + z + F, round(time.time() - t), 's', flush=True)
    if len(sys.argv) > 3: pickle.dump(OUT, open(sys.argv[3], 'wb')); np.savez('cbase8.npz', **{k: v.astype('f4') for k, v in BA.items()})
