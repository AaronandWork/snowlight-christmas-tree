(() => {
'use strict';
const by=id=>document.getElementById(id), art=by('art'), ink=by('ink'), ctx=ink.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), TAU=6.283185307, stop=14.65;
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)); const mix=(a,b,t)=>a+(b-a)*t;
let val=9385274;const rand=()=>((val=Math.imul(1664525,val)+1013904223|0)>>>0)/4294967296;
let W=1,H=1,D=1,S=1,X=0,F=0,t=0,last=0,frame=0,dirty=true;
let still=reduce.matches,yaw=0,aim=0,pitch=0,aimPitch=0,phase=still?stop:0,held=null;
const waves=[], skyRipples=[];
const skyLife=1.85;
let restAt=0, lastCameraGesture=-10, homeFrom=null, camYaw=0, tilt=.172;
const beforeEnd=stop-.0001;
function angle(){
 if(phase<stop){
  return -.54+1.09*ease(.10,2.78,phase)-1.01*ease(3.27,7.48,phase)
    +.46*ease(8.48,12.52,phase)+yaw;
 }
 return yaw+(reduce.matches?0:.19*Math.sin((t-restAt)*.33)*ease(1.1,3.8,t-restAt));
}
function camera(){
 const early=1-ease(.37,2.75,phase), wide=ease(2.61,3.63,phase)-ease(4.59,6.85,phase);
 const rise=ease(7.55,10.34,phase)-ease(10.97,12.71,phase);
 return [1+.11*early-.10*wide+.085*rise,F+S*(-.15*early+.04*wide+.22*rise),
         .172+.112*early+.091*wide-.095*rise+pitch];
}
function settle(opening=false,clear=true){
 phase=opening?0:stop;restAt=t;yaw=aim=pitch=aimPitch=0;homeFrom=null;lastCameraGesture=-10;
 if(clear){waves.length=0;skyRipples.length=0;}
}
function cameraTime(dt){
 t+=dt;
 if(phase>=stop)return;
 phase=Math.min(beforeEnd,phase+dt*(phase<4.4?1.10:1.31));
 if(phase>=12.42&&!(held&&held.drag)&&t-lastCameraGesture>.18){
  if(!homeFrom)homeFrom={yaw,pitch,t};
  const k=ease(0,.94,t-homeFrom.t);
  yaw=aim=homeFrom.yaw*(1-k);pitch=aimPitch=homeFrom.pitch*(1-k);
  if(phase>=beforeEnd&&k===1)settle(false,false);
 }
}
function steer(a,p){
 aim=phase<stop?cl(a,-1.18,1.18):a;aimPitch=cl(p,-.25,.325);
 lastCameraGesture=t;homeFrom=null;wake();
}
function ribbon(f,band=0,time=t){
 f=cl(f,0,1);
 const a=.33+f*TAU*5.05, w=(1-f)*.68+.32;
 const strand=band===0?0:Math.sin(a*1.55-time*1.37+band*1.13);
 const rr=.044+1.034*(1-f)**.83+w*(band*.022+strand*.062);
 const y=.14+2.73*f+w*(band*.034+strand*.059);
 const phi=a+band*.063+strand*.035;
 return project(rr*Math.cos(phi),y,rr*Math.sin(phi));
}
function crestWave(){
 return waves.flatMap(w=>[w.theta,w.level,t-w.at]).concat([0,0,99,0,0,99,0,0,99]).slice(0,9);
}

function skyPacket(){
 return skyRipples.flatMap(w=>[w.u*2-1,1-w.v*2,t-w.at]).concat([0,0,99,0,0,99,0,0,99]).slice(0,9);
}
function skyTouch(x,y){
 if(skyRipples.length>=3)skyRipples.shift();
 skyRipples.push({u:cl(x/W,0,1),v:cl(y/H,0,1),at:t,seed:t*9+x*.073+y*.039});
 wake();
}

