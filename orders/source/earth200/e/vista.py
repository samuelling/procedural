# where a place has its widest view: from every spot of the finest square, in every direction. python3 vista.py key [how steep it may be underfoot]
import sys, math, pickle, json, numpy as np; sys.path.insert(0, '/home/claude/w200/pl'); from common import *; from prep_pl import at
KRV = 1 / (2 * 6371008 * 1.15)
def vista(p, H, T=None, step=5, sl_=.45, half=.8, drop=1.):
    n = np.arange(24, 488, step); J, I = np.meshgrid(n, n); X = (J.ravel() - 255.5) * p.c; Z = (I.ravel() - 255.5) * p.c; h = H[0][I.ravel(), J.ravel()]; g = np.hypot(*np.gradient(H[0])) / p.c; ok = g[I.ravel(), J.ravel()] < sl_
    if T is not None: ok &= T[0][I.ravel() // 2, J.ravel() // 2] < .3
    X, Z, h = X[ok], Z[ok], h[ok]; eye = h + 2.5; D = np.r_[12, 20, 32, 48, 70, 100, 140, 190, 260, 350, 480, 650, 900, np.geomspace(1200, 14000 * p.c / 8, 22)]; A = np.arange(0, 2 * math.pi, math.pi / 18); S = np.zeros((len(X), len(A)), 'f4'); R_ = S.copy(); N_ = S.copy()
    for a, an in enumerate(A):
        x = X[:, None] + math.sin(an) * D; z = Z[:, None] - math.cos(an) * D; q = at(H, p, x.ravel(), z.ravel()).reshape(x.shape); q = np.nan_to_num(q, nan=-1e4) - D * D * KRV; e = np.arctan2(q - eye[:, None], D); m = np.maximum.accumulate(e, 1); pr = np.concatenate([np.full((len(X), 1), -1.3), m[:, :-1]], 1); ex = np.clip(e - np.maximum(pr, -.7), 0, .5); S[:, a] = (ex * (D > 1000)).sum(1); R_[:, a] = np.clip(m[:, -1], -.02, .4); N_[:, a] = np.clip(m[:, D < 400].max(1), -.3, .5)
    k = np.ones(5) / 5; roll = lambda M: sum(np.roll(M, i, 1) for i in range(-2, 3)) / 5; V = roll(S) * drop + 1.2 * roll(R_) + .5 * roll(np.abs(R_ - roll(R_))) - 1.6 * roll(np.clip(N_ + .02, 0, 1)); i = np.unravel_index(V.argmax(), V.shape); o = []
    for t in np.argsort(-V.ravel())[:4000]:
        a, b = divmod(int(t), V.shape[1])
        if all(math.hypot(X[a] - X[c], Z[a] - Z[c]) > 400 for c, _ in o): o.append((a, b))
        if len(o) > 4: break
    kx = KX * math.cos(math.radians(p.ca)); return [dict(la=round(p.ca - Z[a] / KY, 5), lo=round(p.co + X[a] / kx, 5), yaw=round(float(A[b]), 2), h=round(float(h[a])), v=round(float(V[a, b]), 3), top=round(float(roll(R_)[a, b]), 2)) for a, b in o]
if __name__ == '__main__':
    p = [p for p in PL if p.k == sys.argv[1]][0]; r = pickle.load(open(f'/home/claude/w200/pl/r/{p.k}.pkl', 'rb'))
    for q in vista(p, np.load(f'/home/claude/w200/pl/h/{p.k}.npy'), r['t']): print(q)
