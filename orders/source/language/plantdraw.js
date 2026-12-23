// One plant, seen as in the worlds: the mesh that engine/plant.js grows, lit by a sun and a sky.
import { g, G, U, prog, use } from './gl.js'; import { layer, bark } from './leaves.js'; import { draw } from './plant.js'; import { mul } from './math.js';
const V = G`layout(location=0)in vec3 a;layout(location=1)in vec4 n;layout(location=2)in vec2 u;layout(location=3)in vec4 w;uniform mat4 $vp;uniform float $tm;
out vec3 vN,vP;out vec2 vU;flat out float vM;out vec4 vA;void main(){vec3 p=a;p.xz+=w.y*vec2(sin($tm*1.3+w.z*6.+a.x*.3),cos($tm+w.z*5.+a.z*.3))*.35;vP=p;vN=n.xyz;vM=n.w;vU=u;vA=w;gl_Position=$vp*vec4(p,1);}`;
const F = G`in vec3 vN,vP;in vec2 vU;flat in float vM;in vec4 vA;uniform sampler2DArray $la,$ln;uniform float $lm[48];uniform vec4 $bk[48];uniform vec3 $eye;uniform float $fall;uniform vec3 $fc;out vec4 o;
void main(){
  vec3 N=normalize(vN),V=normalize($eye-vP),c;float al=1.,ao=vA.x,tr=0.;
  if(vM>=0.){vec3 t=vec3(vU,$lm[int(vM+.5)]);vec4 q=texture($la,t);al=clamp((q.a-.42)/max(fwidth(q.a),1e-3)+.5,0.,1.);if(al<.02)discard;c=q.rgb*q.rgb*(.8+.45*vA.w);c=mix(c,$fc*(.5+.9*vA.w),$fall);N=normalize(N+(texture($ln,t).xyz*2.-1.)*.35);tr=.55;}
  else{int i=clamp(int(-vM-.5),0,15)*3;vec4 A=$bk[i],B=$bk[i+1],C=$bk[i+2];float s=vn(vec2(vU.x*A.x,vU.y*A.y*.35))*.65+vn(vec2(vU.x*A.x*2.7,vU.y*A.y))*.35;if(A.z==2.)s=1.-smoothstep(.62,.72,vn(vec2(vU.x*3.,vU.y*9.)))*(.4+.6*vn(vec2(vU.x*9.,vU.y*2.)));c=mix(B.xyz,C.xyz,s);if(i==39)c=mix(vec3(.045,.075,.03),vec3(.115,.165,.07),vA.w);}
  float d=dot(N,$sun),l=max(d,0.)*smoothstep(.15,.75,ao)+max(-d,0.)*tr*smoothstep(.2,.9,ao);vec3 sk=mix(vec3(.16,.15,.12),vec3(.42,.52,.62),.5+.5*N.y);
  c*=l*vec3(2.5,2.2,1.75)+sk*ao*.9;c+=pow(max(dot(N,normalize(V+$sun)),0.),24.)*.03*l*step(0.,vM);
  c=1.-exp(-c*1.35);c=pow(c,vec3(.4545));o=vec4(c*al,al);}`;
let P = null; const lm = new Float32Array(48); const one = new Float32Array(8).fill(1);
const bk = new Float32Array(192); for (let i = 0; i < Math.min(16, bark.length / 12); i++) { const b = bark.slice(i * 12, i * 12 + 12); bk.set([b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11]], i * 12); }
// m: an uploaded mesh; leaves: which leaves it wears; a: turned by; H: the height the view is made for; w, h: the picture
export const plant = (m, leaves, a, H, w, h, { tilt = .06, t = 0, foot = .08, wide = 1, fall = 0, fc = [.5, .3, .05] } = {}) => {
  P ||= prog(V, F); leaves.forEach((k) => lm[k] = layer(k)); g.bindFramebuffer(36160, null); g.viewport(0, 0, w, h);
  U.$lm = lm; U.$bk = bk; U.$tm = t; U.$fall = fall; U.$fc = fc; const L = [.55, .62, .56], c = Math.cos(a), s = Math.sin(a), l = Math.hypot(...L), D = H * 4.2, F_ = 2 * D / (H * wide), ct = Math.cos(tilt), st = Math.sin(tilt), y0 = H * wide * (.5 - foot);
  // turn, step back, look a little down
  const M = [c, st * s, ct * -s, 0, 0, ct, st, 0, s, st * -c, ct * c, 0, 0, -y0 * ct, -y0 * st - D, 1], n = D * .3, f = D * 2, Q = [F_ * h / w, 0, 0, 0, 0, F_, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
  U.$vp = mul(Q, M); const back = (v) => [c * v[0] + 0 * v[1] - s * v[2], v[1], s * v[0] + c * v[2]]; U.$sun = [c * L[0] - s * L[2], L[1], s * L[0] + c * L[2]].map((v) => v / l); U.$eye = [-s * -D, y0, c * D];
  g.enable(2929); g.depthFunc(515); g.depthMask(true); g.disable(2884); g.enable(32926); g.disable(3042); use(P); draw(m, one, 1); g.bindVertexArray(null); g.disable(32926);
};
