# single leaves, scanned (ambientCG, CC0): cut out, stood on their stalks, four of a kind in a row. m/leaves1.webp: rows of 4 x 256 points; colour as a share of the kind's mean, and its outline
import cv2, numpy as np, glob, json
K = [('oak', 16, 'd'), ('redoak', 30, 'a'), ('maple', 10, 'd'), ('beech', 24, 'd'), ('birch', 1, 'd'), ('hazel', 14, 'd'), ('lime', 23, 'l'), ('willow', 13, 'd'), ('laurel', 22, 'd'), ('broad', 18, 'd'), ('elm', 11, 'd'), ('ivy', 29, 'l')]
S = 256; Q = []
for n, i, d in K:
    D = f'/tmp/ls/L{i:02d}/'; c = cv2.imread(glob.glob(D + '*_Color.jpg')[0]); o = cv2.imread(glob.glob(D + '*_Opacity.jpg')[0], 0)
    c = c.astype('f4') / 255; m, L, st, _ = cv2.connectedComponentsWithStats((o > 110).astype('u1')); P = []
    for j in sorted(range(1, m), key=lambda j: -st[j, 4]):
        x, y, w, h, a = st[j]
        if a < .25 * max(st[1:, 4]): continue
        e = 3; y0, y1, x0, x1 = max(0, y - e), y + h + e, max(0, x - e), x + w + e; mk = (cv2.dilate((L[y0:y1, x0:x1] == j).astype('u1'), np.ones((5, 5))) > 0); A = np.dstack([c[y0:y1, x0:x1], o[y0:y1, x0:x1] / 255. * mk]).astype('f4')
        dd = d
        if d == 'a': q = max(3, w // 12); dd = 'l' if A[:, :q, 3].sum() < A[:, -q:, 3].sum() else 'r'
        if dd == 'l': A = cv2.rotate(A, cv2.ROTATE_90_COUNTERCLOCKWISE)
        if dd == 'r': A = cv2.rotate(A, cv2.ROTATE_90_CLOCKWISE)
        al = A[..., 3] > .5; H = A.shape[0]
        # the long stalks shorter: what lies below the blade's foot is cut to a tenth
        wd = al.sum(1); b = np.nonzero(wd > .22 * wd.max())[0][-1]; cut = min(H, b + int(.12 * b)); A = A[:cut]; H = cut; al = A[..., 3] > .5; xs = np.nonzero(al[max(0, b - 4):b + 1].any(0))[0]; cx = xs.mean() if len(xs) else A.shape[1] / 2
        half = H / 2; W = A.shape[1]; pad = int(half + 2); B = np.zeros((H, W + 2 * pad, 4), 'f4'); B[:, pad:pad + W] = A; cx += pad; B = B[:, int(cx - half):int(cx - half) + H]
        g = B[..., 3:]; k = cv2.GaussianBlur(B[..., :3] * g, (0, 0), 4) / (cv2.GaussianBlur(g, (0, 0), 4)[..., None] + 1e-3); B[..., :3] = np.where(g > .6, B[..., :3], k)
        P.append(cv2.resize(B, (S, S), interpolation=cv2.INTER_AREA)); 
        if len(P) == 4: break
    while len(P) < 4: P.append(P[len(P) % max(1, len(P))][:, ::-1])
    R = np.hstack(P); lin = R[..., :3] ** 2.2; a = R[..., 3:]; mean = (lin * a).sum((0, 1)) / a.sum(); R[..., :3] = np.sqrt(np.clip(lin / mean * .25, 0, 1)); Q.append(R)      # half grey is the mean
O = np.vstack(Q); O = (np.clip(O, 0, 1) * 255 + .5).astype('u1'); cv2.imwrite('m/leaves1.webp', O, [cv2.IMWRITE_WEBP_QUALITY, 84]); import os; print(O.shape, os.path.getsize('m/leaves1.webp')); json.dump([k[0] for k in K], open('data/leaves1.json', 'w'))
b = O[..., :3] * (O[..., 3:] / 255.) + 60 * (1 - O[..., 3:] / 255.); cv2.imwrite('/tmp/l1.jpg', np.hstack([b[:1536], b[1536:]]))
# whole sprays: spruce, pine, fern (Poly Haven, CC0), cypress and box (ambientCG, CC0). m/leaves2.webp: 4 x 2 of 512 points, each stood on its stalk, its length the cell's height
import subprocess, os
def cur(u): return subprocess.run(['curl', '-sfL', '--retry', '3', u], capture_output=True).stdout
def ph(n, a, b):
    r = []
    for w, k in (('c', a), ('a', b)):
        F = f'mraw/tw/{n}_{w}2'
        if not os.path.exists(F): f = json.loads(cur('https://api.polyhaven.com/files/' + n))[k]['2k']; f = f.get('png') or f.get('jpg'); open(F, 'wb').write(cur(f['url']))
        r.append(cv2.imread(F, 1 if w == 'c' else 0))
    return np.dstack([r[0].astype('f4') / 255, r[1].astype('f4') / 255])
def acg(i): D = f'/tmp/ls/L{i:02d}/'; return np.dstack([cv2.imread(glob.glob(D + '*_Color.jpg')[0]).astype('f4') / 255, cv2.imread(glob.glob(D + '*_Opacity.jpg')[0], 0).astype('f4') / 255])
fir, pine, fern = ph('fir_sapling_medium', 'twigs_diff', 'twigs_alpha'), ph('pine_sapling_medium', 'twig_diff', 'twig_alpha'), ph('fern_02', 'Diffuse', 'Alpha')
def comp(A, x, y):      # the piece under this point (in 440ths)
    s = A.shape[0] / 440; o = (A[..., 3] > .35).astype('u1'); o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((5, 5))); m, L, st, _ = cv2.connectedComponentsWithStats(o); X, Y = int(x * s), int(y * s); w = L[max(0, Y - 25):Y + 25, max(0, X - 25):X + 25]; j = np.bincount(w[w > 0]).argmax(); a, b, c, d, _ = st[j]; B = A[b:b + d, a:a + c].copy(); B[..., 3] *= cv2.dilate((L[b:b + d, a:a + c] == j).astype('u1'), np.ones((3, 3))); return B
