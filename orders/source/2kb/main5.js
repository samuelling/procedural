document.write`<body style=margin:0><canvas id=c title=Listen style=width:100vw;height:100vh>`;
g=c.getContext('webgl2',{alpha:0,preserveDrawingBuffer:1});p=g.createProgram();
[`#version 300 es
void main(){gl_Position=vec4(gl_VertexID%2*4-1,gl_VertexID/2*4-1,0,1);}`,`__GLSL__`].map((t,i)=>{s=g.createShader(35633-i);g.shaderSource(s,t);g.compileShader(s);g.attachShader(p,s)});
g.linkProgram(p);g.useProgram(p);g.enable(3042);g.blendFunc(770,771);l=e=0;k=1;
(onresize=_=>g.viewport(0,0,w=c.width=innerWidth*k,h=c.height=innerHeight*k))();
(f=t=>{e+=(t-l-e)/9;l=t;if(e>30&&k>.3)e=0,k*=.8,onresize();g.uniform3f(g.getUniformLocation(p,'r'),w,h,t/1e3);g.drawArrays(4,0,3);requestAnimationFrame(f)})(9);
onclick=_=>{a=new AudioContext;b=a.createBuffer(1,n=2e6,4e4);d=b.getChannelData(x=v=0);for(i=0;i<n;i++)q=i%2e5,v=v*.98+(Math.random()-.5)/300-x*(.009+.008*Math.sin(i/4e3)*Math.sin(i/2900)),x+=v,d[i]=x+Math.sin(i*(.3+(i/2e5|0)*3%5/20)+q/2e3*Math.sin(q/250))*Math.max(0,q*(4e4-q))/1e10;s=a.createBufferSource();s.buffer=b;s.loop=1;s.connect(a.destination);s.start();onclick=0}
