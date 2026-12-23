// The 20 kB land: an endless valley with a brook. One text, read as GLSL by the shaders and as script by everything else.
import { G } from './gl.js'; import { $vn } from './common.js';
export const LAND = G`
float $sx(float z){return 20.*sin(z*.013)+8.*sin(z*.041+1.)+3.*sin(z*.11);}
float $gw(float z){float t=z*-.09,i=floor(t);return .24*(i+smoothstep(.7,1.,t-i));}
float $gh(float x,float z){
  float s=abs(x-$sx(z)),n=$vn(x*.21,z*.21),r=smoothstep(2.,60.,s);
  float b=s+(n-.5)*3.;
  float h=$gw(z)-.6+.95*smoothstep(1.,4.,b)+s*s/(s+40.)*.2+.7*(n-.5)*min(1.,s*.25)+.16*($vn(x*1.1,z*1.1)-.5);
  h=h+r*(9.*($vn(x*.023,z*.023)-.5)+3.*($vn(x*.07+9.,z*.07)-.5)+60.*smoothstep(60.,700.,s)*$vn(x*.0045+5.,z*.0045));
  return h;
}`;
export const [gh, gw, sx] = new Function('$vn', 'const{sin,cos,abs,min,max,floor,exp,sqrt}=Math,smoothstep=(a,b,x)=>(x=min(1,max(0,(x-a)/(b-a))),x*x*(3-2*x));' + LAND.replace(/float (\$?\w+)\(([^)]*)\)\{/g, (_, n, a) => `function ${n}(${a.replace(/float /g, "")}){`).replace(/float /g, 'let ') + ';return[$gh,$gw,$sx]')($vn);