const compact=matchMedia('(max-width:770px)').matches, rows=[];
function add(x,y,z,k,r,q){rows.push(x,y,z,k,r,q,rand(),rand());}
function silhouette(f){
 const r=(.035+.99*Math.pow(Math.max(0,1-f),.86));
 const p=(f*7.2)%1;
 return r*(.77+.23*(1-ease(.16,.97,p)));
}
for(let i=0,n=compact?20100:27200;i<n;i++){
 const f=rand()**1.19,a=rand()*TAU;
 const r=silhouette(f)*(1+.079*Math.sin(a*9+f*18)+.031*Math.sin(a*23-f*57))*(.27+.75*rand()**.45);
 const y=.13+2.73*f+(rand()-.5)*.028;
 add(r*Math.cos(a),y,r*Math.sin(a),0,.24+rand()**3.8*.81,f);
}
for(let j=0;j<8;j++){
 const f0=j/8.55,b=14+j%3*4,n=compact?38:47;
 for(let l=0;l<b;l++){
  const a0=l*TAU/b+j*2.39, rr=silhouette(f0)*(.91+rand()*.11);
  for(let i=0;i<n;i++){
   const u=rand()**.70, a=a0+(rand()-.5)*(.076+.21*(1-u)),r=rr*u;
   const f=f0+(.052+.054*(1-u))+(rand()-.5)*.039;
   add(r*Math.cos(a),.13+2.73*f,r*Math.sin(a),0,.31+rand()**2.2*1.08,f);
  }
 }
}
const garlandStart=rows.length/8;
for(let i=0,n=compact?3600:5200;i<n;i++){
 const f=rand(), a=f*TAU*5.05+.33+(rand()-.5)*.16;
 const r=(.044+1.034*(1-f)**.83)*(1+(rand()-.5)*.068);
 const y=.14+f*2.73+(rand()-.5)*(.024+.037*(1-f))*(.4+rand());
 add(r*Math.cos(a),y,r*Math.sin(a),1,.30+rand()**2.8*.85,f);
}
const crownStart=rows.length/8;
for(let i=0;i<2530;i++){
 const a=rand()*TAU,fill=rand()>.38?(.87+.13*rand()):Math.sqrt(rand());
 const x=.0139*16*Math.sin(a)**3*fill;
 const y=.0139*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*fill;
 add(x,3.13+y,(rand()-.5)*.065,2,.32+rand()**3*.79,0);
}
const floorStart=rows.length/8;
for(let i=0,n=compact?7400:10900;i<n;i++){
 const a=rand()*TAU,r=Math.sqrt(rand())*1.78, bands=.66+.34*Math.sin(14*r-2.9*a);
 add(Math.cos(a)*r,(rand()-.5)*(.026+bands*.042),Math.sin(a)*r,3,.35+rand()**2.7*1.28,r/1.78);
}
const skyStart=rows.length/8;
for(let i=0,n=compact?1600:2900;i<n;i++) add((rand()-.5)*2,(rand()-.5)*2,rand(),4,.23+rand()**3*1.6,0);
const stream=new Float32Array(rows),vertexCount=stream.length/8;
rows.length=0;
let polar;
const fallbackPalette=['#ab6697','#cb86b0','#dfa5c8','#f8ddeb','#ffe9f5'];
function preparePolar(){
 if(polar)return;
 polar=new Float32Array(crownStart*2);
 for(let i=0;i<crownStart;i++){const x=stream[i*8],z=stream[i*8+2];polar[2*i]=Math.atan2(z,x);polar[2*i+1]=Math.hypot(x,z);}
}
const vs=`
attribute vec4 p;attribute vec4 a;
uniform vec2 screen;uniform vec3 view;
uniform float time,yaw,phase,dpr,bloom,tilt;
uniform vec3 waves[3], sky[3];
varying mediump vec4 pigment;
float hash(float n){return fract(sin(n*121.51)*43758.5453);}
void main(){
 float kind=p.w,z=p.z,x=p.x,y=p.y;float u=a.y,v=a.z,j=a.w;
 vec3 color=vec3(.98,.76,.88);
 float opacity=0.,size=a.x;
 if(kind<.5 || (kind> .5 && kind<1.5)){
  float start=4.53+u*1.85+.22*v, g=smoothstep(start,start+1.36,phase);
  float phi=atan(z,x)+(1.-g)*(3.2+u*5.3+time*.47);
  float rr=mix(length(p.xz),.48+1.20*j, (1.-g)*.92);
  if(kind<.5){
   float layer=floor(u*8.55);
   float flow=sin(time*(1.40+layer*.12)-phi*2.7+layer*1.17);
   float advection=(.084+.067*j)*sin(time*.81+p.y*1.70+j*6.0);
   phi+=g*(flow*(.034+.74*pow(j,4.))+advection);
   rr*=1.+g*(.040+.13*pow(j,6.))*sin(time*1.75+layer-.9*phi);
   y=mix(.018+.045*j,p.y,g)+g*(.013+.12*pow(j,4.))*sin(time*(1.28+j)+layer+phi*2.);
  }else{
   float f=fract(u+(.041+.032*j)*time);
   float head=smoothstep(8.02+f*2.72,8.52+f*2.72,phase);
   float fringe=sin(f*41.-time*1.86+v*4.0);
   float ori=atan(z,x)-u*31.7301;
   phi=ori+f*31.7301+fringe*.061;
   rr=(.044+1.034*pow(1.-f,.83))*(1.+(v-.5)*.13)+fringe*.033*(1.-f);
   y=.14+2.73*f+.067*fringe*(.48+.52*(1.-f));
   u=f;g=head*smoothstep(0.,.039,f)*(1.-smoothstep(.95,1.,f));
  }
  x=cos(phi)*rr;z=sin(phi)*rr;
  opacity=(.12+.70*g)*smoothstep(4.55,5.04,phase);
  float near=clamp(.48+.63*sin(phi+yaw),.03,1.);
  opacity*=.51+near*.68;
  if(kind>.5){
   float trace=smoothstep(8.02+u*2.72,8.55+u*2.72,phase);
   opacity*=g*trace*(1.12+.46*sin(time*2.2-u*42.));
   color=mix(vec3(.91,.28,.54),vec3(1.,.78,.83),v);
   size*=.93;
  }else{
   color=mix(vec3(.49,.26,.57),vec3(.99,.86,.94),pow(v,1.15));
   opacity*=.97+.27*sin(time*(.68+j*1.7)+v*151.);
   if(j>.992){size*=1.28;opacity*=1.42;}
   if(v<.040){color=vec3(.97,.79,.73);}
  }
 }else if(kind<2.5){
  float g=smoothstep(10.55+.56*v,11.76+.46*j,phase);
  float pop=1.+.18*sin(g*3.141593)+.018*sin(time*2.1)*g;x*=pop;y=3.13+(y-3.13)*pop;
  opacity=g*(.78+.18*sin(time*1.25+v*60.));
  color=mix(vec3(.98,.30,.61),vec3(1.,.74,.89),j);
 }else if(kind<3.5){
  float landed=smoothstep(3.20,3.67,phase);
  float rise=smoothstep(3.29+u*.31,3.88+u*.55,phase);
  float settle=smoothstep(4.1,6.35,phase),spin=time*mix(.13,.31,1.-settle);
  float radius=(.15+.96*rise)*mix(1.,.91,settle)*(1.+.063*sin(time*1.23+u*14.+v*3.));
  x=(p.x*cos(spin)-p.z*sin(spin))*radius;
  z=(p.x*sin(spin)+p.z*cos(spin))*radius;
  y+=landed*(.011+.069*pow(j,7.))*(.5+.5*sin(time*1.93+u*11.+v*33.));
  opacity=(.19+.19*sin(16.*u-v*8.+time*.7))*(1.-u*.60)*landed*mix(1.38,.51,settle);
  color=mix(vec3(.90,.32,.67),vec3(.99,.76,.90),v);
 }else{
  vec2 n=vec2(p.x,p.y);
  n.x+=.035*sin(time*.45+v*66.);
  n.y=mod(n.y+1.-time*(.018+p.z*.035),2.)-1.;
  float glimmer=0.;
  vec2 metric=screen/min(screen.x,screen.y);
  for(int i=0;i<3;i++){
   vec3 w=sky[i];if(w.z>1.85)continue;
   vec2 delta=(n-w.xy)*metric;
   float dist=length(delta), head=.061+.73*w.z;
   float offset=(dist-head)/(.052+.047*w.z);
   float front=exp(-offset*offset)*(1.-smoothstep(.39,1.85,w.z));
   n+=delta/(max(.035,dist)*metric)*front*(.021+.043*p.z);
   glimmer=max(glimmer,front);
  }
  gl_Position=vec4(n,0.,1.);
  gl_PointSize=max(1.05,size*2.40*dpr)*(1.+.63*glimmer);
  vec3 col=mix(vec3(.54,.37,.65),vec3(.87,.75,.87),j);
  pigment=vec4(mix(col,vec3(.66,.81,1.),glimmer*.86),(1.-bloom)*(.22+.50*p.z)*(.58+.42*sin(time*.88+v*57.))*(1.+2.87*glimmer));
  return;
 }
 if(kind<2.5){
  float phi=atan(z,x);
  float radi=length(vec2(x,z));
  for(int i=0;i<3;i++){
   vec3 w=waves[i];
   if(w.z>2.7)continue;
   float arc=acos(clamp(cos(phi-w.x),-.9999,.9999));
   float dy=abs(y-w.y);
   float distance=sqrt(pow(arc*(.19+.70*radi),2.)+pow(dy*.82,2.));
   float head=w.z*1.08;
   float offset=(distance-head)/(.095+.041*w.z);
   float band=exp(-offset*offset)*(1.-smoothstep(.63,2.55,w.z));
   float drift=band*(.040+.105*j);
   x+=cos(phi)*drift;y+=drift*(.24+v);z+=sin(phi)*drift;
   opacity*=1.+2.1*band;
   size*=1.+.51*band;
   color=mix(color,vec3(1.,.79,.66),band*.82);
  }
 }

 float s=sin(yaw),c=cos(yaw),d=x*s+z*c;
 float horiz=x*c-z*s, k=1.+.082*d;
 vec2 px=vec2(view.x+horiz*view.z*k,view.y-(y-d*tilt)*view.z*k);
 vec2 clip=px/screen*2.-1.;clip.y=-clip.y;
 gl_Position=vec4(clip,0.,1.);
 float scale=clamp(view.z/150.,.77,1.20);
 gl_PointSize=max(1.15*dpr,size*(kind<.5?4.68:kind<1.5?3.8:kind<2.5?4.47:3.75)*dpr*scale*(1.+d*.11))*mix(1.,2.35,bloom);
 pigment=vec4(color,opacity*mix(1.,kind>2.5?.09:.071,bloom));
}`;
const fs=`
precision mediump float;
varying mediump vec4 pigment;
void main(){
 vec2 p=(gl_PointCoord-.5)*2.;float q=dot(p,p);
 if(q>1.)discard;
 float core=exp(-q*5.9), halo=exp(-q*2.9)*.21;
 float value=(core*.88+halo)*(1.-smoothstep(.80,1.,q));
 float alpha=value*max(0.,pigment.a)*1.32;gl_FragColor=vec4(pigment.rgb*alpha,alpha);
}`;
let gl=null,gpu=null;
try{
 gl=art.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,stencil:false,powerPreference:'high-performance'});
 if(gl){
  const shader=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,stream,gl.STATIC_DRAW);
  for(const [name,off] of [['p',0],['a',16]]){const pos=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,4,gl.FLOAT,false,32,off);}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE);
  gpu=Object.fromEntries(['screen','view','time','yaw','phase','dpr','bloom','tilt','waves[0]','sky[0]'].map(n=>[n,gl.getUniformLocation(program,n)]));
 }
}catch(e){gpu=null;console.warn('Using Canvas renderer:',e.message);}
art.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;wake();});
let pc=1,ps=0,pzoom=1,pY=0;
function measure(){
 const r=ink.getBoundingClientRect(); W=r.width; H=r.height;
 D=Math.min(devicePixelRatio||1,compact?2:2.45,Math.sqrt(3400000/(Math.max(W*H,1))));
 const gpuD=Math.min(devicePixelRatio||1,compact?2.5:2.75,Math.sqrt(4900000/(Math.max(W*H,1))));
 for(const [c,d] of [[art,gpuD],[ink,D]]){
  const w=Math.round(W*d),h=Math.round(H*d);
  if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
 }
 ctx.setTransform(D,0,0,D,0,0);
 const mobile=W<=770&&!(W>=560&&H<=510);
 X=W*.5; F=H-(mobile?Math.max(103,H*.153):Math.max(101,H*.132));
 const top=mobile?Math.max(112,H*.177):Math.max(43,H*.083);
 S=Math.max(60,Math.min((F-top)/3.45,W*(mobile?.435:.54)));

 if(gl&&gpu){gl.viewport(0,0,art.width,art.height);gl.clearColor(0,0,0,0);gl.uniform2f(gpu.screen,W,H);gl.uniform3f(gpu.view,X,F,S);gl.uniform1f(gpu.dpr,gpuD);}
 wake();
}
function project(x,y,z){
 const d=x*ps+z*pc,f=(1+.082*d)*pzoom;
 return [X+(x*pc-z*ps)*S*f,pY-(y-d*tilt)*S*f,d];
}
function pDraw(){
 gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform1f(gpu.time,t);gl.uniform1f(gpu.yaw,camYaw);gl.uniform1f(gpu.phase,phase);gl.uniform3f(gpu.view,X,pY,S*pzoom);gl.uniform1f(gpu.tilt,tilt);gl.uniform3fv(gpu['waves[0]'],crestWave());gl.uniform3fv(gpu['sky[0]'],skyPacket());
 const body=phase<4.55?0:phase<8.02?garlandStart:phase<10.48?crownStart:floorStart;
 const first=phase<3.20?skyStart:floorStart;
 const drawRange=(l,r)=>{if(r>l)gl.drawArrays(gl.POINTS,l,r-l);};
 gl.uniform1f(gpu.bloom,1);
 drawRange(0,body);
 gl.uniform1f(gpu.bloom,0);
 drawRange(first,vertexCount);drawRange(0,body);
}
function particleFallback(){
 const palette=fallbackPalette,baseR=Math.min(W,H);
 const stride=compact?5:4;
 if(phase>=4.55)preparePolar();
 function range(from,to,stride){
  for(let j=from;j<to;j+=stride){
   const i=j*8,k=stream[i+3],size=stream[i+4],f=stream[i+5],a=stream[i+6],b=stream[i+7];
   let x=stream[i],y=stream[i+1],z=stream[i+2];
   if(k===4){
    let px=(x+1)*W*.5,py=((y+1-t*(.018+z*.035)+2000)%2)*H*.5,lit=0;
    for(const w of skyRipples){
     const dx=px-W*w.u,dy=py-H*w.v,r=Math.hypot(dx,dy),age=t-w.at;
     const g=Math.exp(-(((r-baseR*(.0305+.365*age))/(baseR*(.026+.0235*age)))**2));
     const flare=g*(1-ease(.39,skyLife,age)),shift=baseR*flare*(.0105+.0215*z)/Math.max(1,r);
     px+=dx*shift;py+=dy*shift;lit=Math.max(lit,flare);
    }
    ctx.globalAlpha=cl((.18+z*.35)*(1+lit*2.8),0,1);
    ctx.fillStyle=lit>.17?'#b9caff':'#a0789f';const w=Math.max(.64,size*.8)*(1+lit*.55);
    ctx.fillRect(px,py,w,w);continue;
   }
   let opacity=1;
   if(k<2){
    if(k===1&&phase<8.10+f*2.72)continue;
    const g=ease(4.53+f*1.85+.22*a,5.89+f*1.85+.22*a,phase);
    const phi=polar[j*2]+(1-g)*(3.2+f*5.3+t*.47)+g*(.12+.26*b)*Math.sin(t*(1.05+b)-f*11+a*7);
    const rr=mix(polar[j*2+1],.48+1.2*b,(1-g)*.92)*(1+.047*g*Math.sin(t*1.79-f*28+a*6));
    x=Math.cos(phi)*rr;z=Math.sin(phi)*rr;y=mix(.04,y,g)+.048*g*Math.sin(t*(1.26+a)+f*30+b*14);
    opacity=.45+.37*g;
   }
   if(k===2){opacity=ease(10.5,11.6,phase);if(opacity<.01)continue;}
   if(k===3){opacity=.30*ease(3.15,3.87,phase);if(opacity<.01)continue;}
   const den=x*ps+z*pc,m=(1+.082*den)*pzoom,px=X+(x*pc-z*ps)*S*m,py=pY-(y-den*tilt)*S*m;
   if(px<0||px>=W||py<0||py>=H)continue;
   ctx.globalAlpha=opacity*(.41+a*.33);ctx.fillStyle=palette[k===2?2:Math.min(4,Math.floor(b*5))];
   const d=Math.max(1/D,size*.79);ctx.fillRect(px,py,d,d);
  }
 }
 range(skyStart,vertexCount,4);
 if(phase>=3.15)range(floorStart,skyStart,stride);
 if(phase>=4.55)range(0,phase<8.1?garlandStart:phase<10.48?crownStart:floorStart,stride);
 ctx.globalAlpha=1;
}
function skyEcho(){
 if(!skyRipples.length)return;
 const unit=Math.min(W,H);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 for(const w of skyRipples){
  const age=t-w.at,soft=1-ease(.14,skyLife,age),head=1-ease(.08,.59,age);
  const x=w.u*W,y=w.v*H,r=unit*(.0305+.365*age);
  aura(x,y,unit*(.084+age*.055),head*.56,'163,186,255');
  if(head>.008)star(x,y,cl(unit*.027,5,15)*(1+age*.35),head*.86);
  // Short, finely broken arcs, with a second delayed echo instead of a UI ring.
  for(let l=0;l<2;l++){
   const time=age-l*.19;if(time<.025)continue;
   const rad=unit*(.0305+.365*time);
   for(let k=0;k<8;k++){
    const a=k*.785398+w.seed+age*(l?-.15:.34);
    ctx.beginPath();
    for(let j=0;j<=15;j++){
     const f=j/15,phi=a+f*(.21+.28*Math.sin(k*11+w.seed)**2),rr=rad*(1+.040*Math.sin(phi*3.0-w.seed+age*2.3));
     if(j===0)ctx.moveTo(x+Math.cos(phi)*rr,y+Math.sin(phi)*rr);else ctx.lineTo(x+Math.cos(phi)*rr,y+Math.sin(phi)*rr);
    }
    ctx.globalAlpha=soft*(l?.23:.51)*(.48+.51*Math.sin(k*2.1+w.seed)**2);
    ctx.strokeStyle=l?'#987fda':'#c3ccff';ctx.lineWidth=l?.65:1.05;ctx.stroke();
   }
  }
  for(let j=0;j<47;j++){
   const a=j*2.399963+w.seed+.37*age,n=(j*37%47)/47;
   const rad=r*(.70+.31*n)+unit*(.015+.036*n)*Math.sin(a*4+age*3);
   const px=x+Math.cos(a)*rad, py=y+Math.sin(a)*rad+age*age*unit*.024*n;
   const lit=soft*(.27+.63*n);
   if(j%9===0){
    aura(px,py,4.2+n*4,lit*.49,'172,156,251');star(px,py,1.2+n*2.4,lit);
   }else{ctx.globalAlpha=lit;ctx.fillStyle=j%6===0?'#f4bedb':'#c7d2ff';ctx.fillRect(px,py,.63+n*1.1,.63+n*1.1);}
  }
  ctx.globalAlpha=1;
 }
 ctx.restore();
}

