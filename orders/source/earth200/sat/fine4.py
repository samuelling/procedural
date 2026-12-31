import sys,json,os,math; sys.path[:0]=['/home/claude/w200/pl']; from common import PL,KX,KY
ST=json.load(open('/home/claude/w200/data/stand.json'))
for p in PL: p.la,p.lo=ST.get(p.k,(p.la,p.lo))
X='/home/claude/w200/x/'; f=json.load(open(X+'fine2.json')) if os.path.exists(X+'fine2.json') else {}; o={}
for p in PL:
    n=os.path.exists(X+p.k+'_n.webp'); r,w=f.get(p.k,[0,0])
    if n or r or w: o[p.k]=[r,int(n),round((p.lo-p.co)*KX*math.cos(math.radians(p.ca))/p.c,1),round(-(p.la-p.ca)*KY/p.c,1),w]
open('/home/claude/w200/s/fine4.js','w').write('// where there is more than the satellite and the coarse heights: metres its relief spans, whether there are air photos close by, and where one stands in cells from the middle\nexport const FINE = '+json.dumps(o,separators=(',',':')).replace('"','')+';\n'); print(len(o))
