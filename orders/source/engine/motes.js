// What drifts or falls through the air: rain, snow, dust in the sunbeams, seeds and leaves, fireflies after dark.
import { g, G, U, prog, use, to } from './gl.js'; import { VIEW, HG2, T } from './light.js';
const pM = prog(G`uniform mat4 $vp;uniform vec4 $wx,$wind;out vec3 vP;out float vK;
void main(){
  int i=gl_VertexID;vec4 r=rnd(ivec2(i,i>>8)),q=rnd(ivec2(i>>8,i)+99);float t=$T.x,f=float(i)/4000.;
  vK=f<$wx.x?1.:f<$wx.y?2.:r.w<$wx.z?3.:0.;                      // rain, snow, firefly, dust
  vec3 v=vK==1.?vec3($wind.xy*2.,-11.)*(.9+.2*q.w):vK==2.?vec3($wind.xy*.7,-1.1-.5*q.w):vec3($wind.xy*.12,-.02);
  vec3 p=(r.xyz+q.xyz/256.)*24.+v.xzy*t+(vK==1.?vec3(0):sin(t*(.3+.6*q.xyz)+q.yzx*50.)*(vK==3.?1.2:.35));
  p=mod(p-$cam,24.)-12.;if(vK==3.)p.y=p.y*.12-.9;vP=p;
  gl_Position=$vp*vec4(p,1);gl_PointSize=(vK==1.?.34:vK==2.?.022:vK==3.?.09:.007*(1.+q.w))*$wx.w/gl_Position.w+1.;
}`, HG2 + VIEW + G`in vec3 vP;in float vK;out vec4 o;uniform sampler2D $l;
void main(){
  vec2 u=gl_PointCoord-.5;float d=length(u),z=dot(vP,$F),a=smoothstep(.5,.1,d);if(z>texture($l,gl_FragCoord.xy*$px).a)discard;
  vec3 A=amb(vec3(0,1,0)),c=vK==1.?A*.7*smoothstep(.035,.0,abs(u.x))*(.5-abs(u.y)):vK==2.?A*a+$sc*.05*a:vK==3.?vec3(.5,.9,.1)*.4*a*a*pow(max(0.,sin($T.x*1.3+vP.x*3.+vP.z*7.)),6.):$sc*shd(vP,0.)*hg2(dot(normalize(vP),$li))*a*.8${TIER>2?G`*pow(max(0.,dot(normalize(vP),$li)),6.)*(1.-opn(vP))*3.`:''};
  o=vec4(c*smoothstep(0.,1.,z),0);
}`);
export const motes = () => { g.enable(3042); g.blendFunc(1, 1); use(pM); g.drawArrays(0, 0, 4000); g.disable(3042); U.$l = T.t[4]; };
