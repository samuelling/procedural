# python3 tools/names.py shader.glsl main.js out.html seconds : picks the one-letter names (GLSL, per function, and JS) that
# deflate best, by hill climbing: zlib as a quick judge, zopfli as the real one.
import sys, re, random, time, zlib
sys.path.insert(0, 'tools')
from minglsl import mini
from gz import page
import zopfli.zlib as zz
TOK = re.compile(r"(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_]\w*|[^\w]", re.S)
KEY = set('precision highp float uniform vec3 vec2 vec4 mat2 out in for if else break return void int main gl_FragCoord'.split())
def scopes(g):
    """tokens of the shader and, for each identifier of ours, its scope: 'G' for globals and functions, else the function's name"""
    head = ''
    if g.startswith('#'): head, g = g.split('\n', 1); head += '\n'
    T = TOK.findall(g); sc = [None] * len(T); G = set(); depth = 0; fn = None; i = 0
    # globals: declared at depth 0
    dep = []; d = 0; par = 0
    for t in T:
        if t == '}': d -= 1
        dep.append(d)
        if t == '{': d += 1
    fns = []; j = 0
    while j < len(T):
        if dep[j] == 0 and T[j] in ('float', 'void', 'vec2', 'vec3') and j + 3 < len(T) and T[j + 1] == ' ' and re.match(r'[A-Za-z_]', T[j + 2]) and T[j + 3] == '(':
            k = j; 
            while T[k] != '{': k += 1
            e = k + 1; dd = 1
            while dd: dd += (T[e] == '{') - (T[e] == '}'); e += 1
            fns.append((T[j + 2], j + 3, e)); 
            if T[j + 2] != 'main': G.add(T[j + 2])
            j = e
        else: j += 1
    infn = [None] * len(T)
    for n, a, b in fns:
        for q in range(a, b): infn[q] = n
    j = 0
    while j < len(T):   # global variables
        if infn[j] is None and dep[j] == 0 and T[j] in ('float', 'vec2', 'vec3', 'vec4') and T[j + 1] == ' ' and T[j + 3] != '(':
            G.add(T[j + 2]); k = j + 3; pp = 0
            while T[k] != ';':
                pp += (T[k] == '(') - (T[k] == ')')
                if T[k] == ',' and pp == 0: G.add(T[k + 1])
                k += 1
            j = k
        else: j += 1
    L = {n: set() for n, _, _ in fns}
    for n, a, b in fns:
        q = a
        while q < b:
            if T[q] in ('float', 'vec2', 'vec3', 'vec4', 'int') and T[q + 1] == ' ' and re.match(r'[A-Za-z_]', T[q + 2]):
                L[n].add(T[q + 2]); k = q + 3; pp = 0
                while k < b and T[k] != ';':
                    pp += (T[k] in '([') - (T[k] in ')]')
                    if pp < 0: break
                    if T[k] == ',' and pp == 0 and re.match(r'[A-Za-z_]\w*$', T[k + 1]) and T[k + 1] not in KEY: L[n].add(T[k + 1])
                    k += 1
                q += 3
            else: q += 1
    prev = ''
    for q, t in enumerate(T):
        if re.match(r'[A-Za-z_]', t) and prev != '.' and t not in KEY:
            if infn[q] and t in L[infn[q]]: sc[q] = (infn[q], t)
            elif t in G: sc[q] = ('G', t)
        prev = t
    used = {n: {sc[q][1] for q in range(a, b) if sc[q] and sc[q][0] == 'G'} for n, a, b in fns}
    return head, T, sc, G, L, used
def main():
    g = mini(open(sys.argv[1]).read()); js = re.sub(r'\n(?!void main)', '', open(sys.argv[2]).read()); secs = float(sys.argv[4])
    head, T, sc, G, L, used = scopes(g)
    fixed = {'r'}      # the uniform's name also stands in the script
    names = {('G', n): n for n in G}
    for f, s in L.items():
        for n in s: names[(f, n)] = n
    A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    # JS: rename single-letter globals outside strings
    JT = []; pos = 0
    for m in re.finditer(r"`[^`]*`|'[^']*'|(?:\d+\.?\d*|\.\d+)(?:e\d+)?|[A-Za-z_$][\w$]*|.", js, re.S): JT.append(m.group(0))
    jn = {}; pv = ''
    J = []
    for t in JT:
        ok = re.fullmatch(r'[a-zA-Z_]', t) and pv != '.' and t != 'c'
        J.append(('J', t) if ok else None)
        if ok: jn[t] = t
        pv = t
    names.update({('J', n): n for n in jn})
    def glsl(N): return head + ''.join(N[s] if s else t for t, s in zip(T, sc))
    def text(N): return ''.join(N[s] if s else t for t, s in zip(JT, J)).replace('__GLSL__', glsl(N))
    def ok(N):
        for f in L:
            loc = [N[(f, n)] for n in L[f]]
            if len(set(loc)) < len(loc): return False
            if set(loc) & {N[('G', n)] for n in used[f]}: return False
        gl = [N[('G', n)] for n in G]
        if len(set(gl)) < len(gl): return False
        jl = [N[k] for k in N if k[0] == 'J']
        return len(set(jl)) == len(jl) and 'c' not in jl
    zl = lambda s: len(zlib.compress(s.encode(), 9))
    zf = lambda s, it=5: len(zz.compress(s.encode(), numiterations=it))
    keys = [k for k in names if k[1] not in fixed or k[0] == 'J']
    best = dict(names); assert ok(best), 'names clash'; bz = zl(text(best)); bf = zf(text(best), 15); champ = dict(best); print('start', bz, bf)
    t0 = time.time(); cur = dict(best); cz = bz; n = 0
    while time.time() - t0 < secs:
        n += 1; k = random.choice(keys); N = dict(cur); a = N[k]; b = random.choice(A)
        for q in N:
            if q[0] == k[0] and q != k and N[q] == b and q in keys: N[q] = a
        N[k] = b
        if random.random() < .3:
            k2 = random.choice(keys); b2 = random.choice(A); a2 = N[k2]
            for q in N:
                if q[0] == k2[0] and q != k2 and N[q] == b2 and q in keys: N[q] = a2
            N[k2] = b2
        if not ok(N): continue
        z = zl(text(N)); temp = 1.2 * (1 - (time.time() - t0) / secs)
        if z <= cz or random.random() < 2.718 ** (-(z - cz) / max(temp, .01)):
            cur, cz = N, z
            if z <= bz + 1:
                f = zf(text(N), 15)
                if f < bf: bf = f; champ = dict(N); print(round(time.time() - t0), 's', z, bf, flush=True)
                bz = min(bz, z)
    s = text(champ); out = page(s.encode(), 300); open(sys.argv[3], 'wb').write(out); open(sys.argv[3] + '.js', 'w').write(s)
    print(n, 'tries;', len(s), 'B ->', len(out), 'B;', 2000 - len(out), 'to spare')
main()
