// The brook: a ribbon that follows the stream, drawn over the lit picture. It bends what lies under it, mirrors what
// stands over it (looked up in the picture itself), takes the sun's glitter, and foams where it drops.
import { g, G, U, prog, use, to } from './gl.js'; import { VIEW, HG2, T } from './light.js'; import { LAND } from './land20.js'; import { SKY } from './sky.js';
const pW = prog(LAND + G`uniform mat4 $vp;out vec3 vP;void main(){float k=float(gl_InstanceID+gl_VertexID%2)-90.,z=floor($cam.z)+k*(.18+abs(k)*.009),x=$sx(z)+float(gl_VertexID/2)*1.-6.;vP=vec3(x,$gw(z),z)-$cam;gl_Position=$vp*vec4(vP,1);}`, HG2 + SKY + VIEW + LAND + G`
in vec3 vP;uniform sampler2D $l;out vec4 o;
float wv(vec2 p,float t){return vn(p*vec2(3.,1.6)-vec2(0,t*1.7))*.5+vn(p*vec2(7.3,4.1)+vec2(t*.3,-t*3.1))*.28+vn(p*vec2(17.,11.)+vec2(0,-t*5.))*.12;}
void main(){
  vec3 p=vP+$cam,V=normalize(vP);float z=dot(vP,$F),t=$T.x,sl=($gw(p.z-.25)-$gw(p.z+.25))*2.,e=.03+z*.003;
  vec2 q=p.xz;q.x-=$sx(q.y)*.9;float a=wv(q,t),k=(.035+.30*sl)/(1.+z*.03);
  vec3 N=normalize(vec3((a-wv(q+vec2(e,0),t))/e*k,1.,(a-wv(q+vec2(0,e),t))/e*k+sl*.5));
  vec2 u=gl_FragCoord.xy*$px;vec4 b=texture($l,u);float d=b.a-z;
  vec2 w=u+N.xz*vec2(-.10,.16)*min(d,.6)/(1.+z*.25);vec4 c=texture($l,w);if(c.a<z)c=b;d=(c.a-z)*length(vP)/z;
  float s=shd(vP,.05),op=opn(vP);
  vec3 B=exp(-d*vec3(1.0,.62,.95)),bd=c.rgb*(.45+.55*B)*B+(1.-B)*vec3(.022,.026,.014)*($sc*s*.35+amb(vec3(0,1,0))*op);   // the bed, dimmer with depth
  vec3 R=reflect(V,N);R.y=abs(R.y);vec3 r=mix(sky(R,0.),amb(R)*vec3(.35,.5,.25),(1.-op)*.85);
  float st=.12+z*.02,x=st*ign(3.);for(int i=0;i<26;i++){vec3 v=scr(vP+R*x);if(v.z<.2)break;vec4 y=texture($l,v.xy);if(y.a<v.z&&y.a>v.z-st*2.5-x*.12){r=y.rgb;break;}st*=1.17;x+=st;}
  float F=.02+.98*pow(1.-max(dot(-V,N),0.),5.);vec3 H=normalize($li-V);
  c.rgb=mix(bd,r,F)+$sc*s*F*180.*pow(max(dot(N,H),0.),700.)*.6;
  float fo=smoothstep(.10,.34,sl*(.5+a)+.10*smoothstep(.09,.0,d)*a*1.6)*smoothstep(.38,.62,vn(q*vec2(9,5)-vec2(0,t*6.))*.6+a*.55);
  c.rgb=mix(c.rgb,vec3(.75,.78,.78)*($sc*s*.3+amb(vec3(0,1,0))*op),fo*.85);
  vec4 f=air(vP/z,z);o=vec4(c.rgb*f.w+f.xyz,z);
}`);
export const water = () => { const { x, w, h } = T.t[3]; g.bindFramebuffer(36008, T.f[1].f); g.bindFramebuffer(36009, T.f[2].f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, 16384, 9728); to(T.f[2]); g.enable(2929); g.depthMask(false); U.$l = T.t[3]; use(pW); g.bindVertexArray(null); g.drawArraysInstanced(5, 0, 26, 190); g.depthMask(true); g.disable(2929); };
