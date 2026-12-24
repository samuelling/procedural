// Running water: every stream a ribbon along its measured course, white where it drops, and in the great falls a veil that
// comes away from the cliff, breaks into comets and ends in mist.
import { g, G, U, prog, use, to } from './gl.js'; import { VIEW, HG2, T } from './light.js'; import { SKY } from './sky.js'; import { RIV, raw } from './land3.js'; import { min, max, hypot, mix, cl, smooth } from './math.js';
const V = [], I = []; export const FALLS = [];
// the falls: stretches steeper than a man can climb, from the lip down to where the water lands
RIV.map((q, si) => { const n = q.length; q.map((v, i) => { const p = q[max(i - 1, 0)], w = q[min(i + 1, n - 1)]; v[7] = (w[2] - p[2]) / (hypot(w[0] - p[0], w[1] - p[1]) || 1); });
  for (let i = 0; i < n; i++) if (q[i][7] > 1.2) { let j = i; while (j < n - 1 && (q[j + 1][7] > .75 || q[min(j + 2, n - 1)][7] > 1)) j++; const h = q[j][2] - q[i][2]; if (h > 25) { FALLS.push({ x: q[i][0], z: q[i][1], y: q[i][2], top: q[j][2], h, w: q[i][3], tx: q[j][0], tz: q[j][1], s: si }); for (let k = i + 1; k < j; k++) q[k][8] = 1; } i = j; }
});
FALLS.push({ x: -3292, z: 752, y: 1440, top: 1936, h: 496, w: 6, tx: -3292, tz: 692, s: -1, early: 1 });                  // Horsetail Fall: too small for the map of streams, runs only while its patch of snow melts
const add = (P, A, b) => P.map((r, i) => { for (let k = 0; k < A; k++) { V.push(...r[k]); if (i && k && !r[k].cut) { const q = b + i * A + k; I.push(q - A - 1, q - A, q - 1, q - 1, q - A, q); } } });
RIV.map((q) => { let s = 0; const n = q.length, A = 5;
  add(q.map((v, i) => { const p = q[max(i - 1, 0)], dr = v[7], off = cl(dr - 1.2, 0, 3) * 1.6; if (i) s += hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]);
    const wd = v[3] * (dr > 1 ? .8 : 1) + (dr < .3 ? 4 : 1.5); return Array.from({ length: A }, (_, k) => { const a = (k / (A - 1) - .5) * wd, r = [v[0] - v[5] * off + v[6] * a, v[2] - (dr < .3 ? .79 : -.3), v[1] - v[6] * off - v[5] * a, s, a, v[3], min(dr, .8), -v[5], -v[6]]; r.cut = v[8] || p[8]; return r; }); }), A, V.length / 9); });
// a fall leaves its lip and curves down: water thrown out by its own speed, but where the rock stands farther out it runs over the rock. Rows from lip to foot, wider as it drops
FALLS.map((f) => { const dx = f.x - f.tx, dz = f.z - f.tz, D = hypot(dx, dz) || 1, X = dx / D, Z = dz / D, n = 60, A = 13, T = raw(f.tx, f.tz); f.dx = X; f.dz = Z;
  add(Array.from({ length: n + 1 }, (_, i) => { const o = (D + 9) * i / n, wd = (f.w * .55 + 3) * (1 + 1.7 * i / n); return Array.from({ length: A }, (_, k) => { const a = (k / (A - 1) - .5) * wd, x = f.tx + X * o - Z * a, z = f.tz + Z * o + X * a, s = min(o * o / 4, max(0, T - raw(x, z))); return [x, T + .5 - s, z, s, a, wd, (f.early ? 12 : 9) + cl(s / f.h), X, Z]; }); }), A, V.length / 9); });
