// Pictures nobody stored: leaves, sprays, fronds and forest floor, drawn once by the graphics card when the page opens.
import { g, G, U, phone, lite, prog, tex, fbo, to, quad, mips } from './gl.js';
export const LS = 512 >> phone, GS = [lite ? 640 : 1024, 512, 512][phone];
export { CARDS } from './kinds.js'; import { CARDS, GROUNDS, LK } from './kinds.js';
// which scan stands for which painted leaf: a row of single leaves, or a whole spray (how much wider, whether others stand behind it)
const L_ = 'oak redoak maple beech birch hazel lime willow laurel broad elm ivy'.split(' '), lf_ = (k) => [L_.indexOf(k), -1, 1, 0], sp_ = (i, w, m = 1) => [-1, i, w, m];
export const SCAN = { oak: lf_('oak'), redoak: lf_('redoak'), maple: lf_('maple'), beech: lf_('beech'), birch: lf_('birch'), nothofagus: lf_('birch'), hazel: lf_('hazel'), hazelb: lf_('hazel'), laurelb: lf_('laurel'), willowb: lf_('willow'), sage: lf_('willow'), poplar: lf_('lime'), lime: lf_('lime'), ash: lf_('elm'), willow: lf_('willow'), gum: lf_('willow'), olive: lf_('willow'), laurel: lf_('laurel'), holm: lf_('laurel'), manzanita: lf_('laurel'), berryb: lf_('laurel'), baobab: lf_('laurel'), broad: lf_('broad'), leaf: lf_('maple'), fir: sp_(0, .85), larch: sp_(1, .74), spruce: sp_(1, .68), redwood: sp_(0, .8), pine: sp_(2, 1.5), scots: sp_(2, 1.35), cypress: sp_(6, 1.1), cedar: sp_(5, 1.2), frond: sp_(4, 2.1, 0) };
let SC = 0; U.$lq = [-1, -1, 1, 0]; U.$lfa = tex(1, 1, 32856); U.$lfb = tex(1, 1, 32856);
export const leafScans = (a, b) => { const T = (m) => { const t = tex(m.width, m.height, 32856, 0, 8, 1); g.bindTexture(3553, t.x); g.texSubImage2D(3553, 0, 0, 0, m.width, m.height, 6408, 5121, m); g.generateMipmap(3553); m.close(); return t; }; U.$lfa = T(a); U.$lfb = T(b); SC = 1; CARDS.map((c) => { c.done = 0; }); bakeLeaves(); };
const F = G`
uniform vec4 $q[4];layout(location=0)out vec4 a;layout(location=1)out vec4 b;
float h1(float n){return fract(sin(n*91.345)*47453.5);}
vec2 rt(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
vec3 c,n=vec3(0,0,1);float al,z=-1.${TIER>2?G`,tp=0.`:''};
uniform sampler2D $lfa,$lfb;uniform vec4 $lq;           // scanned leaves and sprays: which of them | how wide a spray, how it is drawn out
void lf(vec2 e,float an,float l,float h){                         // one leaf, from its stalk up e.y
  float u=e.y/l;if(u<0.||u>1.||h<z)return;vec4 C=$q[2];
  if($lq.x>=0.){float X=e.x/l;if(abs(X)>.49)return;float q_=fract(h*5.3)*4.;if($lq.x==8.&&q_<.8)q_+=1.+mod(floor(h*997.),3.);vec4 t=textureLod($lfa,vec2((floor(q_)+.5+(fract(h*31.)<.5?X:-X))/4.,($lq.x+1.-clamp(u,.004,.996))/12.),max(0.,log2(256./(l*${LS}.))-.4));if(t.a<.5)return;z=h;al=1.;c=$q[3].xyz*t.rgb*t.rgb*4.*(.72+.55*fract(h*17.));
    n=normalize(vec3(rt(vec2(sign(X)*(.2+.5*abs(X))+(fract(h*17.)-.5)*.6,(fract(h*7.)-.5)*.6),an),1));return;}
  float w=$q[1].w*pow(u,C.x)*pow(1.-u,C.y)*2.*(1.-.5*step(.1,C.z)*pow(abs(sin(u*PI*C.z)),1.5)),v=e.x/w;if(abs(v)>1.)return;
  z=h;al=1.;float k=fract(h*17.),K=$q[3].w,ve=smoothstep(.12,.0,abs(v))+.5*smoothstep(.7,1.,cos((u*8.-abs(v)*1.5)*6.283));
  c=$q[3].xyz*(.7+.6*k)*(K==0.?(1.+ve*.35)*(1.-.2*abs(v)):.75+.5*u);if(K==0.)c*=mix(vec3(1),vec3(1.5,1.15,.6),step(.9,k)*.6);
  n=normalize(vec3(rt(vec2(K==1.?v:sign(v)*(.25+.25*abs(v))+(k-.5)*.6,(fract(k*7.)-.5)*.6),an),1));
}
// a whole spray, and two more behind it, each turned its own way
void spray(vec2 p,float s,float an,float zz){if(al>.5)return;vec2 q=rt(p,an)/s;q.x/=$lq.z;if(q.y<0.||q.y>1.||abs(q.x)>.497)return;float C=$lq.y,l=max(0.,log2(512./(s*${LS}.))-.3);vec2 o=vec2(mod(C,4.),floor(C/4.)),e=vec2(1.5/512.,0);vec2 u=vec2((o.x+.5+q.x)/4.,(o.y+1.-clamp(q.y,.003,.997))/2.);vec4 t=textureLod($lfb,u,l);if(t.a<.42)return;al=1.;c=$q[3].xyz*t.rgb*t.rgb*4.2*mix(vec3(.62,.70,.72),vec3(1),zz)*mix(.72,1.2,clamp(length(vec2(q.x*2.,q.y-.3)),0.,1.));
  vec2 d=vec2(textureLod($lfb,u-e/vec2(4,2),l+1.).a-textureLod($lfb,u+e/vec2(4,2),l+1.).a,textureLod($lfb,u+e.yx/vec2(4,2),l+1.).a-textureLod($lfb,u-e.yx/vec2(4,2),l+1.).a);n=normalize(vec3(rt(d*1.1+vec2(q.x*1.2,0),-an),1));}
void main(){
  if($lq.y>=0.){vec2 p=gl_FragCoord.xy/${LS}.-vec2(.5,0);p.x*=$q[2].w;al=0.;c=vec3(0);spray(p,.98,0.,1.);if($lq.w>0.){spray(p-vec2(0,.10),.66,.62,.75);spray(p-vec2(0,.17),.62,-.66,.7);spray(p-vec2(0,.40),.5,.5,.6);spray(p-vec2(0,.46),.46,-.52,.55);}a=vec4(sqrt(c),al);b=vec4(n*.5+.5,al);return;}
  vec4 A=$q[0],B=$q[1];vec2 p=gl_FragCoord.xy/${LS}.-vec2(.5,0);p.x*=$q[2].w;vec3 br=vec3(.10,.07,.045);
  if($q[3].w<2.&&A.x>1.){p.x+=.035*sin(p.y*3.);float w=mix(.0075,.003,p.y);if(abs(p.x)<w&&p.y<.95){al=1.;z=.4;c=$q[3].w==1.&&B.x<20.?$q[3].xyz*.8:br;n.x=p.x/w;}}
  bool K=$q[3].w==2.;for(float i=0.;i<A.x;i++)for(float s=-1.;s<2.;s+=2.){
    float r=h1(i*2.+s),f=(i+(s>0.?.5:0.))/A.x,L=A.z*(1.-A.w*f)*smoothstep(-.25,.2,f)*(.8+.35*r),an=K?i*.698:(A.y+(r-.5)*.3)*s;
    vec2 q=rt(p-vec2(0,K?.5:.02+f*.92*step(1.5,A.x)),an);q.x+=(r-.5)*q.y*q.y;
    if(q.y<0.||q.y>L+B.z)continue;
    if(abs(q.x)<.0028&&q.y<L&&z<.4)al=1.,z=.4,c=br,n=vec3(q.x*200.,0,1);
    float t=sign(q.x),j=min(floor((q.y-abs(q.x)*(B.y>0.?1./tan(B.y):0.))/L*B.x),B.x-1.);
    for(float k=-1.;k<2.;k++){float m=j+k,h=h1(m*7.+i*31.+s*3.+t);if(m>=0.&&m<B.x){float g=(B.y+(h-.5)*.5*step(.1,B.y))*t;
      lf(rt(q-vec2(0,(m+.5)/B.x*L),g),an+g,B.z*(.7+.6*h)*(1.-.35*m/B.x),h);}}${TIER>2?G`if($q[3].w==1.&&z==z)tp=max(tp*step(q.y+.02,0.),q.y/(L+B.z));`:''}
    if(B.y>0.)lf(q-vec2(0,L),an,B.z,h1(i+s));
  }
  if(K&&length(p-vec2(0,.5))<.09)c=vec3(.7,.45,.04),al=1.;
  ${TIER>2?G`if($q[3].w==1.)c*=mix(vec3(.72,.78,.75),vec3(1.3,1.28,1.05),clamp(tp*.8+.35*p.y,0.,1.));`:''}a=vec4(sqrt(c),al);b=vec4(n*.5+.5,al);
}`;
const P = prog(0, F);
export const bakeLeaves = () => {
  if (TIER < 4 || !U.$la) { const n = 1 + Math.log2(LS), D = CARDS.length; U.$la = tex(LS, LS, 32856, D, n, 1); U.$ln = tex(LS, LS, 32856, D, n, 1); if (TIER > 3 && g.getExtension('EXT_texture_filter_anisotropic')) [U.$la, U.$ln].map((t, i) => { g.bindTexture(t.t, t.x); g.texParameteri(t.t, 34046, [8, 4, 2][phone] >> i); }); }
  CARDS.map((c, i) => { if (TIER > 3) { if (!c.want || c.done) return; c.done = 1; } U.$q = c; U.$lq = SC && SCAN[LK[i]] || [-1, -1, 1, 0]; const f = fbo([U.$la, U.$ln], 0, i); to(f); quad(P); if (TIER > 3) g.deleteFramebuffer(f.f); });
  mips(U.$la); mips(U.$ln);
};
// the forest floor, each kind a heap of small things of which the highest shows: 0 leaves, 1 moss, 2 pebbles, 3 grass from above
const F2 = G`
uniform vec4 $q[4];layout(location=0)out vec4 a;layout(location=1)out vec4 b;
vec4 hh(ivec2 c,int n,int s){return rnd((c+n)%n*ivec2(3,5)+s*37);}
float tf(vec2 p,int n){float s=0.,m=.5;for(int i=0;i<6;i++){vec2 q=p*float(n),g=floor(q),f=q-g;f=f*f*(3.-2.*f);ivec2 k=ivec2(g);s+=m*mix(mix(hh(k,n,9).x,hh(k+ivec2(1,0),n,9).x,f.x),mix(hh(k+ivec2(0,1),n,9).x,hh(k+1,n,9).x,f.x),f.y);n*=2;m*=.5;}return s;}
void main(){
  vec2 p=gl_FragCoord.xy/${GS}.;float K=$q[0].x,f=tf(p,6),f2=tf(p,24),h=f*.4;vec3 c=mix(vec3(.03,.02,.012),vec3(.075,.05,.03),f2);
  for(int s=0;s<4;s++){
    int n=int($q[0].y+$q[0].z*float(s));vec2 q=p*float(n);ivec2 i=ivec2(q);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      ivec2 j=i+ivec2(x,y);vec4 r=hh(j,n,s),t=hh(j+9,n,s+20);
      vec2 d=q-vec2(j)-r.xy;float l=length(d),an=r.z*6.283,e=0.,u,v;d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;vec3 k;
      if(K<1.){                                                 // a leaf, dry and curled
        u=d.y/(.75+.3*t.x)+.5;if(u<0.||u>1.)continue;d.x+=(t.w-.5)*.5*u*u;
        v=d.x/(.7*(.7+.6*t.y)*pow(u,.6)*pow(1.-u,.7)*(1.-step(.6,t.z)*.35*pow(abs(sin(u*11.)),2.)));if(abs(v)>1.)continue;
        e=.4+.12*float(s)+.2*(t.y-.5)*(u-.5)+.05*abs(v)*(t.x-.3);
        k=mix(mix(vec3(.10,.052,.024),vec3(.27,.165,.075),t.w*t.w),vec3(.33,.20,.06),step(.93,t.z))*(.75+.5*f2)*(1.-.35*smoothstep(.3,.0,abs(v)))*(1.-.25*smoothstep(.85,1.,cos((u*8.-abs(v)*1.2)*6.283)));
      }else if(K<2.){e=(1.-l*1.1)*(.6+.4*cos(atan(d.x,d.y)*7.))*(.4+.4*r.w)+f*.45;k=mix(vec3(.018,.03,.006),vec3(.10,.15,.025),clamp(e*1.8-.4,0.,1.))*(.6+.8*f);}
      else if(K<3.){d.y*=1.+.7*r.z;e=sqrt(max(0.,1.-dot(d,d)*(2.6+2.*r.w)))*(.9-.22*float(s));k=mix(mix(vec3(.10,.095,.085),vec3(.30,.27,.23),t.z),vec3(.24,.15,.10),step(.8,t.w))*(.7+.6*f2);}
      ${TIER > 2 ? G`else if(K>4.5){d*=1.6;e=sqrt(max(0.,1.-dot(d,d)*2.2))*.3+f*.4;k=mix(vec3(.30,.255,.19),vec3(.52,.47,.38),t.x)*mix(1.,.45,step(.86,t.w));}else if(K>3.5){u=d.y/1.7+.5;d.x+=(t.w-.5)*.5*u*u;v=d.x/.045;if(u<0.||u>1.||abs(v)>1.)continue;e=.3+.13*float(s)+.12*t.y+.03*(1.-v*v);k=mix(vec3(.075,.046,.026),vec3(.25,.165,.088),t.x*t.x)*(.8+.4*f2);}` : ''}
      else{u=d.y/1.3+.5;if(u<0.||u>1.||abs(d.x)>.2*(1.-u))continue;e=.3+.15*float(s)+.3*u;k=mix(vec3(.045,.085,.02),vec3(.12,.19,.045),r.w)*(.45+.8*u);}
      if(e>h)h=e,c=k;
    }}
  a=vec4(sqrt(c),h);b=vec4(normalize(vec3(-vec2(dFdx(h),dFdy(h))*${GS}.*$q[0].w,1))*.5+.5,clamp(.45+h,0.,1.));
}`;
const P2 = prog(0, F2);
export const bakeGround = () => {
  U.$ga = tex(GS, GS, 32856, 20, 1 + Math.log2(GS) | 0);
  GROUNDS.map((q, i) => { U.$q = [i, ...q, ...Array(12).fill(0)]; to(fbo([U.$ga, U.$ga], 0, [i, i + 10])); quad(P2); });
  mips(U.$ga);
};
