import { G } from './gl.js';
// the air: one scattering, in closed form, plus a little of the light that has bounced twice; clouds on a plane
export const SKY = G`
uniform vec4 $cl;uniform vec3 $moon;                          // clouds: cover, drift (2), how thick; where the moon is
const vec3 bR=vec3(.046,.108,.265);
float mass(float y){y=max(y,0.);return 1./(y+.15*pow(93.9-degrees(acos(min(y,1.))),-1.253));}
float hg(float c,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
${TIER > 2 ? G`vec3 atm(vec3 d){                             // light that has come through less air reaches the top of the sky; ozone keeps the zenith blue at dusk
  float m=mass(d.y),c=dot(d,$sun),y=.03,sm=mass($sun.y+.035);vec3 b=bR+y,e=1.-exp(-b*m),S=31.*smoothstep(-.20,.03,$sun.y)*exp(-(b*mix(.10,.52,exp(-max(d.y,0.)*3.2))+vec3(.007,.0165,.0008))*sm);
  return S*e*((bR*.0597*(1.+c*c)+y*(hg(c,.78)*.9+.02))/b+.035)+vec3(.0025,.004,.009)*(.4+.6*e);
}
` : G`vec3 atm(vec3 d){
  float m=mass(d.y),c=dot(d,$sun),y=.03;vec3 b=bR+y,e=1.-exp(-b*m),S=${TIER>2?'31.':'20.'}*smoothstep(-.16,.04,$sun.y)*exp(-b*mass($sun.y+.03)*.42);
  return S*e*((bR*.0597*(1.+c*c)+y*(hg(c,.78)*.9+.02))/b+.035)+vec3(.0025,.004,.009)*(.4+.6*e);
}
`}float cloud(vec2 p){float n=fb(p)*.75+.25*fb(p*3.7+$cl.yz*2.);return smoothstep(1.02-$cl.x,1.32-$cl.x,n+.28);}
vec3 sky(vec3 d,float sharp){
  vec3 c=atm(d);
  if(sharp>.5&&d.y>-.05){
    ${TIER > 2 ? G`// faint stars without number (the bright ones are points of their own), and the Moon, lit from where the Sun is
    float nt=smoothstep(-.03,-.2,$sun.y);if(nt>0.){vec3 q=d*260.;ivec3 i=ivec3(floor(q));vec4 r=rnd(i.xy+i.z*37);q=fract(q)-.25-.5*r.xyz;c+=nt*step(.90,r.w)*.0045*exp(-dot(q,q)*46.)*(.4+r.x*2.)*max(d.y,0.);}
    vec3 m=normalize($moon),x=normalize(cross(vec3(0,1,.01),m)),y=cross(m,x);vec2 e=vec2(dot(d,x),dot(d,y))/.0062;float w=dot(e,e);if(w<1.&&dot(d,m)>0.){vec3 n=normalize(x*e.x+y*e.y-m*sqrt(1.-w));c=mix(c,c*.6+vec3(1.,.97,.9)*(.004+.62*smoothstep(-.02,.35,dot(n,$sun)))*(.62+.5*smoothstep(.35,.62,vn(e*2.3+9.)*.6+vn(e*5.)*.4)),smoothstep(1.,.9,w));}
    ` : G`vec3 q=d*170.;ivec3 i=ivec3(q);vec4 r=rnd(i.xy+i.z*37);q=fract(q)-.2-.6*r.xyz;c+=step(.955,r.w)*.05*exp(-dot(q,q)*60.)*(1.+r.x*3.);
    c+=.3*smoothstep(.99992,.99995,dot(d,$moon))*(.5+.6*vn(d.xy*300.));`}
  }
  if(d.y>.01){
    vec2 p=d.xz/(d.y+.09)*1.1+$cl.yz;float a=cloud(p),s=cloud(p+$sun.xz*.10/(abs($sun.y)+.3)),co=dot(d,$sun);
    vec3 l=$sc*(.10+.25*exp(-2.5*s*$cl.w))*(1.+4.*pow(max(co,0.),24.)*(1.-a))+atm(vec3(0,1,0))*.9;
    c=mix(c,l/(1.+.4*a*$cl.w),a*smoothstep(.01,.18,d.y)*.95);
  }
  return c;
}
`;
