// Cars by rule: a dozen points give the line of the roof from the boot to the bonnet, a rule for the section makes sides, belt and
// windows of it, and what a spot is (glass, lamp, tyre, door) follows from where on the car it lies. Eight lines: saloon, tall, small, van, pick-up, bus, motorbike, three-wheeler.
import { g, G, U, prog, use } from './gl.js'; import { LAND } from './land4.js'; import { CLIP, ONTO } from './ground4.js'; import { min } from './math.js';
const LINE = [
  [-2.25, .21, -2.29, .76, -2.20, .99, -1.74, 1.05, -1.02, 1.37, -.35, 1.45, .28, 1.41, 1.06, 1.00, 1.38, .94, 2.02, .82, 2.25, .66, 2.29, .21],
  [-2.20, .21, -2.27, .84, -2.24, 1.08, -2.08, 1.28, -1.80, 1.62, -.55, 1.70, .22, 1.64, 1.00, 1.17, 1.34, 1.10, 1.98, .99, 2.24, .80, 2.28, .21],
  [-1.92, .21, -1.98, .78, -1.94, 1.02, -1.78, 1.18, -1.40, 1.45, -.40, 1.52, .26, 1.47, 1.02, 1.03, 1.30, .97, 1.82, .84, 2.01, .68, 2.05, .21],
  [-2.60, .21, -2.63, 1.00, -2.62, 1.60, -2.58, 1.92, -2.42, 2.02, .10, 2.04, .72, 1.96, 1.52, 1.30, 1.80, 1.18, 2.24, 1.02, 2.46, .82, 2.49, .21],
  [-2.80, .21, -2.83, .86, -2.81, 1.10, -1.00, 1.12, -.88, 1.72, -.30, 1.82, .22, 1.77, .96, 1.28, 1.30, 1.21, 2.42, 1.12, 2.70, .90, 2.74, .21],
  [-5.70, .26, -5.75, 1.20, -5.72, 2.40, -5.68, 2.85, -5.45, 3.02, .00, 3.04, 5.40, 2.96, 5.66, 1.25, 5.70, 1.10, 5.73, .90, 5.74, .70, 5.72, .26],
  [-.95, .50, -.98, .62, -.92, .74, -.60, .80, -.30, .78, -.05, .84, .16, .90, .36, .98, .46, 1.05, .56, .96, .66, .74, .70, .50],
  [-1.30, .21, -1.34, .80, -1.33, 1.20, -1.28, 1.56, -1.10, 1.70, .10, 1.72, .38, 1.64, .66, 1.18, .80, .95, 1.02, .85, 1.18, .66, 1.20, .21],
  [-.95, .50, -.98, .62, -.86, .80, -.50, .84, -.38, 1.24, -.26, 1.55, -.10, 1.66, .04, 1.50, .18, 1.12, .46, 1.04, .66, .74, .70, .50]].flat();
// half its width, how high its belt is, half its roof, where its wheels are
const DIM = [.90, .93, .60, 1.36, .94, 1.06, .67, 1.36, .87, .95, .61, 1.24, .98, 1.16, .84, 1.52, .98, 1.14, .68, 1.72, 1.27, 1.20, 1.22, 3.05, .13, .92, .06, .62, .64, .95, .57, .82, .19, .92, .10, .62];
const vf = (a, n) => `vec${n}[](${Array.from({ length: a.length / n }, (_, i) => `vec${n}(${a.slice(i * n, i * n + n).map((v) => v.toFixed(3)).join()})`).join()});`;      // (only numbers: a name in here would not be shortened with the others, and the released page would have no cars)
// the mesh: along and round the body (part 0), round a wheel (1 to 4), or simply a place (5: a mirror); fine for those near by, then coarse
let CM; export const carMesh = () => { if (CM) return CM; const v = []; const part = (J, S) => { const b = v.length / 4; for (let i = 0; i < 11; i++) for (let j = 0; j + 1 < J.length; j++) for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) v.push(i + x, J[j + y], 0, 0); for (let w = 1; w < 5; w++) for (let i = 0; i < S; i++) { const a = i / S, c = (i + 1) / S; v.push(a, 1, 0, w, c, 1, 0, w, 0, 2, 0, w); if (S > 8) v.push(a, 0, 0, w, c, 0, 0, w, c, 1, 0, w, a, 0, 0, w, c, 1, 0, w, a, 1, 0, w); }
    if (S > 8) for (const s of [-1, 1]) for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) v.push(s * (.90 + .17 * x), .93 + .13 * y, .74, 5, s * (.90 + .17 * x), .93 + .13 * y, .82 - .07 * x, 6); return [b, v.length / 4 - b]; };
  const J = Array.from({ length: 17 }, (_, i) => i - 8), near = part(J, 14), far = part([-8, -6, -5, -3, 0, 3, 5, 6, 8], 6), b = g.createBuffer(); g.bindBuffer(34962, b); g.bufferData(34962, new Float32Array(v), 35044); return CM = { b, near, far }; };
