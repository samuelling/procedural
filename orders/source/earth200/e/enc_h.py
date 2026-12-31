# all heights: base, middle pieces of 30 degrees (4', 2'), fine pieces of 10 degrees (1', 30"). python3 enc_h.py q g mask pd qbase [out]
import sys, time, pickle; from pk import *
from concurrent.futures import ProcessPoolExecutor
from pyr import sq
q0, g, mask, pd, qb = map(float, sys.argv[1:6]); L = {l: lev(l) for l in range(4)}; LL = np.array(np.memmap(RAW + 'h3_ll.f4', 'f4', 'r', shape=(1350, 2700)))
import cv2
BL = 5
def base_enc(A, q, g):       # a whole picture with BL levels of its own
    begin('fresh'); h, w = A.shape; S = []; X = A.copy()
    for l in range(BL):
        h, w = X.shape; hh = h; ll = np.empty(((h + 1) // 2, (w + 1) // 2), 'f4'); b = [np.empty(((h + 1) // 2, w // 2), 'f4'), np.empty((h // 2, (w + 1) // 2), 'f4'), np.empty((h // 2, w // 2), 'f4')]; C.split(ptr(X), ctypes.c_long(w), ctypes.c_long(h), 1 if w % 2 == 0 else 0, ptr(ll), *[ptr(x) for x in b]); S.append((h, w, b)); X = ll
    return S, X
def pad(b, h, w): return np.pad(b, ((0, h - b.shape[0]), (0, w - b.shape[1])))
def base_code(A, q, g):
    S, X = base_enc(A, q, g); X = np.ascontiguousarray(X); n = len(S); C.base(ptr(X), X.shape[1], X.shape[0], f(q * g ** n * .6)); P = None
    for l in range(n - 1, -1, -1):
        h, w, b = S[l]; hh, ww = (h + 1) // 2, (w + 1) // 2; R = [np.ascontiguousarray(pad(x, hh, ww)) for x in b]; bands(R, P, 0, 0, None, q * g ** l, 0, pd, min(l + 4, 3)); P = R; S[l] = (h, w, R)
    for l in range(n - 1, -1, -1): C.wrap(1 - S[l][1] % 2); X = join(X[:S[l][2][0].shape[0], :], S[l][2], q * g ** l)[:S[l][0], :S[l][1]]; X = np.ascontiguousarray(X)
    C.wrap(0); return X
def hid(B, i0, j0, n, m, th):     # B: the base; piece of n cells of 8' (75 or 225) at column i0, row j0 (in cells); m: how many fine cells to one
    M = cv2.dilate(B, np.ones((3, 3), 'u1')); s = (M[j0:j0 + n, i0:i0 + n] < th).astype('u1'); return s
def up(s, m): return np.repeat(np.repeat(s, m, 0), m, 1)
def mid(a):
    B, i, j = a; h = hid(B, i * 225, j * 225, 225, 1, -150)
    begin(('back', 0)); R = {}
    for l, n in ((3, 225), (2, 450)): R[l] = [np.array(b[j * n:j * n + n, i * n:i * n + n]) for b in L[l]]; bands(R[l], R.get(l + 1), 0, 0, up(h, n // 225) if l < 3 else None, q0 * g ** l, mask, pd if l < 3 else 0, l)
    return a[1:], end().tobytes(), [r.astype('f4') for r in R[2]]
def fine(a):
    B, i, j, P = a; h = hid(B, i * 75, j * 75, 75, 1, -60)
    if h.all(): return a[1:3], b'', 0
    lnd = (np.asarray(hm[j * 1200:j * 1200 + 1200:4, i * 1200:i * 1200 + 1200:4]) > 0).mean()
    if lnd == 0: return a[1:3], b'', 0
    begin(('back', 0)); P = [p.astype('f4') for p in P]
    for l, n in ((1, 300),): R = [np.array(b[j * n:j * n + n, i * n:i * n + n]) for b in L[l]]; bands(R, P, 0, 0, up(h, n // 75), q0 * g ** l, mask, pd, l); P = R
    return a[1:3], end().tobytes(), lnd
hm = np.memmap(RAW + 'h30.f4', 'f4', 'r', shape=(H, W))
def prime():
    C.fresh(); i, j = 18, 4; begin('fresh'); R = {}                                       # the Alps teach the model what mountains, plains and coasts are like
    for l, n in ((3, 225), (2, 450)): y, x = j // 3 * n, i // 3 * n; R[l] = [np.array(b[y:y + n, x:x + n]) for b in L[l]]; bands(R[l], R.get(l + 1), 0, 0, None, q0 * g ** l, mask, pd if l < 3 else 0, l)
    P = [r[150 * (j % 3):150 * (j % 3) + 150, 150 * (i % 3):150 * (i % 3) + 150].copy() for r in R[2]]; b0 = end().tobytes()
    M0 = b0; C.wt(ptr(BUF))
    for l, n in ((1, 300),): R = [np.array(b[j * n:j * n + n, i * n:i * n + n]) for b in L[l]]; bands(R, P, 0, 0, None, q0 * g ** l, mask, pd, l); P = R
    b1 = end().tobytes(); C.keep(0); return b0, b1
if __name__ == '__main__':
    t = time.time(); A = LL.copy(); B = base_code(A, qb, .8); b = end(); e = un(B) - un(LL); m = LL > 0; print('base', len(b), 'rmse', e[m].std().round(1), 'sea', e[~m].std().round(1)); OUT = {'h': b.tobytes()}
    pr = prime(); OUT['hm_p'], OUT['hf_p'] = pr; print('primer', [len(x) for x in pr])
    with ProcessPoolExecutor(2, initializer=prime) as ex:
        MR = {}
        for (i, j), s, R in ex.map(mid, [(B, i, j) for j in range(6) for i in range(12)]): OUT[f'm{j * 12 + i}'] = s; MR[i, j] = R
        z = sum(len(OUT[f'm{k}']) for k in range(72)); print('middle', z, sum(len(OUT[f'm{k}']) > 0 for k in range(72)), round(time.time() - t), 's', flush=True)
        jobs = [(B, i, j, [r[150 * (j % 3):150 * (j % 3) + 150, 150 * (i % 3):150 * (i % 3) + 150] for r in MR[i // 3, j // 3]]) for j in range(18) for i in range(36) if MR[i // 3, j // 3] is not None]; F = 0; n = 0; li = 0
        for (i, j), s, l in ex.map(fine, jobs, chunksize=4): OUT[f'f{j * 36 + i}'] = s; F += len(s); n += len(s) > 0; li += l
    print('fine', F, n, 'pieces, land', round(li, 1), 'all', len(b) + z + F, round(time.time() - t), 's', flush=True)
    if len(sys.argv) > 6: pickle.dump(OUT, open(sys.argv[6], 'wb')); np.save('base8.npy', B)
