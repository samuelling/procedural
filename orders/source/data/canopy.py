import numpy as np, rasterio, math, glob
from scipy.ndimage import maximum_filter, uniform_filter, gaussian_filter
lat0,lon0=37.7378,-119.5915; kx,ky=88144.346,110992.521; M=20037508.342789244
mx=lambda x:(lon0+x/kx)*M/180; my=lambda z:np.log(np.tan(np.pi/4+np.radians(lat0-z/ky)/2))*M/np.pi
D=[rasterio.open(f) for f in glob.glob('chm*.tif')]; r=1.1943285669558747
def raw(x0,z0,x1,z1,step=1):     # the 1.19 m sheet over a window, tiles joined
    a,b,c,d=mx(x0),mx(x1),my(z1),my(z0); a=math.floor(a/r)*r; c=math.floor(c/r)*r; W=int((b-a)/r)+1; H=int((d-c)/r)+1; out=np.zeros((H//step,W//step),'u1')
    for t in D:
        B=t.bounds; x_0=max(a,B.left); x_1=min(a+W*r,B.right); y0=max(c,B.bottom); y1=min(c+H*r,B.top)
        if x_1<=x_0 or y1<=y0: continue
        w=rasterio.windows.from_bounds(x_0,y0,x_1,y1,t.transform).round_offsets().round_lengths(); q=t.read(1,window=w); q[q==255]=0
        i=int(round((c+H*r-y1)/r)); j=int(round((x_0-a)/r)); out[i:i+q.shape[0],j:j+q.shape[1]]=q[:out.shape[0]-i,:out.shape[1]-j]
    return out,a,c+H*r
def sample(f,a,top,x0,z0,w,h,s):
    J=(mx(x0+np.arange(w)*s)-a)/r-.5; I=(top-my(z0+np.arange(h)*s))/r-.5; return f[np.clip(np.rint(I).astype(int),0,f.shape[0]-1)[:,None],np.clip(np.rint(J).astype(int),0,f.shape[1]-1)[None,:]]
c,a,top=raw(-8000,-3400,6080,3140); print(c.shape); k=9   # 9 px = 8.5 m on the ground
top8=sample(maximum_filter(c,size=k),a,top,-7944+4,-3328+4,1744,800,8).astype('f4'); cov8=sample(uniform_filter((c>=3).astype('f4'),k),a,top,-7944+4,-3328+4,1744,800,8).astype('f4')
top8.tofile('top8.f4'); cov8.tofile('cov8.f4'); print('8 m: tallest',top8.max(),'share with trees',(top8>4).mean(),'cover',cov8.mean())
from PIL import Image
Image.fromarray(np.clip(np.stack([cov8*255,top8*5,top8*0],-1),0,255).astype('u1')).save('/tmp/c.png')
# the outside, every 64 m
def outer():
    T=np.zeros((336,536),'f4'); C=np.zeros((336,536),'f4')
    for j in range(0,536,67):
        x0=-14600+j*64; c,a,top=raw(x0-80,-11280,x0+67*64+80,-11200+336*64+80); f=uniform_filter(np.where(c>=3,c,0).astype('f4'),67); n=uniform_filter((c>=3).astype('f4'),67); C[:,j:j+67]=sample(n,a,top,x0+32,-11200+32,67,336,64); T[:,j:j+67]=sample(f,a,top,x0+32,-11200+32,67,336,64)/np.maximum(C[:,j:j+67],.01)
    return T,C
T,C=outer(); T.tofile('top64.f4'); C.tofile('cov64.f4'); print('64 m',T.max(),C.mean())