export const carVAO = (inst) => { const m = carMesh(), a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(34962, m.b); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, 5126, false, 16, 0); if (inst) { g.bindBuffer(34962, inst); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, 5126, false, 16, 0); g.vertexAttribDivisor(0, 1); } g.bindVertexArray(null); return a; };
export const CV = LAND + CLIP + ONTO + G`uniform mat4 $vp;uniform vec4 $rq,$ub,$us;layout(location=1)in vec4 m;layout(location=0)in vec4 a_;out vec3 vP,vN;out vec4 vU,vT;flat out vec4 vS;
const vec2 LN[]=${vf(LINE, 2)}const vec4 DM[]=${vf(DIM, 4)}
vec3 bod(float i,float j,int T,out float Y){int o=T*12,k=int(clamp(floor(i),0.,10.));vec2 q=mix(LN[o+k],LN[o+k+1],clamp(i-float(k),0.,1.));vec4 d=DM[T];Y=q.y;float s=sign(j);j=abs(j);
  float e=q.x/(q.x>0.?LN[o+11].x:-LN[o].x),w=d.x*(1.-(T==5?.02:.15)*smoothstep(.74,1.03,e)-(T==5?.01:.09)*smoothstep(.8,1.03,-e)),u=smoothstep(.04,.40,Y-d.y),B=min(d.y,Y-.05),wb=w*.975,wt=mix(wb*.95,min(d.z,wb),u);
  vec2 P[9];P[0]=vec2(0,Y);P[1]=vec2(wt*.5,Y-.008);P[2]=vec2(wt*.86,Y-.028);P[3]=vec2(wt,Y-mix(.045,.085,u));P[4]=vec2(mix(wt,wb,.5),mix(P[3].y,B,.5));P[5]=vec2(wb,min(B,P[3].y-.005));P[6]=vec2(w,min(d.y-.16,P[5].y-.03));P[7]=vec2(w,min(.44,P[6].y-.03));P[8]=vec2(w*.94,min(.20,P[7].y-.03));for(int k=1;k<9;k++)P[k].y=max(P[k].y,min(Y,.20));
  int h=int(clamp(floor(j),0.,7.));vec2 p=mix(P[h],P[h+1],clamp(j-float(h),0.,1.));return vec3(p.x*s,p.y,q.x);}
void main(){vec2 p=(a_.xy-$rq.xy)*$rq.zw,fw=vec2(cos(a_.z),sin(a_.z));bool mv=a_.w<0.;vec4 r=fract(abs(a_.w)*vec4(17.3,31.7,53.1,97.9));
  float y=r.y;int T=mv&&r.z>.94?5:$ub.x<.5?(y<.46?1:y<.72?0:y<.80?2:y<.87?3:4):(y<.24?1:y<.40?0:y<.88?2:3);float w3=fract(abs(a_.w)*71.7);if(w3<$us.z&&T<5)T=$us.z>.3&&w3>$us.z*(mv?.6:.75)?7:mv?8:6;vec4 d=DM[T];bool mb=T==6||T==8;
  float bw=d.w,g0=raw(p-fw*bw),g1=raw(p+fw*bw),pt=(g1-g0)/(2.*bw),Y=0.;vec3 a,n;
  if(m.w<.5){float y0;a=bod(m.x,m.y,T,Y);vec3 A=bod(m.x+.4,m.y,T,y0)-bod(m.x-.4,m.y,T,y0),B=bod(m.x,m.y+.4,T,y0)-bod(m.x,m.y-.4,T,y0);n=normalize(cross(A,B)+vec3(0,1e-5,0));if(dot(n,a-vec3(0,.55,a.z*.86))<0.)n=-n;vT=vec4(Y,m.x,abs(m.y),float(T));vU=vec4(a,0);}
  else if(m.w<4.5){int k=int(m.w)-1;float x=k<2?1.:-1.,R=T==5?.48:T==1||T==4?.365:mb?.31:T==7?.22:.325,t=m.x*6.28318,q=m.y>1.5?0.:R;vec2 o=vec2(cos(t),sin(t))*q;a=vec3(mb?x*(m.y<.5?0.:.045):x*(d.x-(m.y<.5?.22:.01)),R+o.y,(k%2==0?bw:-bw)+o.x);n=m.y<.5?vec3(0,o.y,o.x)/R:vec3(x,0,0);vT=vec4(0);vU=vec4(o/R,m.y,1);}
  else{a=vec3(m.x,m.y+(d.y-.93),m.z);if(T>2)a.x*=1.08;if(T>4)a=vec3(0,1,0);n=vec3(0,.2,m.w<5.5?-1:1);vT=vec4(0);vU=vec4(a,2);}
  vS=r;vS.z=mv?1.:0.;if(T==5)vS.w=-1.;vec3 b=vec3(a.x*-fw.y+a.z*fw.x,a.y+a.z*pt,a.x*fw.x+a.z*fw.y);vN=vec3(n.x*-fw.y+n.z*fw.x,n.y,n.x*fw.x+n.z*fw.y);vP=onto(p+b.xz-$cam.xz,(g0+g1)*.5+b.y+.03)-vec3(0,$cam.y,0);gl_Position=$vp*vec4(vP,1);}`;
