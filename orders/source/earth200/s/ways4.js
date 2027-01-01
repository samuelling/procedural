// The streets and paths of a measured place, laid over the ground.
import { G } from './gl.js';
export const WAY = G`uniform vec4 $wc[3],$mrk;uniform float $lw;uniform sampler2DArray $wy,$ga;
// how far the nearest way's edge is (metres, less than nothing on it); w: its kind, half its width, how far along it
float cap_=0.,clr_=0.;                                // round the end of a way: no lines there; and where snow is cleared away
// s: 0 for the streets, 1 for all other ways: each has its own pictures, so that neither cuts into the other's edge
float way(vec2 p,int s,out vec3 w){w=vec3(0);cap_=0.;vec2 q=p/$rb.zw+$rb.xy;for(int i=0;i<3;i++){vec2 u=(q-$wc[i].xy)/$wc[i].z;if(max(abs(u.x),abs(u.y))>506.)continue;u=u/1024.+.5;vec4 t=textureLod($wy,vec3(u,i+s*3),0.),n=texelFetch($wy,ivec3(ivec2(u*1024.),i+s*3),0);float kk=floor(n.y*32.);cap_=mod(kk,2.);w=vec3(floor(kk*.5),n.z*16.,(abs(t.w-n.w)<.06?t.w:n.w)*24.);if(t.x>.995)return 1e3;float v=t.x*2.-1.,b=abs(v);return sign(v)*(b<.5?b*.25:.125+(b-.5)*1.75)*$wc[i].w;}return 1e3;}
vec3 slabs(vec2 p,float z,float fw){vec3 c=vec3(.265,.255,.24)*(.82+.36*vn(p*.8));if(fw<.25){vec2 q=p/vec2(.9,.6);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);c*=mix(1.,(.88+.24*rnd(ivec2(floor(q))).x)*(1.-.35*max(step(f.x,.03),step(f.y,.045))),smoothstep(.25,.06,fw));}return c;}
// flags of concrete, one to the width of the pavement: some newer, some cracked, grass in a joint here and there
vec3 flags(vec2 q,vec2 p,float fw){vec3 c=vec3(.305,.295,.272)*(.84+.24*vn(p*.9))*(.88+.24*vn(p*6.1));float i=floor(q.x/1.5),f=abs(fract(q.x/1.5)-.5)*1.5;vec4 h=rnd(ivec2(int(i)+int(floor(p.x/24.))*17,int(floor(p.y/24.))));c*=.86+.26*h.x;c=mix(c,c*vec3(.80,.78,.74),step(.8,h.y)*.8);if(fw<.12){c*=1.-.55*smoothstep(.012+fw*.6,.0,.75-f)*smoothstep(.12,.05,fw);float k=abs(vn(p*1.1+h.xy*40.+.30*vec2(vn(p*6.7),vn(p*6.7+9.))+.10*vec2(vn(p*23.),vn(p*23.+5.)))-.5);c*=1.-.5*smoothstep(.006+fw*.4,.0,k)*step(.78,h.z)*smoothstep(.06,.015,fw);}return c;}
// old asphalt: its grain, lighter where the wheels run, patched, its cracks sealed with tar
vec3 tar(vec3 a,vec2 p,float d,float hw,float fw){if($xq.y>0.&&fw<.3){vec3 t=texture($ga,vec3(p*.83,8)).rgb/max(textureLod($ga,vec3(0,0,8),20.).rgb,.05);a*=mix(vec3(1),clamp(t*t,.35,2.),smoothstep(.3,.03,fw)*.8);}a*=1.+.5*smoothstep(.007,.0018,fw)*(vn(p*210.)-.5);
  float w=vn(p*.075),q=abs(vn(p*.31+vec2(.35*vn(p*1.9),0))-.5),n=step(.60,vn(floor(p*vec2(.21,.17)+.5*w)*7.3));a*=1.+.10*smoothstep(.55,.25,abs(abs(d-hw*.5)-.75))-.10*smoothstep(.5,.0,abs(d-hw*.5));a*=mix(1.,.74,n*.7);return a*(1.-.50*smoothstep(.0055+fw*.33,.001,q)*smoothstep(.45,.6,w)*smoothstep(.34,.62,vn(p*.57+31.))*smoothstep(.12,.03,fw));}
// b: how built-up it is here (from a third on also paved), g: how green. Gives back how much light falls from the lamps
float pave(inout vec3 c,inout vec3 n,inout float rock,vec2 p,float z,float fw,float b,float g){
  vec3 w,w0;float e=way(p,1,w),e0=way(p,0,w0),pv=smoothstep(.42,.95,b);if(min(e,e0)>=7.&&pv<=.01)return 0.;      // (nearly everywhere)
  float k=w.x,a=fw*.7+.03,dc=e+w.y,s=w.z,lamp=0.,tw=smoothstep(.10,.28,b),nz=vn(p*.21),on=0.;
  if(pv>.01){c=mix(c,slabs(p,z,fw)*.92,pv*.9);n*=1.-pv*.8;rock*=1.-pv;}
  vec3 as=mix(vec3(.066,.065,.066),vec3(.105,.102,.10),nz)*(.84+.32*vn(p*6.3));
  // the smaller ways: drives, paths, steps, tracks, rails
  if(e<7.){
    if(k==15.){float r=smoothstep(a,-a,e);c=mix(c,as*(1.25+.5*vn(p*1.3)),r);on=r;}
    else if(k<8.5||k==10.){float r=smoothstep(a,-a,e);if(k==8.)r*=1.-.94*pv;vec3 q=mix(vec3(.30,.255,.185)*(.85+.3*vn(p*9.)),slabs(p,z,fw)*(k==7.?1.06:.55+.45*tw),max(tw,k==10.?1.:k==7.?.7:0.));if(k==10.&&fw<.2)q*=.7+.45*smoothstep(.1,.25,fract(s/.36));c=mix(c,q,r);on=r;if(k<7.5&&tw>.2){vec2 d=vec2(s-12.,e+1.5);lamp=exp(-dot(d,d)/26.)*$lw*tw*.8;}}
    else if(k==9.){float r=smoothstep(.35+a,-.25,e+(vn(p*1.7)-.5)*.7);c=mix(c,mix(vec3(.25,.19,.125),vec3(.145,.10,.062),g)*(.75+.5*vn(p*3.1)),r*.92);on=r*.6;}
    else if(k==11.){float r=smoothstep(a+.2,-.1,e),u=smoothstep(.42,.22,abs(abs(dc)-.78)+(vn(p*2.3)-.5)*.15);c=mix(c,mix(vec3(.30,.24,.16),vec3(.19,.145,.095),g)*(.75+.5*vn(p*3.7)),r*mix(.25,.95,u));on=r*.5;}
    else{float r=smoothstep(a+.2,-.3,e);vec3 q=vec3(.215,.195,.175)*(.7+.6*vn(p*7.))*(fw<.05?.7+.6*vn(p*31.):1.);if(fw<.5){q=mix(q,vec3(.21,.185,.155),step(fract(s/.6),.42)*step(abs(dc),1.28)*smoothstep(.3,.1,fw));q=mix(q,vec3(.40,.37,.35),smoothstep(.05+fw,.03,abs(abs(dc)-.7175)));}c=mix(c,q,r);on=r;}}
  // the streets: a carriageway, its lines, and in towns a pavement on either side
  e=e0;w=w0;k=w.x;dc=e+w.y;s=w.z;if(e<7.){if(e<1.)as=tar(as,p,abs(dc),w.y,fw);
    float r=smoothstep(a,-a,e);vec3 q=as;if(k==12.)q*=vec3(1.35,1.05,.95);if(fw<.6){float l=0.,us=step($ub.x,.5);vec3 y=mix(vec3(.62),vec3(.62,.42,.07),us);float d=abs(dc);
      vec2 m1=(p/$rb.zw+$rb.xy-$mrk.xy)/87.04,m2=(p/$rb.zw+$rb.xy-$mrk.zw)/348.16;if(max(abs(m2.x),abs(m2.y))<.498){vec2 t=textureLod($wy,vec3(m2+.5,13),0.).rg;if(max(abs(m1.x),abs(m1.y))<.497)t=mix(textureLod($wy,vec3(m1+.5,12),0.).rg,t,smoothstep(.10,.26,fw));t*=.86*(.55+.45*smoothstep(.25,.6,vn(p*2.3)*.6+vn(p*9.)*.4));q=mix(mix(q,vec3(.62),t.x),vec3(.62,.42,.07),t.y);}else if(k<4.5&&w.y>2.9&&cap_<.5){float da=step(fract(s/(us>.5?12.:8.)),us>.5&&tw>.4?2.:.4);l=smoothstep(.09+fw,.05,us>.5&&tw>.4?abs(d-.13):d)*da;q=mix(q,y,l*.75*(.6+.4*vn(p*3.)));if(w.y>5.5)q=mix(q,vec3(.6),smoothstep(.08+fw,.05,abs(d-w.y*.5))*step(fract(s/12.),.3)*.7);if(k<2.5)q=mix(q,vec3(.6),smoothstep(.09+fw,.05,abs(e+.35))*.7);}
      if(k==14.)q=mix(q,vec3(.34,.33,.32),smoothstep(.06+fw,.03,abs(d-.72)));}
    if(tw>.02&&k>1.5&&k<5.5){float m=smoothstep(2.5+a,2.5-a,e)*(1.-r)*tw;vec3 t=$ub.x<.5?flags(vec2(s,e),p,fw):slabs(vec2(s,e),z,fw);t=mix(t,vec3(.345,.335,.32)*(.86+.28*vn(p*19.)),smoothstep(.15+fw,.13,e)*smoothstep(.6,.1,fw));t*=1.-.45*smoothstep(.02+fw,.0,abs(e-.15))*smoothstep(.2,.05,fw);c=mix(c,t,m);on=max(on,m);}else{float m=smoothstep(1.1+a,.1,e+.5*(nz-.5))*(1.-r)*(1.-on)*.6;c=mix(c,vec3(.20,.18,.15)*(.8+.4*nz),m);}
    if(tw>.02&&k>1.5&&k<5.5)q*=1.-tw*smoothstep(.3,.05,fw)*(.55*smoothstep(-.05-fw,.0,e)+.22*smoothstep(-.45,.0,e)*(.5+vn(p*2.7)));c=mix(c,q,r);on=max(on,r);clr_=max(r,.6*on*tw);if(k>1.5&&k<5.5&&tw>.2){vec2 d=vec2(s-12.,e-1.2);lamp=max(lamp,exp(-dot(d,d)/30.)*$lw*tw);}}
  n*=1.-on;rock*=1.-on;return lamp;}
`;
