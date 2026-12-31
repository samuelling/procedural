# Lençóis Maranhenses: the radar flew over it when the ponds between the dunes were dry, or saw only their waves; the maps of water know hardly one of them.
# Rain gathers where the ground is hollow: every hollow is filled to a hand below the lowest place of its rim. python3 ponds.py
import numpy as np, pickle, heapq, cv2, shutil, os
A, B, R = '/home/claude/w200/pl/h0/', '/home/claude/w200/pl/h/', '/home/claude/w200/pl/r/'; k = 'lencois'
if not os.path.exists(A + k + '.npy'): shutil.copy(B + k + '.npy', A + k + '.npy'); shutil.copy(R + k + '.pkl', A + k + '.pkl')
def fill(h):
    n = h.shape[0]; F = np.full((n, n), np.inf); q = []
    for i in range(n):
        for a, b in ((0, i), (n - 1, i), (i, 0), (i, n - 1)):
            if F[a, b] == np.inf: F[a, b] = h[a, b]; heapq.heappush(q, (h[a, b], a, b))
    while q:
        v, a, b = heapq.heappop(q)
        for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            x, y = a + da, b + db
            if 0 <= x < n and 0 <= y < n and F[x, y] == np.inf: F[x, y] = max(v, h[x, y]); heapq.heappush(q, (F[x, y], x, y))
    return F
H = np.load(A + k + '.npy'); r = pickle.load(open(A + k + '.pkl', 'rb')); r['w'] = r['w'].copy()
for l in range(4):
    h = cv2.GaussianBlur(H[l], (0, 0), 1.); F = fill(h.astype('f8')); d = F - h; m = (d > .5) & (r['w'][l] < .5); m = cv2.GaussianBlur(m.astype('f4'), (0, 0), 2.2) > .5; q, L, st, _ = cv2.connectedComponentsWithStats(m.astype('u1'), connectivity=4); m = (st[:, 4] >= (90, 80, 110, 160)[l])[L] & (L > 0)          # (the small ones are left out: each costs about ten bytes)
    if l == 3: m &= H[l] > 1.5
    H[l][m] = (np.maximum(F, h) - .3)[m]; r['w'][l][m] = 1; print(l, 'ponds', cv2.connectedComponents(m.astype('u1'))[0], 'share', m.mean().round(3))
np.save(B + k + '.npy', H); pickle.dump(r, open(R + k + '.pkl', 'wb'))