Z = [comp(fir, 212, 270), comp(fir, 357, 110), comp(pine, 58, 90), comp(fern, 70, 300), comp(fern, 172, 200), None, None, None]
L19 = acg(19); q = [cv2.rotate(L19[a:b], cv2.ROTATE_90_CLOCKWISE) for a, b in ((340, 640), (640, 1024))]; Z[5], Z[6] = q
c = acg(2); Z[7] = c[30:480, 380:640]
R = []; T = []
for i, B in enumerate(Z):
    al = B[..., 3] > .4; ys, xs = np.nonzero(al.any(1))[0], np.nonzero(al.any(0))[0]; B = B[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; 
    if i in (5, 6) and (B[:40, :, 3].sum() > B[-40:, :, 3].sum()) is False: pass
    H, W = B.shape[:2]; al = B[..., 3] > .4; f = np.nonzero(al[int(H * .95):].any(0))[0]; cx = f.mean() if len(f) else W / 2; half = H / 2; pad = int(H); E = np.zeros((H, W + 2 * pad, 4), 'f4'); E[:, pad:pad + W] = B; E = E[:, int(cx + pad - half):int(cx + pad - half) + H]
    g = E[..., 3:]; k = E[..., :3] * g; w = g.copy()
    for s in (2, 6, 20): k = k + cv2.GaussianBlur(E[..., :3] * g, (0, 0), s) * (.05 / s); w = w + cv2.GaussianBlur(g[..., 0], (0, 0), s)[..., None] * (.05 / s)
    E[..., :3] = np.where(g > .7, E[..., :3], k / (w + 1e-5)); E = cv2.resize(E, (512, 512), interpolation=cv2.INTER_AREA); lin = E[..., :3] ** 2.2; mean = (lin * E[..., 3:]).sum((0, 1)) / E[..., 3].sum(); E[..., :3] = np.sqrt(np.clip(lin / mean * .25, 0, 1)); R.append(E); xs = np.nonzero((E[..., 3] > .4).any(0))[0]; T.append(round(2 * max(256 - xs[0], xs[-1] - 256) / 512, 2))
O = np.vstack([np.hstack(R[:4]), np.hstack(R[4:])]); O = (np.clip(O, 0, 1) * 255 + .5).astype('u1'); cv2.imwrite('m/leaves2.webp', O, [cv2.IMWRITE_WEBP_QUALITY, 84]); print(os.path.getsize('m/leaves2.webp'), 'widths', T)
b = O[..., :3] * (O[..., 3:] / 255.) + 60 * (1 - O[..., 3:] / 255.); cv2.imwrite('/tmp/l2.jpg', cv2.resize(b, None, fx=.75, fy=.75))
