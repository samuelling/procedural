# Where the bytes of the two smallest rungs go: the 200-byte one by its text, the 2,000-byte one by what each letter costs in its squeezed stream.
import json, re, sys
# ---- 0.2 kB
p = open('a/final.html').read().rstrip('\n'); n = len(p.encode()); used = [None] * len(p)
PARTS = [('The tree: eight whorls of drooping branches', r'\$\{`q[^`]*`\.repeat\(8\)\}'), ('Where each tree stands, by the clock: it slides by as you walk', r' d=M\$\{new Date/3e3\*k%9/k\}-9'), ('Paler the farther off: the mist', r'opacity=\$\{k=9/i\} '), ('Smaller the farther off', r'style=scale:\$\{k\}'),
         ('Eighty-nine trees, the farthest first', r'\(f=i=>--i>9\?|\+f\(i\):0\)\(99\)'), ('Sixty pictures a second', r'setInterval\(q=>this\.innerHTML=|,16\)'), ('Each tree is one path', r'`<path | />`'), ('A hook that runs code without a script tag', r'onload="|">'), ('The window onto the forest', r'<svg viewBox=1,-3,7,4 ')]
K = []
for name, r in PARTS:
    b = 0
    for m in re.finditer(r, p):
        for i in range(m.start(), m.end()):
            if used[i] is None: used[i] = name; b += 1
    K.append({'name': name, 'b': b})
rest = sum(u is None for u in used); assert rest < 4, (rest, ''.join(c for c, u in zip(p, used) if u is None)); K[6]['b'] += rest
trees = {'name': 'The forest', 'kids': K[:5]}; host = {'name': 'The page around it', 'kids': K[5:]}
for g in (trees, host): g['b'] = sum(k['b'] for k in g['kids'])
B = {'name': '0.2 kB', 'lim': 200, 'used': n, 'b': 200, 'kids': [trees, host] + ([{'name': 'Room left', 'b': 200 - n, 'free': 1}] if n < 200 else [])}
assert trees['b'] + host['b'] == n; json.dump(B, open('site/bytes02.json', 'w'))
# ---- 2 kB: undo the squeezing and share out every bit
d = open(sys.argv[1], 'rb').read(); st = d.index(b'\0', 12) + 1; raw = d[st:-8]; pos = 0
def bit():
    global pos; v = raw[pos >> 3] >> (pos & 7) & 1; pos += 1; return v
def bits(k): return sum(bit() << i for i in range(k))
def table(L):
    c = 0; T = {}
    for l in range(1, 16):
        for s, x in enumerate(L):
            if x == l: T[(l, c)] = s; c += 1
        c <<= 1
    return T
def sym(T):
    c = l = 0
    while True:
        c = c << 1 | bit(); l += 1
        if (l, c) in T: return T[(l, c)]
LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258]; LX = [0]*8+[1]*4+[2]*4+[3]*4+[4]*4+[5]*4+[0]
DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577]; DX = [0,0,0,0]+[i // 2 for i in range(2, 28)]
out = bytearray(); cost = []; head = 0; end = False
while not end:
    a = pos; end = bit(); t = bits(2); assert t == 2; nl, nd, nc = bits(5) + 257, bits(5) + 1, bits(4) + 4; cl = [0] * 19
    for i in range(nc): cl[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]] = bits(3)
    C = table(cl); L = []
    while len(L) < nl + nd:
        s = sym(C)
        if s < 16: L.append(s)
        elif s == 16: L += [L[-1]] * (3 + bits(2))
        else: L += [0] * (3 + bits(3) if s == 17 else 11 + bits(7))
    Tl, Td = table(L[:nl]), table(L[nl:]); head += pos - a
    while True:
        a = pos; s = sym(Tl)
        if s < 256: out.append(s); cost.append(pos - a); continue
        if s == 256: head += pos - a; break
        l = LB[s - 257] + bits(LX[s - 257]); q = sym(Td); D = DB[q] + bits(DX[q]); c = pos - a
        for _ in range(l): out.append(out[-D]); cost.append(c / l)
s = out.decode('latin1'); open('/tmp/n3.js', 'w').write(s)
def cut(marks):      # parts between places in the text
    at = [(s.index(m) if isinstance(m, str) else m, n) for m, n in marks]; at.sort(); R = []
    for i, (x, n) in enumerate(at): y = at[i + 1][0] if i + 1 < len(at) else len(s); R.append((n, sum(cost[x:y]) / 8))
    return R
if len(sys.argv) > 2: print(s); sys.exit()
F = json.load(open('b/marks2.json')); R = cut(F); G = {}
for (n, b) in R: g, w = n.split('|'); G.setdefault(g, {}); G[g][w] = G[g].get(w, 0) + b
wrap = len(d) - len(raw); kids = [{'name': g, 'kids': [{'name': w, 'b': round(b)} for w, b in v.items()]} for g, v in G.items()] + [{'name': 'The page and its unpacker', 'kids': [{'name': 'The tag that unzips the page and runs it', 'b': wrap}, {'name': 'The squeezed stream’s own tables', 'b': round(head / 8)}]}]
for g in kids: g['b'] = sum(k['b'] for k in g['kids'])
e = len(d) - sum(g['b'] for g in kids); kids[0]['kids'][0]['b'] += e; kids[0]['b'] += e; kids.sort(key=lambda g: -g['b'])
if len(d) < 2000: kids.append({'name': 'Room left', 'b': 2000 - len(d), 'free': 1})
json.dump({'name': '2 kB', 'lim': 2000, 'used': len(d), 'b': 2000, 'kids': kids}, open('site/bytes2.json', 'w'), ensure_ascii=False)
for g in kids: print(g['b'], g['name'], [(k['name'], k['b']) for k in g.get('kids', [])])
