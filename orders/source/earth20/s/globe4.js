// The Earth from high up: one ball, met by a ray from every pixel, coloured from the same maps as the ground; its weather is a picture
// of the whole sky, worked out once; on the night side its towns are alight. ($fl, $pe: the world taken apart, without its colours, without its air.)
import { G, g, U, prog, quad, tex, fbo, to, mips } from './gl.js'; import { LAND, RE, open, ll } from './land4.js'; import { SKIN, SPK } from './ground4.js'; import { SKY } from './sky.js'; import { wave } from './codec.js'; import { T } from './light.js';
import { sin, cos, cl, nrm, cross, dot, PI } from './math.js';
// a value noise in three dimensions out of the flat table
export const N3 = G`float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 k=ivec3(i);ivec2 a=k.xy+k.z*ivec2(37,17),b=a+ivec2(37,17);return mix(mix(mix(rnd(a).x,rnd(a+ivec2(1,0)).x,f.x),mix(rnd(a+ivec2(0,1)).x,rnd(a+1).x,f.x),f.y),mix(mix(rnd(b).x,rnd(b+ivec2(1,0)).x,f.x),mix(rnd(b+ivec2(0,1)).x,rnd(b+1).x,f.x),f.y),f.z);}
float f3(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*n3(p);p=p*2.03+vec3(11.3,7.1,5.7);a*=.5;}return s;}
`;
// ---- the weather: storms along the line, clear skies at 25 degrees, fronts wound round the lows of the higher latitudes, a hurricane or two
U.$wx_ = tex(4096, 2048, 33323, 0, 10); g.texParameteri(3553, 10243, 33071); const WF = fbo([U.$wx_]); let pX;
export const weather = (year) => {
  pX ||= prog(0, N3 + G`uniform sampler2D $ct;uniform float $yr;out vec4 o;
vec3 turn_(vec3 e,vec3 c,float a){return e*cos(a)+cross(c,e)*sin(a)+c*dot(c,e)*(1.-cos(a));}
vec3 nv(vec3 p){return vec3(n3(p),n3(p+vec3(17.1,3.3,9.7)),n3(p+vec3(5.9,23.7,1.3)))-.5;}
void main(){vec2 u=gl_FragCoord.xy/vec2(4096,2048);float lo=(u.x-.5)*6.28318,la=(.5-u.y)*PI,D=degrees(la),w=0.,eye=1.,arm=0.,sn=sin(6.28318*($yr-.29)),Y=$yr*40.;vec3 e0=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la)),e=e0;
  for(int i=0;i<30;i++){vec4 r=rnd(ivec2(i*3+int(Y),71));bool hu=i>26;float s=i%2==0?1.:-1.,a=radians(hu?s*(13.+9.*r.x):s*(41.+22.*r.x)),b=r.y*6.28318+float(i)*.7,R=hu?.050+.03*r.z:.14+.16*r.z;vec3 c=vec3(cos(a)*cos(b),cos(a)*sin(b),sin(a));float d=acos(clamp(dot(e0,c),-1.,1.));if(d>R*2.6)continue;float q=exp(-d*d/(R*R));
    e=turn_(e,c,-s*q*(hu?6.5:3.1)*(1.-.35*d/R));vec3 x=normalize(cross(c,vec3(0,0,1))),y=cross(c,x);float th=(atan(dot(e0,y),dot(e0,x))+r.w*6.28)*s,sp=.5+.5*cos(th*(hu?2.:1.)+(hu?7.:3.4)*log(d/R+.09)),g=.5+.5*cos(th-1.2-2.*d/R);
    if(hu){w=max(w,q);arm=max(arm,q*(.35+.75*sp)*1.4);eye=min(eye,smoothstep(.05,.12,d/R));}else arm=max(arm,q*pow(sp,3.)*(.35+.65*g)*smoothstep(.02,.3,d/R)*.62);}
  e+=.30*cross(e,nv(e*2.3+Y*.07));e+=.15*cross(e,nv(e*5.3));e+=.075*cross(e,nv(e*13.));e+=.034*cross(e,nv(e*31.));e+=.015*cross(e,nv(e*77.));
  float A=abs(D),P=exp2(textureLod($ct,u,0.).w),c=.34*exp(-sq((D-5.-6.*sn)/7.))-.34*exp(-sq((A-23.)/9.))+.24*exp(-sq((A-55.)/16.))+.04*step(70.,A)-.26*smoothstep(600.,90.,P)*step(A,50.);
  float n=f3(vec3(e.xy*3.3,e.z*6.8)+Y*.2,8),m=f3(vec3(e.xy*17.,e.z*23.)+4.+Y*.1,7),k=(n-.5)*3.1+(m-.5)*1.3+c+arm-.02;
  float th=smoothstep(.46,.78,f3(vec3(e.xy*7.,e.z*19.)+31.,7))*.42*smoothstep(-.35,.1,c+(n-.5));                 // thin high ice, drawn out by the wind
  o=vec4(max(smoothstep(.04,1.15,k)*eye,th*(1.-w)),exp(-sq((D-3.-5.*sn)/13.)),0,1);}`); U.$yr = year; to(WF); g.disable(2929); quad(pX); mips(U.$wx_); };
