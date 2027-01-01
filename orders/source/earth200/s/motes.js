// What drifts or falls through the air: dust in the sunbeams and fireflies after dark, in the light itself; rain and snow over the finished picture, since
// they are gone before the frames could blend. Under water: what sinks for ever.
import { g, G, U, prog, use, to } from './gl.js'; import { VIEW, HG2, T } from './light.js'; import { SKY } from './sky.js';
const V = (fall) => G`uniform sampler2D $l;uniform vec2 $px;uniform mat4 $vp;uniform vec4 $wx,$wind;out vec3 vP;flat out float vK;out vec2 vD;
void main(){
  int i=gl_VertexID;vec4 r=rnd(ivec2(i,i>>8)),q=rnd(ivec2(i>>8,i)+99);float t=$T.x,f=float(i)/${fall ? '14000.' : '4000.'};
  vK=${fall ? G`f<$wx.x?1.:f<$wx.x+$wx.y?2.:-1.` : G`r.w<$wx.z?3.:0.`};                      // rain, snow, firefly, dust
  vec3 v=vK==1.?vec3($wind.xy*2.*$wind.z,-9.5)*(.9+.2*q.w):vK==2.?vec3($wind.xy*.9*$wind.z,-1.1-.5*q.w):vec3($wind.xy*.12,-.02);
  vec3 p=(r.xyz+q.xyz/256.)*24.+v.xzy*t+(vK==1.?vec3(0):sin(t*(.3+.6*q.xyz)+q.yzx*50.)*(vK==3.?1.2:.35));
  p=mod(p-$cam,24.)-12.;if(vK==3.)p.y=p.y*.12-.9;vP=p;vD=vec2(0);if(vK<0.){gl_Position=vec4(2,2,2,1);return;}
  gl_Position=$vp*vec4(p,1);if(vK==1.){vec4 e=$vp*vec4(p+v.xzy*.021,1);vD=(e.xy/e.w-gl_Position.xy/gl_Position.w)*.5/$px;gl_PointSize=e.w<.2?0.:min(length(vD)+2.,140.);}
  else gl_PointSize=(vK==2.?.020:vK==3.?.09:.007*(1.+q.w))*$wx.w/gl_Position.w+1.;
}`;
const pM = prog(V(0), HG2 + SKY + VIEW + G`in vec3 vP;flat in float vK;out vec4 o;uniform sampler2D $l;
void main(){
  vec2 u=gl_PointCoord-.5;float d=length(u),z=dot(vP,$F),a=smoothstep(.5,.1,d);if(z>texture($l,gl_FragCoord.xy*$px).a)discard;
  vec3 A=amb(vec3(0,1,0)),c=$uw.y>.5?A*a*dim($uw.x)*.55:vK==3.?vec3(.5,.9,.1)*.05*a*a*pow(max(0.,sin($T.x*1.3+vP.x*3.+vP.z*7.)),6.):$sc*shd(vP,0.)*hg2(dot(normalize(vP),$li))*a*.8*pow(max(0.,dot(normalize(vP),$li)),6.)*(1.-opn(vP))*3.;
  o=vec4(c*smoothstep(.4,1.6,z),0);
}`), pR = prog(V(1), G`in vec3 vP;flat in float vK;in vec2 vD;out vec4 o;uniform sampler2D $l;uniform vec2 $px;uniform vec3 $F;uniform float $rnb;
void main(){vec2 u=gl_PointCoord-.5;u.y=-u.y;float z=dot(vP,$F),L=length(vD);if(z>texture($l,gl_FragCoord.xy*$px).a)discard;
  float a=vK==1.?smoothstep(1.7,.3,abs(u.x*vD.y-u.y*vD.x)/L*(L+2.))*smoothstep(.5,.2,abs(dot(u,vD/L)))*min(1.,20./L)*.8:smoothstep(.5,.15,length(u))*.85;
  o=vec4(vec3(.80,.86,.92)*$rnb,1.)*a*smoothstep(.3,1.4,z)*smoothstep(12.,9.,length(vP));}`);
export const motes = () => { g.enable(3042); g.blendFunc(1, 1); use(pM); g.drawArrays(0, 0, 4000); g.disable(3042); U.$l = T.t[4]; };
export const falling = (b) => { U.$rnb = b; U.$l = T.t[3]; U.$px = U.$qx; U.$wx[3] = 1 / U.$qx[1]; g.enable(3042); g.blendFunc(1, 771); use(pR); g.drawArrays(0, 0, 14000); g.disable(3042); };
