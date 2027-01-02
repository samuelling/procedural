# packs places. python3 pack_pl.py [names] ; writes ../data/pl/<name>.bin
import sys, json, pickle, os, time, math; sys.path[:0] = ['/home/claude/w200/e', '/home/claude/w200/pl']; from pk import *; from common import PL, N, LV; import cv2; from scipy import ndimage as nd
M = 256; SCR = np.zeros(90_000_000, 'u1'); OUT = '/home/claude/w200/data/pl/'; os.makedirs(OUT, exist_ok=True)
QG, QM = 1.6, .3; OWN = {'nordwand': 4.5, **{k: 8 for k in 'hongkong singapore dubai rio capetown giza istanbul'.split()}}; STEP = {8: 16, 12: 20, 20: 28, 24: 31, 48: 47}        # the same numbers stand in s/unpack.js
def un(a, b, v): return C.un(int(a), int(b), int(v))
def sn(a, b, v): return C.sn(int(a), int(b), int(v))
def word(f, s):
    for c in s.encode('utf8'): C.ch(f, c)
    C.ch(f, 0)
def nest(A, qs, qg, mask, nl=5): A = np.ascontiguousarray(A).astype('f4').copy(); C.nest(ptr(A), A.shape[1], A.shape[0], nl, f(qs), f(qg), f(mask), f(.7), ptr(SCR)); return A
def agree(H):                # the middle of every wider square is made of the finer one's own broad shape, so that nothing between the two is lost
    n = H.shape[1]; m = n // 4; H = np.ascontiguousarray(H).astype('f4').copy()
    for k in range(LV - 1): O = H[k].copy(); L, a, b, c = (np.empty((n // 2, n // 2), 'f4') for _ in range(4)); C.split(ptr(O), ctypes.c_long(n), ctypes.c_long(n), 0, ptr(L), ptr(a), ptr(b), ptr(c)); H[k + 1][m:3 * m, m:3 * m] = L
    return H
def kinds(A, nb, tag):          # nested pictures of kinds, the coarsest first
    n = A.shape[1]; A = np.ascontiguousarray(A).astype('u1').copy()
    for k in range(len(A) - 1, -1, -1): a = A[k]; c = A[k + 1] if k + 1 < len(A) else None; C.kinds(ptr(a), n, n, ptr(c), n, n, n // 4, n // 4, nb, tag)
    return A
def soft(T): return np.stack([cv2.GaussianBlur(cv2.medianBlur(np.clip(a, 0, 1).astype('f4'), 3), (0, 0), .5) for a in T])
def fill(H, T):             # how tall the trees are, also where there are none, smoothly
    from scipy import ndimage as nd; o = []
    for a, t in zip(H, T): i = nd.distance_transform_edt(t < .15, return_distances=False, return_indices=True) if (t >= .15).any() else None; b = np.minimum(a, 90)[tuple(i)].astype('f4') if i is not None else np.full(a.shape, 8, 'f4'); o.append(cv2.GaussianBlur(b, (0, 0), 2))
    return np.stack(o)
def lin(P, f0, q, prev=None):       # a line: places in steps of q metres, each told from the one before and the way it was going
    a = [(int(round(p[0] / q)), int(round(p[1] / q))) for p in P]; return a
def rw(n, v): return C.rw(int(n), int(v))
TO, TS = 28, 128
def houses(B):
    T = {}
    for b in B:
        if b['rf'] == 5 and not b['q']: b['q'] = 3                    # what has a dome and no name for its use is a tomb, a chapel, a hall of state: not flats
        s = b['s']; a = (s[3] if s[0] == 'r' else s[1]); A = int(round(a % (math.pi / 2) / (math.pi / 2) * 64)) % 64; t = A / 64 * math.pi / 2; ca, sa = math.cos(t), math.sin(t)
        if s[0] == 'r':
            l, w = s[4], s[5]; k = int(math.floor((a + math.pi / 128) / (math.pi / 2))) % 2; u, v = (l, w) if k == 0 else (w, l); q = (0, max(2, round(u * 2)), max(2, round(v * 2))); x, z = s[1], s[2]
        else:
            p = s[2]; U = (p[:, 0] * ca + p[:, 1] * sa) * 2; V = (-p[:, 0] * sa + p[:, 1] * ca) * 2; x, z = p[0]; u0, v0 = U[0], V[0]; cu = cv = 0; E = []; n = len(p)
            for i in range(1, n):
                du, dv = U[i] - u0 - cu, V[i] - v0 - cv; big = max(abs(du), abs(dv)); ty = 0 if abs(dv) < max(1.1, .06 * big) and abs(du) > abs(dv) else 1 if abs(du) < max(1.1, .06 * big) else 2; du, dv = int(round(du)) if ty != 1 else 0, int(round(dv)) if ty != 0 else 0
                if not du and not dv: continue
                if E and ty < 2 and E[-1][0] == ty and (E[-1][1] + E[-1][2] > 0) == (du + dv > 0): E[-1] = (ty, E[-1][1] + du, E[-1][2] + dv)
                else: E.append((ty, du, dv))
                cu += du; cv += dv
            if len(E) < 2: continue
            q = (1, E)
        X, Z = int(round(x * 2)) + TO * TS * 2, int(round(z * 2)) + TO * TS * 2; tx, tz = X // (TS * 2), Z // (TS * 2)
        if 0 <= tx < 56 and 0 <= tz < 56: T.setdefault((tz, tx), []).append((Z % (TS * 2), X % (TS * 2), A, q, b))
    un(19, 0, 1 if T else 0)
    if not T: return 0
    pa = ph = pu = pt = 0; pk = 0; n0 = 0; N_ = 0; pn = 0; prf = 0; pm = 0; pc = 0; pq = 0
    for tz in range(56):
        for tx in range(56):
            L = sorted(T.get((tz, tx), []), key=lambda t: t[0]); un(20, min(15, n0.bit_length()), len(L)); n0 = len(L); z = 0
            for i, (Z, X, A, q, b) in enumerate(L):
                un(21, min(15, len(L) - i), Z - z); z = Z; rw(8, X); un(23, pk, q[0]); pk = q[0]; d = (A - pa + 32) % 64 - 32; sn(22, pt, d); pt = 0 if d == 0 else 1; pa = A
                if q[0] == 0: un(24, min(15, pu.bit_length()), q[1]); un(25, min(31, q[1] // 4), q[2]); pu = q[1]
                else:
                    E = q[1]; un(26, 0, len(E) - 2); y = 0
                    for ty, du, dv in E: un(27, y, ty); y = (y * 3 + ty + 1) % 81; sn(28, ty, du if ty != 1 else dv); ty == 2 and sn(31, 0, dv)
                h = max(1, int(round(b['h'] - b['m']))); sn(33, min(15, ph // 3), h - ph); ph = h; m = int(round(b['m'] * 2)); un(34, pm > 0, m); pm = m; rf = b['rf']; un(36, prf, rf); prf = rf
                if rf > 1: un(37, rf, int(round(b['rh'] * 2)))
                for c_ in (b['c'], b['rc']): f_ = 0 if not c_ else 1 if c_ == pc else 2; un(38, 0, f_); (f_ == 2) and rw(12, c_ - 1); pc = c_ or pc
                qq = b.get('q', 0); un(39, pq * 2 + (b['m'] > 0), qq); pq = qq; N_ += 1
    return N_
def ways(R, q):
    N_ = sorted({r['n'] for r in R if r['n']}); un(40, 0, len(N_)); [word(2, n) for n in N_]; I = {n: i + 1 for i, n in enumerate(N_)}; I[''] = 0; x = z = 0; pb = 0; G = {}
    for r in R:
        p = np.round(np.asarray(r['p']) / q).astype(int); k = np.r_[True, (np.diff(p, axis=0) != 0).any(1)]; p = p[k]
        if len(p) > 1: G.setdefault((r['k'], r['b']), []).append((p, I[r['n']]))
    K = sorted(G); un(41, 0, len(K))
    for k, b in K:
        L = G[k, b]; un(42, 0, k); un(43, 0, b); un(44, 0, len(L)); C_ = {}
        for i, (p, n) in enumerate(L):
            for e, c in ((0, p[0]), (1, p[-1])): C_.setdefault((c[0] >> 7, c[1] >> 7), []).append((i, e, c[0], c[1]))
        done = np.zeros(len(L), bool); pn = 0
        for _ in range(len(L)):
            best = None
            for rr in range(0, 400):
                cx, cz = x >> 7, z >> 7
                for u in range(-rr, rr + 1):
                    for v in ((-rr, rr) if abs(u) < rr else range(-rr, rr + 1)):
                        for c in C_.get((cx + u, cz + v), ()):
                            if not done[c[0]]: d = abs(c[2] - x) + abs(c[3] - z); best = (d, c) if best is None or d < best[0] else best
                if best and best[0] <= (rr) * 128: break
                if rr > 60 and best is None: c = next(c for c in range(len(L)) if not done[c]); best = (0, (c, 0)); break
                if best and rr > 2: break
            i, e = best[1][:2]; done[i] = True; p, n = L[i]; p = p[::-1] if e else p; un(45, min(12, k), len(p) - 2)
            if k < 6: un(46, 0, 0 if n == pn else n + 1); pn = n
            dx, dz = int(p[0][0]) - x, int(p[0][1]) - z; j = 0 if dx == 0 and dz == 0 else 1; un(47, min(12, k), j)
            if j: sn(48, 0, dx); sn(48, 1, dz)
            x, z = map(int, p[0]); a = c = 0
            for t in p[1:]: dx, dz = int(t[0]) - x, int(t[1]) - z; sn(49, min(7, abs(a).bit_length()) * 4 + (a > 0) + 2 * (a < 0), dx); sn(50, min(7, abs(c).bit_length()) * 4 + (c > 0) + 2 * (c < 0) + 32 * min(7, abs(dx).bit_length()), dz); x, z, a, c = int(t[0]), int(t[1]), dx, dz
def labels(L, q):
    L = sorted(L, key=lambda v: (v[1], v[2])); un(52, 0, len(L)); pk = 0
    for n, k, x, z, h, w in L: un(53, pk, k - pk); pk = k; word(3, n); sn(54, 0, round(x / q / 4)); sn(54, 1, round(z / q / 4)); (k in (0, 8)) and un(55, k, max(0, round(h)))
def podium(p, B):           # what lies under the shells of Sydney's opera: a platform clad in pink granite, no flats
    if p.k != 'sydney': return
    kx = 111320 * math.cos(math.radians(p.ca)); x, z = (151.2153 - p.co) * kx, (p.ca + 33.8568) * 111132
    for b in B:
        if math.hypot(b['x'] - x, b['z'] - z) < 118: b['q'] = 2; b['c'] = b['rc'] = (12 << 8 | 10 << 4 | 9) + 1; b['h'] = min(b['h'], 13.5); b['rf'] = 1
class Pk:
    def __init__(s, p):
        s.p = p; s.H = np.load(f'../pl/h/{p.k}.npy'); s.r = pickle.load(open(f'../pl/r/{p.k}.pkl', 'rb'))
    def heights(s):
        H = s.H.copy(); w = s.r['w']; wet = w > .5
        # the bed of the sea is not kept: level with the water, a little below it
        if s.r['sea']: H = np.where(wet & (H < 1.5), np.maximum(H, -1), H)
        if s.p.grp == 'c':                     # among houses the survey's ground is bumpy where they were taken away: smoothed, but not its cliffs
            for k, q in enumerate((2.0, 1.3, .8)):
                S = cv2.GaussianBlur(H[k], (0, 0), q, borderType=cv2.BORDER_REPLICATE); g = np.hypot(*np.gradient(S)) / (s.p.c * 2 ** k); a = np.clip((.30 - g) / .15, 0, 1); a = cv2.GaussianBlur(a.astype('f4'), (0, 0), 1.5); H[k] = H[k] + (S - H[k]) * a
        B = nest(agree(H), OWN.get(s.p.k) or STEP[int(s.p.c)], QG, QM); return B
    def rest(s):
        r, p = s.r, s.p; C.calm(); un(1, 0, r['sea']); W0 = r['w'] > .5
        for k in range(LV): L, n = nd.label(W0[k]); W0[k] &= np.bincount(L.ravel(), minlength=n + 1)[L] >= (8 if k == 0 else 12)
        W = kinds(W0, 1, 1); s.water(W)
        K = kinds(r['k'], 4, 2); T = nest(agree(soft(r['t'])), .25, 1.0, 0, 4); TH = nest(agree(fill(r['th'], r['t'])), 6, 1.0, 0, 4); a = C.at(); s.b_cov = a
        # streams: which kind, its name, its places [x, z, level, width]
        S = r['streams']; un(2, 0, len(S)); q = p.c / 8 * 4
        for l in S:
            P = l['p']; un(3, 0, l['k']); word(1, l['n']); un(4, l['k'], len(P)); x, z = int(round(P[0][0] / q)), int(round(P[0][1] / q)); h, w = int(round(P[0][2] * 2)), int(round(P[0][3])); sn(5, 0, x); sn(5, 1, z); sn(6, 0, h); un(7, l['k'], w); dx = dz = 0
            for a_ in P[1:]:
                X, Z = int(round(a_[0] / q)), int(round(a_[1] / q)); ex, ez = X - x, Z - z; sn(8, min(15, abs(dx)) * 4 + (dx > 0) * 2, ex); sn(9, min(15, abs(dz)) * 4 + (dz > 0) * 2 + 64, ez); L, V = int(round(a_[2] * 2)), int(round(a_[3])); L = min(L, h); un(10, l['k'] * 8 + min(7, int(abs(ex) + abs(ez)) // 8), h - L); sn(11, l['k'], V - w); x, z, h, w, dx, dz = X, Z, L, V, ex, ez
        s.b_str = C.at() - a; a = C.at(); V = f'../pl/v/{p.k}.pkl'; v = pickle.load(open(V, 'rb')) if os.path.exists(V) else dict(b=[], r=[], n=[]); podium(s.p, v['b']); s.nb = houses(v['b']); s.b_h = C.at() - a; a = C.at(); ways(v['r'], p.c / 8); s.b_w = C.at() - a; a = C.at(); labels(v['n'], p.c / 8); s.b_n = C.at() - a; return W, K, T, TH
    def water(s, W):         # every piece of water, in the order in which it is met: the sea, one level, or running down
        s.lev = []
        for k in range(LV):
            L, n = nd.label(W[k])
            if not n: continue
            fi = np.full(n + 1, 1 << 30); idx = np.nonzero(L.ravel())[0]; lb = L.ravel()[idx]; np.minimum.at(fi, lb, idx)
            for q in np.argsort(fi[1:], kind='stable') + 1:
                m = L == q; h = s.H[k][m]; g = np.sort(s.dH[k][m]); ref = float(g[min(len(g) - 1, int(len(g) * .45))]); a, b, l = np.percentile(h, [8, 92, 40])
                if s.r['sea'] and l < 1.6 and ref < 40: un(12, k, 1); continue
                if b - a > 2.6 + .02 * s.p.c * 2 ** k and m.sum() > 60: un(12, k, 2); continue
                un(12, k, 0); sn(13, k, round((l - ref) * 4)); s.lev.append((k, int(m.sum()), round(float(l), 1)))
    def blob(s, first=False):
        (C.fresh() if first else C.back(2)); C.wt(ptr(BUF)); s.dH = s.heights(); h = end().tobytes()
        if first: C.keep(2)
        (C.fresh() if first else C.back(3)); C.wt(ptr(BUF)); s.dR = s.rest(); o = end().tobytes()
        if first: C.keep(3)
        s.n = (len(h), s.b_cov, s.b_str, len(o)); return len(h).to_bytes(3, 'little') + h + o
if __name__ == '__main__':
    only = sys.argv[1:]; tot = 0; t = time.time(); Q = sorted(PL, key=lambda p: p.k != 'yosemite')
    for i, p in enumerate(Q):
        if i and only and p.k not in only or not os.path.exists(f'../pl/r/{p.k}.pkl'): continue
        s = Pk(p); b = s.blob(i == 0); open(OUT + p.k + '.bin', 'wb').write(b); tot += len(b); e = [(s.dH[k] - s.H[k]).std().round(1) for k in range(4)]; print(p.k, len(b), 'heights', s.n[0], 'cover', s.n[1], 'streams', s.n[2], 'houses', s.nb, s.b_h, 'ways', s.b_w, 'names', s.b_n, 'rmse', *e, flush=True)
    print('all', tot, round(time.time() - t), 's')