export const CF = G`in vec3 vP,vN;in vec4 vU,vT;flat in vec4 vS;uniform vec4 $ub;uniform float $lw;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
const vec4 DM[]=${vf(DIM, 4)}
void main(){float q=vS.w,em=0.,z=length(vP),ao=1.;vec3 p=vU.xyz,N=normalize(vN),V=vP/z,R=reflect(V,N),c=q<0.?vec3(.50,.10,.07):q<.26?vec3(.60,.60,.585):q<.44?vec3(.022,.022,.024):q<.64?vec3(.23,.24,.25):q<.76?vec3(.10,.105,.11):q<.84?vec3(.035,.075,.20):q<.92?vec3(.28,.022,.022):q<.96?vec3(.05,.10,.07):vec3(.30,.24,.15);if($ub.z>.5&&vS.y>.62&&q>=0.)c=vec3(.75,.46,.03);
  if(vU.w>1.5)c=N.z*dot(V,N)<0.?c:vec3(.02);
  else if(vU.w>.5){float r=length(p.xy)*(p.z>1.?1.:1.);r=p.z>.99?length(p.xy):1.;c=r>.68?vec3(.014)+.012*step(r,.72):vec3(.30,.305,.31)*(.35+.65*step(.38,fract(atan(p.y,p.x)*.7958+vS.x)))*(r<.16?.6:1.);ao=.75;}
  else{int T=int(vT.w+.5);if(T==6&&p.y>.72&&p.z<.12)c=vec3(.016);if(T==7)c=p.y>1.22?vS.x<.5?vec3(.62,.46,.05):vec3(.02):vS.x<.5?vec3(.03,.16,.07):vS.y<.5?vec3(.05,.12,.34):vec3(.30,.03,.03);vec4 d=DM[T];float Y=vT.x,i=vT.y,j=vT.z,up=Y-d.y,f=smoothstep(26.,9.,z),bs=T==5?1.:0.,w=abs(p.x)/d.x;
    // paint: what it mirrors comes on top of its colour
    float fr=pow(1.-max(dot(-V,N),0.),4.);vec3 sk=mix(vec3(.05,.05,.045),mix(vec3(.42,.46,.50),vec3(.16,.26,.42),smoothstep(.1,.8,R.y)),smoothstep(-.12,.10,R.y));vec3 pc=c*(.88+.12*N.y)+sk*(.045+.5*fr);
    float gl=0.,bar=0.;if(j>3.12&&j<4.9&&up>(bs>.5?.3:.20)){gl=1.;float b=bs>.5?abs(fract(p.z*.62+.1)-.5)*1.6-.70:-abs(p.z+(T==4?.42:.30))+.045;bar=step(0.,b);if(T==3&&p.z<.1)gl=0.;if(T!=5&&p.z<-1.38&&T!=1&&T!=3)gl=0.;}
    if(i>6.05&&i<6.96&&j<2.95)gl=1.;if(i>3.08&&i<3.9&&j<2.7&&T!=3)gl=1.;bool mb=T==6||T==8;if(mb)gl=0.;
    c=gl>.5&&bar<.5?mix(vec3(.010,.013,.016),sk,.16+.55*fr):gl>.5?vec3(.012):pc;if(gl>.5&&bs>.5&&bar<.5&&$lw>.1)c=vec3(.75,.68,.50)*$lw*.2,em=1.;
    if(gl<.5){float dl=min(abs(p.z+(T==4?.42:.30)),min(abs(p.z-.86),abs(p.z+(T==2?1.02:1.16))));if(j>4.9&&j<7.4&&bs<.5&&p.y>.30)c*=1.-.72*f*smoothstep(.014,.005,dl);if(bs<.5&&j>5.&&abs(p.y-(d.y-.12))<.014&&min(abs(p.z-.02),abs(p.z+.98))<.075)c=mix(c,vec3(.25),f);
      if(i>9.05&&w>.50&&w<.97&&p.y>d.y*.62&&p.y<d.y*.62+(T==5?.16:.17)&&p.z>0.){c=vec3(.62,.64,.66)*(.7+.3*step(.5,fract(p.x*9.)));if($lw*vS.z>.1)c=vec3(1.,.95,.8)*$lw,em=1.;}
      else if(i>9.75&&w<.44&&p.y>.40&&bs<.5)c=vec3(.016)+.05*step(.55,fract(p.y*22.));
      if(i<1.92&&i>.55&&w>.60&&p.y>(T==1||T==3?.82:.66)*(T==4?1.05:1.)){c=vec3(.30,.012,.012);if($lw*vS.z>.1)c=vec3(.8,.03,.02)*$lw,em=1.;}
      if((i<1.7||i>10.1)&&abs(p.x)<.25&&abs(p.y-(i<2.?.70:.50))<.062)c=mix(vec3(.62),vec3(.55,.50,.30),step(.5,$ub.x)*step(i,2.));
      if(p.y<.36+.04*step(abs(p.z),1.9))c=vec3(.020,.020,.021)+c*.10*step(.27,p.y);}
    if(bs>.5&&p.y<1.18&&p.y>.98)c=mix(c,vec3(.7),.8);if(mb){if(p.y>.74&&p.z<.12)c=vec3(.018);if(T==8&&p.y>.86&&p.z<.24)c=p.y>1.47?mix(vec3(.02),vec3(.50,.46,.42),step(.6,vS.x)):vS.x<.33?vec3(.42,.40,.36):vS.x<.66?vec3(.10,.14,.24):vec3(.36,.10,.07);}
    float R0=T==5?.56:T==1||T==4?.425:mb?.34:T==7?.27:.385,wh=length(vec2(abs(p.z)-d.w,p.y-R0+.05));if(wh<R0&&w>.72)c=vec3(.005),em=0.,ao=.3;
    ao*=mix(.45,1.,smoothstep(.15,.75,p.y));}
  o0=vec4(sqrt(c),em>0.?.9608:$lw>.02?.8+.05*$lw:0.);o1=vec4(N*.5+.5,ao);}`;
U.$rq = [0, 0, 1, 1];
// the first few of a list (the nearest) with all their curves, the rest with few
let pc, ps; export const drive = (shadow, a, inst, n, fine, where) => { pc ||= prog(CV, CF); ps ||= prog(CV, G`void main(){}`); g.disable(2884); U.$rq = where; use(shadow ? ps : pc); g.bindVertexArray(a); g.bindBuffer(34962, inst); const { near, far } = CM, f = min(n, shadow ? 40 : fine), at = (o) => g.vertexAttribPointer(0, 4, 5126, false, 16, o * 16); at(0); if (f) g.drawArraysInstanced(4, near[0], near[1], f); if (n > f) at(f), g.drawArraysInstanced(4, far[0], far[1], n - f); g.bindVertexArray(null); };
