// The ground of a real place: nested nets over the measured heights, granite where it is steep, needles, leaves, meadow, sand
// and snow where they belong, a forest roof far off, and the shadows that whole mountains throw.
import { cv, g, G, U, prog, use, tex, fbo, to, quad, mips } from './gl.js'; import { hash, floor, min, max, sin, cos, tan, sqrt, PI, cl, smooth, mix, hypot, abs } from './math.js';
import { LAND, HI, HO, raw, riv, cover, X0, Z0 } from './land3.js'; import { $vn } from './common.js'; import { TINT } from './world3.js';
// what the maps are too coarse for: ledges and blocks on the rock, hummocks on the floor. The same sum in script and shader
export const FINE = G`
float $ro(float k){return smoothstep(.45,.95,k);}               // how rocky ground of this steepness (rise over run) is
float $fi(float x,float z,float k){
  float n=$vn(x*.11,z*.11),a=$vn(x*.37+9.,z*.37),b=$vn(x*1.3,z*1.3+5.),r=smoothstep(.45,.95,k);
  float c=abs(n-.5)*2.;c=1.-c;return mix((n-.5)*.7+(a-.5)*.28+(b-.5)*.10,(c*c-.45)*3.2+(a-.5)*1.7+(b-.5)*.5,r);}
`;
const JS = new Function('$vn', 'const{sin,cos,abs,min,max,floor,exp,sqrt}=Math,mix=(a,b,t)=>a+(b-a)*t,smoothstep=(a,b,x)=>(x=min(1,max(0,(x-a)/(b-a))),x*x*(3-2*x));' + FINE.replace(/\/\/[^\n]*/g, '').replace(/float (\$?\w+)\(([^)]*)\)\{/g, (_, n, a) => `function ${n}(${a.replace(/float /g, '')}){`).replace(/float /g, 'let ') + ';return[$ro,$fi]')($vn);
const bed = (h, r) => { const w = r[2] * .5, d = abs(r[0]), l = h + r[1]; if (r[1] < -5 || d > w + 5) return h; const b = l - (.35 + min(1.6, r[2] * .06)) * (1 - min(1, (d / w) ** 2)); return mix(b, max(h, mix(b, h, smooth(w, w + 5, d))), smooth(w * .85, w + 4, d)); };
export const steep = (x, z) => hypot(raw(x + 5, z) - raw(x - 5, z), raw(x, z + 5) - raw(x, z - 5)) / 10;
export const gh = (x, z) => { const r = riv(x, z), k = steep(x, z), h = raw(x, z); return bed(h + JS[1](x, z, k) * smooth(0, 7, abs(r[0]) - r[2] * .5), r); };
export const wl = (x, z) => { const r = riv(x, z); return abs(r[0]) < r[2] * .5 + 1.5 && r[1] > -5 ? raw(x, z) + r[1] : -1e4; };          // water level, if there is water here
export const GH = LAND + FINE + G`
float bed(float h,vec3 r){float w=r.z*.5,d=abs(r.x),l=h+r.y;if(r.y<-5.||d>w+5.)return h;float b=l-(.35+min(1.6,r.z*.06))*(1.-min(1.,d*d/w/w));return mix(b,max(h,mix(b,h,smoothstep(w,w+5.,d))),smoothstep(w*.85,w+4.,d));}
float hgt(vec2 p,out float h,out vec2 s){h=raw(p);s=vec2(raw(p+vec2(5,0))-raw(p-vec2(5,0)),raw(p+vec2(0,5))-raw(p-vec2(0,5)))/10.;vec3 r=riv(p);return bed(h+$fi(p.x,p.y,length(s))*smoothstep(0.,7.,abs(r.x)-r.z*.5),r);}
`;
const N = cv.dataset.low ? 96 : 160, N1 = N + 1, vg = [], ng = [];
[0, 1].map((ring) => { const I = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (ring && max(abs(i + .5 - N / 2), abs(j + .5 - N / 2)) < N / 4 - 1) continue; const q = i + j * N1; I.push(q, q + N1, q + 1, q + 1, q + N1, q + N1 + 1); } const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(34963, g.createBuffer()); g.bufferData(34963, new Uint32Array(I), 35044); vg.push(a); ng.push(I.length); });
const GV = GH + G`
uniform mat4 $vp;uniform float $lv,$gn1,$ftr;out vec3 vP,vN;out vec2 vK;
void main(){
  int M=int($gn1);float n=float(M-1),c=.2*exp2(float(gl_InstanceID)+$lv);vec2 i=vec2(gl_VertexID%M,gl_VertexID/M)-n/2.,o=floor($cam.xz/(2.*c)+.5)*2.*c;
  vec2 d=abs(o+i*c-$cam.xz)/(c*n*.5);float t=smoothstep(.68,.92,max(d.x,d.y));i-=(i-2.*floor(i/2.))*t;
  vec2 p=o+i*c,s;float b,h=hgt(p,b,s),e=max(c*.6,.15),u;vec2 us;
  if(c<6.)vN=normalize(vec3(h-hgt(p+vec2(e,0),b,us),e,h-hgt(p+vec2(0,e),b,us)));else vN=normalize(vec3(-s.x,1,-s.y));
  float R=length(p-$cam.xz),f=smoothstep($ftr*.8,$ftr,R);if(f>0.){vec2 q=covr(p,log2(max(1.,c/8.)));h+=f*q.x*q.y*1.15;}      // the roof of the forest, where single trees are no longer drawn
  float D=R*R/12742000.;vK=vec2(length(s),f);vP=vec3(p.x,h-D*.87,p.y)-$cam;gl_Position=$vp*vec4(vP,1);
}`;
const GF = GH + TINT + G`
in vec3 vP,vN;in vec2 vK;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform sampler2DArray $ga,$gn;uniform float $snl;uniform sampler2D $nr;
vec3 tri(vec3 p,vec3 n,float s){return pow(abs(n),vec3(4))/dot(pow(abs(n),vec3(4)),vec3(1));}
void main(){
  vec3 p=vP+$cam,N=normalize(vN);float z=length(vP),ph=p.y;vec3 r=riv(p.xz);float across=abs(r.x)-r.z*.5;
  float ic=$ice>0.?smoothstep(0.,4.,icy(p.xz)-rock_(p.xz)):0.;vec2 cu=(p.xz-WI.xy)/WI.zw;float ew=edge(p.xz)*(1.-ic);vec4 nr=texture($nr,cu);
  if(ew>0.&&vK.y<1.){vec3 m=nr.xyz*2.-1.;m.y=sqrt(max(.0004,1.-m.x*m.x-m.z*m.z));N=normalize(mix(N,normalize(m+(N-normalize(vec3(-vK.x,1.,0)))*0.),smoothstep(12.,60.,z)*ew));}
  float k=sqrt(max(0.,1.-N.y*N.y))/max(N.y,.05),a=fb(p.xz*.09),b=vn(p.xz*.61+9.),a2=fb(p.xz*.016+7.);vec2 cq=covr(p.xz,clamp(log2(z/200.),0.,6.));
  float ks=mix(k,vK.x,smoothstep(90.,30.,z)*.8),rock=smoothstep(.52,.88,ks+.4*(a-.5)+.2*(b-.5)),wet=smoothstep(2.2,.0,across+(b-.5)*1.5)*step(-5.,r.y);
  float up=max(smoothstep(1500.,2300.,p.y+300.*(a2-.5)),min($ice,1.)*.85),bare=smoothstep(.30,.08,cq.x+.25*(a-.5))*up;rock=max(rock,bare*smoothstep(.35,.6,a+.2*(b-.5)+k*.5));       // the high country is mostly bare granite
  float wood=smoothstep(.15,.45,cq.x+.3*(a-.5)),mead=(1.-wood)*(1.-up)*smoothstep(.30,.14,ks);
  vec4 T=vec4(0),B=vec4(0);float wt[6];wt[0]=wood*.7*smoothstep(.35,.6,a2+.2*(b-.5)+.1);wt[1]=smoothstep(.62,.75,a+.2*exp(-max(across,0.)*.1))*wood*1.2;wt[2]=max(wet*2.5,(1.-wood)*smoothstep(.3,.7,k)*1.2);wt[3]=mead*2.+.25;wt[4]=wood*1.3+.03;wt[5]=smoothstep(3.5,.5,across+(a-.5)*5.)*step(-5.,r.y)*2.+(1.-wood)*(1.-mead)*.6+.05;float top=0.;
  mat2 ro=mat2(.8,.6,-.6,.8);float lo=smoothstep(8.,60.,z);
  if(rock<.99)for(int i=0;i<6;i++)if(wt[i]>.03){
    float sc=i==2?.7:i==5?.5:.62;vec2 q=p.xz*sc;
    if(z<14.){vec2 dv=vP.xz/max(-vP.y,z*.2)*sc*(i==0||i>3?.02:.05);float hh=1.;for(int j=0;j<10;j++){if(texture($ga,vec3(q,i)).a>hh)break;hh-=.1;q+=dv*.1;}}
    vec4 t=mix(texture($ga,vec3(q,i)),texture($ga,vec3(ro*q*.27,i)),lo*.6),n=mix(texture($gn,vec3(q,i)),texture($gn,vec3(ro*q*.27,i)),lo*.6);
    float w=max(0.,wt[i]*(.35+t.a)-top*.75);top=max(top,wt[i]*(.35+t.a));float f=w/(w+.05);T=mix(T,t,f);B=mix(B,n,f);}
  vec3 c=T.rgb*T.rgb,n=B.xyz*2.-1.;float ao=.35+.65*B.a;
  float mv=fb(p.xz*.021+50.),mw=vn(p.xz*.9)*.6+vn(p.xz*.17+3.)*.4;c=mix(c,c*mix(vec3(1),vec3(1.75,1.35,.75),smoothstep(.45,.8,$T.y)*(1.-$sea.z))*mix(vec3(.8,.92,.85),vec3(1.45,1.18,.62),smoothstep(.40,.68,mv))*(.62+.7*mw),mead);c*=.8+.5*fb(p.xz*.4+30.);
  if(rock>.01){                                                     // granite: grey-white crystal, cracked in long joints, streaked dark where water runs down it
    vec3 w=tri(p,N,1.),q=p*.045;float f1=fb(q.zy)*w.x+fb(q.xz)*w.y+fb(q.xy)*w.z;q=p*.6;float f2=fb(q.zy)*w.x+fb(q.xz)*w.y+fb(q.xy)*w.z;vec2 l=abs(N.x)>abs(N.z)?p.zy:p.xy;
    float wall=smoothstep(.72,.40,N.y),st=fb(vec2(l.x*.035+vn(l*.02)*1.5,l.y*.006)+3.),s2=vn(vec2(l.x*.45+vn(l*.11)*2.,l.y*.03)),
    j1=vn(vec2(l.x*.06+l.y*.016,l.y*.007)*1.6),j2=vn(vec2(l.x*.02-l.y*.03,l.y*.05)+9.),j3=vn(vec2(l.x*.21+l.y*.05,l.y*.02)),
    cr=(1.-.75*smoothstep(.030,.0,abs(j1-.5))*wall)*(1.-.6*smoothstep(.035,.0,abs(j2-.5)))*(1.-.45*smoothstep(.05,.0,abs(j3-.5))*wall*step(z,2500.));
    vec3 gc=mix(vec3(.27,.255,.235),vec3(.47,.45,.415),smoothstep(.25,.75,f1*.6+f2*.5));gc=mix(gc,vec3(.145,.14,.135),wall*smoothstep(.55,.78,st+.18*(s2-.5)+.15*(f2-.5))*.7);gc=mix(gc,vec3(.40,.30,.195),smoothstep(.58,.8,f1+.25*(st-.5))*.4);
    float sp=z<30.?vn(p.xz*90.+p.y*70.):.5;gc*=(.70+.30*cr)*(.75+.5*sp);gc=mix(gc,vec3(.10,.12,.06),(1.-wall)*smoothstep(.6,.8,f2)*.4*(1.-up));
    c=mix(c,gc,rock);ao=mix(ao,.45+.55*cr*(.6+.6*f2),rock);n*=1.-rock;
    N=bump(vP,N,rock*((f1-.5)*min(6.,z*.02)+(f2-.5)*.45+cr*min(.9,.15+z*.0012)+(sp-.5)*.012*smoothstep(12.,2.,z)));}
  c=mix(c,c*vec3(.40,.50,.42),smoothstep(110.,280.,z)*smoothstep(.06,.5,cq.x)*(1.-rock*.5));                 // under trees too far to cast their own shadows
  if(vK.y>.01){                                                     // the forest far off, crown by crown, lit from the side
    float cs=cq.y*.22+3.;cs=cs<4.5?4.:cs<6.?5.:7.;vec2 q=p.xz/cs;ivec2 kk=ivec2(floor(q));float m=9.,id=0.;vec2 dd=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec4 r=rnd(kk+ivec2(x,y));vec2 d=q-vec2(kk+ivec2(x,y))-r.xy;float l=dot(d,d)*(.8+.5*r.z);if(l<m){m=l;id=r.w;dd=d;}}
    float cf=smoothstep(id*.5+.05,id*.5+.30,cq.x)*vK.y*smoothstep(1.9,1.1,k),lz=smoothstep(3000.,900.,z);
    vec3 t=turn(mix(vec3(.022,.040,.018),vec3(.055,.085,.03),id*id),id>.8&&cq.y<16.?2:0,fract(id*17.));c=mix(c,t*mix(.75,1.25-.95*m,lz),cf);N=normalize(mix(N,normalize(N+vec3(dd.x,.0,dd.y)*2.4*lz),cf));ao=mix(ao,mix(.6,1.-.6*m,lz),cf);n*=1.-cf;}
  N=normalize(N+vec3(n.x,0,n.y)*mix(1.,.5,lo));
  c*=mix(1.,.45,max(wet*.8,$T.z*.7));
  if(ic>0.){                                                        // the glacier: white where it is crushed, blue in its cracks, striped with the rubble it carries
    vec2 q=p.xz;float w=vn(q*.0009)*2.,mo=smoothstep(.68,.76,vn(vec2(q.x*.00035+w*.3,q.y*.0095+w*1.7+3.))+.16*(a-.5)),cr=smoothstep(.15,.02,abs(vn(vec2(q.x*.034+vn(q*.008)*3.,q.y*.0052))*2.-1.))*smoothstep(.42,.6,vn(q*.0021+9.));
    vec3 e=mix(mix(vec3(.50,.62,.71),vec3(.76,.82,.87),fb(q*.31)),vec3(.12,.31,.46),cr);e=mix(e,vec3(.19,.175,.155)*(.6+.8*b),mo*mix(.9,.4,max($ice-1.,0.)));c=mix(c,e,ic);ao=mix(ao,1.-.6*cr,ic);N=bump(vP,N,ic*(-cr*min(5.,.6+z*.01)+(a-.5)*1.2+(b-.5)*.3));}
  float sn=smoothstep(-80.,160.,p.y-$snl+240.*(a2-.5)+60.*(a-.5))*smoothstep(1.25,.75,k+.4*(b-.5))*(1.-wet)*(1.-ic*.8);c=mix(c,vec3(.80,.84,.90),sn*(1.-vK.y*.55*smoothstep(.2,.6,cq.x)));
  ao*=mix(1.,nr.a*1.35,ew);
  o0=vec4(sqrt(c),vK.y*.10*cq.x);o1=vec4(N*.5+.5,clamp(ao,0.,1.));
}`;
const pG = prog(GV, GF);
export const ground = () => { g.disable(2884); U.$gn1 = N1; [0, 1].map((i) => { U.$lv = i; use(pG); g.bindVertexArray(vg[i]); g.drawElementsInstanced(4, ng[i], 5125, 0, i ? 12 : 1); }); };
// ---- once: slopes, and how much sky each place sees, from sixteen looks to the horizon
{ const w = 1744, h = 800, t = U.$nr = tex(w, h, 32856, 0, 11, 1); to(fbo([t])); quad(prog(0, LAND + G`out vec4 o;void main(){vec2 p=(gl_FragCoord.xy-.5)*8.+WI.xy;float h=raw(p),e=4.;vec3 n=normalize(vec3(raw(p-vec2(e,0))-raw(p+vec2(e,0)),2.*e,raw(p-vec2(0,e))-raw(p+vec2(0,e))));
  float s=0.;for(float k=0.;k<16.;k++){vec2 d=vec2(cos(k*.3927+.2),sin(k*.3927+.2));float m=0.;for(float r=12.;r<4000.;r*=1.5){vec2 q=p+d*r;ivec2 i=ivec2(r<300.?(q-WI.xy)/4.+.5:(q-WO.xy)/64.);m=max(m,((r<300.?texelFetch($h0,clamp(i,ivec2(0),ivec2(3487,1599)),0).x:texelFetch($h1,clamp(i,ivec2(0),ivec2(535,335)),0).x)-h-2.)/r);}s+=1.-m/sqrt(1.+m*m);}o=vec4(n*.5+.5,s/16.);}`)); mips(t); }
