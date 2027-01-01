import { g, G, U, lib, tex, mips } from './gl.js'; import { rng, floor } from './math.js';
// the noise: a 256 x 256 tile of random bytes, read exactly the same way by script and shader
export const R = new Uint8Array(262144), r = rng(7); for (let i = 0; i < R.length; i++) R[i] = r() * 256;
U.$nt = tex(256, 256, 32856, 0, 9); g.texSubImage2D(3553, 0, 0, 0, 256, 256, 6408, 5121, R); mips(U.$nt);
export const $vn = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, h = y - j; f *= f * f * (f * (f * 6 - 15) + 10); h *= h * h * (h * (h * 6 - 15) + 10);
  const a = (j & 255) << 10, b = (j + 1 & 255) << 10, c = (i & 255) << 2, d = (i + 1 & 255) << 2, p = R[a + c], q = R[b + c]; return (p + (R[a + d] - p) * f + (q + (R[b + d] - q) * f - p - (R[a + d] - p) * f) * h) / 255; };
const COM = G`
uniform sampler2D $nt;uniform vec4 $T;uniform vec3 $cam,$sun,$sc;
const float PI=3.14159;
vec4 rnd(ivec2 p){return texelFetch($nt,p&255,0);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*f*(f*(f*6.-15.)+10.);ivec2 k=ivec2(i);return mix(mix(rnd(k).x,rnd(k+ivec2(1,0)).x,f.x),mix(rnd(k+ivec2(0,1)).x,rnd(k+1).x,f.x),f.y);}
float $vn(float x,float y){return vn(vec2(x,y));}${TIER > 3 ? G`
uniform float $re;float sq(float x){return x*x;}bool bad(vec3 c){return any(equal(floatBitsToUint(c)&2139095040u,uvec3(2139095040)));}` : ''}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s*1.066;}
vec2 luv(vec3 d){return vec2(atan(d.x,-d.z)/6.28318+.5,acos(clamp(d.y,-1.,1.))/PI);}   // a direction on the sky map
`;
lib[0] = COM;
lib[1] = COM + (TIER > 3 ? G`float vq(vec2 p){vec2 i=floor(p),f=p-i;f*=f*f*(f*(f*6.-15.)+10.);return textureLod($nt,(i+f+.5)/256.,0.).x;}
float fq(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vq(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s*1.066;}
` : '') + G`
${TIER > 3 ? G`uniform float $fn;` : ''}float ign(float k){return fract(52.983*fract(dot(gl_FragCoord.xy+${TIER > 3 ? G`5.5934*mod($fn+k,64.)` : G`5.588*mod($T.x*60.+k,64.)`},vec2(.0671106,.00583715))));}   // a dot pattern that moves every frame
// bend a normal by the slope of a height h, both known per pixel (after Mikkelsen)
vec3 bump(vec3 P,vec3 N,float h){vec3 x=dFdx(P),y=dFdy(P),a=cross(y,N),b=cross(N,x);float d=dot(x,a);vec3 g=dFdx(h)*a+dFdy(h)*b,n=cross(x,y);return normalize(abs(d)*N-sign(d)*g*min(1.,1.1*abs(d)/max(length(g),1e-12))*smoothstep(.35,.85,abs(dot(n,N))/max(length(n),1e-12)));}
`;
