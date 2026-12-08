(() => {
'use strict';
const by=id=>document.getElementById(id), art=by('art'), ink=by('ink'), ctx=ink.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), TAU=6.283185307, stop=14.65;
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)); const mix=(a,b,t)=>a+(b-a)*t;
let val=9385274;const rand=()=>((val=Math.imul(1664525,val)+1013904223|0)>>>0)/4294967296;
let W=1,H=1,D=1,S=1,X=0,F=0,t=0,last=0,frame=0,dirty=true;
let still=reduce.matches,yaw=0,aim=0,pitch=0,aimPitch=0,phase=still?stop:0,held=null;
const waves=[], wakes=[], skyRipples=[];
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
 const early=1-ease(.67,2.18,phase), wide=ease(2.61,3.63,phase)-ease(4.59,6.85,phase);
 const rise=ease(7.55,10.34,phase)-ease(10.97,12.71,phase);
 return [1+.43*early-.13*wide+.09*rise,F+S*(-.72*early+.04*wide+.22*rise),
         .172+.195*early+.115*wide-.148*rise+pitch];
}
function settle(opening=false,clear=true){
 phase=opening?0:stop;restAt=t;yaw=aim=pitch=aimPitch=0;homeFrom=null;lastCameraGesture=-10;
 if(clear){waves.length=0;wakes.length=0;skyRipples.length=0;}
}
function cameraTime(dt){
 t+=dt;
 if(phase>=stop)return;
 phase=Math.min(beforeEnd,phase+dt);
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
const flight=[
 [0,0,.298,.045],[.13,.18,.47,.34],[.29,-.54,1.09,.57],[.44,-.76,1.69,-.23],
 [.60,.38,2.24,-.43],[.71,.63,2.34,.13],[.84,-.43,1.31,.46],[1,0,.025,.018]
];
const flightStart=1.08, contact=3.24;
function computePath(at){
 at=cl(at,0,1);
 let k=0;while(k<flight.length-2&&flight[k+1][0]<at)k++;
 const a=flight[k],b=flight[k+1],l=flight[Math.max(0,k-1)],r=flight[Math.min(flight.length-1,k+2)];
 const span=b[0]-a[0],u=(at-a[0])/span,u2=u*u,u3=u2*u;
 return [1,2,3].map(j=>{
  const p1=(b[j]-l[j])/(b[0]-l[0])*span*.94,p2=(r[j]-a[j])/(r[0]-a[0])*span*.94;
  return (2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*p1+(-2*u3+3*u2)*b[j]+(u3-u2)*p2;
 });
}
const sampledFlight=Array.from({length:385},(_,i)=>computePath(i/384));
function lightPath(at){
 const q=cl(at,0,1)*384,i=Math.min(383,Math.floor(q)),r=q-i,a=sampledFlight[i],b=sampledFlight[i+1];
 return [mix(a[0],b[0],r),mix(a[1],b[1],r),mix(a[2],b[2],r)];
}
function cometWake(){
 const q=cl((phase-flightStart)/(contact-flightStart),0,1);
 const activity=ease(flightStart,flightStart+.22,phase)*(1-ease(contact-.015,contact+.47,phase));
 if(activity<.004)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 const flightTail=.285+.11*ease(.23,.58,q);
 const mobileScale=cl(S/150,.73,1.22);
 const nodes=[];
 for(let i=0;i<=(compact?46:65);i++){
  const a=i/(compact?46:65),v=q-(1-a)*flightTail;
  if(v<=.001)continue;
  const p=lightPath(v),f=lightPath(v+.004),g=lightPath(v-.004);
  const tx=f[0]-g[0],tz=f[2]-g[2],len=Math.hypot(tx,tz)||1;
  const side=[-tz/len,tx/len], twist=v*28-phase*4.10;
  const flare=ease(0,.12,a)*(1-ease(.57,1,a)*.89);
  const spread=(.037+(.111+.042*Math.sin(twist*.53))*flare)*ease(0,.13,v);
  const co=Math.cos(twist),si=Math.sin(twist);
  const screen=project(...p);
  const zi=cl(.60+screen[2]*.74,.22,1.06);
  const at=(w,cross=0)=>project(p[0]+spread*(co*w-si*cross)*side[0],p[1]+spread*(si*w+co*cross),p[2]+spread*(co*w-si*cross)*side[1]);
  const left=at(-1),right=at(1),seam=at(.20,.23);
  const turn=at(-.67,-.48),hush=at(.20,.57),fine=at(-1.05,.38);
  const strength=activity*zi*ease(.05,.78,a);
  nodes.push({p,side,screen,a,strength,left,right,seam,turn,hush,fine,twist});
 }
 const end=nodes.at(-1);
 if(!end){ctx.restore();return;}
 const shape=(from,to,colors,weight)=>{
  if(nodes.length<3)return;
  const start=nodes[0].screen,top=end.screen;
  const tint=ctx.createLinearGradient(start[0],start[1],top[0]+.001,top[1]);
  for(const [r,c] of colors)tint.addColorStop(r,c);
  ctx.fillStyle=tint;ctx.globalAlpha=activity*weight;
  ctx.beginPath();
  for(let i=0;i<nodes.length;i++){const n=nodes[i][from];if(i)ctx.lineTo(n[0],n[1]);else ctx.moveTo(n[0],n[1]);}
  for(let i=nodes.length-1;i>=0;i--){const n=nodes[i][to];ctx.lineTo(n[0],n[1]);}
  ctx.closePath();ctx.fill();
 };
 shape('left','right',[[0,'#98388b00'],[.25,'#a343a13e'],[.59,'#de74b17d'],[.87,'#f6b7ce69'],[1,'#ffcbb649']],.87);
 shape('turn','hush',[[0,'#ac7ddb00'],[.33,'#b885e254'],[.66,'#ea8ac5a5'],[.87,'#ffd2ad91'],[1,'#ffddaa46']],.76);
 for(let i=3;i<nodes.length;i++){
  const n=nodes[i], prev=nodes[i-1],z=cl(.48+n.screen[2]*.75,.18,1);
  const shimmer=.29+.70*Math.max(0,Math.cos(n.twist+.75));
  const power=activity*z*ease(.03,.55,n.a);
  if(i%17!==0){
   ctx.globalAlpha=power*shimmer;ctx.strokeStyle='#ffe2bf';ctx.lineWidth=mobileScale*(.46+.82*n.a);
   ctx.beginPath();ctx.moveTo(prev.seam[0],prev.seam[1]);ctx.lineTo(n.seam[0],n.seam[1]);ctx.stroke();
  }
  if(i%10<8){
   const a=prev.fine,b=n.fine;
   ctx.globalAlpha=power*(.25+.32*Math.sin(n.twist)**2);
   ctx.strokeStyle='#efb2e3';ctx.lineWidth=mobileScale*.69;
   ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  }
 }
 for(let i=0;i<(compact?142:254);i++){
  const u=(i*.61803398875)%1,grp=(i*29%89)/89, a=Math.pow(u,.69);
  const node=nodes[Math.min(nodes.length-1,Math.floor(a*(nodes.length-1)))];
  const life=(1-a)*1.55,spin=i*2.399963+life*3.8;
  const radius=(.026+grp*.098)*(1+life*.71)*(grp>.84?1.55:.85);
  const v=project(node.p[0]+node.side[0]*Math.cos(spin)*radius,node.p[1]+radius*Math.sin(spin)-life*life*.028,node.p[2]+node.side[1]*Math.cos(spin)*radius);
  const shine=activity*cl(.56+v[2]*.71,.23,1)*(.24+.76*Math.sin(a*Math.PI)**.82);
  const d=mobileScale*(.53+grp*grp*1.60);
  ctx.globalAlpha=shine;ctx.fillStyle=i%8===0?'#ffe8b0':i%4===0?'#d3b5fb':'#faa5d4';ctx.fillRect(v[0],v[1],d,d);
  if(i%23===0&&a>.39){
   aura(v[0],v[1],mobileScale*(3.6+grp*2),shine*.40,'235,131,208');
   if(grp>.45)star(v[0],v[1],mobileScale*(1.35+grp*1.9),shine*.82);
  }
 }
 ctx.globalAlpha=1;
 const [x,y,z]=end.screen,focus=cl(.78+z*.27,.63,1)*activity;
 aura(x,y,cl(S*.20,19,44),focus*.72,'248,100,171');
 aura(x,y,cl(S*.077,8,17),focus*.86,'255,220,165');
 star(x,y,cl(S*.057,5,13),focus);
 ctx.restore();
}
function birthCurrent(){
 const push=phase-contact;
 if(push<-.045||push>3.15)return;
 const wave=ease(0,.19,push)*(1-ease(.68,1.31,push));
 const seed=ease(.11,.63,push)*(1-ease(1.33,2.97,push));
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 const glow=ease(-.04,.12,push)*(1-ease(.16,.71,push));
 const origin=project(0,.015,0);
 if(glow>.003){
  ctx.save();ctx.translate(origin[0],origin[1]);ctx.scale(1,cl(tilt*.88,.13,.42));
  aura(0,0,S*(.21+cl(push,0,.71)*.94),glow*.78,'252,138,177');
  aura(0,0,S*(.10+cl(push,0,.71)*.52),glow*.52,'255,208,140');ctx.restore();
 }
 if(wave>.003){
  const progress=ease(0,1.28,push),radius=.083+progress*1.42;
  for(let i=0;i<153;i++){
   const a=i*2.39996+push*.71,v=(i*37%151)/151;
   const rr=radius*(.66+.39*v);
   const height=.015+.22*Math.sin(cl(push,0,1.29)/1.29*Math.PI)*v;
   const p=project(Math.cos(a)*rr,height,Math.sin(a)*rr);
   const front=cl(.43+p[2]*.71,.11,1);
   ctx.globalAlpha=wave*front*(.28+.64*v);
   ctx.fillStyle=i%5===0?'#ffe1a2':i%3===0?'#e7b6fa':'#e18ac4';
   const s=.55+v*1.41;ctx.fillRect(p[0],p[1],s,s);
   if(i%21===0&&v>.22){aura(p[0],p[1],S*.076,wave*front*.42,'249,139,200');star(p[0],p[1],S*.021,wave*front);}
  }
 }
 if(seed>.003){
  for(let i=0;i<7;i++){
   const direction=i%2?1:-1,a0=i*TAU/7+push*.69*direction;
   for(let j=0;j<=47;j++){
    const u=j/47,v=(j*13%47)/47;
    const a=a0+direction*(1.65+push*.15)*u;
    const rad=(1.51-1.07*u)*(.66+.34*ease(.22,1.46,push));
    const rise=.036+Math.pow(u,2.1)*(.28+push*.53)+.042*Math.sin(i+j*.71);
    const [x,y,z]=project(Math.cos(a)*rad,rise,Math.sin(a)*rad);
    const power=seed*cl(.48+z*.70,.11,1)*Math.sin(Math.PI*u)**.64;
    if(j%3===0){
     const b=a-direction*.039;
     const [ix,iy]=project(Math.cos(b)*rad,rise-.023,Math.sin(b)*rad);
     ctx.globalAlpha=power*.57;ctx.lineWidth=.62+v*.34;ctx.strokeStyle=i%3===0?'#d8acf7':'#ffd1c4';
     ctx.beginPath();ctx.moveTo(ix,iy);ctx.lineTo(x,y);ctx.stroke();
    }else{
     ctx.globalAlpha=power*(.21+.59*v);ctx.fillStyle=i%3===0?'#cb92e8':'#f6abd1';ctx.fillRect(x,y,.69+v*.84,.69+v*.84);
    }
   }
  }
 }
 ctx.restore();
}
function gift(){
 const visibility=1-ease(2.74,3.84,phase);
 if(visibility<.002)return;
 const opened=ease(1.04,1.83,phase), tension=ease(.40,1.01,phase)*(1-ease(1.04,1.29,phase));
 const hinge=opened*1.20+.13*Math.sin(Math.PI*opened);
 const illumination=ease(.39,.77,phase)*(1-ease(1.67,2.67,phase));
 const seam=ease(.30,.92,phase)*(1-ease(1.05,1.50,phase));
 const scale=cl(S*.37,41,76)*pzoom;
 const turn=camYaw+.79,c=Math.cos(turn),s=Math.sin(turn);
 const cx=X,cy=pY+2;
 const lift=.10*opened-.023*tension;
 function p(x,y,z){
  const d=x*s+z*c,k=1+.082*d, tip=cl(tilt+.12,.19,.57);
  return [cx+(x*c-z*s)*scale*k,cy-(y-d*tip)*scale*k,d];
 }
 function lid(x,y,z){
  const a=z+.49,h=y-.754;
  const drift=ease(2.65,3.89,phase);
  return p(x+.06*drift,.754+lift+h*Math.cos(hinge)+a*Math.sin(hinge)+.085*drift,-.49+a*Math.cos(hinge)-h*Math.sin(hinge));
 }
 const round=.034,r=.515,faceY=.751;
 const footprint=(fn,rr,y)=>[[-rr+round,-rr],[rr-round,-rr],[rr,-rr+round],[rr,rr-round],[rr-round,rr],[-rr+round,rr],[-rr,rr-round],[-rr,-rr+round]].map(([x,z])=>fn(x,y,z));
 function path(poly,close=false){
  ctx.beginPath();for(let i=0;i<poly.length;i++){const [x,y]=poly[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}if(close)ctx.closePath();
 }
 function line(poly,color,width=1,closed=false){path(poly,closed);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function panel(poly,pal,edge=null,width=.6){
  const a=poly[0],b=poly.at(-1),d=poly[Math.floor(poly.length/2)];
  const g=ctx.createLinearGradient((a[0]+b[0])*.5,(a[1]+b[1])*.5,d[0]+.001,d[1]);
  for(let i=0;i<pal.length;i++)g.addColorStop(i/(pal.length-1),pal[i]);
  path(poly,true);ctx.fillStyle=g;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
 }
 const dark=['#210b1b','#471b34','#6d3247','#381326'];
 const rose=['#351122','#6c2844','#914a5c','#4e1c34'];
 const lidPaint=['#451a35','#985967','#bf7783','#6a314c'];
 const satin=['#845047','#dbc196','#f8e7b9','#a76b56'];
 const pipe=['#48232e','#d29284','#f2d2a6','#734944'];
 function polygonFace(f,x0,y0,x1,y1){return [f(x0,y0),f(x1,y0),f(x1,y1),f(x0,y1)];}
 function snowflake(f,x,y,rgb,sz){
  const ribbonPoint=(a,r)=>f(x+Math.cos(a)*r,y+Math.sin(a)*r);
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   const base=ribbonPoint(a,sz*.53);
   line([f(x,y),ribbonPoint(a,sz)],rgb,.62);
   for(const dir of [-1,1])line([base,f(x+Math.cos(a)*sz*.79+Math.cos(a+dir*Math.PI/2)*sz*.24,y+Math.sin(a)*sz*.79+Math.sin(a+dir*Math.PI/2)*sz*.24)],rgb,.59);
  }
 }
 function ornaments(f,light){
  const foil=light?'#f2cb9aa8':'#d4a68da3';
  for(const inset of [0,.024]){
   line(polygonFace(f,-.456+inset,.091+inset,.456-inset,.668-inset),inset?'#eab89557':foil,inset?.42:.75,true);
  }
  for(const x of [-.405,.405])for(const y of [.141,.619]){
   line([f(x-.025,y),f(x,y+.024),f(x+.025,y),f(x,y-.024)],foil,.57,true);
  }
  const u=-.164,v=.367;
  for(const rr of [.155,.116]){
   const points=[];
   for(let k=0;k<=36;k++){const a=k*TAU/36,w=rr*(1+.043*Math.cos(a*12));points.push(f(u+w*Math.cos(a),v+w*Math.sin(a)));}
   line(points,rr>.13?foil:'#ecc69a76',rr>.13?.89:.48,true);
  }
  snowflake(f,u,v,light?'#ffe1b9df':'#e5c094ca',.092);
  // Embossed stars are fixed to the wrapping, not to the viewport.
  for(let i=0;i<15;i++){
   const x=-.37+((i*29%31)/31)*.75,y=.152+((i*41%37)/37)*.45;
   if(Math.hypot(x-u,y-v)<.18||Math.abs(x-.235)<.107)continue;
   const px=f(x,y),a=.17+.30*Math.sin(i*2+phase*.7)**2;
   ctx.fillStyle='rgba(249,198,165,'+a+')';ctx.fillRect(px[0],px[1],i%3===0?1:.66,i%3===0?1:.66);
  }
 }
 ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(cx,cy+3);ctx.scale(1,.27);
 aura(0,0,scale*2.62,visibility*(.125+opened*.25),'236,133,134');ctx.restore();
 ctx.save();ctx.globalAlpha=visibility;
 ctx.save();ctx.translate(cx+scale*.08,cy+4);ctx.scale(1,.19);
 const shadow=ctx.createRadialGradient(0,0,0,0,0,scale*.92);
 shadow.addColorStop(0,'#070409ee');shadow.addColorStop(.48,'#09050bac');shadow.addColorStop(1,'#09050b00');
 ctx.fillStyle=shadow;ctx.fillRect(-scale,-scale,scale*2,scale*2);ctx.restore();
 const wallFaces=[];
 for(let j=0;j<4;j++){
  const a=j*TAU/4,ac=Math.cos(a),as=Math.sin(a),depth=Math.cos(a+turn);
  if(depth<.003)continue;
  wallFaces.push({fn:(u,y,rr)=>p(u*ac-rr*as,y,u*as+rr*ac),depth,j});
 }
 wallFaces.sort((a,b)=>a.depth-b.depth);
 for(const item of wallFaces){
  const {fn,depth,j}=item, f=(u,y)=>fn(u,y,r);
  const lit=Math.cos(j*TAU/4+turn-.54)>.54;
  panel(polygonFace(f,-r,.025,r,faceY),lit?rose:dark,'#a1626a',.74);
  panel(polygonFace(f,-r,.025,r,.064),pipe,'#69414a',.42);
  ornaments(f,lit);
  panel(polygonFace(f,.138,.042,.315,faceY),satin,'#f0c59d9a',.51);
  for(const u of [.153,.301])line([f(u,.07),f(u,.73)],'#fff1ca86',.49);
  line([f(-r,.739),f(r,.739)],'#efad87b0',.89);
 }
 panel(footprint(p,r,faceY),['#61353c','#160c19','#4c172b','#9c635e'],'#dba090',.81);
 const inset=footprint(p,.439,faceY+.001), cavity=p(0,faceY,0);
 path(inset,true);ctx.fillStyle='#160a14';ctx.fill();
 if(opened>.06){
  ctx.save();path(inset,true);ctx.clip();
  aura(cavity[0],cavity[1]+3,scale*.68,(.33+.51*illumination)*opened,'255,190,131');ctx.restore();
  line(inset,'#eabb96a6',.87,true);
 }
 // The rim catches a sliver of light before the lid moves.
 if(seam>.006){
  for(const {fn} of wallFaces){
   const a=fn(-r+.03,faceY+.004,r),b=fn(r-.03,faceY+.004,r);
   ctx.save();ctx.globalCompositeOperation='screen';
   line([a,b],'rgba(248,139,145,'+(seam*.37)+')',4.7);
   line([a,b],'rgba(255,228,163,'+(seam*.89)+')',.94);
   ctx.restore();
  }
 }
 const lip=.556,lo=.754,hi=.907;
 panel(footprint(lid,lip,lo),['#341524','#632f47','#3d1830'],'#a96c75',.58);
 for(let j=0;j<4;j++){
  const a=j*TAU/4,ac=Math.cos(a),as=Math.sin(a);
  if(Math.cos(a+turn)*Math.cos(hinge)+(j===0?-.28*Math.sin(hinge):0)<.008)continue;
  const f=(u,y)=>lid(u*ac-lip*as,y,u*as+lip*ac);
  panel(polygonFace(f,-lip,lo,lip,hi),lidPaint,'#d18b86',.58);
  panel(polygonFace(f,-lip,lo+.014,lip,lo+.040),pipe,'#d19b7e75',.55);
  const pp=polygonFace(f,.138,lo,.315,hi);
  panel(pp,satin,'#ffd6a66a',.47);
  for(let i=0;i<8;i++){
   const x=-.44+i*.096;
   if(x>.125&&x<.321)continue;
   line([f(x-.022,lo+.092),f(x,lo+.115),f(x+.022,lo+.092),f(x,lo+.073)],'#ecc7a18c',.53,true);
  }
 }
 panel(footprint(lid,lip,hi),['#6c3449','#aa6b78','#7b3d58','#582139'],'#efb59ca5',.80);
 for(const inset of [.052,.075])line(footprint(lid,lip-inset,hi+.001),'#edbf9c87',inset<.06?.72:.49,true);
 const topBand=(cross,x,y)=>cross?lid(y,hi+.003,x):lid(x,hi+.003,y);
 for(const cross of [false,true]){
  const f=(x,z)=>topBand(cross,x,z);panel(polygonFace(f,.138,-lip,.315,lip),satin,'#fce6b7a0',.58);
  for(const x of [.153,.301])line([f(x,-lip+.018),f(x,lip-.018)],'#fff0c591',.5);
 }
 snowflake((x,z)=>lid(x,hi+.004,z),-.230,-.185,'#ffe0ac95',.117);
 // Broad, curved satin strips with gold piping. Each fold has its own light.
 function bow(x,y,z){return lid(.225+x,hi+y,.225+z);}
 const cubic=(a,b,c,d,u)=>(1-u)**3*a+3*(1-u)**2*u*b+3*(1-u)*u*u*c+u**3*d;
 function strip(samples,tail=false){
  const first=samples[0][0],last=samples[tail?samples.length-1:Math.floor(samples.length*.46)][1];
  const gradient=ctx.createLinearGradient(first[0],first[1],last[0]+.001,last[1]);
  for(const [offset,col] of [[0,'#945949'],[.18,'#cf9876'],[.47,'#fff0bd'],[.61,'#ffe5af'],[.80,'#c58b69'],[1,'#814d4b']])gradient.addColorStop(offset,col);
  const side1=samples.map(v=>v[0]),side2=samples.map(v=>v[1]),edge=[...side1];
  if(tail){const [a,b]=samples.at(-1),prev=samples.at(-3);
   edge.push([(prev[0][0]+prev[1][0])*.5,(prev[0][1]+prev[1][1])*.5]);
  }
  edge.push(...side2.slice().reverse());path(edge,true);
  ctx.fillStyle=gradient;ctx.fill();
  line(side1,'#fff2c891',.64);line(side2,'#e2a3899e',.66);
  const fold=samples.map(v=>[mix(v[0][0],v[1][0],.39),mix(v[0][1],v[1][1],.39)]);
  line(fold.slice(2,-2),'#fff5c647',.65);
 }
 for(const sign of [-1,1]){
  const tail=[],loop=[];
  for(let i=0;i<=18;i++){
   const u=i/18,x=sign*cubic(0,.20,.28,.60,u),y=cubic(.039,.07,.018,-.031,u),z=cubic(.012,.10,.31,.45,u);
   const w=.019+.048*Math.sin(u*2.41);
   tail.push([bow(x-w,y+.020,z),bow(x+w,y-.014,z)]);
  }
  strip(tail,true);
  for(let i=0;i<=27;i++){
   const q=i/27,a=q*TAU,rose=Math.sin(Math.PI*q);
   const x=sign*(.58*rose*(1+.12*Math.sin(a))),y=.042+.326*rose+.063*Math.sin(a),z=sign*.030+.130*Math.sin(a);
   const w=.024+.070*rose;
   loop.push([bow(x-sign*.026*rose,y+w*.37,z-w),bow(x+sign*.028*rose,y-w*.32,z+w)]);
  }
  strip(loop);
 }
 panel([bow(-.075,.015,-.055),bow(.064,.015,-.045),bow(.075,.097,.054),bow(-.067,.098,.066)],['#8d4e48','#f8d8a4','#f7e6af','#b97868'],'#ffecc394',.66);
 ctx.restore();
 ctx.save();ctx.globalCompositeOperation='screen';
 const spill=visibility*opened*illumination;
 aura(cavity[0],cavity[1],scale*(.93+.67*opened),spill*.83,'255,149,154');
 if(spill>.008){
  for(let i=0;i<6;i++){
   const x=cavity[0],y=cavity[1],k=(i-2.5)/2.5,pur=.65+.34*Math.sin(i*5+phase);
   const g=ctx.createLinearGradient(x,y,x+k*scale*.62,y-scale*pur*1.69);
   g.addColorStop(0,'rgba(255,222,165,'+(spill*.24)+')');g.addColorStop(.63,'rgba(255,148,148,'+(spill*.08)+')');g.addColorStop(1,'#f48eac00');
   const spread=.035+Math.abs(k)*.040;path([[x+k*scale*.18-scale*.018,y],[x+(k*.74-spread)*scale,y-scale*pur*1.88],[x+(k*.74+spread)*scale,y-scale*pur*1.88],[x+k*scale*.18+scale*.018,y]],true);
   ctx.fillStyle=g;ctx.fill();
  }
  star(cavity[0],cavity[1],scale*.16,spill*.79);
 }
 const fade=ease(2.72,3.35,phase)*(1-ease(3.94,4.50,phase));
 if(fade>.005)for(let i=0;i<91;i++){
  const a=i*2.39996,seed=(i*37%83)/83,q=cl((phase-2.68-seed*.16)/1.83,0,1);
  const r=scale*(.21+1.82*q*seed),x=cx+r*Math.cos(a+q*1.8);
  const y=cy+Math.sin(a+q*1.8)*r*.23-scale*((1-q)*(.21+.85*seed)+q*.37*seed);
  ctx.globalAlpha=fade*(.26+.62*seed);ctx.fillStyle=i%4===0?'#ffe2a8':'#f29cb6';ctx.fillRect(x,y,.63+seed*1.24,.63+seed*1.01);
 }
 ctx.restore();
}
function atmosphere(){
 ctx.globalCompositeOperation='screen';
 cometWake();birthCurrent();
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
function earlyTouch(){
 if(!wakes.length)return;
 ctx.save();ctx.globalCompositeOperation='screen';
 for(const w of wakes){
  const age=t-w.at,fade=1-ease(.12,1.29,age),heading=camYaw+w.seed;
  const [x,y]=project(w.ux*pc,w.uy,w.ux*-ps);
  aura(x,y,S*(.13+.20*age),fade*.63,'252,134,186');
  if(fade>.05)star(x,y,S*.033*(1+.8*age),fade);
  for(let j=0;j<42;j++){
   const n=(j*37%43)/43,angle=j*2.39996+heading+age*(2.1+n),r=S*age*(.31+.61*n);
   const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r*.50-S*age*(.15+.41*n);
   ctx.globalAlpha=fade*(.28+.64*n);ctx.fillStyle=j%5===0?'#ffe6bf':'#f19bc6';
   ctx.fillRect(px,py,.75+n*1.28,.75+n*.80);
  }
 }
 ctx.restore();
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
 ink.dataset.activeSparks=String(waves.length+wakes.length);
 ink.dataset.skyRipples=String(skyRipples.length);
 ink.dataset.gift=phase<1.04?'sealed':phase<1.72?'opening':phase<3.03?'open':phase<4.48?'dissolving':'gone';
 const playable=!intro&&!still;
 if(playable!==lastReplay){
  by('replay').hidden=!playable;
  by('dock').dataset.replay=playable?'ready':'hidden';
  lastReplay=playable;
 }
 ink.dataset.beat=phase<flightStart?'box':phase<2.32?'lift':phase<contact?'turn':phase<4.53?'impact':phase<stop?'gather':'settled';
 if(show!==lastGreeting){by('greeting').classList.toggle('visible',show);by('greeting').setAttribute('aria-hidden',String(!show));lastGreeting=show;}

}
let rendererVisible;
function draw(){
 camYaw=angle();pc=Math.cos(camYaw);ps=Math.sin(camYaw);[pzoom,pY,tilt]=camera();
 if(rendererVisible!==Boolean(gpu)){rendererVisible=Boolean(gpu);art.style.visibility=gpu?'visible':'hidden';}
 if(gpu)pDraw();
 ctx.clearRect(0,0,W,H);
 if(!gpu)particleFallback();
 skyEcho();finishLight();atmosphere();gift();earlyTouch();ui();

}
function wake(){dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
function tick(now){
 frame=0;const dt=last?cl(now-last,0,75):16;last=now;
 if(!still){const prev=phase;cameraTime(dt*.001);score(prev,phase);}
 const weight=still?1:1-Math.exp(-dt*(held?.036:.016));
 yaw=mix(yaw,aim,weight);pitch=mix(pitch,aimPitch,weight);
 const moving=Math.abs(yaw-aim)+Math.abs(pitch-aimPitch)>.001;
 while(skyRipples.length&&t-skyRipples[0].at>skyLife)skyRipples.shift();
 while(wakes.length&&t-wakes[0].at>1.3)wakes.shift();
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
 unlockSound().then(ok=>{if(ok&&note.open&&note.dataset.motion!=='closing')cue('paper',.85,{maxWait:760,guard:()=>note.open&&note.dataset.motion!=='closing'});});
}
function closeNote(){
 if(!note.open||note.dataset.motion==='closing')return;
 if(still){note.close();return;}
 note.dataset.motion='closing';cue('paper',.26,{offset:.15,duration:.43});
 closeClock=setTimeout(()=>{if(note.open)note.close();},315);
}
note.addEventListener('animationend',e=>{
 if(e.animationName==='unfold-letter'&&note.dataset.motion==='opening')note.dataset.motion='open';
 if(e.animationName==='fold-away'&&note.dataset.motion==='closing')note.close();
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
 const [gx,gy]=project(0,.43,0);
 const isGift=phase<1.68&&Math.abs(x-gx)<S*pzoom*.44&&Math.abs(y-gy)<S*pzoom*.50;
 if(still)return;
 if(phase<4.9){
  if(!isGift){touchSound('sky');skyTouch(x,y);return;}
  touchSound('box');
  if(wakes.length>=3)wakes.shift();
  wakes.push({ux:(x-X)/(S*pzoom),uy:(pY-y)/(S*pzoom),at:t,seed:t*11});
  wake();return;
 }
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
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){stopSound();if(frame){cancelAnimationFrame(frame);frame=0;}}else wake();});
reduce.addEventListener('change',e=>{still=e.matches;if(still){settle();}wake();});
const soundBtn=by('sound');
const recordingTracks={
 wind:'wind-chimes.mp3',crown:'crown.mp3',paper:'paper.mp3',card:'cardboard.mp3'
};
const loaded={},decoded={},started=new Set();
let ac=null,bus=null,enabled=false,ready=false,muted=false,lastTap=-10;
try{muted=localStorage.getItem('snowlight:mute')==='1';}catch{}
function soundUI(){
 const on=enabled&&!muted;
 soundBtn.setAttribute('aria-pressed',String(on));
 soundBtn.setAttribute('aria-label',on?'关闭音效':'开启音效');
 soundBtn.title=on?'关闭音效':'开启音效';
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
function unlockSound(){
 if(muted)return Promise.resolve(false);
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
 if(from<.99&&to>=.99)cue('paper',.53,{duration:.62,release:.14});
 if(from<1.33&&to>=1.33)cue('wind',.69);
 if(from<contact&&to>=contact){cue('card',.28);cue('crown',.25,{duration:1.65,release:.50});}
 if(from<8.18&&to>=8.18)cue('wind',.37,{offset:.52,duration:2.65,release:.47});
 if(from<11.05&&to>=11.05)cue('crown',.66);
}
function touchSound(kind){
 if(t-lastTap<.18||by('note').open)return;
 lastTap=t;
 const play=()=>{
  if(kind==='tree')cue('crown',.30,{offset:.05,duration:1.35,release:.48});
  else if(kind==='sky')cue('wind',.26,{offset:.08,duration:1.33,release:.42});
  else cue('paper',.36,{duration:.51});
 };
 if(enabled)play();else unlockSound().then(on=>{if(on)play();});
}
function onGesture(e){
 if(e.target===soundBtn||soundBtn.contains(e.target)||muted||ac?.state==='running')return;
 unlockSound();
}
document.addEventListener('pointerdown',onGesture,{passive:true,capture:true});
document.addEventListener('pointerup',onGesture,{passive:true,capture:true});
document.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key))onGesture(e);},{capture:true});
soundBtn.onclick=()=>{
 if(enabled&&!muted){
  muted=true;stopSound();soundUI();
 }else{
  muted=false;unlockSound().then(on=>{if(on&&phase>=stop)cue('crown',.55,{duration:1.9,maxWait:850});});
 }
 try{localStorage.setItem('snowlight:mute',muted?'1':'0');}catch{}
};
soundUI();
if('requestIdleCallback' in window)requestIdleCallback(preloadSound,{timeout:1600});
else setTimeout(preloadSound,320);

new ResizeObserver(measure).observe(ink);measure();
})();
