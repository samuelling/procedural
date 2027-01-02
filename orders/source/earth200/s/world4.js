// Plants, stones and logs of the place you are in: its kinds are made when you arrive, each bark and autumn colour from a table; near as meshes, far as turned
// pictures of themselves kept on the graphics card tile by tile, so a forest a mile deep costs the script nothing.
import { cv, g, G, U, phone, prog, use, tex, fbo, to, mips } from './gl.js'; import { LS } from './tex.js'; import { hash, floor, ceil, min, max, sin, cos, sqrt, PI, cl, smooth, mix, hypot, mul, abs } from './math.js';
import { upload, draw, more } from './plant.js'; import { BARK, BARKSCAN, FALL, leafNo, LK } from './kinds.js';
// (near by, single leaves take the place of these cards, leaf4.js; of two kinds there are none)
export const BARE = ['fan', 'kelp'].map(leafNo), WIDE = { palm: 4, frond: 1.5, big: 2, spike: 1.6, fern: 1.3 }, reach = (k) => WIDE[LK[k]] || 1; U.$nr = [0, 0, 0, 0];
const FAR_ = (m) => '/(' + Object.keys(WIDE).map((k) => m + '==' + leafNo(k) + '.?' + WIDE[k].toFixed(1) + ':').join('') + '1.)';
export const TINT = G`
uniform vec4 $sea,$au[${FALL.length / 4}];                        // autumn, leaves still up, spring, snow | a card's autumn colours, and whether it drops its leaves (1) or only browns (.5)
bool sheds(int m){return $au[m*2].w>.7;}
uniform vec4 $rk0,$rk1;uniform float $dry,$mos;                         // the rock here, dark and light; how much of the grass is straw
vec3 turn(vec3 c,int m,float h){vec4 a=$au[m*2],b=$au[m*2+1];float w=step(.3,a.w),k=smoothstep(h*.55,h*.55+.4,$sea.x)*w;c=mix(c,mix(a.rgb,b.rgb,h)*(.35+c.g*4.5),k);return mix(c,c*vec3(1.25,1.18,.8),$sea.z*w);}
`;
U.$au = FALL; U.$bk = BARK; U.$bs = BARKSCAN;
// ---- plants, stones and logs
export const INS = G`layout(location=4)in vec4 q;layout(location=5)in vec4 e;uniform mat4 $vp;uniform vec4 $wind;
float gat(vec2 p,float t){return vn(p*.035-$wind.xy*t*.32)*.8+.35*vn(p*.13-$wind.xy*t*.9);}float gust(vec2 p){return gat(p,$T.x);}
`;
const PV = INS + TINT + G`
layout(location=0)in vec3 a;layout(location=1)in vec4 n;layout(location=2)in vec2 u;layout(location=3)in vec4 w;
out vec3 vP,vN,vO,vD;out vec2 vU;flat out vec4 vM;out float vA;uniform float $to;
void main(){
  float c=cos(e.x),s=sin(e.x),k=w.y*q.w,f=gust(q.xz)*$wind.z;mat3 R=mat3(c,0,-s,0,1,0,s,0,c);vec3 p=a*q.w;if(n.w<-18.5&&n.w>-19.5)p.y*=1.-.5*$sea.w;
  if(n.w>=0.&&sheds(int(n.w+.5))&&w.z>$sea.y)p=vec3(0);                 // this leaf has fallen
  if(n.w==${leafNo('leaf')}.&&fract(w.z*7.7)<$sea.w*1.12-.1)p=vec3(0);       // what lies on the ground lies under the snow, but for a little that fell since
  vO=p;p=R*p;vN=R*n.xyz;
  vec2 b=$wind.xy*k*(f*2.2+.5*f*sin($T.x*1.9+q.x+w.z*6.))+vec2(sin($T.x*2.3+w.z*40.),cos($T.x*2.9+w.z*50.))*k*.35*f;
  float fo=gat(q.xz,$to)*$wind.w;vec2 b0=b-$wind.xy*k*(fo*2.2+.5*fo*sin($to*1.9+q.x+w.z*6.))-vec2(sin($to*2.3+w.z*40.),cos($to*2.9+w.z*50.))*k*.35*fo;float y_=.5/max(p.y,.3);vD=vec3(b0.x,-dot(b0,2.*b-b0)*y_,b0.y);      // vD: how far since the last frame
  p.xz+=b;p.y-=dot(b,b)*y_;if(n.w>=0.){vec3 l=vec3(sin($T.x*7.+w.z*70.),cos($T.x*6.+w.z*90.),0)*.012*f*u.y;p+=l;vD+=l-vec3(sin($to*7.+w.z*70.),cos($to*6.+w.z*90.),0)*.012*fo*u.y;}
  vP=p+q.xyz-$cam;vU=u;vM=vec4(n.w,w.w,e.yz);vA=w.x;gl_Position=$vp*vec4(vP,1);
}`;
export const LOD_ = G`float lod(vec2 u){return clamp(log2(length(dFdx(u)+dFdy(u))*${LS}.)*.45,0.,1.);}`;
export const PF = (B, D) => LOD_ + TINT + G`
${B ? G`in vec3 vC;` : ''}${D ? G`in vec3 vD;layout(location=2)out vec4 o2;` : ''}in vec3 vP,vN,vO;in vec2 vU;flat in vec4 vM;in float vA;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform sampler2DArray $la,$ln,$ba,$ga;uniform vec4 $xq,$nr;uniform vec4 $bk[${BARK.length / 4}],$bs[${BARKSCAN.length / 4}];
// two copies of a scan, shifted against one another, lest one sees it come again and again
vec4 bt_(vec2 q,float L,float w,vec2 x,vec2 y){vec4 a=w<1.?textureGrad($ba,vec3(q,L),x,y):vec4(0);return w>0.?mix(a,textureGrad($ba,vec3(q+vec2(.43,.61),L),x,y),w):a;}
float wo(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),d=g+rnd(ivec2(i+g)).xy-f;float l=dot(d,d);if(l<a){b=a;a=l;}else b=min(b,l);}return sqrt(b)-sqrt(a);}   // cells: how far from the nearest border
float nt(vec2 p){vec2 i=floor(p),f=p-i;return textureLod($nt,(i+f*f*(3.-2.*f)+.5)/256.,0.).x;}
vec3 q3_;vec4 n4_(vec2 p){vec2 i=floor(p),f=p-i;return textureLod($nt,(i+f*f*(3.-2.*f)+.5)/256.,0.);}vec4 n3_(vec3 P){vec4 r=vec4(0);if(q3_.x>.05)r+=q3_.x*n4_(P.zy+9.);if(q3_.y>.05)r+=q3_.y*n4_(P.xz);if(q3_.z>.05)r+=q3_.z*n4_(P.xy+37.);return r/dot(q3_,step(.05,q3_));}    // four noises at once, laid on from the three sides
void main(){
  vec2 ux_=dFdx(vU),uy_=dFdy(vU);vec3 px_=dFdx(vP),py_=dFdy(vP);float r=ign(0.),m=vM.x,tr=0.,ao=vA,z=length(vP);bool sc_=false;if(vM.w>0.?r>vM.w:r<-vM.w)discard;if(m>=0.&&$nr.z>0.&&${BARE.map((k) => G`m!=${k}.`).join('&&')}){if(ign(21.)>=smoothstep($nr.x,$nr.y,z${FAR_(G`m`)}))discard;}else{float e=m>=0.?1.9:.8;if(z<e&&$T.w<.5&&m>-20.&&r>smoothstep(e*.3,e,z))discard;}
  vec3 N=normalize(vN),c;
  ${B ? G`if(m<-19.){vec2 p=(vO.zy+vO.x)*vA;float h=nt(p*vec2(130,50));ao=1.;c=vC*vC*(m==-20.?.75+.5*h:0.)+(m==-22.?mix(vec3(.10,.07,.045),vec3(.42,.34,.24),nt(p*60.)):vec3(.004));if(m==-20.)N=bump(vP,N,h*.0022/vA);tr=m==-20.?.06:0.;}else ` : ''}if(m>=0.){
    vec3 v=vec3(vU,m);vec4 t=texture($la,v,-1.);vec2 q_=vU*vec2(6.,8.)+vM.y*vec2(37.,91.);float k_=max(0.,lod(vU)-.45),n1=nt(q_),n2=nt(q_.yx+11.),n3=nt(q_*2.7+3.);if(t.a*(1.15+.5*k_)*mix(1.,smoothstep(.10,.38,n1*.55+n3*.45)*1.42,.35+.65*k_)<mix(.5,ign(9.),k_))discard;if($nr.z>0.&&ign(13.)>smoothstep(.05,.42,abs(dot(normalize(cross(px_,py_)),vP/z))))discard;vec3 b=texture($ln,v).xyz*2.-1.;
    vec3 x=dFdx(vP),y=dFdy(vP);vec2 p=dFdx(vU),q=dFdy(vU);vec3 X=normalize(x*q.y-y*p.y+1e-6),Y=normalize(y*p.x-x*q.x+1e-6);float sg=sign(p.x*q.y-p.y*q.x);
    N=normalize(N*.9+(X*b.x+Y*b.y)*sg*.8+(X*(n1-.5)+Y*(n2-.5))*1.5);
    c=turn(t.rgb*t.rgb,int(m+.5),fract(vM.z+vM.y*.35))*(.84+.22*vM.y)*(.85+.3*vM.z)*(.52+.96*n3)*mix(1.,.34+1.16*rnd(ivec2(vU*vec2(8.,11.)+vM.y*91.)).x,smoothstep(6.,14.,z)*smoothstep(110.,60.,z))*(1.+.16*smoothstep(12.,50.,z))*mix(vec3(.84,.96,1.06),vec3(1.34,1.14,.78),n2*.75+.15*vM.y);tr=$au[int(m+.5)*2].w>.2?.75:.3;if($au[int(m+.5)*2+1].w>.5)c*=1.35*mix(mix(vec3(1),vec3(1,.75,.12),step(.35,vM.z)),mix(vec3(.62,.42,1),vec3(1,.35,.12),step(.85,vM.z)),step(.62,vM.z));
  }else if(m==-19.){if(abs(vU.x-.5)>.5-.32*$sea.w)discard;float k=smoothstep(.3,.9,max($sea.x,$dry)+vM.y*.4);c=mix(mix(vec3(.045,.076,.021),vec3(.108,.148,.042),vM.y),mix(vec3(.24,.19,.07),vec3(.33,.27,.12),vM.y),k);if(vM.z>1.)c=mix(vec3(.052,.098,.022),vec3(.40,.30,.115),smoothstep(1.3,1.7,vM.z))*(.8+.4*vM.y);c*=.45+.75*vU.y;tr=.65;}
  else{
    vec3 k3=abs(vO);vec2 p=k3.x>k3.z?vO.zy:vO.xy;if(m>-20.&&vM.y<0.)p=vec2(abs(vU.x-.5)*-vM.y,vU.y);float h=0.,l=0.,bk=.015,mo=.9;
    if(m<-29.5){                                                   // corals, sponges and weed, each in a colour of its own
      float q=vM.z,k=nt(p*140.)*.55+nt(p*37.)*.45;int j=int(q*7.99);vec3 A=m<-34.5?vec3(.14,.10,.03):j==0?vec3(.30,.21,.09):j==1?vec3(.17,.27,.10):j==2?vec3(.20,.12,.34):j==3?vec3(.52,.18,.24):j==4?vec3(.55,.24,.07):j==5?vec3(.12,.19,.40):j==6?vec3(.46,.38,.24):vec3(.36,.07,.06);
      if(m==-31.){vec2 u=vO.xz*9.+nt(vO.xz*6.)*4.;k=smoothstep(.3,.7,abs(fract(u.x+u.y*.4+nt(u)*1.7)-.5)*2.);}if(m==-32.)A=mix(A*vec3(.8,.75,.6)+.05,vec3(.75,.72,.62),smoothstep(.55,.95,vM.y)*.6);c=mix(A*.55,A*1.25,k);bk=.006;h=k;mo=0.;tr=m==-34.?.5:0.;if(m==-34.)c=mix(c,vec3(.5,.42,.30),smoothstep(.16,.28,vO.y)*.6);
    }else if(m>-20.){                                                    // a bark: frequencies, kind, relief | dark, moss | light, how high the kind begins
      int q=int(-m-.5)*3;vec4 A=$bk[q],D=$bk[q+1],E=$bk[q+2];bk=A.w;mo=D.w;float s=A.z,w=nt(p*9.);vec2 u=p*A.xy;
      h=s<.5?nt(u+w*.8)*.65+nt(u*3.1)*.35                            // furrows
        :s<1.5?smoothstep(.03,.24,wo(u+(w-.5)*.35+.25*nt(p*vec2(23,9))))*(.62+.38*nt(u*vec2(4,9)+w))   // plates between dark cracks
        :s<2.5?1.-smoothstep(.70,.80,nt(p*vec2(5,46))+.12*nt(p*vec2(40,9)))                  // paper with dark bars
        :s<3.5?nt(vec2(u.x+nt(p*vec2(3,1.3))*3.,u.y))*.7+nt(vec2(u.x*3.3,u.y*2.))*.3         // long fibres
        :nt(u)*.5+nt(u*3.3)*.3+nt(u*11.)*.2;                                              // smooth, blotched
      l=E.w>0.?smoothstep(E.w*.4,E.w,vO.y+w*2.):1.;h=mix(nt(u*.8+w)*.8,h,l);c=mix(D.rgb,E.rgb,h)*mix(.7,1.,l);if(q==45){float d=abs(fract(vO.y/.33+vM.z)-.5)*.33;c=mix(c,vec3(.36,.35,.20),smoothstep(.02,.011,d));h=mix(h,1.6,smoothstep(.03,.0,d));}if(s>1.&&s<3.)c*=.8+.3*nt(p*vec2(8,22));vec4 BS=$bs[q/3];if(BS.x>-.5&&$xq.y>0.&&vM.y<0.){sc_=true;vec4 t;vec3 mn=textureLod($ba,vec3(0,0,BS.x),20.).rgb;
        if(BS.x>6.5&&BS.x<7.5){                                          // the fins of the rain forest: from the side they look at, not round the tree
          vec3 v_=vO/BS.y+vM.z*vec3(7.3,3.1,9.7),gx=dFdx(vO)/BS.y,gy=dFdy(vO)/BS.y,W_=normalize(cross(dFdx(vO),dFdy(vO)));W_*=W_;float w_=smoothstep(.36,.64,W_.x/max(W_.x+W_.z,1e-4));vec4 a_=w_<1.?textureGrad($ba,vec3(v_.xy,7),gx.xy,gy.xy):vec4(0),b_=w_>0.?textureGrad($ba,vec3(v_.zy,7),gx.zy,gy.zy):vec4(0);t=mix(a_,b_,w_);h=t.a;if(z<25.)N=bump(vP,N,h*.016);
        }else{
        float n_=max(1.,floor(-vM.y/BS.y+.5)),tw=-vM.y/n_,w_=smoothstep(.40,.60,nt(vec2(p.x*1.3+vM.z*40.,vU.y*.6))),det=ux_.x*uy_.y-ux_.y*uy_.x;det=abs(det)<1e-12?1e-12:det;vec2 k_=vec2(n_,BS.y/(BS.z*tw)),U_=vU*k_+floor(fract(vM.z*vec2(17.3,31.7))*64.)/64.,gx=ux_*k_,gy=uy_*k_;vec3 Tu=(px_*uy_.y-py_*ux_.y)/det,Tv=(py_*ux_.x-px_*uy_.x)/det,Vn=vP/z;
        if(z<7.){float cn=max(dot(-Vn,N),.24),M=z<2.?20.:10.,hh=1.,e0=0.,e1=0.;vec3 v_=(Vn+N*dot(-Vn,N))/cn*BS.w*smoothstep(7.,5.,z);vec2 du=vec2(dot(v_,Tu)/dot(Tu,Tu),dot(v_,Tv)/dot(Tv,Tv))*k_/M;for(float j=0.;j<M;j++){e1=bt_(U_,BS.x,w_,gx,gy).a-hh;if(e1>0.)break;e0=-e1;hh-=1./M;U_+=du;}if(e1>0.&&hh<1.)U_-=du*e1/(e0+e1+1e-4);}      // one looks into the furrows
        t=bt_(U_,BS.x,w_,gx,gy);h=t.a;if(z<30.){float e_=max(1./1024.,length(vec2(length(gx),length(gy)))*.5),hx=bt_(U_+vec2(e_,0),BS.x,w_,gx,gy).a-h,hy=bt_(U_+vec2(0,e_),BS.x,w_,gx,gy).a-h;N=normalize(N-normalize(Tu)*clamp(hx*BS.w*n_/(length(Tu)*e_)*1.2,-3.,3.)-normalize(Tv)*clamp(hy*BS.w*k_.y/e_*1.2,-3.,3.));}}
        vec3 S=pow(t.rgb*t.rgb/max(mn*mn,.01),vec3(BS.x<.5?.66:.86));S=max(S,vec3(BS.x<.5?.34:.12));c=mix(mix(D.rgb,E.rgb,.62)*mix(S,vec3(dot(S,vec3(.3,.6,.1))),.15),t.rgb*t.rgb*vec3(.55),.3)*(.56+.16*smoothstep(0.,.6,h));{float a_=nt(vec2(p.x*1.1+vM.z*9.,vU.y*.31)),b_=nt(p*vec2(3.1,1.7)+vM.z*31.);c*=mix(.58,1.34,smoothstep(.26,.74,a_*.6+b_*.4));c*=mix(1.,.66,smoothstep(.52,.70,nt(vec2(p.x*2.7+vM.z*17.,vU.y*.13)))*(1.-.6*b_));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.12,1.22,1.02)+.012,.55*smoothstep(.60,.74,b_*.6+a_*.4)*(1.-smoothstep(.5,0.,mo)));}ao*=mix(.66,1.,smoothstep(.05,.5,h));}
      if(q==15){float x_=p.x*mix(5.5,3.1,smoothstep(6.5,15.,-vM.y))+2.6*nt(vec2(p.x*1.3,p.y*.42))+.5*nt(vec2(p.x*6.,p.y*2.1)),a_=abs(nt(vec2(x_,p.y*.45))-.5)*2.,b_=abs(nt(vec2(x_*2.3+7.,p.y*1.3))-.5)*2.,f_=smoothstep(0.,.30,a_)*(.45+.55*smoothstep(0.,.35,b_))*(.72+.28*nt(vec2(p.x*9.,p.y*3.3)));h=mix(h,f_,.7);c*=mix(.26,1.18,f_)*mix(vec3(1.),vec3(.80,.86,.92),nt(vec2(p.x*.9,p.y*.12)));bk=.075;if(sc_&&z<25.)N=bump(vP,N,f_*.06);}
    }else{q3_=pow(k3/max(length(vO),1e-4),vec3(5.));q3_/=q3_.x+q3_.y+q3_.z;p=vec2(vO.x+.73*vO.y,vO.z-.61*vO.y);vec3 P_=vO+vM.z*vec3(17.,5.,31.);vec4 A_=n3_(P_*1.3),B_=n3_(P_*4.1),C_=n3_(P_*13.),D_=n3_(P_*47.),E_=z<14.?n3_(P_*170.):vec4(.5);h=B_.w*.5+C_.w*.3+D_.w*.2;c=mix($rk0.rgb,$rk1.rgb,h)*(.76+.48*E_.x);
      if($xq.y>0.){vec3 ax=dFdx(vO),ay=dFdy(vO);vec4 t=vec4(0);float s3=0.;for(int i=0;i<3;i++){if(q3_[i]<.05)continue;vec2 u=i==0?vO.zy:i==1?vO.xz:vO.xy,g1=i==0?ax.zy:i==1?ax.xz:ax.xy,g2=i==0?ay.zy:i==1?ay.xz:ay.xy;t+=q3_[i]*mix(textureGrad($ga,vec3(u*.9,6),g1*.9,g2*.9),textureGrad($ga,vec3(u*.27+.4,6),g1*.27,g2*.27),.35);s3+=q3_[i];}t/=s3;vec3 S=t.rgb/max(textureLod($ga,vec3(0,0,6),20.).rgb,.05);c*=clamp(S*S*S,.12,2.6);float q_=dot(c,vec3(.3,.6,.1));c*=mix(1.,.125/max(q_,.01),.9*smoothstep(.06,.15,q_));
      h=h*.5+t.a*.8+(A_.x-.5)*1.5;bk=.055;float l4=(E_.y-.5)*.16+(t.a-.5)*.22;c=mix(c,c*vec3(.34,.35,.36),smoothstep(.60,.66,B_.x*.5+C_.x*.3+D_.x*.2+l4)*.75*smoothstep(-.2,.5,N.y));c=mix(c,vec3(.205,.205,.180)*(.6+.8*D_.y),.55*smoothstep(.61,.66,B_.y*.5+C_.y*.3+D_.y*.2+l4));c=mix(c,vec3(.25,.19,.065)*(.5+D_.z),.75*smoothstep(.655,.69,B_.z*.52+C_.z*.28+D_.z*.2+l4*.8));c*=mix(.55,1.,smoothstep(-.05,.45,vO.y+.25*(C_.x-.5)))*(.78+.44*A_.y);}
      c=mix(c,vec3(.13,.14,.10),smoothstep(.60,.72,B_.w*.55+C_.w*.45)*.6*$mos);mo=.5*$mos;}     // granite
    if(z<3.&&sc_)c*=1.+.35*(nt(vec2(vU.x*-vM.y,vU.y)*640.)-.5)*smoothstep(1.4,.5,z);else if(z<3.){float f=smoothstep(3.,1.,z),q=nt(p*vec2(150.,41.))*.5+nt(p*vec2(390.,120.))*.32+nt(p*970.)*.18-.5;h+=q*.16*f;c*=1.+(q*1.4-.5*smoothstep(.36,.24,nt(p*vec2(47.,6.))))*f;}      // seen from near: its splinters and cracks
    if(z<25.&&!sc_)N=bump(vP,N,h*bk);
    float g=nt(p*7.)*.55+nt(p*38.)*.45,k=m<-20.?smoothstep(.75,1.05,N.y*.75+g*.75):smoothstep(.62,.9,g+.85*exp(-max(vO.y,0.)*.8)-.35+N.y*.2);
    c=mix(c,mix(vec3(.025,.045,.008),vec3(.09,.14,.025),nt(p*120.)),k*mo);ao*=mix(1.,.6+.4*h,.7);c*=.8+.4*vM.z;
  }
  c*=1.-.35*$T.z*(m<0.?1.4:.6);
  float sn=$sea.w*smoothstep(.25,.65,N.y+.3*(nt(vO.xz*9.+vO.y*5.)-.5))*(m>=0.?.9*smoothstep(.34,.62,nt(vO.xz*1.3+vO.y*2.1)*.7+nt(vO.xz*4.1+vO.y*6.)*.3):1.);if(m==-19.){sn*=.4;c=mix(c,vec3(.40,.31,.17)*(.7+.6*vM.y),$sea.w*.85);}c=mix(c,vec3(.78,.82,.88),sn);tr*=1.-sn;
  o0=vec4(sqrt(c),tr<.04?0.:tr);o1=vec4(N*.5+.5,ao);${D ? G`o2=vec4(sign(vD)*sqrt(min(abs(vD)*20.,1.))*.5+.5,1);` : ''}
}`;
const pP = prog(PV, PF(0, 1));
const pS = prog(PV, LOD_ + TINT + G`in vec3 vP;in vec2 vU;flat in vec4 vM;uniform sampler2DArray $la;uniform vec4 $nr;void main(){if(vM.x>=0.&&$nr.z>0.&&${BARE.map((k) => G`vM.x!=${k}.`).join('&&')}&&rnd(ivec2(gl_FragCoord.xy)+7).x>=smoothstep($nr.x,$nr.y,length(vP)${FAR_(G`vM.x`)}))discard;if(vM.x>=0.&&fract(vM.y*57.)<.42)discard;if(vM.x>=0.&&texture($la,vec3(vU,vM.x)).a*(1.15+.5*lod(vU))<mix(.5,rnd(ivec2(gl_FragCoord.xy)).y,lod(vU)))discard;}`);
// ---- the far trees: each kind seen from eight sides and two heights, kept as a sheet of small pictures
const AZ = 8, EL = 2, TW = [128, 96, 64][phone], TH = TW * 2;
const IV = INS + G`uniform vec3 $dir;uniform vec4 $ik[24];uniform vec3 $fr;out vec3 vP;out vec2 vU;flat out vec4 vM,vI;       // $fr: from where, over how much, to where the pictures stand in for trees
void main(){
  vec3 w=q.xyz-$cam;float far=length(w.xz),fa=clamp((sqrt(far*far+w.y*w.y*.5)-$fr.x)/$fr.y,0.,1.)*clamp(($fr.z-far)/80.,0.,1.);if(fa<=0.){gl_Position=vec4(2,2,2,1);return;}
  vec4 k=$ik[int(e.w)];vec3 c=w+vec3(0,k.y*.5*q.w-far*far*7.85e-8,0),D=$dir.y==0.?normalize(c):-$dir,r=normalize(cross(vec3(0,1,0),D)),u=cross(D,r);
  float el=clamp(asin(clamp(-D.y,-1.,1.))/.9,0.,1.);if(el<.3)u=normalize(mix(vec3(0,1,0),u,el/.3));r=-r;
  vec2 s=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vec2 f=$wind.xy*gust(q.xz)*$wind.z*.012*k.y*(s.y*.5+.5);
  vP=(c+(r*s.x*k.x+u*s.y*k.x*2.)*q.w+vec3(f.x,0,f.y))*($dir.y==0.?1.-k.z*q.w*.7/max(length(c),1.):1.);
  vU=s*.5+.5;float a=atan(-D.x,-D.z)-e.x;vM=vec4(e.w,fract(a/6.28318+2.)*8.,el,0);vI=vec4(e.y,fa,cos(e.x),sin(e.x));gl_Position=$vp*vec4(vP,1);
}`;
const ITEX = G`in vec3 vP;in vec2 vU;flat in vec4 vM,vI;uniform sampler2D $ia,$in;uniform float $nk;
vec4 cell(sampler2D t,float r){vec2 k=vec2(32.,$nk*2.);float a=mod(floor(vM.y+r),8.)+mod(vM.x,4.)*8.,l=vM.z>fract(r*7.3)?1.:0.;return textureGrad(t,(vec2(a,floor(vM.x/4.)*2.+l)+clamp(vU,.004,.996))/k,dFdx(vU)/k,dFdy(vU)/k);}
`;
const IF = TINT + ITEX + G`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){
  float r=ign(0.);if(r>vI.y)discard;float u=ign(4.);vec4 t=cell($ia,u);if(t.a<.25+.35*ign(9.))discard;vec4 b=cell($in,u);
  vec3 n=normalize(b.xyz*2.-1.);n.xz=mat2(vI.z,-vI.w,vI.w,vI.z)*n.xz;
  vec3 c=t.rgb*t.rgb*(.58+.60*vI.x);float tr=smoothstep(.3,.6,b.a)*mix(.5,.12,smoothstep(250.,1100.,length(vP)));
  float sn=$sea.w*smoothstep(.2,.6,n.y)*(.18+.5*vI.x)*mix(1.,.55,smoothstep(200.,1100.,length(vP)));c=mix(c,vec3(.78,.82,.88),sn);
  o0=vec4(sqrt(c),tr<.04?0.:tr);o1=vec4(n*.5+.5,.45+.55*t.a*smoothstep(-.1,.75,vU.y));
}`;
const pI = prog(IV, IF), pIS = prog(IV, ITEX + G`uniform vec4 $sea;void main(){if(cell($ia,.5).a<.35)discard;}`);
const pB = prog(PV, PF().slice(0, -1) + G`o0.a=1.;o1.a=tr>0.?1.:0.;}`);
let fB, bq = []; export const kinds = [];
export const bake = (go, all) => {                                // take the pictures again when the leaves turn: one kind to a frame, or all at once
  const K = kinds.filter((k) => k.tree), n = 4, t = (f, m) => tex(AZ * TW * 4, n * EL * TH, f, 0, m, 1); if (!fB) U.$nk = n, U.$ik = new Float32Array(96), fB = fbo([U.$ia = t(32856, 6), U.$in = t(32856, 6)], t(33189, 1)); if (go) bq = K.map(({ m: [m] }, i) => (U.$ik.set([max(m.r * 1.1, m.h * .262), m.h, m.r], i * 4), i)); if (!bq.length) return;
  to(fB); g.enable(2929); g.disable(2884); const keep = { ...U }, o = [0, 0, 0, 0]; Object.assign(U, { $cam: [0, 0, 0], $wind: o, $nr: o, $T: [0, 0, 0, 1], $sea: [...U.$sea.slice(0, 3), 0] });
  do { const i = bq.pop(), k = K[i], [q, h] = U.$ik.slice(i * 4); g.enable(3089); g.scissor(i % 4 * AZ * TW, (i >> 2) * EL * TH, AZ * TW, EL * TH); g.clearColor(.24, .3, .16, 0); g.clear(16640); g.clearColor(0, 0, 0, 0); g.disable(3089); for (let a = 0; a < AZ; a++) for (let l = 0; l < EL; l++) {
    const A = a / AZ * 2 * PI, E = l * .9, D = [-sin(A) * cos(E), -sin(E), -cos(A) * cos(E)], r = [cos(A), 0, -sin(A)], u = [-sin(A) * sin(E), cos(E), -cos(A) * sin(E)], f = -h / 2, z = 1 / (h + q * 2);
    U.$vp = [0, 1, 2].flatMap((i) => [r[i] / q, u[i] / q / 2, D[i] * z, 0]).concat([f * r[1] / q, f * u[1] / q / 2, f * D[1] * z, 1]);
    g.viewport((a + i % 4 * AZ) * TW, ((i >> 2) * EL + l) * TH, TW, TH); use(pB); draw(k.m[0], new Float32Array([0, 0, 0, 1, 0, .5, 1, 0]), 1); } } while (all && bq.length);
  Object.assign(U, keep); if (!bq.length) mips(U.$ia), mips(U.$in);
};
// ---- what grows where: square tiles, filled the first time they come near and forgotten when far
export const layers = [];                                         // { s: cell, t: tile, r: reach, f: (x, z, random, emit) }
export const near = [];                                         // trees close by, for bumping into
export const LOD = { d: 30, m: 85, far: 1500 };
const tile = (L, X, Z) => { const key = X * 65536 + Z; let q = L.c.get(key); if (!q) { const a = [], n = Math.round(L.t / L.s); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const gx = X * n + u, gz = Z * n + v, r = (k) => hash(gx, gz, k + L.id * 50); L.f((gx + .15 + .7 * r(1)) * L.s, (gz + .15 + .7 * r(2)) * L.s, r, (kind, x, y, z, s, rot, hue) => a.push(kind, x, y, z, s, rot, hue)); } if (L.g) L.g(X * L.t, Z * L.t, L.t, (...v) => a.push(...v)); L.c.set(key, q = new Float32Array(a)); q.f = L.lv?.() || 0; } return q; };
export const gather = (C, dir, quality = 1) => {
  if (DEV) window.PK = 0; for (const k of kinds) k.m.map((m) => m.k = 0); near.length = 0;
  if (DEV && window.POTS) { for (const [q, x, y, z, s, a, h] of POTS) { const kd = kinds[q], m = kd.m[0], o = more(m); [x, y, z, s, a, h, 1, kd.row].map((v, i) => m.L[o + i] = v); } return; } const t0 = performance.now(), a1 = LOD.d * quality, a2 = LOD.m * quality;
  for (const L of layers) {
    if (U.$peel < 3 || U.$peel < 4 && !L.tree) continue;
    const R = L.tree ? a2 + 14 : L.r * quality, t = L.t, n = ceil(R / t), ci = floor(C[0] / t), cj = floor(C[2] / t), all = !L.c.has(ci * 65536 + cj);          // just arrived: everything now; else a little at a time
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const X = ci + i, Z = cj + j, x0 = (X + .5) * t - C[0], z0 = (Z + .5) * t - C[2], dd = hypot(x0, z0); if (dd > R + t * .71) continue; let q = L.c.get(X * 65536 + Z); if (!q || q.f > (dd < 140 ? 0 : dd < 600 ? 1 : 2)) { if (all || performance.now() - t0 < 2) L.c.delete(X * 65536 + Z), q = tile(L, X, Z); else if (!q) continue; }
      if (dd > t && (x0 * dir[0] + z0 * dir[2]) < -t * .8 - (L.tree ? 30 : 0) && dd > 45) continue;          // behind the eye: still cast shadows if near
      for (let a = 0; a < q.length; a += 7) {
        const kd = kinds[q[a]], x = q[a + 1], y = q[a + 2], z = q[a + 3], d = hypot(x - C[0], z - C[2]), dy = y - C[1]; if (d > R) continue;
        const D = sqrt(d * d + dy * dy * .5); let s = q[a + 4];
        const put = (m, f) => { if (m.k >= 6e3) return; const o = more(m), B = m.L; B[o] = x; B[o + 1] = y; B[o + 2] = z; B[o + 3] = s; B[o + 4] = q[a + 5]; B[o + 5] = q[a + 6]; B[o + 6] = f; B[o + 7] = kd.row; };
        if (kd.tree) {
          if (d < 9) near.push([x, z, kd.rad * s]);
          const f1 = cl((D - a1) / 3), f2 = cl((D - a2) / 5); if (f1 < 1) put(kd.m[0], f1 ? -f1 : 1); if (f1 > 0 && f2 < 1) put(kd.m[1], f1 < 1 ? f1 : f2 ? -f2 : 1);
        } else { s *= smooth(R, R * .75, d); s > .02 && put(kd.m[0], 1); }
      }
    }
    if (L.c.size > 6000) for (const k of L.c.keys()) { L.c.delete(k); if (L.c.size < 4000) break; }
  }
  U.$fr = [a2, 5, LOD.far * mix(.5, 1, quality)];
};
// ---- the far forest: blocks of nine tiles, each made once, the nearest wanted first, a few thousandths of a second to a frame
const F = new Map(), FT = 3; let job = null, want = [], wc = [1e9, 0]; export const wood = { n: 0 };
export const wipe = () => { for (const f of F.values()) g.deleteBuffer(f.b), g.deleteVertexArray(f.a); F.clear(); job = null; wc = [1e9, 0]; want = []; for (const L of layers) L.c.clear(); };
export const grow = (C, ms = 3) => { if (!layers.length) return;
  const L = layers[0], T = L.t * FT, R = U.$fr[2]; if (hypot(C[0] - wc[0], C[2] - wc[1]) > T * .5) { wc = [C[0], C[2]]; want = []; const n = ceil(R / T), ci = floor(C[0] / T), cj = floor(C[2] / T); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = ci + i, Z = cj + j, d = hypot((X + .5) * T - C[0], (Z + .5) * T - C[2]); const o = F.get(X * 65536 + Z); if (d < R + T && (!o || o.f > 1 && d < 500)) want.push([d, X, Z]); } want.sort((a, b) => b[0] - a[0]); for (const [k, f] of F) if (hypot(f.x - C[0], f.z - C[2]) > R * 1.4) g.deleteBuffer(f.b), g.deleteVertexArray(f.a), F.delete(k); }
  const t0 = performance.now(); while ((job || want.length) && performance.now() - t0 < ms) {
    if (!job) { const [, X, Z] = want.pop(); job = { X, Z, o: [], k: 0, lo: 1e9, hi: -1e9, fl: 0, was: F.get(X * 65536 + Z) }; } const { X, Z, o, was } = job, x = X * FT + job.k % FT, z = Z * FT + floor(job.k / FT); let q = tile(L, x, z); if (was && q.f > 1) L.c.delete(x * 65536 + z), q = tile(L, x, z); job.fl = max(job.fl, q.f);
    for (let a = 0; a < q.length; a += 7) { o.push(q[a + 1], q[a + 2], q[a + 3], q[a + 4], q[a + 5], q[a + 6], 1, kinds[q[a]].row); job.lo = min(job.lo, q[a + 2]); job.hi = max(job.hi, q[a + 2] + 40); } if (++job.k < FT * FT) continue; const { lo, hi, fl } = job; job = null; if (was) g.deleteBuffer(was.b), g.deleteVertexArray(was.a);
    const f = { x: (X + .5) * T, z: (Z + .5) * T, lo, hi, n: o.length / 8, f: fl }; if (f.n) { f.a = g.createVertexArray(); g.bindVertexArray(f.a); f.b = g.createBuffer(); g.bindBuffer(34962, f.b); g.bufferData(34962, new Float32Array(o), 35044); [4, 5].map((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, 5126, false, 32, (i - 4) * 16); g.vertexAttribDivisor(i, 1); }); } F.set(X * 65536 + Z, f);
  }
};
// push a place out of any trunk it stands in
export const trunk = (p, w) => { if (DEV && window.POTS) return; if (!layers.length) return; const L = layers[0], t = L.t; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = L.c.get(floor(p[0] / t + i * .1) * 65536 + floor(p[2] / t + j * .1)); if (q) for (let a = 0; a < q.length; a += 7) { const x = p[0] - q[a + 1], z = p[2] - q[a + 3], d = hypot(x, z), r = kinds[q[a]].rad * q[a + 4] * 1.3 + w; if (d < r) p[0] += x / d * (r - d), p[2] += z / d * (r - d); } } };
// (of all that stand round about only those are sent to the card whose ball reaches into the picture: what stands beside or behind the eye costs nothing, and the nearest shadows are cast by the few that can.
// Trees go in order, what hides the others first: leaves behind leaves are then not painted)
let Pk = new Float32Array(8 * 512), Ky = new Float64Array(512);
export const plants = (shadow, cas) => {
  const nr = U.$nr; if (shadow && cas) U.$nr = [0, 0, 0, 0]; g.disable(2884); use(shadow ? pS : pP); U.$nr = nr; const V = U.$vp, C = U.$cam, Q = U.$li, E = [[1, 0], [-1, 0], [1, 1], [-1, 1]].map(([s, i]) => { const e = [0, 1, 2, 3].map((j) => V[j * 4 + 3] + s * V[j * 4 + i]); return [...e, hypot(e[0], e[1], e[2])]; });
  const [[a0, a1, a2, a3, a4], [b0, b1, b2, b3, b4], [c0, c1, c2, c3, c4], [d0, d1, d2, d3, d4]] = E;
  for (const k of kinds) if (!(cas && k.low)) for (const m of k.m) { const L = m.L, n = m.k; if (!n) continue; if (Ky.length < n) Ky = new Float64Array(n * 1.5 | 0), Pk = new Float32Array(Ky.length * 8); let o = 0;
    for (let i = 0; i < n; i++) { const e = i * 8, s = L[e + 3], x = L[e] - C[0], y = L[e + 1] + m.mid * s - C[1], z = L[e + 2] - C[2], r = m.ball * s + .3; if (!(DEV && window.NOCULL) && (a0 * x + a1 * y + a2 * z + a3 < -r * a4 || b0 * x + b1 * y + b2 * z + b3 < -r * b4 || c0 * x + c1 * y + c2 * z + c3 < -r * c4 || d0 * x + d1 * y + d2 * z + d3 < -r * d4)) continue; Ky[o++] = k.tree ? (floor((shadow ? 600 - x * Q[0] - y * Q[1] - z * Q[2] : hypot(x, z)) * 16) + 1) * 8192 + i : i; }
    if (k.tree && !(DEV && window.NOSORT)) Ky.subarray(0, o).sort(); for (let i = 0; i < o; i++) { const e = Ky[i] % 8192 * 8, f = i * 8; for (let j = 0; j < 8; j++) Pk[f + j] = L[e + j]; } if (DEV) window.PK = (window.PK || 0) + o * (shadow ? m.sh[0] : m.n) / 3; draw(m, Pk, o, shadow); }
};
export const forest = (shadow) => { if (DEV && window.POTS) return; if (!layers.length || !kinds.some((k) => k.tree)) return;
  U.$dir = shadow ? U.$li : [0, 0, 0]; use(shadow ? pIS : pI); wood.n = 0; const C = U.$cam, V = U.$vp, r = layers[0].t * FT * .75, R = shadow ? 260 : U.$fr[2];
  const near_ = []; for (const f of F.values()) { if (!f.n) continue; const d = f.d = hypot(f.x - C[0], f.z - C[2]); if (d > R + r || d + r < U.$fr[0]) continue;
    if (!shadow && d > r * 2) { const p = [f.x - C[0], (f.lo + f.hi) / 2 - C[1], f.z - C[2]], w = V[3] * p[0] + V[7] * p[1] + V[11] * p[2]; if (w < -r) continue; const x = V[0] * p[0] + V[4] * p[1] + V[8] * p[2]; if (abs(x) > w + r * 3) continue; }
    near_.push(f); }
  if (!(DEV && window.NOSORT)) near_.sort((a, b) => a.d - b.d); for (const f of near_) g.bindVertexArray(f.a), g.drawArraysInstanced(5, 0, 4, f.n), wood.n += f.n;
};