const va = g.createVertexArray(); g.bindVertexArray(va); g.bindBuffer(34962, g.createBuffer()); g.bufferData(34962, new Float32Array(V), 35044); [3, 4, 2].map((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, 5126, false, 36, [0, 12, 28][i]); }); g.bindBuffer(34963, g.createBuffer()); g.bufferData(34963, new Uint32Array(I), 35044);
const pW = prog(G`layout(location=0)in vec3 a;layout(location=1)in vec4 b;layout(location=2)in vec2 c;uniform mat4 $vp;out vec3 vP;out vec4 vB;out vec2 vC;void main(){vP=a-$cam;float R=dot(vP.xz,vP.xz);vP.y-=R*6.8e-8;if(b.w>8.)vP*=.988;vB=b;vC=c;gl_Position=$vp*vec4(vP,1);}`, HG2 + SKY + VIEW + G`
in vec3 vP;in vec4 vB;in vec2 vC;uniform sampler2D $l;uniform float $flow,$hf;out vec4 o;
float wv(vec2 p,float t){return vn(p*vec2(1.6,.8)+vec2(0,t*.9))*.5+vn(p*vec2(4.3,2.6)+vec2(t*.3,t*1.7))*.28+vn(p*vec2(11.,8.)+vec2(0,t*3.))*.12;}
void main(){
  vec3 p=vP+$cam,V=normalize(vP);float z=dot(vP,$F),t=$T.x,dr=vB.w,w=vB.z*.5;if(z>vB.z*90.+300.&&dr<.95)discard;vec2 q=vec2(vB.y,vB.x),u=gl_FragCoord.xy*$px;vec4 b=texture($l,u);if(b.a<z)discard;
  float s=shd(vP,.05),op=opn(vP);vec3 sk=amb(vec3(0,1,0))*op;
  if(dr>8.){                                                        // a fall: strands, and comets with a sharp head and a long tail
    float fl=$flow;if(dr>11.){dr-=3.;fl=$hf;}float e=dr-9.,x=vB.y,v=t*20.-2.*sqrt(9.+20.*vB.x),W=vB.z*.5,a=abs(x)/W,r=vn(vec2(x*.9+3.,v*.03)),d=0.;
    for(float k=0.;k<4.;k++){float c=.5+k*.75+k*k*.3,L=34./(1.+k*.7);vec2 q=vec2(x*c+r*1.6+k*7.3,v*(1.+.13*k)/L);float i=floor(q.x);vec4 h=rnd(ivec2(int(i),int(k)*9));float p=fract(q.y+h.x*7.),f=q.x-i-.5;d+=exp(-p*3.4)*smoothstep(0.,.05,p)*max(0.,1.-f*f*(3.2+p*2.))*(.5+.9*h.y)*.42;}
    d=d*(.55+.9*vn(vec2(x*5.,v*.35)))+smoothstep(.35,.0,e)*.55*(.6+.6*r);
    d*=smoothstep(1.,.30,a+(r-.5)*.9*(.3+e))*mix(.12,1.5,fl)*(1.-.35*e)*step(.02,fl);float A=(1.-exp(-d*2.6))*(1.-smoothstep(.93,1.,e)*.6);
    vec3 c=vec3(.90,.93,.96)*($sc*s*(.13+.16*max(0.,$li.y)+.5*hg2(dot(V,$li)))*(.65+.5*d)+sk*.95);vec4 f=air(vP/z,z);o=vec4(mix(b.rgb,c*f.w+f.xyz,A),b.a);return;}
  if(dr>.55){float a=abs(vB.y)/(w+.4),n=vn(q*vec2(2.,.5)+vec2(0,t*3.))*.6+vn(q*vec2(6.,1.6)+vec2(0,t*7.))*.4,A=smoothstep(1.1,.5,a+(n-.5)*.8)*smoothstep(.55,.75,dr)*clamp($flow*2.,.15,1.)*(.45+.55*n);   // a cascade over rock
    vec4 f=air(vP/z,z);o=vec4(mix(b.rgb,vec3(.8,.84,.87)*($sc*s*.26+sk*.9)*(.6+.6*n)*f.w+f.xyz,A),b.a);if(dr>.75)return;b=o;}
  float sl=clamp(dr,0.,.6),e=.04+z*.004,a=wv(q,t),k=(.05+.9*sl)/(1.+z*.02),d=b.a-z;
  vec2 nn=vec2(a-wv(q+vec2(e,0),t),a-wv(q+vec2(0,e),t))/e*k,X=vec2(vC.y,-vC.x);vec3 N=normalize(vec3(X*nn.x+vC*nn.y,1.).xzy);
  vec2 uv=u+vec2(dot(N.xz,normalize($R.xz)),dot(N.xz,normalize($F.xz)))*vec2(-.10,.16)*min(d,.6)/(1.+z*.25);vec4 c=texture($l,uv);if(c.a<z)c=b;d=(c.a-z)*length(vP)/z*max(-V.y,.04)*1.3;
  vec3 B=exp(-d*vec3(.75,.36,.42)),bd=c.rgb*(.45+.55*B)*B+(1.-B)*vec3(.014,.030,.026)*($sc*s*.4+sk);
  vec3 R=reflect(V,N);R.y=abs(R.y)+.001;vec3 r=mix(sky(R,0.),amb(R)*vec3(.35,.5,.25),(1.-op)*.85);
  float st=.14+z*.02,x=st*ign(3.);for(int i=0;i<34;i++){vec3 v=scr(vP+R*x);if(v.z<.2)break;vec2 cu=clamp(v.xy,.002,.998);vec4 y=texture($l,cu);if(y.a<v.z&&y.a>v.z-st*2.5-x*.12){r=y.rgb;break;}if(v.y>1.05)break;st*=1.2;x+=st;}
  float F=.02+.98*pow(1.-max(dot(-V,N),0.),5.);vec3 H=normalize($li-V);c.rgb=mix(bd,r,F)+$sc*s*F*180.*pow(max(dot(N,H),0.),700.)*.6;
  // white water: threads of foam drawn out by the current, thicker where it drops
  vec2 fq=q*vec2(1.,.45)+vec2(0,t*.9);fq+=.55*vec2(vn(fq*.9+3.),vn(fq*.9+9.))-.27;float f1=abs(vn(fq*vec2(2.2,1.5))*2.-1.),f2=abs(vn(fq*vec2(5.3,3.1)+7.)*2.-1.),f3=vn(fq*vec2(17.,9.)),fm=(1.-f1)*.55+(1.-f2)*.33+f3*.24,ft=mix(1.04,.46,smoothstep(.02,.42,sl))-.10*smoothstep(.5,.1,d);
  float fo=smoothstep(ft,ft+.22,fm)*(z<200.?1.:.8);c.rgb=mix(c.rgb,vec3(.78,.82,.83)*($sc*s*.27+sk*.95)*(.7+.45*f3),fo*.92);
  float in_=smoothstep(.0,.10,d);vec4 f=air(vP/z,z);o=vec4(mix(b.rgb,c.rgb*f.w+f.xyz,in_),mix(b.a,z,step(.5,in_)));
}`);
// the mist at the foot of each fall: soft puffs, blown and thinned as they rise; with the sun behind you they carry a rainbow
const pS = prog(G`uniform mat4 $vp;uniform vec3 $R,$P;uniform vec4 $wind,$fa[24];uniform float $flow;out vec3 vP;out vec2 vU;out float vA;
void main(){int i=gl_InstanceID;vec4 f=$fa[(i/220)*2],h=$fa[(i/220)*2+1];vec4 r=rnd(ivec2(i,7)),q=rnd(ivec2(i,91));float l=5.+7.*r.x,p=fract($T.x/l+r.y),S=clamp(f.w*.11,3.,34.)*(.35+p*1.3)*(.6+.8*q.x),k=clamp(f.w*.16,5.,46.),up=step(.72,q.w);
  vec3 c=vec3((q.y-.5)*k*1.5,p*p*k*1.1+k*.1,(q.z-.2)*k*1.6*(.4+p));c.xz=mat2(-h.y,h.x,h.x,h.y)*c.xz;c+=f.xyz+vec3($wind.x,.1,$wind.y)*p*l*2.2;c=mix(c,vec3(f.x-h.x*h.z*(1.-pow(r.w,.6)),f.y+f.w*(1.-r.w)*.92,f.z-h.y*h.z*(1.-pow(r.w,.6)))+vec3($wind.x,-.6,$wind.y)*p*l*1.6+vec3(h.x,0,h.y)*(4.+p*10.),up);S*=mix(1.,.55,up);
  vec2 s=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vU=s;vA=smoothstep(0.,.15,p)*pow(1.-p,1.4)*clamp($flow*1.5,.05,1.)*clamp(f.w/90.,.25,1.)*mix(.16,.09,up);vP=c-$cam+(normalize($R)*s.x+normalize($P)*s.y)*S;gl_Position=f.w<1.?vec4(2,2,2,1):$vp*vec4(vP,1);}`, HG2 + VIEW + G`
in vec3 vP;in vec2 vU;in float vA;uniform sampler2D $l;out vec4 o;
void main(){float z=dot(vP,$F),d=texture($l,gl_FragCoord.xy*$px).a,l=dot(vU,vU);if(l>1.)discard;vec3 V=normalize(vP);float a=vA*(1.-l)*(1.-l)*clamp((d-z)/6.,0.,1.)*smoothstep(.5,8.,z)*(.6+.8*vn(vU*2.+vP.xy*.1));
  float s=shd(vP,.2),c=degrees(acos(clamp(dot(V,-$li),-1.,1.))),x=(c-40.4)/1.9;vec3 b=vec3(exp(-pow((x-.82)*3.6,2.)),exp(-pow((x-.52)*3.8,2.)),exp(-pow((x-.2)*3.6,2.)));x=(c-53.5)/-3.2;b+=.35*vec3(exp(-pow((x-.82)*3.6,2.)),exp(-pow((x-.52)*3.8,2.)),exp(-pow((x-.2)*3.6,2.)));
  o=vec4((vec3(.92,.95,.98)*($sc*s*(.10+hg2(dot(V,$li))*.9)+amb(vec3(0,1,0))*.8)+$sc*s*b*.30)*a,a);}`);
