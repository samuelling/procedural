# what the survey adds to the coarser heights already there, from Mapterhorn's tiles (the best open survey of every country, bare ground): x/<k>_r.webp over the finest square at a quarter of its cell (where the country's survey is that fine),
# x/<k>_w.webp over the whole 512 widest cells at an eighth of theirs. 2,048 points each, a grey stands for metres: sign(v) v^2 times the reach in x/fine.json
import sys, os, json, time, math; A_ = sys.argv[1:]; sys.argv = ['x', 'none']; os.makedirs('/home/claude/w200/pl2', exist_ok=True); os.chdir('/home/claude/w200/pl2'); sys.path[:0] = ['/home/claude/w200/pl']
src = open('/home/claude/w200/pl/heights.py').read().split('only = sys.argv')[0]; exec(src); only = []
X = '/home/claude/w200/x/'; J = X + 'fine2.json'; F = json.load(open(J)) if os.path.exists(J) else {}; M = 2048
def spline(H, q):            # 512 cells through a quadratic B-spline at places q (cells from the middle), as the shader does; q rows and columns alike
    y = q + 256; i = np.floor(y + .5).astype(int); f = (y - i).astype('f4'); i = np.clip(i, 1, 510); w = np.stack([.5 * (.5 - f) ** 2, .75 - f * f, .5 * (.5 + f) ** 2], 1); B = np.zeros((len(q), len(q)), 'f4')
    for a in range(3): r = sum(H[:, i + b - 1] * w[:, b] for b in range(3)); B += r[i + a - 1] * w[:, a][:, None]
    return B
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def base(H, q):              # the four squares as the shader joins them
    m = np.maximum(np.abs(q)[:, None], np.abs(q)[None]) / 256; O = None
    for l in range(3, -1, -1): S = spline(H[l], q / 2 ** l); O = S if O is None else (lambda t: S * (1 - t) + O * t)(ss(.78, .93, m / 2 ** l).astype('f4'))
    return O
def put(D, wet, name, edge):
    D = np.nan_to_num(D); D *= np.clip(1 - 2.2 * cv2.GaussianBlur(cv2.resize(wet.astype('f4'), (M, M), interpolation=cv2.INTER_LINEAR), (0, 0), 2.5), 0, 1); e = np.clip(np.minimum(np.arange(M), np.arange(M)[::-1]) / edge, 0, 1); D *= np.minimum(e[:, None], e[None]).astype('f4')
    R = float(np.clip(np.percentile(np.abs(D), 99.8), 2, 120)); v = np.clip(D / R, -1, 1); a = (np.sign(v) * np.sqrt(np.abs(v)) * 127 + 128).round().astype('u1'); cv2.imwrite(X + name, a, [cv2.IMWRITE_WEBP_QUALITY, 78]); return round(R, 1), os.path.getsize(X + name), round(float(D.std()), 2)
if __name__ == '__main__':
    for p in PL:
        if A_ and p.k not in A_ or p.k in F and not A_: continue
        t = time.time(); o = {}
        try:
            H = np.load(f'/home/claude/w200/fine/dH4/{p.k}.npy').astype('f4'); W = np.load(f'/home/claude/w200/fine/wet4/{p.k}.npy')
            q = (np.arange(M) + .5) / 4 - 256; la, lo = p.ca - q * p.c / KY, p.co + q * p.c / (KX * math.cos(math.radians(p.ca)))
            if p.grp != 'c':
                S, z, ok = sample(la, lo, p.c / 4); px = 156543.034 * math.cos(math.radians(p.ca)) / 2 / 2 ** z
                if px < p.c * .45 and ok > .8: D = S - spline(H[0], q); o['r'] = put(D, W[0], p.k + '_r.webp', 100)
                o['z'] = z
            q = (np.arange(M) + .5) * 2 - 2048; la, lo = p.ca - q * p.c / KY, p.co + q * p.c / (KX * math.cos(math.radians(p.ca))); S, z, ok = sample(la, lo, p.c * 2)
            w = W[3].astype('u1').copy(); 
            for l in (2, 1, 0): n = 512 >> (3 - l); w = w; c = cv2.resize(W[l].astype('f4'), (n, n), interpolation=cv2.INTER_AREA) > .4; a = 256 - n // 2; w[a:a + n, a:a + n] = c
            o['w'] = put(S - base(H, q), w, p.k + '_w.webp', 60)
        except Exception as e: print(p.k, 'ERR', repr(e)[:300], flush=True); continue
        F[p.k] = [o.get('r', [0])[0], o['w'][0]]; json.dump(F, open(J, 'w')); print(p.k, o, round(time.time() - t), 's', flush=True)
