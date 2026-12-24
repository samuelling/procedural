import { G } from './gl.js';
// the air: one scattering, in closed form, plus a little of the light that has bounced twice; clouds on a plane
export const SKY = G`
${TIER > 3 ? G`uniform vec4 $ar;                                            // the aurora: how strong, which way the magnetic pole lies (2), how far off the ring is (km)
vec3 curt(vec3 d){if($ar.x<=0.||d.y<.03)return vec3(0);vec3 s=vec3(0);float j=ign(11.);for(float i=0.;i<26.;i++){float h=96.+(i+j)*6.5;vec2 p=d.xz/d.y*h;float a=dot(p,$ar.yz),b=dot(p,vec2(-$ar.z,$ar.y));if(abs(a)>1100.||abs(b)>1300.)continue;
  float q=(a-$ar.w+110.*(vn(vec2(b*.0055+3.,$T.x*.010))-.5)+34.*(vn(vec2(b*.026+9.,$T.x*.028))-.5)+7.*(vn(vec2(b*.13,$T.x*.07))-.5))/88.,k=floor(q+.5);if(abs(k)>2.5)continue;q=(q-k)*88.;
  float c=exp(-q*q/16.)*smoothstep(.22,.60,vn(vec2(b*.012+k*7.3,$T.x*.02+k)))*(.45+.9*vn(vec2(b*.42+k*3.,$T.x*.45)));s+=c*(smoothstep(96.,106.,h)*exp(-(h-106.)/40.)*vec3(.12,1.,.40)+smoothstep(150.,215.,h)*vec3(.42,.05,.16)+smoothstep(101.,96.,h)*vec3(.5,.05,.35));}return s*$ar.x*smoothstep(.03,.12,d.y);}
` : ''}uniform vec4 $cl;uniform vec3 $moon;${TIER > 3 ? G`uniform float $ch0;` : ''}                          // clouds: cover, drift (2), how thick; where the moon is
${TIER > 3 ? G`uniform vec3 $br,$hc,$hs;uniform float $wm;` : G`const vec3 bR=vec3(.046,.108,.265);`}
float mass(float y){y=max(y,0.);return 1./(y+.15*pow(93.9-degrees(acos(min(y,1.))),-1.253));}
float hg(float c,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
${TIER > 3 ? G`uniform float $hz;        // the air of the whole Earth, walked through step by step, from any height; how hazy it is
float ms(float u){return u>0.?mass(u):38.+500.*min(-u,.2);}
// S: light scattered toward the eye along d as far as tm, T: how much gets through
void thr(vec3 d,float tm,float n,out vec3 S,out vec3 T){
  float y=max($cam.y,1.),r=$re+y,b=r*d.y,R2=$re+7e4,q=b*b-(r-R2)*(r+R2);S=vec3(0);T=vec3(1);if(q<0.)return;q=sqrt(q);float a=max(0.,-b-q),e=min(tm,-b+q),c=dot(d,$sun),od=0.,om=0.;
  float gd=b*b-y*(r+$re);if(b<0.&&gd>0.)e=min(e,-b-sqrt(gd));if(e<=a)return;bool up=y<4e3||d.y>0.;
  vec3 pr=$br*(.0597*(1.+c*c)+.040);float mv=.024*$hz,pm=mv*(hg(c,.76)*.9+.05);
  for(float i=0.;i<n;i++){float u=(i+.5)/n,w=up?u*u:1.-(1.-u)*(1.-u),dt=(e-a)*2.*(up?u:1.-u)/n,t=a+(e-a)*w,h=max(0.,sqrt(r*r+t*t+2.*b*t)-$re),x=exp(-h/$hs.x),m=exp(-h/$hs.y),mu=(r*$sun.y+t*c)/($re+h),s=ms(mu),dx=x*dt/$hs.x,dm=m*dt/$hs.y;
    vec3 A=exp(-($br*(od+.5*dx+x*s)+mv*1.1*(om+.5*dm+m*s*.6)+vec3(.007,.0165,.0008)*s*.8*$hs.z));S+=A*smoothstep(-.05,.02,mu+sqrt(2.*h/$re))*(pr*dx+pm*dm*$hc);od+=dx;om+=dm;}
  T=exp(-($br*od+mv*1.1*om));S=S*(tm>1e8?31.:26.)+(1.-T)*(vec3(.0012,.0020,.0036)*$hs.z+$hc*$wm);
}
vec3 atm(vec3 d){vec3 S,T;thr(d,1e9,14.,S,T);return S;}
` : TIER > 2 ? G`vec3 atm(vec3 d){                             // light that has come through less air reaches the top of the sky; ozone keeps the zenith blue at dusk
  float m=mass(d.y),c=dot(d,$sun),y=.03,sm=mass($sun.y+.035);vec3 b=$br+y,e=1.-exp(-b*m),S=31.*smoothstep(-.20,.03,$sun.y)*exp(-(b*mix(.10,.52,exp(-max(d.y,0.)*3.2))+vec3(.007,.0165,.0008))*sm);
  return S*e*(($br*.0597*(1.+c*c)+y*(hg(c,.78)*.9+.02))/b+.035)+vec3(.0025,.004,.009)*(.4+.6*e);
}
` : G`vec3 atm(vec3 d){
  float m=mass(d.y),c=dot(d,$sun),y=.03;vec3 b=$br+y,e=1.-exp(-b*m),S=${TIER>2?'31.':'20.'}*smoothstep(-.16,.04,$sun.y)*exp(-b*mass($sun.y+.03)*.42);
  return S*e*(($br*.0597*(1.+c*c)+y*(hg(c,.78)*.9+.02))/b+.035)+vec3(.0025,.004,.009)*(.4+.6*e);
}
`}${TIER > 3 ? G`float cln(vec2 p){return fb(p)*.75+.25*fb(p*3.7+$cl.yz*2.);}float cloud(vec2 p){return smoothstep(1.02-$cl.x,1.32-$cl.x,cln(p)+.28);}` : G`float cloud(vec2 p){float n=fb(p)*.75+.25*fb(p*3.7+$cl.yz*2.);return smoothstep(1.02-$cl.x,1.32-$cl.x,n+.28);}`}
${TIER > 3 ? G`uniform vec3 $zen;                                       // the light of the sky overhead
// clouds: a sheet round the Earth, seen from under it or over it: colour, and how much of what is behind it hides
vec4 cld(vec3 d,float tm){float y=max($cam.y,1.),r=$re+y,b=r*d.y,Rc=$re+$ch0,q=b*b-(r-Rc)*(r+Rc);if(q<=0.||$cl.x<=0.)return vec4(0);q=sqrt(q);float t=r<Rc?-b+q:-b-q;if(t<=0.||t>tm)return vec4(0);
  vec2 p=($cam.xz+d.xz*t)/7e3+$cl.yz,e=$sun.xz*.10/(abs($sun.y)+.3);float n=cln(p),m=cln(p+e),a=smoothstep(1.02-$cl.x,1.32-$cl.x,n+.28),s=smoothstep(1.02-$cl.x,1.32-$cl.x,m+.28),co=dot(d,$sun),up=step(Rc,r),re=clamp(1.-(m-n)*mix(1.6,3.2,up)-(1.-up)*(n-.5)*1.1,.25,1.9);vec3 S,T;thr(d,t,5.,S,T);
  vec3 l=$sc*(.10+.25*exp(-2.5*s*$cl.w))*(1.+4.*pow(max(co,0.),24.)*(1.-a))*mix(1.,2.2,up)*re+$zen*.9*mix(1.,re,.35);return vec4(l/(1.+.4*a*$cl.w*step(r,Rc))*T+S,a*smoothstep(1.6e5,2e4,t)*.95);}