// ---- the mountains' shadows: for every place, the height below which the sun is hidden. Each pass looks twice as far along the light
const SW = 872, SH = 400; const sx = [0, 1].map(() => tex(SW, SH, 33326, 0, 1, 1, 1)), sa = sx.map((t) => fbo([t])); const pH = prog(0, LAND + G`out vec4 o;uniform vec4 $sd;uniform highp sampler2D $s0;
float at(vec2 q){vec2 i=floor(q),f=q-i;ivec2 k=ivec2(i),m=textureSize($s0,0)-1;vec4 v=vec4(texelFetch($s0,clamp(k,ivec2(0),m),0).x,texelFetch($s0,clamp(k+ivec2(1,0),ivec2(0),m),0).x,texelFetch($s0,clamp(k+ivec2(0,1),ivec2(0),m),0).x,texelFetch($s0,clamp(k+1,ivec2(0),m),0).x);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
void main(){vec2 c=gl_FragCoord.xy-.5;if($sd.z<0.){vec2 p=(c+.5)*16.+WI.xy;float m=raw(p+$sd.xy*26.)-26.*$sd.w;for(float r=1.;r<3.;r++){vec2 q=p+$sd.xy*4100.*r;m=max(m,spl($h1,(q-WO.xy)/64.-.5)-4100.*r*$sd.w);}o=vec4(m);return;}vec2 q=c+$sd.xy*$sd.z;float s=at(c),t=any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(textureSize($s0,0)-1)))?-1e5:at(q)-$sd.z*16.*$sd.w;o=vec4(max(s,t));}`);
let last = [9, 9, 9]; export const thaw = () => last = [9, 9, 9]; export const hills = (L) => {               // L: toward the light
  if (hypot(L[0] - last[0], L[1] - last[1], L[2] - last[2]) < .0025) return; last = L; const l = hypot(L[0], L[2]) || 1e-3, d = [L[0] / l, L[2] / l], t = max(L[1], .01) / l; let k = 0;
  U.$s0 = U.$nt; U.$sd = [...d, -1, t]; to(sa[0]); quad(pH); for (let r = 1; r < 300; r *= 2) { U.$s0 = sx[k]; k ^= 1; U.$sd = [...d, r, t]; to(sa[k]); quad(pH); } U.$sh0 = sx[k];
};
