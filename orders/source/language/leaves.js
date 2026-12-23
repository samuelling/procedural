// The leaf sheets of the worlds (engine/tex.js), drawn one at a time when a tree on this page wants one.
import { g, G, U, prog, tex, fbo, to, quad, mips } from './gl.js'; import './common.js'; import { CARDS as ALL, BARK } from './kinds.js';
export const CARDS = ALL; const S = 256, MOST = 12;
const F = G`
uniform vec4 $q[4];layout(location=0)out vec4 a;layout(location=1)out vec4 b;
float h1(float n){return fract(sin(n*91.345)*47453.5);}
vec2 rt(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
vec3 c=vec3(0),n=vec3(0,0,1);float al=0.,z=-1.,tp=0.;
void lf(vec2 e,float an,float l,float h){
  float u=e.y/l;if(u<0.||u>1.||h<z)return;vec4 C=$q[2];
  float w=$q[1].w*pow(u,C.x)*pow(1.-u,C.y)*2.*(1.-.5*step(.1,C.z)*pow(abs(sin(u*PI*C.z)),1.5)),v=e.x/w;if(abs(v)>1.)return;
  z=h;al=1.;float k=fract(h*17.),K=$q[3].w,ve=smoothstep(.12,.0,abs(v))+.5*smoothstep(.7,1.,cos((u*8.-abs(v)*1.5)*6.283));
  c=$q[3].xyz*(.7+.6*k)*(K==0.?(1.+ve*.35)*(1.-.2*abs(v)):.75+.5*u);if(K==0.)c*=mix(vec3(1),vec3(1.5,1.15,.6),step(.9,k)*.6);
  n=normalize(vec3(rt(vec2(K==1.?v:sign(v)*(.25+.25*abs(v))+(k-.5)*.6,(fract(k*7.)-.5)*.6),an),1));
}
void main(){
  vec4 A=$q[0],B=$q[1];vec2 p=gl_FragCoord.xy/${S}.-vec2(.5,0);p.x*=$q[2].w;vec3 br=vec3(.10,.07,.045);
  if($q[3].w<2.&&A.x>1.){p.x+=.035*sin(p.y*3.);float w=mix(.0075,.003,p.y);if(abs(p.x)<w&&p.y<.95){al=1.;z=.4;c=$q[3].w==1.&&B.x<20.?$q[3].xyz*.8:br;n.x=p.x/w;}}
  bool K=$q[3].w==2.;for(float i=0.;i<A.x;i++)for(float s=-1.;s<2.;s+=2.){
    float r=h1(i*2.+s),f=(i+(s>0.?.5:0.))/A.x,L=A.z*(1.-A.w*f)*smoothstep(-.25,.2,f)*(.8+.35*r),an=K?i*.698:(A.y+(r-.5)*.3)*s;
    vec2 q=rt(p-vec2(0,K?.5:.02+f*.92*step(1.5,A.x)),an);q.x+=(r-.5)*q.y*q.y;
    if(q.y<0.||q.y>L+B.z)continue;
    if(abs(q.x)<.0028&&q.y<L&&z<.4)al=1.,z=.4,c=br,n=vec3(q.x*200.,0,1);
    float t=sign(q.x),j=min(floor((q.y-abs(q.x)*(B.y>0.?1./tan(B.y):0.))/L*B.x),B.x-1.);
    for(float k=-1.;k<2.;k++){float m=j+k,h=h1(m*7.+i*31.+s*3.+t);if(m>=0.&&m<B.x){float g=(B.y+(h-.5)*.5*step(.1,B.y))*t;
      lf(rt(q-vec2(0,(m+.5)/B.x*L),g),an+g,B.z*(.7+.6*h)*(1.-.35*m/B.x),h);}}if($q[3].w==1.&&z==z)tp=max(tp*step(q.y+.02,0.),q.y/(L+B.z));
    if(B.y>0.)lf(q-vec2(0,L),an,B.z,h1(i+s));
  }
  if($q[3].w==1.)c*=mix(vec3(.72,.78,.75),vec3(1.3,1.28,1.05),clamp(tp*.8+.35*p.y,0.,1.));
  if(al==0.)c=$q[3].xyz*.9;a=vec4(sqrt(c),al);b=vec4(n*.5+.5,al);
}`;
let P = null; const at = new Array(MOST).fill(-1); let turn = 0;
// which layer holds this leaf; it is drawn if it is not there yet
export const layer = (leaf) => {
  if (!P) { P = prog(0, F); const n = 1 + Math.log2(S); U.$la = tex(S, S, 32856, MOST, n, 1); U.$ln = tex(S, S, 32856, MOST, n, 1); }
  const i = at.indexOf(leaf); if (i >= 0) return i; const k = turn++ % MOST; at[k] = leaf;
  U.$q = CARDS[leaf]; const f = fbo([U.$la, U.$ln], 0, k); to(f); g.disable(3089); g.disable(3042); g.disable(2929); quad(P); g.bindFramebuffer(36160, null); g.deleteFramebuffer(f.f); mips(U.$la); mips(U.$ln); return k;
};
export const bark = BARK;