export const lights = () => { const A = wave(open('lights'), 2160, 1080, 5, 3.2, 1), a = new Uint8Array(2160 * 1080 * 4); A.forEach((v, i) => { a[i * 4] = cl(v / 15) * 255; a[i * 4 + 3] = 255; }); U.$nl = tex(2160, 1080, 32856, 0, 8); g.texSubImage2D(3553, 0, 0, 0, 2160, 1080, 6408, 5121, a); g.generateMipmap(3553); g.texParameteri(3553, 10243, 33071); };
// the directions east, up and south at a place of the map, in the Earth's own axes (x through Greenwich on the line, z the north pole)
export const ecef = (la, lo) => { la *= PI / 180; lo *= PI / 180; return [cos(la) * cos(lo), cos(la) * sin(lo), sin(la)]; };
export const basis = (x, z) => { const u = ecef(...ll(x, z)), a = ecef(...ll(x + 900, z)), e = nrm(a.map((v, i) => v - u[i])), k = dot(e, u), E = nrm(e.map((v, i) => v - u[i] * k)); return [E, u, cross(E, u)]; };
export const basisAt = (la, lo) => { la *= PI / 180; lo *= PI / 180; return [[-sin(lo), cos(lo), 0], [cos(la) * cos(lo), cos(la) * sin(lo), sin(la)], [sin(la) * cos(lo), sin(la) * sin(lo), -cos(la)]]; };
let pB; export const globe = (f) => {
  pB ||= prog(0, SKY + LAND + SKIN + N3 + SPK + G`
uniform vec3 $R,$P,$F;uniform vec2 $px;uniform mat3 $eb;uniform float $ps,$rx,$gm,$lx,$fl,$pe;uniform sampler2D $wx_,$nl;uniform float $old;out vec4 o;
float wx(vec3 e,vec2 q,float lm){vec2 c=textureLod($wx_,vec2(atan(e.y,e.x)/6.28318+.5-$T.x*3e-6,.5-asin(clamp(e.z,-1.,1.))/PI),max(0.,log2(lm/1.0e4))).xy;if(c.x<.01+$pe)return 0.;float d=0.,a=.5,l=5.2e4;q+=(vec2(vn(q/4.1e4),vn(q/4.1e4+37.))-.5)*3e4;for(int i=0;i<6;i++){d+=a*(l<lm*1.4?.5:vn(q/l+float(i)*7.3+$T.x*.002));a*=.5;l*=.43;}
  float k=c.x*1.18+(d-.5)*(1.5+.8*c.y)*smoothstep(.0,.16,c.x)*(1.15-c.x)-.05;return clamp(k,0.,1.)*smoothstep(.0,.2,k);}
// curtains of light where the wind from the Sun comes down the Earth's field: rings round the magnetic poles, on the night side
vec3 rora(vec3 V,float tm){float y=$cam.y,r=$re+y,b=r*V.y;vec3 s=vec3(0);for(int i=0;i<4;i++){float h=1.0e5+4.5e4*float(i),q=b*b-(r-$re-h)*(r+$re+h);if(q<0.)continue;q=sqrt(q);for(int k=0;k<2;k++){float t=-b+(k==0?-q:q);if(t<0.||t>tm)continue;vec3 n=(vec3(0,r,0)+V*t)/($re+h),e=$eb*n;float m=degrees(asin(abs(dot(e,vec3(.0480,-.1541,.9869))))),mu=dot(n,$sun),c=n3(e*42.+$T.x*.03)*.6+n3(e*170.-$T.x*.08)*.4,w=exp(-sq((m-67.5-2.5*(c-.5)-3.*mu)/1.5));
    s+=w*smoothstep(.02,-.16,mu)*smoothstep(.34,.74,c)*(i==0?vec3(.10,1.,.34):i==1?vec3(.10,.72,.30):i==2?vec3(.20,.16,.20):vec3(.30,.05,.13))/max(abs(dot(V,n)),.14);}}return s*.020;}
void main(){
  vec3 V=normalize($F+$R*(gl_FragCoord.x*$px.x*2.-1.)+$P*(gl_FragCoord.y*$px.y*2.-1.)),S,Tr;float y=$cam.y,r=$re+y,b=r*V.y,q=b*b-y*(r+$re);
  if(q<0.||b>0.){if($gm<1.)discard;thr(V,1e10*(1.-$pe),18.,S,Tr);S+=rora(V,1e10);o=vec4(S,Tr.y);return;}
  float t=y*(r+$re)/(sqrt(q)-b);vec3 n=(vec3(0,r,0)+V*t)/$re,e=normalize($eb*n);vec2 d=vec2(asin(clamp(e.z,-1.,1.))-$an.x,atan(e.y,e.x)-$cb.y);d.y-=6.28318*floor(d.y/6.28318+.5);
  float lm=t*$ps,cv=max(-dot(V,n),.02),mu=dot(n,$sun);vec4 a=grl(d,lm*1.25);float h=a.x,sw=still(d,a.z,h);bool wa=sw>h&&a.z<9.;vec2 nq=vec2(d.y*$cb.x,-d.x)*$re,uv=$b0.xy+.5+$b0.zw+vec2(d.y,-d.x)*343.7747;vec4 cm=clmt(d);Cl C=clim(d,max(h,0.));
  vec3 Su=20.*exp(-($br+.03)*mass(max(mu,0.)+.015)*.85)*smoothstep(-.045,.07,mu),ze=vec3(.42,.87,1.82)*smoothstep(-.14,.25,mu)*exp(-.3*(1.-max(mu,0.)))+vec3(.0010,.0016,.0030),c;
  float cs=wx(normalize(e+$eb*($sun-n*mu)*6e-4/(max(mu,0.)+.12)),nq,lm*2.),k=wx(e,nq,lm),sh=1.-.78*smoothstep(.05,.8,cs);
  if(wa){float dp=sw-h,sn=smoothstep(-7.,-13.,C.Tw+6.*(vn(nq*1.1e-5)-.5)+3.*(vn(nq*7e-5)-.5))*step(abs(sw-$sl),1.);vec3 w=mix(mix(vec3(.018,.070,.074),vec3(.030,.140,.140),smoothstep(17.,26.,C.T)),vec3(.0045,.018,.040),1.-exp(-dp/38.));w=mix(w,vec3(.022,.060,.026),$old);c=w*(Su*sh*max(mu,0.)*.5+ze);
    vec3 H=normalize($sun-V);float ro=.105+.05*(vn(nq*2e-6)-.5),hh=max(dot(n,H),0.),t2=(1.-hh*hh)/max(hh*hh,1e-3),F=.02+.98*pow(max(0.,1.-cv),5.*exp(-2.69*ro))/(1.+22.7*pow(ro,1.5));c=mix(c,ze*.55,F)+Su*sh*(.02+.98*pow(1.-clamp(dot($sun,H),0.,1.),5.))*exp(-t2/(2.*ro*ro))/(6.283*ro*ro)/(4.*max(cv,.09)*max(hh*hh*hh*hh,.01));
    c=mix(c,vec3(.72,.79,.86)*(Su*sh*max(mu,0.)*.318+ze),sn*(1.-.5*smoothstep(.03,.0,abs(vn(nq*4e-5+3.)-.5))));}
  else{vec4 lc=Lc(d,lm);afm=lm;float sn;vec3 A=afar(d,nq,h,a.y,a.w,lc,C,cm,sn);{vec2 w=degrees(vec2($cb.y+d.y,$an.x+d.x))*vec2(.13,.17)+7.;A*=mix(vec3(1),mix(vec3(.54,.51,.53),vec3(1.12,1.04,.92),clamp(smoothstep(.60,.34,textureLod($ro,uv/vec2(2160,1080),max(0.,log2(lm/3.7e4))).x)+.7*(fb(w)-.5),0.,1.))*mix(vec3(1),vec3(.80,.83,.92),smoothstep(15.,6.,cm.x)),smoothstep(760.,260.,C.P)*(1.-sn)*smoothstep(3e5,1.5e6,t));}if($fl>0.)A=vec3(.15,.215,.255);vec3 N=bump(V*t,n,h*$rx*($sl<-1e3&&h<0.?4.5*smoothstep(2e5,4e6,t)+1.:1.));if(!(dot(N,n)>0.))N=n;c=A*(Su*sh*max(dot(N,$sun),0.)*smoothstep(-.02,.06,mu)*.318+ze*(.75+.25*dot(N,n)));}
  // the towns after dark
  float ng=smoothstep(.0,-.13,mu);if(ng>0.){float L=textureLod($nl,uv/vec2(2160,1080),max(0.,log2(lm/1.85e4))).x,w=1.;if(lm<1.2e4){float b1=Tw(d,lm).b,b0=Tw(d,1.9e4).b;w=mix(1.,clamp((b1+.002)/(b0+.008),0.,9.),smoothstep(1.2e4,5e3,lm));}w*=wa?0.:pow(L,1.45);w/=1.+$nlt.w*w;if(lm<2500.)w*=mix(1.,min(7.,spk(nq,lm)),smoothstep(2500.,900.,lm));c+=vec3(1.,.60,.24)*w*ng*$nlt.y*$lx*(1.-$pe)*(1.-.85*k);}
  // clouds, lit on the side toward the Sun
  float s2=wx(normalize(e+$eb*($sun-n*mu)*1.1e-3),nq,lm);vec3 cc=vec3(.93,.95,.98)*(Su*(.25*max(mu,0.)+.03*smoothstep(-.05,.1,mu))*clamp(.72+.42*k+1.5*(k-s2),.35,1.5)+ze*.6);c=mix(c,cc,1.-exp(-3.4*k*k-.7*k));
  thr(V,t*(1.-$pe),12.,S,Tr);c=c*Tr+S*.62+rora(V,t);if(bad(c))c=vec3(0);o=vec4(c*$gm,1.-$gm);
}`);
  U.$gm = f; g.enable(3042); g.blendFuncSeparate(1, 770, 0, 1); quad(pB); g.disable(3042); };
