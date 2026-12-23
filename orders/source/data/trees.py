# single trees of the valley floor, from the 1 m canopy heights: tops that stand above everything within a crown's reach
import numpy as np, sys
sys.argv=['x']; src=open('canopy.py').read().split("c,a,top=raw(-8000")[0]; exec(src)
from scipy.ndimage import maximum_filter, gaussian_filter, map_coordinates
x0,x1,z0,z1=-7900,5600,-2700,3000
c,a,top=raw(x0,z0,x1,z1); c=c.astype('f4'); s=gaussian_filter(c,1.1)+np.random.default_rng(1).random(c.shape,'f4')*.02*(c>0); print(c.shape, c.max())
H,W=c.shape; X=np.arange(W); Z=np.arange(H)
xm=((a+(X+.5)*r)/M*180-lon0)*kx; zm=(lat0-np.degrees(2*np.arctan(np.exp((top-(Z+.5)*r)/M*np.pi))-np.pi/2))*ky
out=[]
for lo,hi,R in ((8,16,3),(16,26,4),(26,99,5)):      # crown reach in pixels of .95 m
    k=2*R+1; yy,xx=np.mgrid[-R:R+1,-R:R+1]; m=maximum_filter(s,footprint=(yy*yy+xx*xx<=R*R+1)); I,J=np.nonzero((s==m)&(s>=lo)&(s<hi)); out.append(np.stack([xm[J],zm[I],c[I,J],s[I,J]],1))
T=np.concatenate(out); print('tops', len(T))
h4=np.fromfile('l4.f4','f4').reshape(1600,3488)
def at(A,x,z,s=4): return map_coordinates(A,[(z+3328)/s,(x+7944)/s],order=1,mode='nearest')
gx=(at(h4,T[:,0]+8,T[:,1])-at(h4,T[:,0]-8,T[:,1]))/16; gz=(at(h4,T[:,0],T[:,1]+8)-at(h4,T[:,0],T[:,1]-8))/16
T=np.column_stack([T,at(h4,T[:,0],T[:,1]),np.hypot(gx,gz)]).astype('f4'); np.save('trees.npy',T)
for nm,q in (('floor',(T[:,4]<1300)&(T[:,5]<.30)),('floor .2',(T[:,4]<1260)&(T[:,5]<.2)),('below 1500',T[:,4]<1500),('all',T[:,4]>0)): print(nm,q.sum(),'mean height',T[q,2].mean().round(1),'taller than 16:',(q&(T[:,2]>16)).sum(), 'taller than 24:',(q&(T[:,2]>24)).sum())

G=np.zeros((1600,3488),'f4'); i=((T[:,0]+7944)/4+.5).astype(int); j=((T[:,1]+3328)/4+.5).astype(int); ok=(i>2)&(i<3485)&(j>2)&(j<1597); T=T[ok]; i=i[ok]; j=j[ok]; o=np.argsort(T[:,2]); G[j[o],i[o]]=T[o,2]; G.tofile('tree4.f4'); print('cells',(G>0).sum(),'below 1500',(G[h4<1500]>0).sum())
