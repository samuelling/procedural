# python3 tools/names.py shader.glsl main.js out.html seconds [seed] : picks the one-letter names (GLSL, per function, and JS) that
# deflate best, by hill climbing: zlib as a quick judge, zopfli as the real one. The text may also hold wordings that mean the same,
# written ⟦one¦two¦three⟧ (not nested); the search picks names and wordings together.
import sys, re, random, time, zlib
from minglsl import mini
from gz import page
import zopfli.zlib as zz
TOK = re.compile(r"(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_]\w*|[^\w]", re.S)
KEY = set('precision highp float uniform vec3 vec2 vec4 mat2 out in for if else break return void int main gl_FragCoord'.split())
def choices(T):
    """for each token: None, or (choice, option); markers dropped"""
    out = []; tag = []; c = -1; o = None; n = []
    for t in T:
        if t == '⟦': c += 1; o = 0; continue
        if t == '¦' and o is not None: o += 1; continue
        if t == '⟧': n.append(o + 1); o = None; continue
        out.append(t); tag.append(None if o is None else (c, o))
    return out, tag, n
def scopes(g):
    head = ''
    if g.startswith('#'): head, g = g.split('\n', 1); head += '\n'
    T, tag, nch = choices(TOK.findall(g)); sc = [None] * len(T); G = set()
    dep = []; d = 0
    for t in T:
        if t == '}': d -= 1
        dep.append(d)
        if t == '{': d += 1
    assert d == 0
    fns = []; j = 0
    while j < len(T):
        if dep[j] == 0 and T[j] in ('float', 'void', 'vec2', 'vec3') and j + 3 < len(T) and T[j + 1] == ' ' and re.match(r'[A-Za-z_]', T[j + 2]) and T[j + 3] == '(':
            k = j
            while T[k] != '{': k += 1
            e = k + 1; dd = 1
            while dd: dd += (T[e] == '{') - (T[e] == '}'); e += 1
            fns.append((T[j + 2], j + 3, e))
            if T[j + 2] != 'main': G.add(T[j + 2])
            j = e
        else: j += 1
    infn = [None] * len(T)
    for n, a, b in fns:
        for q in range(a, b): infn[q] = n
    G |= {'r', 'o', 'm', 'O', 'T'}      # the variables outside the functions, by hand
    L = {'R': set('p'), 'N': set('psaj'), 'S': set('z'), 'F': set('p'), 'M': set('pnhdelaxwkyHgicq'), 'main': set('utdfwaspPDCnLjEq')}
    prev = ''
    for q, t in enumerate(T):
        if re.match(r'[A-Za-z_]', t) and prev != '.' and t not in KEY and len(t) == 1:
            if infn[q] and t in L[infn[q]]: sc[q] = (infn[q], t)
            elif t in G: sc[q] = ('G', t)
            else: raise SystemExit(f'unknown name {t} in {infn[q]}')
        prev = t
    used = {n: {sc[q][1] for q in range(a, b) if sc[q] and sc[q][0] == 'G'} for n, a, b in fns}
    return head, T, tag, nch, sc, G, L, used
def main():
    g = mini(open(sys.argv[1], encoding='utf8').read()); g = re.sub(r' ?([⟦¦⟧]) ?', r'\1', g); js = re.sub(r'\n(?!void main)', '', open(sys.argv[2], encoding='utf8').read()); secs = float(sys.argv[4]); random.seed(int(sys.argv[5]) if len(sys.argv) > 5 else 1)
    g = re.sub(r'(float|vec3|return)⟦', r'\1 ⟦', g)
    head, T, tag, ng, sc, G, L, used = scopes(g)
    fixed = {'r'}
    names = {('G', n): n for n in G}
    for f, s in L.items():
        for n in s: names[(f, n)] = n
    A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    JT = []
    for m in re.finditer(r"`[^`]*`|'[^']*'|(?:\d+\.?\d*|\.\d+)(?:e\d+)?|[A-Za-z_$][\w$]*|.", js, re.S): JT.append(m.group(0))
    JT, jtag, nj = choices(JT); jn = {}; pv = ''; J = []
    for t in JT:
        ok = re.fullmatch(r'[a-zA-Z_]', t) and pv != '.' and t != 'c'
        J.append(('J', t) if ok else None)
        if ok: jn[t] = t
        pv = t
    names.update({('J', n): n for n in jn})
    nc = ng + nj; jtag = [t and (t[0] + len(ng), t[1]) for t in jtag]
    gi = JT.index('`__GLSL__`')
    items = [(('`' + head), None, None)] + list(zip(T, sc, tag)) + [('`', None, None)]
    items = [(t, s, c) for t, s, c in zip(JT[:gi], J[:gi], jtag[:gi])] + items + [(t, s, c) for t, s, c in zip(JT[gi + 1:], J[gi + 1:], jtag[gi + 1:])]
    # runs of fixed text joined, to be quick
    I = []
    for t, s, c in items:
        if s is None and I and I[-1][1] is None and I[-1][2] == c: I[-1] = (I[-1][0] + t, None, c)
        else: I.append((t, s, c))
    def text(N, C): return ''.join([(N[s] if s else t) for t, s, c in I if c is None or C[c[0]] == c[1]])
    fnames = list(L)
    def ok(N):
        for f in fnames:
            loc = {N[(f, n)] for n in L[f]}
            if len(loc) < len(L[f]): return False
            if loc & {N[('G', n)] for n in used[f]}: return False
        gl = {N[('G', n)] for n in G}
        if len(gl) < len(G): return False
        jl = {N[('J', n)] for n in jn}
        return len(jl) == len(jn) and 'c' not in jl
    zl = lambda s: len(zlib.compress(s.encode(), 9))
    zf = lambda s, it=15: len(zz.compress(s.encode(), numiterations=it))
    keys = [k for k in names if k[1] not in fixed or k[0] == 'J']; bysc = {}
    for k in keys: bysc.setdefault(k[0], []).append(k)
    cur = dict(names); C = [0] * len(nc)
    # start from good names if given
    assert ok(cur), 'names clash'; s = text(cur, C); cz = bz = zl(s); bf = zf(s); champ = s; print('start', bz, bf, len(nc), 'choices', flush=True)
    t0 = time.time(); n = 0; T0 = 1.6
    while True:
        el = time.time() - t0
        if el > secs: break
        n += 1; N, D = cur, C
        if random.random() < .35: D = list(C); i = random.randrange(len(nc)); D[i] = random.randrange(nc[i])
        if D is C or random.random() < .3:
            N = dict(cur)
            for _ in range(1 if random.random() < .7 else 2):
                k = random.choice(keys); a = N[k]; b = random.choice(A)
                for q in bysc[k[0]]:
                    if q != k and N[q] == b: N[q] = a
                N[k] = b
            if not ok(N): continue
        s = text(N, D); z = zl(s); temp = T0 * (1 - el / secs)
        if z <= cz or random.random() < 2.718 ** (-(z - cz) / max(temp, .01)):
            ch = z != cz or N is not cur or D is not C; cur, C, cz = N, D, z
            if z <= bz + 2 and ch and random.random() < (1 if z <= bz else .25):
                f = zf(s)
                if f < bf: bf = f; champ = s; print(round(el), 's', z, bf, flush=True); open(sys.argv[3] + '.js', 'w').write(champ)
                bz = min(bz, z)
    out = page(champ.encode(), 300); open(sys.argv[3], 'wb').write(out); open(sys.argv[3] + '.js', 'w').write(champ)
    print(n, 'tries;', len(champ), 'B ->', len(out), 'B;', 2000 - len(out), 'to spare')
main()