const FA = U.$fa = new Float32Array(96); export const spray = () => { const C = U.$cam, L = FALLS.map((f) => [hypot(f.x - C[0], f.z - C[2]), f]).filter((a) => a[0] < 5e3 && !a[1].early).sort((a, b) => a[0] - b[0]).slice(0, 6); if (!L.length || U.$flow < .03 || U.$ice > 0) return; FA.fill(0); L.map(([, f], i) => FA.set([f.x + f.dx * 4, f.y, f.z + f.dz * 4, f.h, f.dx, f.dz, hypot(f.x - f.tx, f.z - f.tz) + 5, 0], i * 8)); g.enable(3042); g.blendFuncSeparate(1, 771, 0, 1); U.$l = T.t[3]; use(pS); g.bindVertexArray(null); g.drawArraysInstanced(5, 0, 4, L.length * 220); g.disable(3042); };
export const water = () => { const { x, w, h } = T.t[3]; g.bindFramebuffer(36008, T.f[1].f); g.bindFramebuffer(36009, T.f[2].f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, 16384, 9728); to(T.f[2]); g.enable(2929); g.depthMask(false); g.disable(2884); U.$l = T.t[3]; if (!(U.$ice > 0)) use(pW), g.bindVertexArray(va), g.drawElements(4, I.length, 5125, 0); g.bindVertexArray(null); g.depthMask(true); g.disable(2929); };
