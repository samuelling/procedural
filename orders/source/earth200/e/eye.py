# the photographer: from the measured heights, waters and trees it looks for the spot near by from which the most is to be seen. best(p, H, r) -> latitude, longitude, yaw, pitch, how far the view is kept clear, what it found
import sys, math, numpy as np; sys.path.insert(0, '/home/claude/w200/pl'); from common import *; from prep_pl import at; import cv2
KRV = 1 / (2 * 6371008 * 1.15)
def layer(A, p, x, z, c):      # nested squares of any kind, the nearest cell
    n = A.shape[1]; o = np.zeros(x.shape, 'f4')
    for k in range(LV - 1, -1, -1): u = np.floor(x / (c * 2 ** k) + n / 2 + .5).astype(int); v = np.floor(z / (c * 2 ** k) + n / 2 + .5).astype(int); m = (u >= 0) & (v >= 0) & (u < n) & (v < n); o[m] = A[k][v[m], u[m]]
    return o
def wet(p, r):                  # what is water, the streams that are wide enough with it
    W = (r['w'] > .5).astype('f4').copy()
    for l in r['streams']:
        P = np.array([q[:2] for q in l['p']], 'f8'); w = np.array([q[3] for q in l['p']]); 
        if w.max() < 7: continue
        for k in range(LV): cv2.polylines(W[k], [np.round((P / (p.c * 2 ** k) + N / 2) * 16).astype('i4')[:, None]], False, 1., max(1, int(round(np.median(w) / (p.c * 2 ** k)))), cv2.LINE_8, 4)
    return W