function star(x,y,r,a){
 ctx.globalAlpha=a;ctx.fillStyle='#ffedf5';ctx.beginPath();
 for(let i=0;i<8;i++){
  const th=i*TAU/8,h=i%2?r*.115:r*(i%4===0?1:.64);
  const px=x+Math.cos(th)*h,py=y+Math.sin(th)*h;
  if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
 }
 ctx.closePath();ctx.fill();ctx.globalAlpha=1;
}
const glowCache=new Map();
function aura(x,y,r,a,rgb='255,154,216'){
 if(a<.006)return;
 let sprite=glowCache.get(rgb);
 if(!sprite){
  sprite=document.createElement('canvas');sprite.width=sprite.height=96;
  const g=sprite.getContext('2d'), grd=g.createRadialGradient(48,48,0,48,48,48);
  for(const [offset,alpha] of [[0,1],[.24,.36],[1,0]])grd.addColorStop(offset,'rgba('+rgb+','+alpha+')');
  g.fillStyle=grd;g.fillRect(0,0,96,96);glowCache.set(rgb,sprite);
 }
 const original=ctx.globalAlpha;ctx.globalAlpha=original*cl(a,0,1);
 ctx.drawImage(sprite,x-r,y-r,r*2,r*2);ctx.globalAlpha=original;
}
const contact=3.24;
const grain=Array.from({length:compact?1180:1760},(_,i)=>[
 (i*137.507764)*Math.PI/180, ((i*139)%997)/997, ((i*71)%991)/991, ((i*73)%983)/983, i%3
]);
function winterConvergence(){
 const show=ease(.02,.78,phase)*(1-ease(4.82,6.22,phase));if(show<.004)return;
 const fall=ease(.18,3.72,phase), settle=ease(2.64,5.21,phase);
 const pulse=ease(2.80,3.27,phase)*(1-ease(3.67,4.38,phase));
 const scale=cl(S/151,.66,1.3);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 const vortex=project(0,.18+1.38*(1-fall),0);
 aura(vortex[0],vortex[1],S*(.80+.15*fall),show*(.26+.15*pulse),'110,69,169');
 aura(vortex[0],vortex[1],S*(.28+.29*settle),show*(.32+.33*pulse),'226,123,198');
 aura(vortex[0],vortex[1],S*.094,show*(.46+.36*pulse),'252,195,230');
 if(phase<3.68)star(vortex[0],vortex[1],S*(.021+.025*pulse),show*(.57+.27*pulse));
 for(let layer=0;layer<3;layer++){
  const direction=layer===1?-1:1;
  const offset=layer*TAU/3+direction*(phase*.64+fall*.87);
  const color=layer===1?'#bcb2fd':layer===2?'#f6a8d9':'#fbc7e3';
  for(let j=0;j<=40;j++){
   const u=j/40,r=(1.35+.045*layer)*Math.pow(1-u,.89)+.097, a=offset+direction*u*(4.9+.46*fall);
   const high=(1-u)*(.57+.54*layer)*(1-.51*settle)+.068*layer;
   const lift=.25+.27*Math.sin(u*3.35+layer*.87+phase*.81);
   const y=high+lift*(1-settle)*Math.sin(Math.PI*(.12+.87*u));
   const z=r*Math.sin(a);
   const p=project(r*Math.cos(a),y,z);
   const facing=cl(.61+.49*p[2],.20,1), glow=show*facing*Math.sin(Math.PI*(j+1)/42)**1.25;
   if(j%3===0)aura(p[0],p[1],S*(.078+.033*layer),glow*.29,layer===1?'159,138,248':'235,128,203');
   if(j%7===0&&glow>.12)star(p[0],p[1],scale*(1.95+glow*2.25),glow*.64);
   else{ctx.globalAlpha=glow*.88;ctx.fillStyle=color;ctx.fillRect(p[0],p[1],scale*1.30,scale*1.30);}
   if(j>0&&j%6<4){
    const prev=a-direction*.087, dr=r+.022;
    const v=project(dr*Math.cos(prev),y+.026,dr*Math.sin(prev));
    ctx.globalAlpha=glow*.37;ctx.lineWidth=scale*.72;ctx.strokeStyle=color;
    ctx.beginPath();ctx.moveTo(v[0],v[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
   }
  }
 }
 for(const [arc,u,v,w,layer] of grain){
  const direction=layer===1?-1:1;
  const stride=((u+phase*(.164+w*.038))%1);
  const a=layer*TAU/3+direction*(stride*5.46+phase*.88)+(w-.5)*.47;
  const band=(.20+stride*.81)*(1-.15*fall);
  const r=.073+(1-stride)*(.96+.70*v)+(.15+.10*v)*Math.sin(arc)*band;
  const shear=.31*Math.sin(arc+phase*1.37)*v;
  const y=.035+(.59+.88*v)*(1-stride)*(1-.73*settle)+shear*(1-.55*settle)+v*.16;
  const [x,py,z]=project(Math.cos(a)*r,y,Math.sin(a)*r);
  const alpha=show*cl(.59+z*.43,.25,1)*(.30+.60*v)*(Math.sin(Math.PI*stride)**.58);
  const d=scale*(.48+w*w*1.64);ctx.globalAlpha=alpha;
  ctx.fillStyle=layer===1?'#bfb9f7':layer===0?'#f3b3d9':'#ee87c7';
  ctx.fillRect(x,py,d,d);
 }
 const climb=ease(3.45,4.16,phase)*(1-ease(5.13,6.18,phase));
 if(climb>.008){
  const head=ease(3.42,5.80,phase);
  for(let j=0;j<3;j++)for(let i=0;i<53;i++){
   const u=(i/52)*head,weight=Math.sin((i/55)*Math.PI)**.75;
   const a=j*TAU/3+u*7.55+phase*.94,r=.90*(1-u)**.92+.032;
   const y=.064+1.86*u+.064*Math.sin(a*1.87+phase);
   const p=project(Math.cos(a)*r,y,Math.sin(a)*r);
   const power=climb*weight*cl(.62+.55*p[2],.13,1);
   ctx.globalAlpha=power*.71;ctx.fillStyle=j===1?'#d7c8fa':'#ffd0ec';
   ctx.fillRect(p[0],p[1],scale*1.02,scale*1.02);
   if(i%14===0)aura(p[0],p[1],S*.052,power*.45,'245,153,216');
  }
 }
 if(pulse>.008){
  const spread=ease(2.97,4.21,phase);
  for(let i=0;i<75;i++){
   const a=i*2.399963+phase*.28,r=.16+spread*(.86+(i%7)*.077);
   const p=project(r*Math.cos(a),.024+(i%4)*.016+r*.015,r*Math.sin(a));
   const visible=pulse*cl(.58+p[2]*.49,.16,1);
   if(i%9===0){aura(p[0],p[1],S*.052,visible*.43,'245,164,218');star(p[0],p[1],scale*3.7,visible);}
   else{ctx.globalAlpha=visible*(.45+i%4*.137);ctx.fillStyle=i%3?'#e5b5e8':'#b9b3fa';ctx.fillRect(p[0],p[1],scale*1.06,scale*1.06);}
  }
 }
 ctx.restore();
}
function atmosphere(){
 ctx.globalCompositeOperation='screen';
 winterConvergence();
 const diffuse=ease(4.5,5.6,phase)*(1-ease(6.1,7.8,phase));
 if(diffuse>0)aura(X,pY-S*.34,S*.77,diffuse*.25);
 const wrap=ease(8.01,8.42,phase)*(1-ease(10.70,11.24,phase));
 if(wrap>.003){
  const q=cl((phase-8.04)/2.75,0,1);
  for(let i=12;i>0;i--){const p=ribbon(q-i*.007);aura(p[0],p[1],S*(.018+i*.001),wrap*(.42-i*.024),'255,150,192');}
  const p=ribbon(q);aura(p[0],p[1],S*.116,wrap*.67,'255,145,180');star(p[0],p[1],S*.043,wrap*.85);
 }
 const crown=ease(10.7,11.24,phase)*(1-ease(11.32,12.6,phase));
 if(crown>.005){
  const c=project(0,3.10,0);aura(c[0],c[1],S*.30,crown*.63);star(c[0],c[1],S*.048,crown*.71);
  for(let i=0;i<36;i++){const a=i*2.39996,q=cl((phase-10.72)/1.44,0,1),r=S*q*(.105+(i%7)*.019);ctx.globalAlpha=crown*(.27+i%5*.10);ctx.fillStyle="#ffe7d1";ctx.fillRect(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,1.1,1.1);}ctx.globalAlpha=1;
 }
 for(const w of waves){
  const [wx,wy]=project(w.radius*Math.cos(w.theta),w.level,w.radius*Math.sin(w.theta));
  const age=t-w.at,flare=(1-ease(.16,.66,age)),tail=1-ease(1.10,2.70,age);
  aura(wx,wy,S*(.11+age*.22),flare*.55,'255,165,201');
  if(flare>.006)star(wx,wy,S*(.046+age*.025),flare*.87);
  for(let k=0;k<5;k++){
   const direction=k%2?1:-1, push=ease(0,.58+k*.08,age);
   const reach=push*(.64+k*.09), shine=(1-ease(.28+k*.11,1.42+k*.11,age));
   if(shine<.01)continue;
   const coords=[];
   for(let i=0;i<=22;i++){
    const q=i/22,a=w.theta+direction*q*reach*(1.36+k*.14);
    const y=cl(w.level+q*reach*((k-2)*.33+.14)+.03*Math.sin(q*8+k)*q,.08,3.34);
    const f=cl((y-.13)/2.73,0,1);
    const rr=(y>2.91?.18:silhouette(f)*.89)+q*.057;
    const v=project(Math.cos(a)*rr,y,Math.sin(a)*rr);
    coords.push([mix(wx,v[0],ease(0,.27,q)),mix(wy,v[1],ease(0,.27,q))]);
   }
   for(let i=1;i<coords.length;i++){
    const a=coords[i-1],b=coords[i],q=i/(coords.length-1);
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
    ctx.strokeStyle=k===1||k===4?'#ffc49e':'#ffacd4';
    ctx.globalAlpha=shine*(.75+.25*q)*Math.sin(Math.PI*q*.89);
    ctx.lineWidth=.74+q*.20;ctx.stroke();
   }
   const end=coords.at(-1);aura(end[0],end[1],S*.047,shine*.55,'255,163,201');star(end[0],end[1],S*.022,shine*.74);
  }
  // The branch hands its spark off to the garland; it climbs to the heart.
  const from=cl((w.level-.14)/2.73,0,1),up=ease(.15,1.32,age),top=mix(from,1,up),rail=ease(.13,.25,age)*(1-ease(1.12,1.48,age))*ease(8.18,10.98,phase);
  if(rail>.004){
   let head;
   for(let i=0;i<30;i++){
    const j=i/29,f=mix(Math.max(from,top-.131),top,j);
    const p=ribbon(f);
    if(head){ctx.globalAlpha=rail*j*.90;ctx.beginPath();ctx.moveTo(head[0],head[1]);ctx.lineTo(p[0],p[1]);ctx.lineWidth=.76+j*.67;ctx.strokeStyle='#ffe0ba';ctx.stroke();}
    head=p;
   }
   ctx.globalAlpha=1;
   aura(head[0],head[1],S*.106,rail*.66,'255,147,183');
   star(head[0],head[1],S*.031,rail*.94);
  }
  const arrival=ease(1.07,1.32,age)*(1-ease(1.40,2.20,age))*ease(10.8,11.84,phase);
  if(arrival>.01){const p=project(0,3.14,0);aura(p[0],p[1],S*.19,arrival*.63,'250,128,202');star(p[0],p[1],S*.037,arrival*.94);}
  for(let i=0;i<87;i++){
   const r0=(i*37%89)/89, seed=i*2.39996+w.seed, a=Math.min(2.65,age)*(.64+.65*r0);
   const dy=Math.sin(seed)*a,phi=w.theta+Math.cos(seed)*a*(1.02+r0);
   const h=cl(w.level+dy,.12,3.31), f=cl((h-.13)/2.73,0,1);
   const r=(h>2.89?.13:silhouette(f)*.90)+Math.sin(Math.PI*cl(age*.55,0,1))*(.024+r0*.068);
   const [x,y,z]=project(Math.cos(phi)*r,h,Math.sin(phi)*r);
   const power=tail*(.16+r0*.63)*cl(.68+z*.49,.25,1);
   if(i%15===0&&power>.19){aura(x,y,S*.044,power*.45,'255,169,192');star(x,y,S*.015,power);}
   else {ctx.globalAlpha=power;ctx.fillStyle=i%4===0?'#ffe5bf':'#f6a8d1';const d=.64+r0*.93;ctx.fillRect(x,y,d,d);}
  }
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
const tintSprite=document.createElement('canvas');tintSprite.width=tintSprite.height=64;
const tintCtx=tintSprite.getContext('2d'),tg=tintCtx.createRadialGradient(32,32,0,32,32,32);
for(const [s,h] of [[0,'#fff5fa'],[.081,'#ffe8f6df'],[.25,'#e995c568'],[.49,'#df76af22'],[1,'#cf70a600']])tg.addColorStop(s,h);
tintCtx.fillStyle=tg;tintCtx.fillRect(0,0,64,64);
const highlights=[], silverClouds=[];
for(let j=0;j<8;j++){
 const f0=j/8.55,r=silhouette(f0);
 for(let i=0;i<15;i++){
  const a=i*TAU/15+j*1.8, rr=r*(.57+rand()*.34);
  silverClouds.push({x:rr*Math.cos(a),z:rr*Math.sin(a),y:.19+(f0+.025)*2.73,j:rand(),f:f0});
 }
}
for(let i=0;i<225;i++){
 const f=rand(),a=rand()*TAU,p=rand(),r=silhouette(f)*(.70+.34*rand());
 highlights.push({x:r*Math.cos(a),z:r*Math.sin(a),y:.15+f*2.71,p,j:rand(),f});
}
const needleLight=[];
for(let i=0;i<(compact?770:1200);i++){
 const tier=i%8, f0=tier/8.55, a=rand()*TAU, n=rand(), h=rand();
 const f=f0+.064+(rand()+rand()-1)*(.024+.05*(1-n));
 const r=silhouette(f0)*(.52+.51*rand()**.36)*(1+.072*Math.sin(a*(12+tier%4)+tier));
 needleLight.push({x:r*Math.cos(a),z:r*Math.sin(a),y:.13+f*2.73,p:n,j:h,f});
}
function braid(){
 const edge=cl((phase-8.03)/2.77,0,1);
 if(edge<=.008)return;
 const baseWidth=cl(S/153,.75,1.18);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const band of [-1,1,0]){
  const end=cl(edge+(band===-1?-.058:band===1?-.027:0),0,1);
  const count=Math.ceil(end*216), points=[];
  for(let i=0;i<=count;i++)points.push(ribbon(end*i/count,band));
  const tint=band===-1?'#cf70ba':band===1?'#f3a6c5':'#ffe0db';
  for(let bin=0;bin<7;bin++){
   ctx.beginPath();
   for(let i=1;i<=count;i++){
    const prev=points[i-1],p=points[i],f=end*i/count;
    const depth=cl(.38+p[2]*.63,.035,1);
    const current=.64+.34*Math.sin(t*(band===-1?-2.2:2.4)-f*56+band*1.7)**2;
    const endFade=cl((end-f)*44,.25,1);
    const opacity=depth*current*endFade*(.75+.25*Math.sin(f*35+band)**2);
    if(Math.floor(cl(opacity,0,.999)*7)!==bin)continue;
    ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);
   }
   const weight=(bin+.45)/7;
   ctx.strokeStyle=tint;
   ctx.globalAlpha=weight*(band===0?.91:.68);
   ctx.lineWidth=baseWidth*(band===0?.86+weight*.74:.55+weight*.79);
   ctx.stroke();
   if(bin>=3){
    ctx.globalAlpha=weight*(band===0?.115:.087);
    ctx.lineWidth=baseWidth*(2.9+weight*3.0);
    ctx.stroke();
   }
  }
 }
 // Pulse heads advect in opposing directions; their tails reveal the crossings.
 for(let i=0;i<15;i++){
  const band=i%3-1,speed=(band===-1?-1:1)*(.101+(i%5)*.017);
  const f=((i*.381966+t*speed)%1+1)%1;
  if(f>edge||f<.027||f>.981)continue;
  const [x,y,z]=ribbon(f,band);
  const a=cl(.39+.89*z,.09,.98)*ease(.025,.11,f)*(1-ease(.92,.98,f));
  const c=i%4===0?'#ffe4b8':'#ffd9e7';
  for(let j=1;j<=8;j++){
   const prev=ribbon(f-(j-1)*speed*.020,band),p=ribbon(f-j*speed*.020,band);
   ctx.strokeStyle=c;ctx.lineWidth=baseWidth*(1.0-.067*j);ctx.globalAlpha=a*(1-j/9);
   ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
  }
  ctx.globalAlpha=a;const r=baseWidth*(4.5+(i%4)*1.45);
  ctx.drawImage(tintSprite,x-r,y-r,r*2,r*2);
  if(i%5===0&&z>.14)star(x,y,r*.66,a*.83);
 }
 ctx.globalAlpha=1;
}
function driftTrails(){
 const intensity=ease(5.07,7.2,phase);if(intensity<.002)return;
 // Slow ribbons describe the shape; short higher-speed needles describe the air.
 for(let i=0;i<(compact?49:73);i++){
  const tier=(i*5%8),f=.072+tier*.111+(i*19%17)*.0012;
  const speed=(tier%3===1?-1:1)*(.56+.095*(i%7));
  const bead=(i*.381966+t*(.24+(i%3)*.07))%1;
  const swell=Math.sin(Math.PI*bead)**1.45;
  if(swell<.14)continue;
  const rr=silhouette(f)*(.58+(i*23%29)*.013);
  function point(k){
   const a=i*2.39996+(t-k)*speed+tier*.54;
   const r=rr*(1+.11*Math.sin(a*1.9+t*.70+i));
   const y=.13+f*2.73+(.040+.039*(i%3))*Math.sin(a*2.1+i*.37);
   return project(Math.cos(a)*r,y,Math.sin(a)*r);
  }
  const p=point(0),face=cl(.52+.59*p[2],.20,1),strength=intensity*face*swell;
  for(let j=1;j<=6;j++){
   const a=point((j-1)*.043),b=point(j*.043);
   ctx.strokeStyle=i%5===0?'#ffccac':i%3===0?'#d786b8':'#e5c4f4';
   ctx.globalAlpha=strength*(.94-j*.091);ctx.lineWidth=(1.06-j*.079)*cl(S/125,.66,1.22);
   ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  }
  const rad=(3.8+(i%4)*.88)*cl(S/150,.78,1.23);
  ctx.globalAlpha=strength*.92;
  ctx.drawImage(tintSprite,p[0]-rad,p[1]-rad,rad*2,rad*2);
  if(i%11===0&&strength>.18)star(p[0],p[1],rad*.83,strength);
 }
 // Gliding clusters pick out the broad lower boughs; their trails soften with depth.
 for(let i=0;i<8;i++){
  const f=.14+(i%4)*.12,r=silhouette(f)*(.82+(i%3)*.047);
  const a0=t*(i%2?-.77:.66)+i*2.39996;
  const glow=ease(6.45+(i%4)*.38,8.09+(i%4)*.38,phase);
  if(glow<.005)continue;
  for(let j=0;j<13;j++){
   const a=a0+(i%2?1:-1)*j*.042, wobble=.056*Math.sin(a*2.61+i);
   const p=project(Math.cos(a)*(r+wobble),.13+2.73*f+wobble*1.28,Math.sin(a)*(r+wobble));
   const vis=glow*cl(.24+.89*p[2],.03,.87)*(1-j/13)**1.9;
   const rad=cl(S*.047,4,11)*(1-.022*j),px=p[0],py=p[1];
   ctx.globalAlpha=vis*.82;ctx.drawImage(tintSprite,px-rad,py-rad,rad*2,rad*2);
   if(j===0&&i%3===0)star(px,py,rad*.75,vis);
  }
 }
 const crown=ease(11.3,12.26,phase);
 if(crown>.005){
  function h(a){
   const x=.0139*16*Math.sin(a)**3;
   return project(x,3.13+.0139*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),.017);
  }
  for(let i=0;i<9;i++){
   const a=t*(i%2?.79:-.61)+i*2.39996,p=h(a),b=h(a+(i%2?-.16:.16));
   ctx.globalAlpha=crown*(.44+(i%4)*.14);ctx.strokeStyle=i%2?'#fff4d7':'#fca8d0';ctx.lineWidth=1.04;
   ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
   if(i%3===0)star(p[0],p[1],S*.017,crown*.78);
  }
 }
 ctx.globalAlpha=1;
}
function finishLight(){
 const lit=ease(6.95,8.65,phase);
 if(lit<.001)return;
 ctx.globalCompositeOperation='screen';
 const sz=cl(S/180,.65,1.1);
 for(const h of silverClouds){
  const g=ease(5.72+h.f*1.43,7.31+h.f*1.30,phase);
  if(g<.001)continue;
  const [x,y,z]=project(h.x,h.y,h.z);
  const local=cl(.55+.57*z,.16,1);
  const rr=sz*(8+(1-h.f)*14+h.j*7);
  ctx.globalAlpha=g*local*(.072+.11*Math.sin(h.j*81+t*1.13)**2);
  ctx.drawImage(tintSprite,x-rr,y-rr,rr*2,rr*2);
 }
 for(const h of highlights){
  const [x,y,z]=project(h.x,h.y,h.z), f=.5+.5*Math.sin(t*(.69+h.j)*2.0+h.p*219.37);
  if(f<.22)continue;
  const r=sz*(2+h.p**2*6.5), a=lit*(.13+.68*f**3)*(.60+.34*cl(z+.3,0,1));
  ctx.globalAlpha=a;
  ctx.drawImage(tintSprite,x-r,y-r,r*2,r*2);
  if(h.j>.965&&f>.81)star(x,y,r*.78,a*.61);
 }
 for(const h of needleLight){
  const g=ease(5.46+h.f*1.37,6.74+h.f*1.50,phase);
  if(g<.002)continue;
  const [x,y,z]=project(h.x,h.y,h.z), tw=.5+.5*Math.sin(t*(1.21+h.j*1.6)+h.p*191.7);
  const front=cl(.73+z*.29,.45,1);
  ctx.globalAlpha=g*front*(.23+.61*tw*tw);
  const d=sz*(.50+h.p**2*.82);
  ctx.fillStyle=h.j>.35?'#fff3fa':'#eaaecc';ctx.fillRect(x,y,d,d);
  if(h.p>.47){
   const r=sz*(1.5+(h.p-.47)*7.8);
   ctx.globalAlpha*=.81;ctx.drawImage(tintSprite,x-r,y-r,r*2,r*2);
  }
 }
 driftTrails();braid();
 const land=lit*(.66+.14*Math.sin(t*1.7));
 ctx.globalAlpha=1;ctx.save();ctx.translate(X,pY+2);ctx.scale(1,.22);
 aura(0,0,S*.55,land*.25,'255,153,222');ctx.restore();
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
let lastReplay,lastGreeting;
function ui(){
 const intro=phase<stop, show=phase>=12.81;
 ink.dataset.stage=intro?'intro':'settled';
 ink.dataset.cameraYaw=camYaw.toFixed(3);ink.dataset.cameraTilt=tilt.toFixed(3);
 ink.dataset.activeSparks=String(waves.length);
 ink.dataset.skyRipples=String(skyRipples.length);
 const playable=!intro&&!still;
 if(playable!==lastReplay){
  by('replay').hidden=!playable;
  by('dock').dataset.replay=playable?'ready':'hidden';
  lastReplay=playable;
 }
 ink.dataset.beat=phase<1.6?'glow':phase<contact?'converge':phase<4.53?'seed':phase<stop?'gather':'settled';
 if(show!==lastGreeting){by('greeting').classList.toggle('visible',show);by('greeting').setAttribute('aria-hidden',String(!show));lastGreeting=show;}

}
let rendererVisible;
function draw(){
 camYaw=angle();pc=Math.cos(camYaw);ps=Math.sin(camYaw);[pzoom,pY,tilt]=camera();
 if(rendererVisible!==Boolean(gpu)){rendererVisible=Boolean(gpu);art.style.visibility=gpu?'visible':'hidden';}
 if(gpu)pDraw();
 ctx.clearRect(0,0,W,H);
 if(!gpu)particleFallback();
 skyEcho();finishLight();atmosphere();ui();

}
function wake(){dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
function tick(now){
 frame=0;const dt=last?cl(now-last,0,75):16;last=now;
 if(!still){const prev=phase;cameraTime(dt*.001);score(prev,phase);}
 const weight=still?1:1-Math.exp(-dt*(held?.036:.016));
 yaw=mix(yaw,aim,weight);pitch=mix(pitch,aimPitch,weight);
 const moving=Math.abs(yaw-aim)+Math.abs(pitch-aimPitch)>.001;
 while(skyRipples.length&&t-skyRipples[0].at>skyLife)skyRipples.shift();
 while(waves.length&&t-waves[0].at>2.7)waves.shift();
 if(!still||dirty||moving){dirty=false;draw();}
 if(!still||moving)frame=requestAnimationFrame(tick);
}
by('replay').onclick=()=>{
 if(phase>=stop&&!still){stopSound();settle(true);wake();}
};
const note=by('note');
let closeClock=0;
function openNote(){
 if(note.open)return;
 note.dataset.motion=still?'open':'opening';note.showModal();
 unlockSound().then(ok=>{if(ok&&note.open&&note.dataset.motion!=='closing')cue('wind',.21,{duration:1.55,release:.58,maxWait:700,guard:()=>note.open&&note.dataset.motion!=='closing'});});
}
function closeNote(){
 if(!note.open||note.dataset.motion==='closing')return;
 if(still){note.close();return;}
 note.dataset.motion='closing';
 closeClock=setTimeout(()=>{if(note.open)note.close();},315);
}
note.addEventListener('animationend',e=>{
 if(e.animationName==='wish-in'&&note.dataset.motion==='opening')note.dataset.motion='open';
 if(e.animationName==='wish-out'&&note.dataset.motion==='closing')note.close();
});
note.addEventListener('close',()=>{clearTimeout(closeClock);delete note.dataset.motion;by('letter').focus({preventScroll:true});});
note.addEventListener('cancel',e=>{e.preventDefault();closeNote();});
by('letter').onclick=openNote;by('noteClose').onclick=closeNote;
note.onclick=e=>{if(e.target!==note)return;const r=note.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeNote();};
ink.onpointerdown=e=>{
 if(e.button!==0||held)return;
 ink.setPointerCapture(e.pointerId);
 held={id:e.pointerId,x:e.clientX,y:e.clientY,a:aim,p:aimPitch,drag:false};
};
ink.onpointermove=e=>{
 if(!held||held.id!==e.pointerId)return;
 const dx=e.clientX-held.x,dy=e.clientY-held.y;
 if(Math.hypot(dx,dy)>5)held.drag=true;
 if(held.drag)steer(held.a+dx*.0108,held.p+dy*.0046);
};
function release(e,use){
 if(!held||held.id!==e.pointerId)return;
 const drag=held.drag;
 held=null;
 if(drag){lastCameraGesture=t;wake();}
 else if(use)touch(e.clientX,e.clientY);
}
function touch(clientX,clientY){
 const rect=ink.getBoundingClientRect(),x=clientX-rect.left,y=clientY-rect.top;
 if(still)return;
 if(phase<4.9){touchSound('sky');skyTouch(x,y);return;}
 const qx=(x-X)/(S*pzoom);
 const qy=(pY-y)/(S*pzoom);
 let level=cl(qy+.10,.12,3.18);const r=level>2.84?.29:silhouette(cl((level-.13)/2.73,0,1))+.14;
 if(Math.abs(qx)>r+.028||qy>3.51||qy<-.11){touchSound('sky');skyTouch(x,y);return;}
 touchSound('tree');
 const sx=cl(qx/r,-.99,.99), depth=r*Math.sqrt(1-sx*sx);
 level=cl(qy/(1+.082*depth)+depth*tilt,.10,3.19);
 const theta=Math.PI/2-angle()-Math.asin(sx);
 if(waves.length>=3)waves.shift();
 waves.push({theta,radius:r,level,at:t,seed:t*13+level});
 wake();
}
ink.addEventListener('keydown',e=>{
 if(!['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 if(e.key===' '||e.key==='Enter'){
  const r=ink.getBoundingClientRect(), [x,y]=project(0,phase<4.9?.35:1.30,0);touch(r.left+x,r.top+y);
 }else{
  steer(aim+(e.key==='ArrowLeft'?-.22:e.key==='ArrowRight'?.22:0),
        aimPitch+(e.key==='ArrowUp'?-.10:e.key==='ArrowDown'?.10:0));
 }
});
ink.onpointerup=e=>release(e,true);ink.onpointercancel=e=>release(e,false);ink.onlostpointercapture=e=>release(e,false);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){stopSound();music.pause();if(frame){cancelAnimationFrame(frame);frame=0;}}else{if(allowMusic&&!muted)startMusic();wake();}});
reduce.addEventListener('change',e=>{still=e.matches;if(still){settle();}wake();});
const soundBtn=by('sound'),music=by('music');
let allowMusic=false,musicStarting=null;
music.volume=.57;
const recordingTracks={
 wind:'wind-chimes.mp3',crown:'crown.mp3'
};
const loaded={},decoded={},started=new Set();
let ac=null,bus=null,enabled=false,ready=false,muted=false,lastTap=-10;
try{muted=localStorage.getItem('snowlight:mute')==='1';}catch{}
function soundUI(){
 const on=(enabled||allowMusic)&&!muted;
 soundBtn.setAttribute('aria-pressed',String(on));
 soundBtn.setAttribute('aria-label',on?'关闭声音':'开启声音');
 soundBtn.title=on?'关闭声音':'开启声音';
 soundBtn.dataset.sound=on?'on':'off';
}
function preloadSound(){
 for(const [id,file] of Object.entries(recordingTracks)){
  if(!loaded[id])loaded[id]=fetch('audio/'+file+'?v=10',{cache:'force-cache'}).then(r=>{
   if(!r.ok)throw Error(r.status);return r.arrayBuffer();
  }).catch(()=>null);
 }
}
function prepareSound(){
 if(ready||!ac)return;
 ready=true;
 preloadSound();
 for(const [id,bytes] of Object.entries(loaded))decoded[id]=bytes.then(buf=>buf?ac.decodeAudioData(buf.slice(0)).catch(()=>null):null);
}
function startMusic(){
 if(muted||document.hidden||musicStarting||!music.paused)return;
 musicStarting=music.play().then(()=>{allowMusic=true;soundUI();}).catch(()=>{}).finally(()=>{musicStarting=null;});
}
music.addEventListener('playing',()=>{ink.dataset.music='playing';});
music.addEventListener('pause',()=>{ink.dataset.music='paused';});
function unlockSound(){
 if(muted)return Promise.resolve(false);
 startMusic();
 try{
  if(!ac){
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve(false);
   ac=new C();bus=ac.createGain();bus.gain.value=.80;bus.connect(ac.destination);
  }
  const unlock=ac.state==='running'?Promise.resolve():ac.resume();
  return unlock.then(()=>{enabled=ac.state==='running';if(enabled)prepareSound();soundUI();return enabled;}).catch(()=>false);
 }catch{return Promise.resolve(false);}
}
function cue(id,volume,options={}){
 if(muted||!enabled||!ac||ac.state!=='running'||document.hidden||!decoded[id])return;
 const begin=performance.now();
 decoded[id].then(buffer=>{
  if(!buffer||!enabled||muted||document.hidden||(options.guard&&!options.guard())||performance.now()-begin>(options.maxWait??245)||started.size>=6)return;
  const offset=options.offset??0,duration=Math.min(options.duration??buffer.duration,buffer.duration-offset);
  if(duration<.035)return;
  const node=ac.createBufferSource(), gain=ac.createGain();node.buffer=buffer;
  node.connect(gain);gain.connect(bus);
  const at=ac.currentTime+.01,fade=Math.min(options.release??.15,duration*.42);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.012);
  gain.gain.setValueAtTime(volume,at+duration-fade);gain.gain.linearRampToValueAtTime(0,at+duration);
  node.onended=()=>{started.delete(node);node.disconnect();gain.disconnect();};
  started.add(node);node.start(at,offset,duration);
  ink.dataset.lastCue=id;
 });
}
function stopSound(){
 for(const n of started){try{n.stop();}catch{}}
 started.clear();
}
function score(from,to){
 if(to<from||to===from||!enabled||muted)return;
 if(from<1.28&&to>=1.28)cue('wind',.33,{duration:2.68,release:.61});
 if(from<contact&&to>=contact)cue('crown',.23,{duration:1.60,release:.43});
 if(from<8.18&&to>=8.18)cue('wind',.22,{offset:.52,duration:2.65,release:.47});
 if(from<11.05&&to>=11.05)cue('crown',.41);
}
function touchSound(kind){
 if(t-lastTap<.18||by('note').open)return;
 lastTap=t;
 const play=()=>{
  if(kind==='tree')cue('crown',.30,{offset:.05,duration:1.35,release:.48});
  else if(kind==='sky')cue('wind',.26,{offset:.08,duration:1.33,release:.42});

 };
 if(enabled)play();else unlockSound().then(on=>{if(on)play();});
}
function onGesture(e){
 if(e.target===soundBtn||soundBtn.contains(e.target)||muted||(ac?.state==='running'&&!music.paused))return;
 unlockSound();
}
document.addEventListener('pointerdown',onGesture,{passive:true,capture:true});
document.addEventListener('pointerup',onGesture,{passive:true,capture:true});
document.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key))onGesture(e);},{capture:true});
soundBtn.onclick=()=>{
 if((enabled||allowMusic)&&!muted){
  muted=true;music.pause();stopSound();soundUI();
 }else{
  muted=false;unlockSound();
 }
 try{localStorage.setItem('snowlight:mute',muted?'1':'0');}catch{}
};
soundUI();
if('requestIdleCallback' in window)requestIdleCallback(preloadSound,{timeout:1600});
else setTimeout(preloadSound,320);

new ResizeObserver(measure).observe(ink);measure();
})();
