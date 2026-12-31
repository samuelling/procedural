import sys, time; from pk import *
L = {l: lev(l) for l in range(4)}; LL = np.memmap(RAW + 'h3_ll.f4', 'f4', 'r', shape=(1350, 2700)); hm = np.memmap(RAW + 'h30.f4', 'f4', 'r', shape=(H, W))
T = {'alps': (18, 4), 'himal': (26, 6), 'dutch': (18, 3), 'appal': (9, 5), 'amazon': (11, 9), 'sahara': (19, 6), 'andes': (11, 12), 'canada': (8, 3), 'rockies': (6, 4), 'siberia': (28, 2)}   # column, row of 10 degree pieces
def run(q0, g, mask, pd, show=0, names=T, primer='alps'):
    tot = {}; C.fresh(); first = 1; E = []
    for nm in [primer] + [n for n in names if n != primer]:
        i, j = T[nm]; mi, mj = i // 3 * 225, j // 3 * 225; begin('fresh' if first else 'back'); R = {}; 
        for l, (n, x0, y0) in {3: (225, mi, mj), 2: (450, mi * 2, mj * 2)}.items():
            R[l] = [np.array(b[y0:y0 + n, x0:x0 + n]) for b in L[l]]; bands(R[l], R.get(l + 1), 0, 0, None, q0 * g ** l, mask, pd if l < 3 else 0, l)
        a = len(end()); 
        if first: C.keep()
        begin(); C.back(); sx, sy = i % 3 * 150, j % 3 * 150
        P = [r[sy:sy + 150, sx:sx + 150].copy() for r in R[2]]
        for l, n in ((1, 300), (0, 600)):
            R[l] = [np.array(b[j * n:j * n + n, i * n:i * n + n]) for b in L[l]]; bands(R[l], P, 0, 0, None, q0 * g ** l, mask, pd, l); P = R[l]
            if l == 1: b1 = C.at()
        b = len(end()); tot[nm] = (a, b1, b - b1)
        if first: C.keep(); first = 0
        # put it together again inside the 10 degree piece: from the 2' picture as it is, to see what the two finest levels lose
        o2 = hm[j * 1200:j * 1200 + 1200, i * 1200:i * 1200 + 1200]
        from pyr import sq
        A = sq(np.array(hm[max(0, j * 1200):j * 1200 + 1200, i * 1200:i * 1200 + 1200])); hh = A.copy(); X = {}
        for l in (0, 1): 
            n = hh.shape[0]; ll = np.empty((n // 2, n // 2), 'f4'); bb = [np.empty((n // 2, n // 2), 'f4') for _ in range(3)]; C.split(ptr(hh.copy()), ctypes.c_long(n), ctypes.c_long(n), 0, ptr(ll), *[ptr(b) for b in bb]); hh = ll
        r = join(join(hh, [x for x in R[1]], q0 * g), R[0], q0); e = un(r) - un(A); m = A > 1; gx = np.gradient(un(A), 926)[0]; sl = np.sqrt((gx ** 2)[m].mean()); ge = np.gradient(e, 926)[0]; E.append((nm, e[m][::1].std() if m.any() else 0, sl, np.sqrt((ge ** 2)[m].mean())))
        if show: print(nm.ljust(8), 'mid', a, 'fine', b1, b - b1, 'rmse %.1f m, slope %.4f of %.4f' % (E[-1][1], E[-1][3], sl))
    return sum(sum(v[1:]) for v in tot.values()), sum(v[0] for v in tot.values())
if __name__ == '__main__':
    t = time.time(); print(run(*map(float, sys.argv[1:5]), show=1), round(time.time() - t, 1), 's')
