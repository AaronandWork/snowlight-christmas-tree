(() => {
'use strict';
const by=id=>document.getElementById(id), art=by('art'), ink=by('ink'), ctx=ink.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), TAU=6.283185307, stop=14.15, key='snowlight:cinema:v4';
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)); const mix=(a,b,t)=>a+(b-a)*t;
let val=9385274;const rand=()=>((val=Math.imul(1664525,val)+1013904223|0)>>>0)/4294967296;
let saved={};try{saved=JSON.parse(sessionStorage.getItem(key))||{};}catch{}
let W=1,H=1,D=1,S=1,X=0,F=0,t=0,last=0,frame=0,dirty=true;
let mode=saved.mode==='ascii'?'ascii':'normal',paused=reduce.matches||saved.paused===true,yaw=Number.isFinite(saved.yaw)?saved.yaw:.38,aim=yaw,phase=(reduce.matches||saved.seen)?stop:0,held=null;
const waves=[];
const compact=matchMedia('(max-width:770px)').matches, rows=[];
function add(x,y,z,k,r,q){rows.push(x,y,z,k,r,q,rand(),rand());}
function silhouette(f){
 const r=(.035+.99*Math.pow(Math.max(0,1-f),.86));
 const p=(f*7.2)%1;
 return r*(.77+.23*(1-ease(.16,.97,p)));
}
for(let i=0,n=compact?26600:37500;i<n;i++){
 const f=rand()**1.19,a=rand()*TAU;
 const r=silhouette(f)*(1+.079*Math.sin(a*9+f*18)+.031*Math.sin(a*23-f*57))*(.36+.68*rand()**.34);
 const y=.13+2.73*f+(rand()-.5)*.041;
 add(r*Math.cos(a),y,r*Math.sin(a),0,.26+rand()**2.7*1.24,f);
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
for(let i=0,n=compact?6800:9000;i<n;i++){
 const f=rand(), a=f*TAU*5.05+.33+(rand()-.5)*.26;
 const r=(.044+1.034*(1-f)**.83)*(1+(rand()-.5)*.14);
 const y=.14+f*2.73+(rand()-.5)*(.03+.075*(1-f))*(.4+rand());
 add(r*Math.cos(a),y,r*Math.sin(a),1,.44+rand()**2.1*1.47,f);
}
for(let i=0;i<3600;i++){
 const a=rand()*TAU,fill=rand()>.71?(.86+.13*rand()**.35):Math.sqrt(rand());
 const x=.0139*16*Math.sin(a)**3*fill;
 const y=.0139*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*fill;
 add(x,3.13+y,(rand()-.5)*.065,2,.40+rand()**2*1.23,0);
}
for(let i=0,n=compact?12600:17100;i<n;i++){
 const a=rand()*TAU,r=Math.sqrt(rand())*1.78, bands=.66+.34*Math.sin(14*r-2.9*a);
 add(Math.cos(a)*r,(rand()-.5)*(.026+bands*.042),Math.sin(a)*r,3,.35+rand()**2.7*1.28,r/1.78);
}
for(let i=0,n=compact?1600:2900;i<n;i++) add((rand()-.5)*2,(rand()-.5)*2,rand(),4,.23+rand()**3*1.6,0);
const stream=new Float32Array(rows);
const script=[
 [0,'// Christmas night'],[.78,'const light = openGift();'],[1.65,'await light.climb();'],
 [3.0,'const dust = light.scatter();'],[4.75,'await dust.orbit();'],[6.0,'tree.growFrom(dust);'],
 [8.8,'await tree.traceRibbon();'],[10.85,'tree.crown = makeHeart();'],[12.18,'sendWarmth();']
];
const codeEls=script.map(([_,line],i)=>{const div=document.createElement('span');div.className='line';const num=document.createElement('span');num.className='n';num.textContent=String(i+1).padStart(2,'0');div.append(num);if(line.startsWith('await ')||line.startsWith('const ')){const k=document.createElement('span');k.className='kw';k.textContent=line.split(' ')[0]+' ';div.append(k,document.createTextNode(line.slice(k.textContent.length)));}else div.append(document.createTextNode(line));by('scriptLines').append(div);return div;});
const vs=`
attribute vec4 p;attribute vec4 a;
uniform vec2 screen;uniform vec3 view;
uniform float time,yaw,phase,dpr,bloom;
varying vec4 pigment;
float hash(float n){return fract(sin(n*121.51)*43758.5453);}
void main(){
 float kind=p.w,z=p.z,x=p.x,y=p.y;float u=a.y,v=a.z,j=a.w;
 vec3 color=vec3(.98,.76,.88);
 float opacity=0.,size=a.x;
 if(kind<.5 || (kind> .5 && kind<1.5)){
  float start=4.53+u*1.85+.22*v, g=smoothstep(start,start+1.36,phase);
  float phi=atan(z,x)+(1.-g)*(3.2+u*5.3+time*.47);
  float rr=mix(length(p.xz),.48+1.20*j, (1.-g)*.92);
  x=cos(phi)*rr;z=sin(phi)*rr;
  y=mix(.018+.045*j,p.y,g);
  opacity=(.12+.70*g)*smoothstep(4.55,5.04,phase);
  float back=.65+.35*sin(phi+y*1.8);
  opacity*=.70+back*.43;
  if(kind>.5){
   float trace=smoothstep(8.02+u*2.72,8.55+u*2.72,phase);
   opacity*=trace*(1.48+.34*sin(time*2.-u*29.));
   color=mix(vec3(1.,.37,.70),vec3(1.,.84,.93),v);
   size*=1.26;
  }else{
   color=mix(vec3(.64,.40,.58),vec3(.99,.92,.965),pow(v,.39));
   opacity*=.85+.27*sin(time*(.68+j*2.1)+v*151.);
   if(j>.968){size*=1.53;opacity*=1.25;}
  }
 }else if(kind<2.5){
  float g=smoothstep(10.48+.57*v,11.64+.35*j,phase);
  float pop=1.+.18*sin(g*3.141593);x*=pop;y=3.13+(y-3.13)*pop;
  opacity=g*(.92+.20*sin(time*1.7+v*60.));
  color=mix(vec3(1.,.44,.73),vec3(1.,.82,.95),j);
 }else if(kind<3.5){
  float landed=smoothstep(2.86,3.52,phase);
  float rise=smoothstep(3.07+u*.31,3.67+u*.55,phase);
  float settle=smoothstep(4.1,6.35,phase),spin=time*mix(.13,.31,1.-settle);
  float radius=(.15+.96*rise)*mix(1.,.91,settle);
  x=(p.x*cos(spin)-p.z*sin(spin))*radius;
  z=(p.x*sin(spin)+p.z*cos(spin))*radius;
  opacity=(.19+.19*sin(16.*u-v*8.+time*.7))*(1.-u*.60)*landed*mix(2.15,.92,settle);
  color=mix(vec3(.90,.32,.67),vec3(.99,.76,.90),v);
 }else{
  vec2 n=vec2(p.x,p.y);
  n.x+=.035*sin(time*.45+v*66.);
  n.y=mod(n.y+1.-time*(.018+p.z*.035),2.)-1.;
  gl_Position=vec4(n,0.,1.);
  gl_PointSize=max(1.05,size*2.40*dpr);
  pigment=vec4(mix(vec3(.54,.37,.65),vec3(.87,.75,.87),j),(1.-bloom)*(.22+.50*p.z)*(.58+.42*sin(time*.88+v*57.)));
  return;
 }
 const float tilt=.172;
 float s=sin(yaw),c=cos(yaw),d=x*s+z*c;
 float horiz=x*c-z*s, k=1.+.082*d;
 vec2 px=vec2(view.x+horiz*view.z*k,view.y-(y-d*tilt)*view.z*k);
 vec2 clip=px/screen*2.-1.;clip.y=-clip.y;
 gl_Position=vec4(clip,0.,1.);
 float scale=clamp(view.z/150.,.77,1.20);
 gl_PointSize=max(1.15*dpr,size*3.75*dpr*scale*(1.+d*.11))*mix(1.,2.7,bloom);
 pigment=vec4(color,opacity*mix(1.,kind>2.5?.145:.12,bloom));
}`;
const fs=`
precision mediump float;
varying vec4 pigment;
void main(){
 vec2 p=(gl_PointCoord-.5)*2.;float q=dot(p,p);
 if(q>1.)discard;
 float core=exp(-q*5.9), halo=exp(-q*2.9)*.21;
 float value=(core*.88+halo)*(1.-smoothstep(.80,1.,q));
 float alpha=value*max(0.,pigment.a)*1.43;gl_FragColor=vec4(pigment.rgb*alpha,alpha);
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
  gpu=Object.fromEntries(['screen','view','time','yaw','phase','dpr','bloom'].map(n=>[n,gl.getUniformLocation(program,n)]));
 }
}catch(e){gpu=null;console.warn('Using Canvas renderer:',e.message);}
art.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;wake();});
let ax=0,ay=0,asciiCells=null,asciiDepth=null;
function measure(){
 const r=ink.getBoundingClientRect(); W=r.width; H=r.height;
 D=Math.min(devicePixelRatio||1,3.15,Math.sqrt(5600000/(Math.max(W*H,1))));
 for(const c of [art,ink]){c.width=Math.round(W*D);c.height=Math.round(H*D);}
 ctx.setTransform(D,0,0,D,0,0);
 const mobile=W<=770&&!(W>=560&&H<=510), tiny=W<400;
 X=W*.5; F=H-(mobile?Math.max(103,H*.153):Math.max(101,H*.132));
 const top=mobile?Math.max(112,H*.177):Math.max(43,H*.083);
 S=Math.max(60,Math.min((F-top)/3.45,W*(mobile?.435:.54)));
 by('gift').style.top=(F+6)+'px';by('gift').style.left=X+'px';by('gift').style.width=cl(S*.36,32,54)+'px';
 ax=Math.ceil(W/(tiny?5.25:6.25));ay=Math.ceil(H/(tiny?7.4:8.5));asciiCells=new Int32Array(ax*ay);asciiDepth=new Float32Array(ax*ay);
 if(gl&&gpu){gl.viewport(0,0,art.width,art.height);gl.clearColor(0,0,0,0);gl.uniform2f(gpu.screen,W,H);gl.uniform3f(gpu.view,X,F,S);gl.uniform1f(gpu.dpr,D);}
 wake();
}
function project(x,y,z){
 const angle=yaw+t*.107,c=Math.cos(angle),s=Math.sin(angle),d=x*s+z*c,f=1+.082*d;
 return [X+(x*c-z*s)*S*f,F-(y-d*.172)*S*f,d];
}
function pDraw(){
 gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform1f(gpu.time,t);gl.uniform1f(gpu.yaw,yaw+t*.107);gl.uniform1f(gpu.phase,phase);
 gl.uniform1f(gpu.bloom,1);gl.drawArrays(gl.POINTS,0,stream.length/8);
 gl.uniform1f(gpu.bloom,0);gl.drawArrays(gl.POINTS,0,stream.length/8);
}
function asciiDraw(write=true){
 const gx=W/ax,gy=H/ay,cols=['#ae6894','#d08eb5','#e6a8cc','#ffe4f2','#fff0f7'];
 asciiCells.fill(-1);asciiDepth.fill(-90);
 if(write){ctx.font=(gy*.99)+'px ui-monospace,monospace';ctx.textAlign='center';ctx.textBaseline='middle';}
 for(let i=0;i<stream.length;i+=8*(write?6:4)){
  let [x,y,z,k,size,f,a,b]=stream.subarray(i,i+8);
  if(k===4){const yy=((y+1-t*(.018+z*.035)+2000)%2)*H*.5;ctx.globalAlpha=.18+z*.35;ctx.fillStyle='#a0789f';ctx.fillRect((x+1)*W*.5,yy,size*.8,size*.8);continue;}
  const g=ease(4.53+f*1.85+.22*a,5.89+f*1.85+.22*a,phase);
  let opacity=1;
  if(k<2){
   if(phase<4.55||k===1&&phase<8.10+f*2.72)continue;
   if(g<.998){const phi=Math.atan2(z,x)+(1-g)*(3.2+f*5.3+t*.47),rr=mix(Math.hypot(x,z),.48+1.2*b,(1-g)*.92);x=Math.cos(phi)*rr;z=Math.sin(phi)*rr;y=mix(.04,y,g);}
   opacity=.45+.37*g;
  }
  if(k===2){opacity=ease(10.5,11.6,phase);if(opacity<.01)continue;}
  if(k===3){opacity=.30*ease(2.85,3.8,phase);if(opacity<.01)continue;}
  const [px,py,d]=project(x,y,z);if(px<0||px>=W||py<0||py>=H)continue;
  if(!write){ctx.globalAlpha=opacity*(.36+a*.31);ctx.fillStyle=cols[k===2?2:Math.floor(b*5)];const s=Math.max(1/D,size*.75);ctx.fillRect(px,py,s,s);continue;}
  const j=Math.floor(px/gx)+Math.floor(py/gy)*ax, dz=d+(k===1?.50:k===2?.27:0);
  if(dz>asciiDepth[j]){asciiDepth[j]=dz;asciiCells[j]=i;}
 }
 if(write)for(let j=0;j<asciiCells.length;j++){
  const i=asciiCells[j];if(i<0)continue;
  const k=stream[i+3],g=stream[i+6], col=k===1||k===2?4:Math.floor(stream[i+7]*5);
  ctx.fillStyle=cols[col];ctx.globalAlpha=(k===3?.24:k===1?.9:.53+g*.41);
  const l=k===1?'+':k===2?'*':'.:+x*o%#'[Math.floor(g*8)];
  ctx.fillText(l,(j%ax+.5)*gx,(Math.floor(j/ax)+.5)*gy);
 }
 ctx.globalAlpha=1;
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
function aura(x,y,r,a,rgb='255,154,216'){
 if(a<.006)return;const grd=ctx.createRadialGradient(x,y,0,x,y,r);
 grd.addColorStop(0,'rgba('+rgb+','+a+')');grd.addColorStop(.24,'rgba('+rgb+','+(a*.36)+')');grd.addColorStop(1,'rgba('+rgb+',0)');
 ctx.fillStyle=grd;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function comet(q){
 q=cl(q,0,1);
 let r,y,a;
 if(q<.54){
  const f=q/.54;r=Math.sin(f*Math.PI*.92)*1.38;y=.16+f**.94*2.5;a=-1.2+f*7.85;
 }else{
  const f=(q-.54)/.46;r=mix(.39,.12,f);y=2.66-2.63*f**1.2;a=6.65+f*6.25;
 }
 return project(r*Math.cos(a),y,r*Math.sin(a));
}
function atmosphere(){
 ctx.globalCompositeOperation='screen';
 const q=cl((phase-.75)/2.48,0,1),vis=ease(.75,1.01,phase)*(1-ease(3.05,3.48,phase));
 if(vis>.002){
  for(let n=0;n<2;n++){
   ctx.beginPath();
   for(let i=0;i<104;i++){const a=comet(Math.max(0,q-(103-i)*.0035));if(i===0)ctx.moveTo(a[0],a[1]);else ctx.lineTo(a[0],a[1]);}
   ctx.lineWidth=n?1.05:3.8;ctx.strokeStyle=n?'#ffd7f0':'#ed60b730';ctx.globalAlpha=vis*(n?.76:.56);ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(let i=12;i>=0;i--){const p=comet(q-i*.017);aura(p[0],p[1],cl(S*.048,4,11),vis*(.24-i*.016));}
  const pos=comet(q);aura(pos[0],pos[1],cl(S*.19,18,48),vis*.90);star(pos[0],pos[1],cl(S*.061,5,12),vis);
 }
 const ring=ease(2.92,3.35,phase)*(1-ease(4.2,5.37,phase)),r=ease(2.94,4.94,phase);
 if(ring>.001){
  const cx=X,cy=F+S*.023;
  ctx.save();ctx.translate(cx,cy);ctx.scale(1,.22);
  aura(0,0,S*(.16+r*1.39),ring*.85,'252,127,207');ctx.restore();
  for(let i=0;i<2;i++){
   ctx.strokeStyle=i?'#f19ac5':'#fdd6ec';ctx.globalAlpha=ring*(i?.19:.42);ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(cx,cy,S*(.055+r*(1.47-i*.17)),S*(.018+r*(.32-i*.04)),0,0,TAU);ctx.stroke();
  }ctx.globalAlpha=1;
 }
 const diffuse=ease(4.5,5.6,phase)*(1-ease(6.1,7.8,phase));
 if(diffuse>0)aura(X,F*.93,S*.77,diffuse*.25);
 const crown=ease(10.7,11.24,phase)*(1-ease(11.32,12.6,phase));
 if(crown>.005){
  const c=project(0,3.10,0);aura(c[0],c[1],S*.30,crown*.63);star(c[0],c[1],S*.052,crown*.75);
 }
 for(const p of waves){
  const age=cl((t-p.at)/2.35,0,1),strength=(1-age)**2;
  const rad=S*(.05+.78*age),x=p.u*W,y=p.v*H;
  ctx.globalAlpha=strength*.35;ctx.lineWidth=1.2;ctx.strokeStyle='#efacd2';ctx.beginPath();ctx.ellipse(x,y,rad,rad*.45,p.spin*.18,0,TAU);ctx.stroke();
  for(let i=0;i<34;i++){const a=i*2.39996+p.spin,rr=rad*(.45+(i%11)*.055);const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.57+age**2*S*.13;
   if(i%6===0)star(px,py,1+(i%5)*strength,strength*.88);
   else{ctx.fillStyle='#ffe3f2';ctx.globalAlpha=strength*(.41+(i%9)/18);ctx.fillRect(px,py,1.3,1.3);}
  }
  ctx.globalAlpha=1;
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
const tint=document.createElement('canvas');tint.width=tint.height=64;
const tintCtx=tint.getContext('2d'),tg=tintCtx.createRadialGradient(32,32,0,32,32,32);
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
for(let i=0;i<450;i++){
 const f=rand(),a=rand()*TAU,p=rand(),r=silhouette(f)*(.70+.34*rand());
 highlights.push({x:r*Math.cos(a),z:r*Math.sin(a),y:.15+f*2.71,p,j:rand(),f});
}
const needleLight=[];
for(let i=0;i<(compact?1850:3000);i++){
 const tier=i%8, f0=tier/8.55, a=rand()*TAU, n=rand(), h=rand();
 const f=f0+.064+(rand()+rand()-1)*(.024+.05*(1-n));
 const r=silhouette(f0)*(.52+.51*rand()**.36)*(1+.072*Math.sin(a*(12+tier%4)+tier));
 needleLight.push({x:r*Math.cos(a),z:r*Math.sin(a),y:.13+f*2.73,p:n,j:h,f});
}
const ribbonDust=[];
for(let i=0;i<1250;i++){
 const f=rand(),a=f*TAU*5.05+.33+(rand()-.5)*.37;
 const r=(.044+1.034*(1-f)**.83)*(1+(rand()-.5)*.17);
 ribbonDust.push({x:r*Math.cos(a),z:r*Math.sin(a),y:.14+f*2.73+(rand()+rand()-1)*(.058+.1*(1-f)),f,p:rand(),j:rand()});
}
function finishLight(){
 if(mode==='ascii')return;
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
  ctx.globalAlpha=g*local*(.095+.125*Math.sin(h.j*81+t*1.13)**2);
  ctx.drawImage(tint,x-rr,y-rr,rr*2,rr*2);
 }
 for(const h of highlights){
  const [x,y,z]=project(h.x,h.y,h.z), f=.5+.5*Math.sin(t*(.69+h.j)*2.0+h.p*219.37);
  if(f<.22)continue;
  const r=sz*(2+h.p**2*6.5), a=lit*(.10+.84*f**3)*(.60+.34*cl(z+.3,0,1));
  ctx.globalAlpha=a;
  ctx.drawImage(tint,x-r,y-r,r*2,r*2);
  if(h.j>.965&&f>.81)star(x,y,r*.78,a*.61);
 }
 for(const h of needleLight){
  const g=ease(5.46+h.f*1.37,6.74+h.f*1.50,phase);
  if(g<.002)continue;
  const [x,y,z]=project(h.x,h.y,h.z), tw=.5+.5*Math.sin(t*(1.21+h.j*1.6)+h.p*191.7);
  const front=cl(.73+z*.29,.45,1);
  ctx.globalAlpha=g*front*(.20+.70*tw*tw);
  const d=sz*(.50+h.p**2*.82);
  ctx.fillStyle=h.j>.35?'#fff3fa':'#eaaecc';ctx.fillRect(x,y,d,d);
  if(h.p>.47){
   const r=sz*(1.5+(h.p-.47)*7.8);
   ctx.globalAlpha*=.81;ctx.drawImage(tint,x-r,y-r,r*2,r*2);
  }
 }
 for(let i=0;i<325;i++){
  const f=i/325, trace=ease(8.15+f*2.72,8.54+f*2.72,phase);if(trace<.003)continue;
  const a=f*TAU*5.05+.33,r=.044+1.034*(1-f)**.83;
  const [x,y,z]=project(Math.cos(a)*r,.14+f*2.73,Math.sin(a)*r);
  const b=.5+.5*Math.sin(t*2.7-f*33.0),rr=sz*(3.2+7.6*(1-f))*(.66+.34*b);
  ctx.globalAlpha=trace*(.16+.39*b)*cl(.70+z*.50,.18,1);ctx.drawImage(tint,x-rr,y-rr,rr*2,rr*2);
 }
 for(const h of ribbonDust){
  const trace=ease(8.02+h.f*2.72,8.47+h.f*2.72,phase);
  if(trace<.003)continue;
  const [x,y,z]=project(h.x,h.y,h.z), f=.5+.5*Math.sin(t*3.4-h.f*28+h.p*7.4);
  const r=sz*(1.3+h.p**1.5*(4.9+2.5*(1-h.f))), alpha=trace*(.235+.66*f)*(.67+.33*cl(z+.38,0,1));
  ctx.globalAlpha=alpha;
  ctx.drawImage(tint,x-r,y-r,r*2,r*2);
  if(h.j>.58){ctx.globalAlpha=alpha*.87;ctx.fillStyle=h.j>.89?'#fff5ff':'#f4b1d9';const d=cl(sz*(.74+h.p*.52),.66,1.32);ctx.fillRect(x,y,d,d);}
 }
 const land=lit*(.66+.14*Math.sin(t*1.7));
 ctx.globalAlpha=1;ctx.save();ctx.translate(X,F+2);ctx.scale(1,.22);
 aura(0,0,S*.55,land*.48,'255,153,222');ctx.restore();
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
let lastReplay, lastGreeting, lastCode=-1;
function ui(){
 const intro=phase<stop, show=phase>=12.12;
 if(intro!==lastReplay){by('replay').textContent=intro?'跳过开场':'重播开场';lastReplay=intro;}
 if(show!==lastGreeting){by('greeting').classList.toggle('visible',show);by('greeting').setAttribute('aria-hidden',String(!show));lastGreeting=show;}
 const idx=script.findLastIndex(([a])=>phase>=a);
 if(idx!==lastCode){codeEls.forEach((el,i)=>el.classList.toggle('on',i<=idx));lastCode=idx;}
 const open=ease(.55,1.01,phase)*(1-ease(2.62,3.58,phase));
 by('lid').style.transform='translateY('+(-22*open)+'px) rotate('+(-9*open)+'deg)';
}
function draw(){
 const ascii=mode==='ascii';
 art.style.visibility=(ascii||!gpu)?'hidden':'visible';
 if(!ascii&&gpu)pDraw();
 ctx.clearRect(0,0,W,H);
 if(ascii||!gpu)asciiDraw(ascii);
 finishLight();atmosphere();ui();
}
function wake(){dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
function tick(now){
 frame=0;const dt=last?Math.min(55,now-last):16;last=now;
 if(!paused){t+=dt*.001;phase=Math.min(stop,phase+dt*.001);}
 yaw=mix(yaw,aim,paused?.95:held?.50:.115);
 while(waves.length&&t-waves[0].at>2.35)waves.shift();
 if(!paused||dirty||Math.abs(yaw-aim)>.001){dirty=false;draw();}
 if(!paused||Math.abs(yaw-aim)>.001)frame=requestAnimationFrame(tick);
}
function save(){try{sessionStorage.setItem(key,JSON.stringify({mode,yaw:aim+t*.107,paused,seen:true}));}catch{}}
function modeButton(m){mode=m;by('particles').setAttribute('aria-pressed',String(m==='normal'));by('ascii').setAttribute('aria-pressed',String(m==='ascii'));save();wake();}
function pauseUI(){
 const b=by('pause');b.setAttribute('aria-label',paused?'播放动效':'暂停动效');b.title=paused?'播放动效':'暂停动效';
 by('pauseIcon').setAttribute('d',paused?'m9 6 9 6-9 6Z':'M9 6v12m6-12v12');
}
by('particles').onclick=()=>modeButton('normal');by('ascii').onclick=()=>modeButton('ascii');
by('pause').onclick=()=>{paused=!paused;pauseUI();save();wake();};
by('replay').onclick=()=>{if(phase<stop){phase=stop;}else if(reduce.matches){by('status').textContent='系统已启用减少动态效果。';return;}else{phase=0;if(paused){paused=false;pauseUI();} }wake();};
by('letter').onclick=()=>by('note').showModal();
by('note').onclick=e=>{if(e.target!==by('note'))return;const r=by('note').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)by('note').close();};
ink.onpointerdown=e=>{if(e.button!==0||held)return;ink.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX,y:e.clientY,a:aim,drag:false};};
ink.onpointermove=e=>{if(!held||held.id!==e.pointerId)return;
 const dx=e.clientX-held.x;if(Math.abs(dx)>5||Math.abs(e.clientY-held.y)>8)held.drag=true;
 if(held.drag){aim=held.a+dx*.0097;wake();}};
function release(e,use){
 if(!held||held.id!==e.pointerId)return;
 if(held.drag)save();
 else if(use&&!paused){const r=ink.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(Math.abs(x-X)<S*1.5 && y>F-S*3.5 && y<F+S*.38){if(waves.length>=6)waves.shift();waves.push({u:x/W,v:y/H,spin:t*1.9,at:t});wake();}
 }
 held=null;
}
ink.onpointerup=e=>release(e,true);ink.onpointercancel=e=>release(e,false);ink.onlostpointercapture=e=>release(e,false);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else wake();});
reduce.addEventListener('change',e=>{if(e.matches){paused=true;phase=stop;pauseUI();save();wake();}});
modeButton(mode);pauseUI();new ResizeObserver(measure).observe(ink);measure();
})();