` : ''}vec3 sky(vec3 d,float sharp){
  vec3 c=atm(d);
  if(sharp>.5&&d.y>-.05){
    ${TIER > 2 ? G`// faint stars without number (the bright ones are points of their own), and the Moon, lit from where the Sun is
    ${TIER > 3 ? '' : G`float nt=smoothstep(-.03,-.2,$sun.y);if(nt>0.){vec3 q=d*260.;ivec3 i=ivec3(floor(q));vec4 r=rnd(i.xy+i.z*37);q=fract(q)-.25-.5*r.xyz;c+=nt*step(.90,r.w)*.0045*exp(-dot(q,q)*46.)*(.4+r.x*2.)*max(d.y,0.);}`}
    vec3 m=normalize($moon),x=normalize(cross(vec3(0,1,.01),m)),y=cross(m,x);vec2 e=vec2(dot(d,x),dot(d,y))/.0062;float w=dot(e,e);if(w<1.&&dot(d,m)>0.){vec3 n=normalize(x*e.x+y*e.y-m*sqrt(1.-w));c=mix(c,c*${TIER > 3 ? '1.' : '.6'}+vec3(1.,.97,.9)*(.004+.62*smoothstep(-.02,.35,dot(n,$sun)))*(.62+.5*smoothstep(.35,.62,vn(e*2.3+9.)*.6+vn(e*5.)*.4)),smoothstep(1.,.9,w));}
    ` : G`vec3 q=d*170.;ivec3 i=ivec3(q);vec4 r=rnd(i.xy+i.z*37);q=fract(q)-.2-.6*r.xyz;c+=step(.955,r.w)*.05*exp(-dot(q,q)*60.)*(1.+r.x*3.);
    c+=.3*smoothstep(.99992,.99995,dot(d,$moon))*(.5+.6*vn(d.xy*300.));`}
  }
${TIER > 3 ? G`  c+=curt(d);vec4 k=cld(d,1e9);c=mix(c,k.rgb,k.a);
` : G`  if(d.y>.01){
    vec2 p=d.xz/(d.y+.09)*1.1+$cl.yz;float a=cloud(p),s=cloud(p+$sun.xz*.10/(abs($sun.y)+.3)),co=dot(d,$sun);
    vec3 l=$sc*(.10+.25*exp(-2.5*s*$cl.w))*(1.+4.*pow(max(co,0.),24.)*(1.-a))+atm(vec3(0,1,0))*.9;
    c=mix(c,l/(1.+.4*a*$cl.w),a*smoothstep(.01,.18,d.y)*.95);
  }
`}  return c;
}
`;