def best(p, H, r, R=160, clear=70, water=True, near=None, HS=None):
    W_ = wet(p, r); kx = KX * math.cos(math.radians(p.ca)); x0, z0 = (p.lo - p.co) * kx, (p.ca - p.la) * KY; tx, tz = (p.to - p.co) * kx, (p.ca - p.ta) * KY; g = np.arange(-R, R + 1, max(8., R / 26)); X, Z = np.meshgrid(g, g); m = np.hypot(X, Z) <= R; X, Z = X[m] + x0, Z[m] + z0
    hh = lambda x, z: at(H, p, x.ravel(), z.ravel()).reshape(x.shape).astype('f4'); h = hh(X, Z); sl = np.hypot(hh(X + 8, Z) - hh(X - 8, Z), hh(X, Z + 8) - hh(X, Z - 8)) / 16; w = layer(W_, p, X, Z, p.c); ok = (w < .35) & (sl < .5) & np.isfinite(h)
    if HS is not None:
        from cityeye import look
        for dx in (-16, 0, 16):
            for dz in (-16, 0, 16): ok &= look(HS, X + dx, Z + dz) <= 0
   
    if not ok.any(): return None
    X, Z, h, sl = X[ok], Z[ok], h[ok], sl[ok]; yaw = np.arctan2(tx - X, -(tz - Z)); eye = h + 1.62 + p.up; A = np.radians(np.linspace(-29, 29, 17)); D = np.r_[4, 7, 10, 14, 19, 26, 35, 47, 62, 80, 100, 125, 155, 190, 230, 280, 340, 410, 500, np.geomspace(600, 15500 * p.c / 8, 44)]
    a = yaw[:, None, None] + A[None, :, None]; xx = X[:, None, None] + np.sin(a) * D; zz = Z[:, None, None] - np.cos(a) * D; hs = np.nan_to_num(hh(xx, zz), nan=-1e4) - D * D * KRV; ws = layer(W_, p, xx, zz, p.c) > .5; t = layer(r['t'], p, xx, zz, p.c * 2); th = layer(r['th'], p, xx, zz, p.c * 2); tops = hs + np.where((t > .33) & (D > clear), th * .85, 0)
    if HS is not None: from cityeye import look; tops = np.maximum(tops, hs + look(HS, xx, zz))
   
    ga = np.arctan2(hs - eye[:, None, None], D); ta = np.arctan2(tops - eye[:, None, None], D); mx = np.maximum.accumulate(ta, 2); prev = np.concatenate([np.full(mx.shape[:2] + (1,), -1.2), mx[:, :, :-1]], 2); vis = ga > prev; ext = np.clip(np.minimum(ga, 1) - prev, 0, .5)
    wat = (ext * (ws & (D > 6))).sum(2).mean(1); vista = (ext * (D > 250)).sum(2).mean(1); far = D > 800; nearmax = np.where(far, -1, ta).max(2); fm = np.where(far, ga, -1).max(2); mt = np.clip(fm - np.maximum(nearmax, 0), 0, .6); mou = mt.mean(1) + .5 * mt[:, 6:11].mean(1); hid = np.clip(nearmax, 0, .8)[:, 4:13].mean(1)
    fw = np.where((ws[:, 5:12] & (D < 420)).any(2), D[np.argmax(ws[:, 5:12], 2)], 1e3); dw = np.median(fw, 1); sh = np.exp(-(np.log(dw / 8) / .8) ** 2); tr = layer(r['t'], p, X, Z, p.c * 2); dist = np.hypot(X - x0, Z - z0) / R
    s = 7 * mou + 3 * np.clip(vista / .35, 0, 1) - 2.2 * hid - .8 * sl - .35 * dist + (3.2 * np.clip(wat / .13, 0, 1) + 1.1 * sh if water else 0) + .35 * np.exp(-((tr - .35) / .25) ** 2)
    # what the place is named after must not stand behind something nearer
    Dt = np.hypot(tx - X, tz - Z); rt = max(60., .02 * float(Dt.mean())); qx, qz = np.meshgrid(np.linspace(-rt, rt, 9), np.linspace(-rt, rt, 9)); ht = float(np.nanmax(hh(tx + qx, tz + qz))) if float(Dt.mean()) > 250 else np.nan; see = np.zeros(len(X))
    if ht == ht: et = np.arctan2(ht - Dt * Dt * KRV - eye, Dt); mb = np.where(D[None, :] < .92 * Dt[:, None], ta[:, 8, :], -9).max(1); see = np.clip((et - mb) / .035, -1, 1); s = s + (5. if p.grp in 'mvrfi' else 1.2) * see
    i = int(np.argmax(s)); top = np.maximum(np.where(far, ga, -1).max(2), nearmax)[i, 5:12].max(); j = int(np.argmin(np.hypot(X - x0, Z - z0)))
    return dict(la=round(p.ca - Z[i] / KY, 6), lo=round(p.co + X[i] / kx, 6), yaw=float(yaw[i]) % (2 * math.pi), top=float(top), water=round(float(wat[i]), 3), shore=float(dw[i]), mou=round(float(mou[i]), 3), hid=round(float(hid[i]), 3), moved=round(float(np.hypot(X[i] - x0, Z[i] - z0))), see=round(float(see[i]), 2), s=round(float(s[i]), 2), was=round(float(s[j]), 2), h=float(h[i]))
def shot(p, H, r, A=None):      # wider and wider, till there is something to stand on and, where a lake lies near, till one stands at it; farther off it must be the better by something
    free = p.up <= 2 and p.grp in 'wmsovir'; B = []
    if not free:
        for R in (40, 80, 200):
            b = best(p, H, r, R, 40, p.grp in 'fs', None, A)
            if b: return b
        return None
    for k, R in enumerate((160, 420, 900, 1700)):
        b = best(p, H, r, R, 70, True, None, A)
        if b: b['q'] = b['s'] - .45 * k; B.append(b)
    return max(B, key=lambda b: b['q']) if B else None
if __name__ == '__main__':
    import pickle
    for p in PL:
        if len(sys.argv) > 1 and p.k not in sys.argv[1:]: continue
        H = np.load(f'/home/claude/w200/pl/h/{p.k}.npy'); r = pickle.load(open(f'/home/claude/w200/pl/r/{p.k}.pkl', 'rb')); b = shot(p, H, r); print(p.k, p.grp, b)
