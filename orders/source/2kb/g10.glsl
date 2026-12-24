#version 300 es
precision highp float;
uniform vec3 r;out vec4 o;
float ⟦m,O=4.,T¦O=4.,m,T¦m,T,O=4.⟧;
float R(vec2 p){return fract(⟦sin(dot(p,vec2(13,78)))*4e4¦4e4*sin(dot(p,vec2(13,78)))⟧);}
float N(vec3 p){float ⟦s=0.,a=.5¦a=.5,s=0.⟧;for(float j=0.;j++<O;a*=.5)s+=⟦a*abs(dot(sin(p),cos(p.zxy*1.3)))¦a*abs(dot(cos(p.zxy*1.3),sin(p)))¦abs(dot(sin(p),cos(p.zxy*1.3)))*a⟧,p=⟦p*2.1+3.¦3.+p*2.1⟧,p.xz*=mat2(.8,.6,-.6,.8);return s;}
float S(float z){return ⟦sin(z*.13)*2.+sin(z*.05)*3.¦sin(z*.05)*3.+sin(z*.13)*2.¦2.*sin(z*.13)+3.*sin(z*.05)¦3.*sin(z*.05)+2.*sin(z*.13)⟧;}
float F(vec3 p){return smoothstep(.25,.5,N(p*.4-⟦p.y*vec3(.13,.4,1.3)¦vec3(.13,.4,1.3)*p.y⟧));}
float M(vec3 p){
  float n=N(⟦p*.7¦.7*p⟧),h=⟦smoothstep(.6,9.,abs(p.x-S(p.z)))*2.4-.5+n*.55¦smoothstep(.6,9.,abs(S(p.z)-p.x))*2.4-.5+n*.55¦n*.55-.5+smoothstep(.6,9.,abs(p.x-S(p.z)))*2.4¦smoothstep(.6,9.,abs(p.x-S(p.z)))*2.4+n*.55-.5¦smoothstep(.6,9.,abs(p.x-S(p.z)))*2.4+.55*n-.5⟧,d=⟦(p.y-h)*.6¦.6*(p.y-h)⟧,⟦e,l,a,x,w,k,y,H¦H,e,l,a,x,w,k,y¦a,e,H,k,l,w,x,y⟧;
  m=0.;
  p.x+=⟦.01*p.y*sin(T+p.y*.4+p.z)¦.01*p.y*sin(p.y*.4+p.z+T)¦p.y*.01*sin(T+p.z+p.y*.4)¦sin(T+p.y*.4+p.z)*p.y*.01⟧;
  for(float g=7.;g>1.;g*=.42){
    vec2 i=floor(p.xz/g),c=⟦g*(i+.35+.3*vec2(R(i+g),R(i+7.)))¦(i+.35+.3*vec2(R(i+g),R(i+7.)))*g¦g*(.35+i+.3*vec2(R(i+g),R(i+7.)))⟧,q=p.xz-c;
    if(⟦abs(c.x-S(c.y))>g*.45+1.2¦abs(S(c.y)-c.x)>g*.45+1.2¦abs(c.x-S(c.y))>1.2+g*.45⟧){
      l=length(q);H=⟦g*(1.8+R(i+3.))¦(1.8+R(i+3.))*g¦g*(R(i+3.)+1.8)⟧;
      y=⟦p.y*2.2+l*1.3+R(i)¦l*1.3+p.y*2.2+R(i)¦R(i)+p.y*2.2+l*1.3⟧;a=floor(y);k=⟦(1.-p.y/H)*g*(.3+.08*cos(a*5.+i.x))¦(1.-p.y/H)*g*(.3+.08*cos(i.x+a*5.))¦g*(1.-p.y/H)*(.3+.08*cos(a*5.+i.x))¦(.3+.08*cos(a*5.+i.x))*g*(1.-p.y/H)⟧;y=⟦(fract(y)-.5+.8*(n-.3))/2.2¦(fract(y)-.5+(n-.3)*.8)/2.2¦(fract(y)+.8*(n-.3)-.5)/2.2⟧;
      e=⟦l-g*.045*(1.-p.y/H)-.12*exp(-p.y*2.)-.05*n¦l-(1.-p.y/H)*g*.05-.12*exp(-p.y*2.)-.05*n¦l-g*.05*(1.-p.y/H)-.12*exp(-p.y*2.)-.05*n¦l-(1.-p.y/H)*g*.04-.12*exp(-p.y*2.)-.05*n¦l-.05*n-(1.-p.y/H)*g*.05-.12*exp(-p.y*2.)¦l-(1.-p.y/H)*g*.045-.12*exp(-p.y*2.)-.05*n¦l-.045*g*(1.-p.y/H)-.12*exp(-p.y*2.)-.05*n¦l-(1.-p.y/H)*g*.045-.05*n-.12*exp(-p.y*2.)¦l-.05*n-(1.-p.y/H)*g*.045-.12*exp(-p.y*2.)⟧;
      if(g<2.)a=R(i)*6.,k=⟦.35+.35*R(i+2.)¦.35+R(i+2.)*.35¦.35*R(i+2.)+.35⟧,y=⟦p.y-h-l*1.5+l*l*1.5/k¦p.y-h-l*1.5+l*l/k*1.5¦p.y-l*1.5+l*l*1.5/k-h¦p.y-h+l*l*1.5/k-l*1.5⟧;
      else if(e<d)⟦d=e,m=1.¦m=1.,d=e⟧;
      a=mod(⟦atan(q.y,q.x)+a*2.4¦a*2.4+atan(q.y,q.x)¦2.4*a+atan(q.y,q.x)¦atan(q.y,q.x)+2.4*a⟧,.8)-.4;⟦x=l*cos(a);w=abs(l*sin(a));¦w=abs(l*sin(a));x=l*cos(a);¦x=cos(a)*l;w=abs(sin(a)*l);¦w=abs(sin(a)*l);x=cos(a)*l;⟧
      e=⟦max(max(abs(y)-.01*g,w-(k-x)*.36*(.1+.9*abs(sin((x-w*.9)*(g>2.?24.:45.))))),x-k)*.5¦.5*max(max(abs(y)-.01*g,w-(k-x)*.36*(.1+.9*abs(sin((x-w*.9)*(g>2.?24.:45.))))),x-k)¦max(x-k,max(abs(y)-.01*g,w-(k-x)*.36*(.1+.9*abs(sin((x-w*.9)*(g>2.?24.:45.))))))*.5¦max(max(abs(y)-.01*g,x-k),w-(k-x)*.36*(.1+.9*abs(sin((x-w*.9)*(g>2.?24.:45.)))))*.5¦max(max(abs(y)-g*.01,w-(k-x)*.36*(.1+.9*abs(sin((g>2.?24.:45.)*(x-w*.9))))),x-k)*.5⟧;
      if(g>2.)e=max(e,⟦H*.1+.8-p.y¦.8+H*.1-p.y¦H*.1-p.y+.8¦.8-p.y+H*.1⟧);
      if(e<d)⟦d=e,m=g>2.?2.:3.¦m=g>2.?2.:3.,d=e⟧;
    }
    q=g*.55-abs(p.xz-⟦(i+.5)*g¦g*(i+.5)¦(.5+i)*g¦g*(.5+i)⟧);
    d=min(d,max(⟦min(q.x,q.y),.03¦.03,min(q.x,q.y)⟧));
  }
  return d;
}
void main(){
  vec2 u=⟦(gl_FragCoord.xy*2.-r.xy)/r.y¦(2.*gl_FragCoord.xy-r.xy)/r.y⟧;
  T=⟦r.z*.8+3.¦3.+r.z*.8¦.8*r.z+3.⟧;
  float ⟦t=0.,d,f=R(u+r.z),w=1.,a=0.,s¦t=0.,a=0.,d,f=R(u+r.z),w=1.,s¦a=0.,t=0.,w=1.,f=R(u+r.z),d,s¦w=1.,a=0.,t=0.,s,d,f=R(u+r.z)⟧;
  vec3 ⟦p=vec3(S(T),.8,T),P=p,D=vec3(S(T+7.)-S(T),.7,7),C=vec3(7,0,-D.x),n,L=vec3(.1,.3,.95)¦L=vec3(.1,.3,.95),p=vec3(S(T),.8,T),P=p,D=vec3(S(T+7.)-S(T),.7,7),C=vec3(7,0,-D.x),n¦n,L=vec3(.1,.3,.95),p=vec3(S(T),.8,T),P=p,D=vec3(S(T+7.)-S(T),.7,7),C=vec3(7,0,-D.x)¦p=vec3(S(T),.8,T),P=p,L=vec3(.1,.3,.95),D=vec3(S(T+7.)-S(T),.7,7),C=vec3(7,0,-D.x),n⟧;
  D=normalize(⟦D*1.5+C*u.x+cross(D,C)*u.y/7.¦D*1.5+cross(D,C)*u.y/7.+C*u.x¦C*u.x+D*1.5+cross(D,C)*u.y/7.⟧);
  for(float j=0.;j++<250.;⟦p+=D*d,t+=d¦t+=d,p+=D*d¦p+=d*D,t+=d⟧){
    d=M(p);
    if(p.y<0.)⟦p.y=0.,D.y=-D.y¦D.y=-D.y,p.y=0.⟧,D.xz+=⟦.02*sin(N(p*2.)*20.+T*vec2(2,3))¦sin(N(p*2.)*20.+T*vec2(2,3))*.02¦.02*sin(20.*N(p*2.)+T*vec2(2,3))⟧,w=.55;
    if(⟦d<.0012*t¦d<t*.0012¦d<.001*t¦d<t*.001⟧||t>60.)break;
    d=⟦d*.9+.002*t¦.9*d+.002*t¦.002*t+d*.9¦d*.9+t*.002⟧;
  }
  O=8.;
  vec2 E=vec2(⟦.004+.001*t¦.001*t+.004¦t*.001+.004¦.003+.001*t¦.002+.001*t¦.002+t*.001¦.001*t+.002¦.001*t+.003⟧,0);
  n=normalize(vec3(M(p+E.xyy),M(p+E.yxy),M(p+E.yyx))-M(p));
  C=mix(vec3(.13,.08,.05),vec3(.06,.12,.02),m<.5?smoothstep(.15,.4,N(⟦p*.9¦.9*p⟧)):min(m-1.,1.))*(m==2.?vec3(.3,.4,1):vec3(1))*(⟦.1+1.9*N(m==1.?p*vec3(9,1,9):p*5.)¦.1+N(m==1.?p*vec3(9,1,9):p*5.)*1.9¦1.9*N(m==1.?p*vec3(9,1,9):p*5.)+.1⟧);
  ⟦O=3.;s=dot(D,L);¦s=dot(D,L);O=3.;¦O=3.;s=dot(L,D);⟧
  for(float j=0.;j++<14.;)a+=F(mix(P,p,(j-f)/14.))/14.;
  d=F(p);
  C*=⟦max(0.,dot(n,L))*d*vec3(10,6,3)+vec3(.25,.4,.5)*(.5+.5*n.y)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m)¦max(dot(n,L),0.)*d*vec3(10,6,3)+vec3(.25,.4,.5)*(.5+.5*n.y)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m)¦max(0.,dot(n,L))*d*vec3(10,6,3)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m)+vec3(.25,.4,.5)*(.5+.5*n.y)¦vec3(.25,.4,.5)*(.5+.5*n.y)+max(0.,dot(n,L))*d*vec3(10,6,3)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m)¦max(0.,dot(n,L))*d*vec3(10,6,3)+(.5+.5*n.y)*vec3(.25,.4,.5)+d*pow(s,3.)*vec3(4,3,.6)*step(1.5,m)⟧;
  C=⟦mix(mix(vec3(.1,.2,.24),vec3(1.4,.9,.45),pow(s,8.))*(.25+a*1.4*(.35+s*s)),C,exp(-t*.04))*w¦w*mix(mix(vec3(.1,.2,.24),vec3(1.4,.9,.45),pow(s,8.))*(.25+a*1.4*(.35+s*s)),C,exp(-t*.04))¦mix(mix(vec3(.1,.2,.24),vec3(1.4,.9,.45),pow(s,8.))*(.25+1.4*a*(.35+s*s)),C,exp(-.04*t))*w¦mix(mix(vec3(.1,.2,.24),vec3(1.4,.9,.45),pow(s,8.))*(.25+a*1.4*(s*s+.35)),C,exp(t*-.04))*w⟧;
  for(float j=0.;j++<9.;){
    vec2 q=⟦u*14.+vec2(mod(T*4.+j*j*2.,90.)-45.,sin(T+j*2.)-j*.5-5.)¦14.*u+vec2(mod(T*4.+j*j*2.,90.)-45.,sin(T+j*2.)-j*.5-5.)¦vec2(mod(T*4.+j*j*2.,90.)-45.,sin(T+j*2.)-j*.5-5.)+u*14.¦u*14.+vec2(mod(j*j*2.+T*4.,90.)-45.,sin(j*2.+T)-j*.5-5.)¦u*14.+vec2(mod(T*4.+j*j*2.,90.)-45.,sin(T+j*2.)-5.-j*.5)⟧;
    q.x=abs(q.x);
    C*=1.-.8*step(abs(⟦q.y+(q.x-q.x*q.x*.4)*sin(T*9.+j)¦(q.x-q.x*q.x*.4)*sin(T*9.+j)+q.y¦q.y+(q.x-.4*q.x*q.x)*sin(j+T*9.)¦q.y+sin(T*9.+j)*(q.x-q.x*q.x*.4)⟧),⟦.15-.12*q.x¦.15-q.x*.12⟧);
  }
  o=vec4(smoothstep(-.1,1.2,sqrt(C)),.4);
}
