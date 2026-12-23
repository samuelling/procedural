// A square of measured ground as a block that can be turned: what was kept of it, what the rules add, and the real one.
import { g, G, U, prog, use, tex, fbo, to, quad } from './gl.js'; import './common.js'; import { mul } from './math.js';
export const N = 576, CELL = 45; const half = g && (g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
// ---- the invented relief of the 2 MB page (earth/land4.js): bumps, each half as wide and half as high as the last, and ravines that run down the slope
const RULE = G`uniform highp sampler2D $hk;uniform float $cut,$up;out vec4 o;
vec3 vnd(vec2 p){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.),w=30.*f*f*(f*(f-2.)+1.);ivec2 k=ivec2(i);float a=rnd(k).x,b=rnd(k+ivec2(1,0)).x,c=rnd(k+ivec2(0,1)).x,d=rnd(k+1).x,e=a-b-c+d;return vec3(a+(b-a)*u.x+(c-a)*u.y+e*u.x*u.y,w*vec2(b-a+e*u.y,c-a+e*u.x));}
vec3 gul(vec2 p,vec2 d){vec2 i=floor(p),f=p-i;vec3 r=vec3(0);float w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=f-g-rnd(ivec2(i+g)).xy;float e=exp(-dot(q,q)*2.6),m=dot(q,d)*6.283;r+=e*vec3(cos(m),-sin(m)*d);w+=e;}return r/w;}
float H(ivec2 k){return texelFetch($hk,clamp(k,ivec2(0),ivec2(${N - 1})),0).x;}
void main(){
  ivec2 k=ivec2(gl_FragCoord.xy);vec2 n=(vec2(k)-${N / 2}.)*${CELL}.,gr=vec2(H(k+ivec2(1,0))-H(k-ivec2(1,0)),H(k+ivec2(0,1))-H(k-ivec2(0,1)))/${CELL * 2}.;float h=H(k),sl=length(gr),s=0.,A=213.*3.7*mix(.2,1.,smoothstep(.002,.03,sl)),st=min(1.,.25+sl*2.4),md=.95;vec2 D=vec2(0);
  for(int i=0;i<11;i++){float fi=float(i),l=9000./exp2(fi),w=1.-smoothstep($cut*.4,$cut,l);if(l<90.)break;if(w>0.){float t=fi*2.4,c=cos(t),y=sin(t),B=A*(1.+1.9*exp(-(fi-1.6)*(fi-1.6)*.35))*mix(1.,.55,smoothstep(2.5,5.,fi)),e=i>0&&i<5?md*.85:0.;vec3 v=vnd(vec2(c*n.x-y*n.y,y*n.x+c*n.y)/l+vec2(fi*37.7,fi*91.3));v.yz*=mix(1.,-sign(v.x-.5),e);v.x=mix(v.x-.5,.23-abs(v.x-.5),e);D+=vec2(c*v.y+y*v.z,c*v.z-y*v.y)*B/l*w;s+=v.x*B*w*(i>3?st:1.)/(1.+.9*dot(D,D));}A*=.5;}
  vec2 S=gr+D*.8;float cr=smoothstep(1800.,2600.,h);for(int i=0;i<8;i++){float l=2600./exp2(float(i)*1.05),w=1.-smoothstep($cut,$cut*3.4,l);if(l<90.)break;float q=length(S),a=.075*l*w*smoothstep(.12,.7,q)*min(q,1.2);if(a>0.){vec3 e=gul(n/l+vec2(float(i)*11.3,float(i)*5.7),vec2(-S.y,S.x)/(q+1e-4));float v=clamp(.5+.5*e.x,0.,1.);s+=(mix(sqrt(v),1.-sqrt(1.-v),cr*.75)*2.-1.)*a*mix(1.,.6,cr);S+=e.yz*a/l*4.;}}
  o=vec4(s*$up,0,0,1);}`;
const V = G`uniform mat4 $vp;uniform highp sampler2D $h0,$h1,$ra,$rb;uniform vec4 $wt;out vec3 vP,vN;out float vS,vI;          // wt: from the last ground to the next (0 to 1), rules in the last, rules in the next, height drawn
float H(ivec2 k){k=clamp(k,ivec2(0),ivec2(${N - 1}));return mix(texelFetch($h0,k,0).x+texelFetch($ra,k,0).x*$wt.y,texelFetch($h1,k,0).x+texelFetch($rb,k,0).x*$wt.z,$wt.x);}
void main(){ivec2 k=ivec2(gl_VertexID%${N},gl_VertexID/${N});vS=0.;bool sk=gl_VertexID>=${N * N};if(sk){int e=gl_VertexID-${N * N},s=e/${N * 2},j=e%${N * 2}/2;vS=float(e&1);k=s==0?ivec2(j,0):s==1?ivec2(j,${N - 1}):s==2?ivec2(0,j):ivec2(${N - 1},j);}
  float h=H(k),y=vS>0.?300.:h;vI=mix(abs(texelFetch($ra,k,0).x)*$wt.y,abs(texelFetch($rb,k,0).x)*$wt.z,$wt.x);vN=sk?vec3(0):vec3(H(k-ivec2(1,0))-H(k+ivec2(1,0)),${CELL * 2}.,H(k-ivec2(0,1))-H(k+ivec2(0,1)));vP=vec3(float(k.x)-${N / 2 - .5},h,float(k.y)-${N / 2 - .5});gl_Position=$vp*vec4(vP.x,(y-1500.)*$wt.w/${CELL}.,vP.z,1);}`;
const F = G`in vec3 vP,vN;in float vS,vI;uniform float $tint;out vec4 o;void main(){vec3 c;if(dot(vN,vN)<.5){float t=clamp(vS,0.,1.);c=mix(vec3(.10,.13,.10),vec3(.035,.05,.035),t);o=vec4(sqrt(c),1);return;}
  vec3 N=normalize(vN);float d=max(dot(N,$sun),0.),k=1.-N.y,h=vP.y+240.*(vn(vP.xz*.11)-.5);vec3 lo=mix(vec3(.055,.105,.040),vec3(.15,.165,.075),smoothstep(1500.,2300.,h)),rk=vec3(.215,.20,.18),sn=vec3(.74,.80,.86);
  c=mix(lo,rk,max(smoothstep(2150.,2650.,h),smoothstep(.26,.46,k)));c=mix(c,sn,smoothstep(2750.,3250.,h)*smoothstep(.62,.36,k));
  c=mix(c,vec3(.95,.50,.10),$tint*.55*smoothstep(4.,45.,vI));c*=d*vec3(2.5,2.25,1.9)+vec3(.20,.27,.36)*(.55+.45*N.y);o=vec4(pow(1.-exp(-c*1.35),vec3(.4545)),1);}`;
let pR, pV, va, n = 0, fa = [], tx = []; export const slots = tx;
export const init = () => {
  pR = prog(0, RULE); pV = prog(V, F); const I = new Uint32Array((N - 1) * (N - 1) * 6 + 4 * (N - 1) * 6); for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const q = j * N + i; I[n++] = q; I[n++] = q + N; I[n++] = q + 1; I[n++] = q + 1; I[n++] = q + N; I[n++] = q + N + 1; } for (let s = 0; s < 4; s++) for (let i = 0; i < N - 1; i++) { const q = N * N + s * N * 2 + i * 2; I[n++] = q; I[n++] = q + 1; I[n++] = q + 2; I[n++] = q + 2; I[n++] = q + 1; I[n++] = q + 3; }
  va = g.createVertexArray(); g.bindVertexArray(va); g.bindBuffer(34963, g.createBuffer()); g.bufferData(34963, I, 35044); g.bindVertexArray(null);
  for (let i = 0; i < 3; i++) tx.push(tex(N, N, 33326, 0, 1, 1, 1)); for (let i = 0; i < 2; i++) { const t = tex(N, N, 34842, 0, 1, 1, 1); fa.push(fbo([t])); tx.push(t); } g.bindFramebuffer(36160, null);
};
export const load = (i, A) => { g.activeTexture(33984); g.bindTexture(3553, tx[i].x); g.pixelStorei(3317, 1); g.texSubImage2D(3553, 0, 0, 0, N, N, 6403, 5126, A); };
// the rules' relief on ground i, for all bumps narrower than cut metres; kept in slot k (0 or 1)
export const rules = (i, k, cut) => { U.$hk = tx[i]; U.$cut = cut; U.$up = 1.25 * (cut / 225) ** .28; g.disable(3089); g.disable(2929); g.disable(3042); to(fa[k]); quad(pR); g.bindFramebuffer(36160, null); };
// what the rules made, read back: added to the heights H
export const made = (k, H) => { const F = new Float32Array(N * N * 4), o = H.slice(); g.bindFramebuffer(36160, fa[k].f); g.readPixels(0, 0, N, N, 6408, 5126, F); g.bindFramebuffer(36160, null); for (let i = 0; i < o.length; i++) o[i] += F[i * 4]; return o; };
export const view = (a, b, ka, kb, wt, ang, w, h, tint) => {
  U.$h0 = tx[a]; U.$h1 = tx[b]; U.$ra = tx[3 + ka]; U.$rb = tx[3 + kb]; U.$wt = wt; U.$tint = tint; const el = .50, D = 1500, c = Math.cos(ang), s = Math.sin(ang), ct = Math.cos(el), st = Math.sin(el), f = 4.35 * Math.min(1, w / h / 1.35), nn = 300, ff = 3200;
  const M = [c, -s * st, s * ct, 0, 0, ct, st, 0, -s, -c * st, c * ct, 0, 0, 4, -D, 1], Q = [f * h / w, 0, 0, 0, 0, f, 0, 0, 0, 0, (ff + nn) / (nn - ff), -1, 0, 0, 2 * ff * nn / (nn - ff), 0];
  U.$vp = mul(Q, M); const L = [-.62, .52, -.32], l = Math.hypot(...L); U.$sun = [c * L[0] + s * L[2], L[1], -s * L[0] + c * L[2]].map((v) => v / l); g.enable(2929); g.depthFunc(515); g.depthMask(true); g.disable(2884); g.disable(3042); use(pV); g.bindVertexArray(va); g.drawElements(4, n, 5125, 0); g.bindVertexArray(null);
};
