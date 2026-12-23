import numpy as np, json
W,H=4300,2700; A=np.fromfile('area.f4','f4').reshape(H,W); D=np.fromfile('dir.i1','i1').reshape(H,W); h=np.fromfile('all8.f4','f4').reshape(H,W)
dx=[1,1,0,-1,-1,-1,0,1]; dy=[0,1,1,1,0,-1,-1,-1]; X0,Z0=-14600,-11200
TH=1.6e4; ix0,ix1,iy0,iy1=(-7600+14600)//8,(7600+14600)//8,(-4300+11200)//8,(4300+11200)//8   # where streams are kept
used=np.zeros((H,W),bool)
def up(x,y):
    r=[]
    for k in range(8):
        X,Y=x+dx[k],y+dy[k]
        if 0<=X<W and 0<=Y<H and D[Y,X]==(k+4)%8 and A[Y,X]>TH: r.append((A[Y,X],X,Y))
    return sorted(r,reverse=True)
S=[]; ys,xs=np.where(A>TH); order=np.argsort(-A[ys,xs])
starts=[]
for i in order:
    y,x=ys[i],xs[i]
    if used[y,x]: continue
    # follow upstream the biggest branch
    path=[]; cx,cy=x,y; k=D[cy,cx]
    if k>=0 and used[cy+dy[k],cx+dx[k]]: path.append((cx+dx[k],cy+dy[k]))
    while True:
        used[cy,cx]=True; path.append((cx,cy)); u=[p for p in up(cx,cy) if not used[p[2],p[1]]]
        if not u: break
        _,cx,cy=u[0]
    if len(path)>40: S.append(path)
def rdp(P,e):
    P=np.array(P,float); keep=[0,len(P)-1]; st=[(0,len(P)-1)]
    while st:
        a,b=st.pop()
        if b<a+2: continue
        d=P[b]-P[a]; L=np.hypot(*d)+1e-9; q=np.abs((P[a+1:b,0]-P[a,0])*d[1]-(P[a+1:b,1]-P[a,1])*d[0])/L; k=q.argmax()
        if q[k]>e: keep.append(a+1+k); st+=[(a,a+1+k),(a+1+k,b)]
    return P[sorted(keep)]
out=[]; tot=0
for p in S:
    # cut to the window
    q=[c for c in p if ix0<=c[0]<ix1 and iy0<=c[1]<iy1]
    if len(q)<40: continue
    ar=[A[c[1],c[0]]*64/1e6 for c in q]; zz=[h[c[1],c[0]] for c in q]
    sm=np.array(q,float); 
    for _ in range(4): sm[1:-1]=(sm[:-2]+2*sm[1:-1]+sm[2:])/4
    r=rdp(sm,.75); tot+=len(r); out.append((ar[0],ar[-1],r)); print(len(q),'cells',len(r),'pts area %.1f-%.1f km2  z %.0f-%.0f  from x %.0f z %.0f'%(ar[-1],ar[0],zz[-1],zz[0],q[0][0]*8+X0,q[0][1]*8+Z0))
print(len(out),'streams',tot,'points')
import pickle; pickle.dump(out,open('streams.pkl','wb'))
