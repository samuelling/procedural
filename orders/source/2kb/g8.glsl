#version 300 es
precision highp float;
uniform vec3 r;out vec4 o;
float m,O=4.,T;
float R(vec2 p){return fract(sin(dot(p,vec2(13,78)))*4e4);}
float N(vec3 p){float s=0.,a=.5;for(float j=0.;j++<O;a*=.5)s+=a*abs(dot(sin(p),cos(p.zxy*1.3))),p=p*2.1+3.,p.xz*=mat2(.8,.6,-.6,.8);return s;}
float S(float z){return sin(z*.13)*2.+sin(z*.05)*3.;}
float F(vec3 p){return smoothstep(.25,.5,N(p*.4-p.y*vec3(.13,.4,1.3)));}
float M(vec3 p){
  float n=N(p*.7),h=smoothstep(.6,9.,abs(p.x-S(p.z)))*2.4-.5+n*.55,d=(p.y-h)*.6,e,l,a,x,w,k,y,H;
  m=0.;
  p.x+=.01*p.y*sin(T+p.y*.4+p.z);
  for(float g=7.;g>1.;g*=.42){
    vec2 i=floor(p.xz/g),c=g*(i+.35+.3*vec2(R(i+g),R(i+7.))),q=p.xz-c;
    if(abs(c.x-S(c.y))>g*.45+1.2){
      l=length(q);H=g*(1.8+R(i+3.));
      y=p.y*2.2+l*1.3+R(i);a=floor(y);k=(1.-p.y/H)*g*(.3+.08*cos(a*5.+i.x));y=(fract(y)-.5+.8*(n-.3))/2.2;
      e=l-g*.045*(1.-p.y/H)-.12*exp(-p.y*2.)-.05*n;
      if(g<2.)a=R(i)*6.,k=.35+.35*R(i+2.),y=p.y-h-l*1.5+l*l*1.5/k;
      else if(e<d)d=e,m=1.;
      a=mod(atan(q.y,q.x)+a*2.4,.8)-.4;x=l*cos(a);w=abs(l*sin(a));
      e=max(max(abs(y)-.01*g,w-(k-x)*.36*(.1+.9*abs(sin((x-w*.9)*(g>2.?24.:45.))))),x-k)*.5;
      if(g>2.)e=max(e,H*.1+.8-p.y);
      if(e<d)d=e,m=g>2.?2.:3.;
    }
    q=g*.55-abs(p.xz-(i+.5)*g);
    d=min(d,max(min(q.x,q.y),.03));
  }
  return d;
}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-r.xy)/r.y;
  T=r.z*.8+3.;
  float t=0.,d,f=R(u+r.z),w=1.,a=0.,s;
  vec3 p=vec3(S(T),.8,T),P=p,D=vec3(S(T+7.)-S(T),.7,7),C=vec3(7,0,-D.x),n,L=vec3(.1,.3,.95);
  D=normalize(D*1.5+C*u.x+cross(D,C)*u.y/7.);
  for(float j=0.;j++<250.;p+=D*d,t+=d){
    d=M(p);
    if(p.y<0.)p.y=0.,D.y=-D.y,D.xz+=.02*sin(N(p*2.)*20.+T*vec2(2,3)),w=.55;
    if(d<.0012*t||t>60.)break;
    d=d*.9+.002*t;
  }
  O=8.;
  vec2 E=vec2(.004+.001*t,0);
  n=normalize(vec3(M(p+E.xyy),M(p+E.yxy),M(p+E.yyx))-M(p));
  C=mix(vec3(.13,.08,.05),vec3(.06,.12,.02),m<.5?smoothstep(.15,.4,N(p*.9)):min(m-1.,1.))*(m==2.?vec3(.3,.4,1):vec3(1))*(.1+1.9*N(m==1.?p*vec3(9,1,9):p*5.));
  O=3.;s=dot(D,L);
  for(float j=0.;j++<14.;)a+=F(mix(P,p,(j-f)/14.))/14.;
  d=F(p);
  C*=max(0.,dot(n,L))*d*vec3(10,6,3)+vec3(.25,.4,.5)*(.5+.5*n.y)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m);
  C=mix(mix(vec3(.1,.2,.24),vec3(1.4,.9,.45),pow(s,8.))*(.25+a*1.4*(.35+s*s)),C,exp(-t*.04))*w;
  for(float j=0.;j++<9.;){
    vec2 q=u*14.+vec2(mod(T*4.+j*j*2.,90.)-45.,sin(T+j*2.)-j*.5-5.);
    q.x=abs(q.x);
    C*=1.-.8*step(abs(q.y+(q.x-q.x*q.x*.4)*sin(T*9.+j)),.15-.12*q.x);
  }
  o=vec4(smoothstep(-.1,1.2,sqrt(C)),.4);
}
