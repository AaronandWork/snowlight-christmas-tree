(() => {
'use strict';
const by = id => document.getElementById(id);
const canvas = by('sky'), ctx = canvas.getContext('2d', {alpha:false});
if (!ctx) return;
const TAU = Math.PI*2, mix=(a,b,n)=>a+(b-a)*n, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ramp=(a,b,n)=>{const q=clamp((n-a)/(b-a),0,1);return q*q*(3-2*q);};
const INTRO_LEN=4.65, stateKey='snowlight:view:v3';
function readView(){try{return JSON.parse(sessionStorage.getItem(stateKey))||{};}catch{return {};}}
let saved=readView();
const remember=()=>{try{sessionStorage.setItem(stateKey,JSON.stringify({mode,angle:aim+(paused?0:t*.226),paused,introSeen:true}));}catch{}};

let seed=128212; const rng=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const palette=['80e6ce','46ba9d','2d8985','b6f3d4','ffe2a1','ffc777','e87991','bfcfff','fff3d7','408dcd','f29ec1','c2ffe5','163c59'];
const glyph=' .:+*ox%#@';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,D,S,cx,cy,floor,cols,rows,gx,gy,grid,griz,back,sprites;
let paused=reduced.matches||saved.paused===true, mode=saved.mode==='ascii'?'ascii':'particles', alpha=mode==='ascii'?1:0;
let yaw=Number.isFinite(saved.angle)?saved.angle:.42, aim=yaw, held=null, t=0, last=0, frame=0, dirty=true;
let intro=paused||saved.introSeen?INTRO_LEN:0, lastIntroUI=null;
const pulses=[];

const tree=[], starfield=[], flakes=[], rings=[], filaments=[];
function point(rad,y,a,color,size,kind=0){
  tree.push({x:rad*Math.cos(a),z:rad*Math.sin(a),y,color,size,kind,p:rng()*TAU,lum:rng(),dx:(rng()-.5)*.8,dy:(rng()-.5)*.9});
}
for(let i=0;i<760;i++){
 const q=rng();
 starfield.push({x:rng(),y:rng(),p:rng()*TAU,r:.28+rng()**4*1.42,a:.10+q*.66,c:q>.92?'#ffcf98':q>.55?'#b7dff4':'#7899b7'});
}
for(let i=0;i<120;i++) flakes.push({x:rng(),y:rng(),k:rng(),p:rng()*TAU,s:rng()});
for(let i=0;i<330;i++) rings.push({r:rng()**.75,p:rng()*TAU,b:rng()});
const tierTips=[0,.106,.228,.354,.484,.61,.737,.861];
const tierSizes=[.106,.157,.212,.264,.313,.362,.413,.465];
function radius(y){
 let r=.008;
 for(let i=0;i<tierTips.length;i++){
  const p=(y-tierTips[i])/(i===7?.168:.227-i*.006);
  if(p>0&&p<1) r=Math.max(r,tierSizes[i]*(p<.9?Math.pow(p/.9,.86):1-.96*((p-.9)/.1)**1.25));
 }
 return r;
}
for(let i=0;i<8;i++){
 const n=11+i*2, top=tierTips[i], w=tierSizes[i], roll=i*2.39996;
 const span=i===7?.168:.227-i*.006;
 for(let k=0;k<n;k++){
  const a=roll+k*TAU/n+(rng()-.5)*.17,bend=(rng()-.5)*.24, reach=w*(.79+rng()*.22);
  for(let k2=0;k2<23+i*3;k2++){
   const q=rng()**.66, edge=q*q, width=(1-q)*.29+.026;
   const az=a+bend*q+(rng()-.5)*width, r=reach*q*(.84+.22*rng());
   const y=top+span*(.16+.69*q+.12*edge)+(rng()-.5)*span*(.23-.14*q);
   const c=rng(),color=c>.981?11:c>.86?3:c>.62?0:c>.34?1:c>.12?2:12;
   point(r,y,az,color,.55+rng()**2.8*1.34);
  }
  if(i>0&&k%3!==0){
   point(reach*.95,top+span*(.84+rng()*.1),a+bend,rng()>.66?8:rng()>.5?6:7,1.5+rng()*1.9,2);
  }
 }
}
for(let i=0;i<950;i++){
 const y=.06+rng()*.933, a=rng()*TAU, r=radius(y)*.62*rng();
 point(r,y,a,rng()>.68?9:12,.5+rng()*.85);
}
const wireA=(q,j)=>q*TAU*(4.55+j*.28)+j*2.40+.14*Math.sin(q*TAU*2.5+j);
const wireR=(q,j)=>(.044+.426*Math.pow(q,.88))*(j===0?1:.86);
const wireY=(q,j)=>.12+q*.865+.017*Math.sin(wireA(q,j)*.96+j);
for(let j=0;j<2;j++){
 const n=j===0?530:360;
 for(let i=0;i<n;i++){
   const q=i/(n-1), a=wireA(q,j), r=wireR(q,j), y=wireY(q,j);
   filaments.push({q,a,r,y,j});
   if(i%2===0)point(r+rng()*.010,y+rng()*.012-.006,a+(rng()-.5)*.033,j===0?(rng()>.54?4:5):(rng()>.61?7:0),.58+rng()**2*1.12,1);
 }
}
for(let i=0;i<205;i++){
 const y=.972+rng()*.136;point(.036*Math.sqrt(rng()),y,rng()*TAU,rng()>.77?5:2,.48+rng()*.52,3);
}
const shards=[];
for(let i=0;i<188;i++){
 const az=rng()*TAU, elev=(rng()-.48)*1.86;
 shards.push({a:az,e:elev,q:.22+rng()*.73,c:[4,5,6,7,8,11][Math.floor(rng()*6)],s:.44+rng()**2*1.34,p:rng()*TAU});
}
const mist=Array.from({length:46},()=>({p:rng()*TAU,a:rng()*TAU,d:rng(),h:rng(),s:rng()}));
function sprite(hex){
 const im=document.createElement('canvas'); im.width=im.height=64;
 const c=im.getContext('2d'), g=c.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#fff9e8');g.addColorStop(.11,'#'+hex+'f4');g.addColorStop(.27,'#'+hex+'88');g.addColorStop(.49,'#'+hex+'20');g.addColorStop(1,'#'+hex+'00');
 c.fillStyle=g;c.fillRect(0,0,64,64);return im;
}
sprites=palette.map(sprite);
function glow(x,y,rx,ry,stops){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1); for(const [c,h] of stops)g.addColorStop(c,h);
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function makeBackground(){
 back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;
 const b=back.getContext('2d');b.scale(D,D);
 const g=b.createLinearGradient(0,0,0,H);
 for(const [x,c] of [[0,'#070d19'],[.43,'#111a2e'],[.76,'#182239'],[1,'#080e19']])g.addColorStop(x,c);
 b.fillStyle=g;b.fillRect(0,0,W,H);
 function haze(x,y,rx,ry,inner){
  b.save();b.translate(x,y);b.scale(rx,ry);
  const h=b.createRadialGradient(0,0,0,0,0,1);
  h.addColorStop(0,inner);h.addColorStop(.48,inner.slice(0,7)+'20');h.addColorStop(1,inner.slice(0,7)+'00');
  b.fillStyle=h;b.fillRect(-1,-1,2,2);b.restore();
 }
 haze(cx,cy+S*.51,Math.max(S*1.31,W*.45),S*.80,'#39558530');
 haze(cx-S*.77,cy+S*.48,S*1.5,S*.54,'#28506929');
 haze(cx+S*.52,cy+S*.68,S*1.04,S*.47,'#683e6c24');
 haze(cx,floor+.035*S,S*.83,S*.15,'#577e9164');
 const step=Math.max(12,Math.round(W/95));
 for(let j=0;j<3;j++){
   b.beginPath();b.moveTo(0,H);
   for(let x=0;x<=W+step;x+=step){
      let u=x/W;let y=floor+.047*S+j*.05*S;
      y+=S*(.045*Math.cos(u*7+j)+.022*Math.sin(u*11-j*.7)+.014*Math.sin(u*18+j));
      b.lineTo(x,y);
   }
   b.lineTo(W,H);b.closePath();b.fillStyle=['#16223888','#101929a5','#090f1ca0'][j];b.fill();
 }
 const vg=b.createRadialGradient(cx,H*.43,W*.12,cx,H*.42,Math.hypot(W*.58,H*.68));
 vg.addColorStop(0,'#02050b00');vg.addColorStop(1,'#02050bba');b.fillStyle=vg;b.fillRect(0,0,W,H);
}
function size(){
 const box=canvas.getBoundingClientRect();
 W=Math.max(1,box.width);H=Math.max(1,box.height);D=Math.min(devicePixelRatio||1, 3.25,Math.sqrt(6850000/(W*H)));
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 ctx.setTransform(D,0,0,D,0,0);ctx.imageSmoothingQuality='low';cx=W/2;
 const wideShort=W>=670&&H<=500;
 const main=canvas.getBoundingClientRect(), subtitle=document.querySelector('.subtitle').getBoundingClientRect();
 const top=wideShort?H*.16:Math.max(subtitle.bottom-main.top+(W<=600?34:38),H*.23);
 const bottom=wideShort?H*.81:H- Math.max(W<600?140:132,H*.178);
 S=clamp(Math.min((bottom-top)/1.12,W*(wideShort?.35:.94)),120,570);
 cy=wideShort?top:top+Math.max(0,(bottom-top-S*1.12)*.44);floor=cy+S*1.095;
 gx=W<600?6:8;gy=W<600?8:10;cols=Math.ceil(W/gx);rows=Math.ceil(H/gy);
 grid=new Int32Array(cols*rows);griz=new Float32Array(cols*rows);
 makeBackground();wake();
}
function aurora(time){
 ctx.globalCompositeOperation='screen';
 for(let j=0;j<19;j++){
  ctx.beginPath();
  for(let x=-8;x<W+15;x+=12){
   const u=x/W, ripple=.007*j*Math.sin(u*11+time*.10)+.011*Math.cos(u*21+j*.21-time*.21);
   const y=cy+S*(.31+j*.013+.14*Math.sin(5.7*u+j*.008+time*.06)-.17*Math.sin(3.4*u+time*.04)+ripple);
   if(x===-8)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  const g=ctx.createLinearGradient(0,0,W,0);
  g.addColorStop(0,'#396b9500');g.addColorStop(.23,'#40d7a909');g.addColorStop(.5,'#4a86ea05');g.addColorStop(.77,'#aa74e80e');g.addColorStop(1,'#8974dd00');
  ctx.strokeStyle=g;ctx.lineWidth=S*.032;ctx.globalAlpha=(.35+.55*Math.sin(Math.PI*j/18))*.77;ctx.stroke();
 }
 ctx.globalAlpha=1;
 ctx.globalCompositeOperation='source-over';
}
function cross(x,y,r,hex,opacity){
 ctx.globalAlpha=opacity;ctx.fillStyle=hex;ctx.beginPath();
 ctx.moveTo(x-r,y);ctx.lineTo(x-r*.14,y-r*.16);ctx.lineTo(x,y-r);
 ctx.lineTo(x+r*.14,y-r*.16);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.14,y+r*.16);
 ctx.lineTo(x,y+r);ctx.lineTo(x-r*.14,y+r*.16);ctx.closePath();ctx.fill();
}
function star(x,y,time,a,impact){
 const r=clamp(S*.041,12,23), light=.83+.16*Math.sin(time*2);
 ctx.globalAlpha=a*light;
 glow(x,y,r*3.5,r*3.5,[[0,'#ffba6d55'],[.20,'#f5a75d21'],[.55,'#d7834d08'],[1,'#f5a75d00']]);
 ctx.drawImage(sprites[4],x-r*1.9,y-r*1.9,r*3.8,r*3.8);
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();
 for(let i=0;i<16;i++){
   const az=i*TAU/16-Math.PI/2;
   const rad=i%2?r*.21:i%4===0?r:r*.47;
   if(i===0)ctx.moveTo(Math.cos(az)*rad,Math.sin(az)*rad);
   else ctx.lineTo(Math.cos(az)*rad,Math.sin(az)*rad);
 }
 ctx.closePath();ctx.fillStyle='#ffe1ab';ctx.fill();ctx.strokeStyle='#fff3d59c';ctx.lineWidth=.63;ctx.stroke();ctx.restore();
 cross(x,y,r*.55,'#fff6d9',a);
 if(impact>0)cross(x,y,r*(.8+.65*impact),'#fff8de',impact*a*.6);
 ctx.globalAlpha=1;
}
function wirePoint(q,j,sn,cs,time,scatter){
 const az=wireA(q,j), r=wireR(q,j), v=wireY(q,j), x0=r*Math.cos(az), z0=r*Math.sin(az), z=x0*sn+z0*cs, x=x0*cs-z0*sn,p=1+z*.44;
 return {x:cx+S*x*p*(1+.4*scatter),y:cy+S*(v-z*.145)*p,z};
}
function ribbon(time,sn,cs,a,scatter,front,reveal){
 if(a<.012)return;
 const move=time*.113;
 ctx.globalCompositeOperation='screen';
 for(let k=1;k<filaments.length;k++){
  const p=filaments[k],prev=filaments[k-1];if(p.j!==prev.j)continue;
  const v=wirePoint(p.q,p.j,sn,cs,time,scatter);
  if((v.z>=0)!==front||p.q<1-reveal)continue;
  const w=wirePoint(prev.q,p.j,sn,cs,time,scatter);
  const t0=(p.q+move+p.j*.32)%1, chase=Math.exp(-((t0-.58)**2)/.0028)+.35*Math.exp(-((t0-.11)**2)/.0019);
  ctx.beginPath();ctx.moveTo(w.x,w.y);ctx.lineTo(v.x,v.y);
  ctx.strokeStyle=p.j===0?'#ffc16e':'#79dcf4';
  ctx.lineWidth=(p.j===0?1.15:.78)*(front?1:.70);ctx.globalAlpha=a*(front?.27:.10)*(1+1.35*chase);ctx.stroke();
  if(front&&chase>.13&&k%3===0){
    const rr=(2+chase*3.7)*clamp(S/460,.67,1.3);
    ctx.globalAlpha=a*chase*.77;ctx.drawImage(sprites[p.j===0?4:7],v.x-rr,v.y-rr,rr*2,rr*2);
  }
 }
 for(let i=0;i<3&&front&&reveal>.995;i++){
  const j=i%2, q=1-((move*(1+i*.11)+i*.339)%1);
  const v=wirePoint(q,j,sn,cs,time,scatter), r=clamp(S*.033,7,17);
  if(v.z<-.055)continue;
  for(let tail=8;tail>=0;tail--){
   const u=wirePoint(clamp(q+tail*.006,0,1),j,sn,cs,time,scatter), rr=r*(1-tail*.075);
   ctx.globalAlpha=a*(.76-tail*.077);ctx.drawImage(sprites[j?7:4],u.x-rr,u.y-rr,rr*2,rr*2);
  }
  cross(v.x,v.y,r*.62,'#fff2c9',a*.82);
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function opening(phase,gather,flare){
 ctx.globalCompositeOperation='screen';
 const fall=ramp(0,1.17,phase), bright=ramp(.02,.19,phase)*(1-ramp(.91,1.39,phase));
 const drop=(v)=>[cx+S*(.73-.73*v),cy+S*(-.12+1.21*v*v)];
 if(bright>.005){
  for(let i=16;i>=0;i--){
   const f=clamp(fall-i*.019,0,1),[x,y]=drop(f),r=(12-i*.48)*clamp(S/400,.68,1.4);
   ctx.globalAlpha=bright*(.83-i*.041);
   ctx.drawImage(sprites[i%3?4:7],x-r,y-r,r*2,r*2);
  }
  const [x,y]=drop(fall);cross(x,y,Math.max(7,S*.025),'#fff4d5',bright);
 }
 const ground=ramp(.84,1.15,phase)*(1-ramp(1.5,2.62,phase));
 if(ground>.001){
  const u=ramp(.86,2.55,phase);
  ctx.globalAlpha=ground*.76;ctx.strokeStyle='#b1eaff';ctx.lineWidth=1.05;
  ctx.beginPath();ctx.ellipse(cx,floor+4,S*(.10+u*.54),S*(.02+u*.08),0,0,TAU);ctx.stroke();
  glow(cx,floor,S*.39,S*.12,[[0,'#8bddff53'],[.5,'#87aeff22'],[1,'#4788cc00']]);
 }
 if(flare>.001){
  ctx.globalAlpha=flare*.65;ctx.strokeStyle='#ffe4b1';ctx.lineWidth=.9;
  const r=S*(.10+ramp(3.5,4.64,phase)*.41);
  ctx.beginPath();ctx.arc(cx,cy-S*.025,r,0,TAU);ctx.stroke();
  for(let i=0;i<20;i++){
   const ang=i*2.399963;
   cross(cx+Math.cos(ang)*r*(.55+i%5*.105),cy-S*.025+Math.sin(ang)*r*.66,1.1+i%3,'#ffe4b1',flare*.71);
  }
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
function draw(){

 const a=alpha, time=t, short=S*.095;
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.drawImage(back,0,0,W,H); aurora(time);
 for(const p of starfield){
  ctx.globalAlpha=p.a*(.74+.25*Math.sin(time*.75+p.p));
  ctx.fillStyle=p.c;const x=p.x*W,y=p.y*H;
  ctx.fillRect(x,y,p.r,p.r);
 }
 for(const p of flakes){
  const y=(((p.y+time*(.013+p.k*.03))%1)*H),x=p.x*W+Math.sin(time*.61+p.p+y*.013)*(5+p.k*19);
  ctx.globalAlpha=.12+p.k*.38;ctx.fillStyle=p.s>.78?'#ffe2b7':'#c9e6f6';const r=.55+p.k*p.k*2;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;
 glow(cx,floor+short*.20,S*.61,S*.16,[[0,'#7edad92a'],[.30,'#6090ac25'],[.68,'#53789c19'],[1,'#334d7a00']]);
 ctx.strokeStyle='#b4d9e921';ctx.lineWidth=.8;
 for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,floor+7,S*(.35+i*.095),S*(.042+i*.018),0,0,TAU);ctx.stroke();}
 for(const p of rings){
  const ang=p.p+time*.05, x=cx+Math.cos(ang)*p.r*S*.57, y=floor+Math.sin(ang)*p.r*S*.108+11;
  ctx.globalAlpha=(.16+p.b*.53)*(1-p.r*.45);ctx.fillStyle=p.b>.8?'#ffe4bd':'#a0d3df';
  ctx.fillRect(x,y,.45+p.b*1.15,.52+p.b*.65);
 }
 const angle=yaw+(paused?0:time*.226), sn=Math.sin(angle),cs=Math.cos(angle);
 const motion=intro<INTRO_LEN, phase=intro;
 const gather=ramp(.68,2.77,phase), ribbons=ramp(1.95,3.95,phase), starOn=ramp(3.48,4.04,phase);
 const flare=ramp(3.50,3.93,phase)*(1-ramp(3.97,4.65,phase));
 for(let j=pulses.length-1;j>=0;j--) if(t-pulses[j].at>=2.62)pulses.splice(j,1);
 const scatter=0;
 if(motion) opening(phase,gather,flare);

 ctx.globalCompositeOperation='screen';
 for(const m of mist){
  const az=m.a+time*(.16+m.d*.18),rr=S*(.27+m.d*.34),x=cx+rr*Math.cos(az),y=floor+rr*Math.sin(az)*.19-S*m.h*.11;
  const d=2+m.s*9,k=.40+.28*Math.sin(m.p+time*1.1);
  ctx.globalAlpha=k*.45;ctx.drawImage(sprites[m.h>.87?4:7],x-d,y-d,d*2,d*2);
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ribbon(time,sn,cs,1-a,scatter,false,ribbons);
 if(a>.002){grid.fill(-1);griz.fill(-9);}
 const k=clamp(S/410,.68,1.45);
 for(let i=0;i<tree.length;i++){
  const p=tree[i], z=p.x*sn+p.z*cs, x0=p.x*cs-p.z*sn, pv=1+z*.44, breath=Math.sin(time*1.8+p.p);
  let x=cx+x0*S*pv, y=cy+(p.y-z*.145)*S*pv;
  const drift=motion?1-ramp(.62+(1-clamp(p.y,0,1))*.98,1.78+(1-clamp(p.y,0,1))*1.04,phase):0;
  if(drift){
   const az=p.p+drift*2.38;
   x=mix(x,cx+Math.cos(az)*S*(.18+.74*p.lum),drift*.91);
   y=mix(y,floor+Math.sin(az)*S*(.11+.26*p.lum),drift*.86);
  }
  let excited=0;
  for(const pulse of pulses){
   const age=t-pulse.at, u=age/2.62, dx=x-pulse.x, dy=y-pulse.y;
   const d=Math.hypot(dx,dy)/S, r=.02+u*.84;
   const e=Math.max(0,1-Math.abs(d-r)/.105)*(1-u)**2;
   excited+=e;const step=Math.min(1,e)*.025*S/(d*S+5);
   x+=dx*step;y+=dy*step*.73;
  }
  const appear=motion?(.12+.88*(1-drift))*ramp(.33,.97,phase):1;
  const front=clamp(.72+z*1.48,.23,1.08);
  if(a<.998){
   ctx.globalAlpha=clamp((front*.94+breath*.12)*(p.kind===1?1.15:p.kind===3?.63:1.09),.08,1)*(1-a)*appear;
   let px=p.size*k*(.90+z*.55);
   if(p.kind===2||p.kind===1&&p.lum>.83||p.lum>.976){
    const r=px*(p.kind===2?2.75:2.05)*(1+Math.min(.5,excited*.34));
    const opacity=ctx.globalAlpha;
    ctx.globalAlpha=opacity*.64;ctx.drawImage(sprites[p.color],x-r,y-r,r*2,r*2);
    ctx.globalAlpha=opacity;ctx.fillStyle=p.kind===2?'#fff5dd':'#'+palette[p.color];ctx.beginPath();ctx.arc(x,y,Math.max(.39,px*.43),0,TAU);ctx.fill();
    if(p.kind===2&&p.lum>.69&&breath>.15)cross(x,y,px*2,'#fff2c6',(1-a)*front*(breath+.2)*appear);
   }else{
    ctx.fillStyle='#'+palette[p.color];ctx.fillRect(Math.round((x-px*.5)*D)/D,Math.round((y-px*.5)*D)/D,Math.max(1,Math.round(px*D))/D,Math.max(1,Math.round(px*D))/D);
   }
  }
  if(a>.002&&appear>.22&&x>0&&x<W&&y>0&&y<H){
   const j=Math.floor(x/gx)+Math.floor(y/gy)*cols, depth=z+(p.kind===2?.42:p.kind===1?.08:0);
   if(depth>griz[j]){griz[j]=depth;grid[j]=i;}
  }
 }
 ribbon(time,sn,cs,1-a,scatter,true,ribbons);
 if(a>.002){
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=(gy-1)+'px ui-monospace, SFMono-Regular, monospace';
  for(let j=0;j<grid.length;j++){
   if(grid[j]===-1)continue;
   const p=tree[grid[j]], z=griz[j], f=.68+z*1.2+.10*Math.sin(time*1.9+p.p);
   ctx.globalAlpha=a*clamp(f,.24,1)*(motion?gather:1);ctx.fillStyle='#'+palette[p.color];
   const char=p.kind===1?'+':p.kind===2?'@':glyph[clamp(Math.floor(2+f*4+p.lum*2),1,9)];
   ctx.fillText(char,(j%cols+.5)*gx,(Math.floor(j/cols)+.5)*gy);
  }
 }
 if(starOn>.001)star(cx,cy-S*.025,time,(1-a)*starOn,flare);
 if(a>.002){
  ctx.font='bold '+(gy+3)+'px ui-monospace, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=a*starOn;ctx.fillStyle='#ffe2a1';
  const y=cy-S*.018;ctx.fillText('+',cx,y-gy);ctx.fillText('— ◆ —',cx,y);ctx.fillText('+',cx,y+gy);
 }
 for(const pulse of pulses){
  const u=clamp((t-pulse.at)/2.62,0,1), rise=u**.69, fade=(1-u)**2;
  const r=(.028+rise*.48)*S;
  ctx.globalCompositeOperation='screen';
  for(let pass=0;pass<2;pass++){
   const rr=r*(pass?.72:1);
   ctx.beginPath();ctx.ellipse(pulse.x,pulse.y+u*S*.095,rr,rr*(pass?.39:.53),pass?.27:-.32,0,TAU);
   ctx.strokeStyle=pass?'#8be4ff':'#ffce8a';ctx.globalAlpha=fade*(pass?.42:.68);ctx.lineWidth=pass?.8:1.25;ctx.stroke();
  }
  for(let i=0;i<67;i++){
   const p=shards[i], a0=p.a+u*.51+pulse.spin,d=rise*p.q*S*.52,x=pulse.x+Math.cos(a0)*d;
   const y=pulse.y+Math.sin(a0)*d*.52+p.e*d*.46+u*u*S*.30;
   const rr=p.s*k*(1.95+fade*2.1), opacity=fade*(.45+.46*Math.abs(Math.sin(p.p+time*3.1)));
   ctx.globalAlpha=opacity*.79;ctx.drawImage(sprites[p.c],x-rr,y-rr,rr*2,rr*2);
   ctx.globalAlpha=opacity;ctx.fillStyle='#'+palette[p.c];ctx.fillRect(x,y,k*.89,k*.89);
  }
  ctx.globalCompositeOperation='source-over';
 }
 ctx.globalAlpha=1;
}
function introUI(){
 const active=intro<INTRO_LEN;
 if(lastIntroUI===active)return;
 lastIntroUI=active;
 const b=by('replay');
 b.setAttribute('aria-label',active?'跳过开场':'重播开场');
 b.title=active?'跳过开场':'重播开场';
 by('introHead').setAttribute('d',active?'m5 6 8 6-8 6Zm11 0v12':'M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6');
}
function tick(now){
 frame=0;const dt=last?Math.min(55,now-last):16;last=now;
 if(!paused){t+=dt*.001;intro=Math.min(INTRO_LEN,intro+dt*.001);}
 const goal=mode==='ascii'?1:0, f=paused?1:Math.min(1,dt*.012);
 const transition=Math.abs(goal-alpha)>.002||Math.abs(aim-yaw)>.001;
 alpha=mix(alpha,goal,f);yaw=mix(yaw,aim,held?.42:Math.max(f,.14));
 if(dirty||!paused||transition){dirty=false;draw();}
 introUI();
 if(!paused||Math.abs(aim-yaw)>.001||Math.abs(goal-alpha)>.002)wake(false);
}
function wake(mark=true){if(mark)dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
function setMode(next,notify=true){
 mode=next;by('particles').setAttribute('aria-pressed',String(next==='particles'));
 by('ascii').setAttribute('aria-pressed',String(next==='ascii'));
 if(notify){by('status').textContent=next==='ascii'?'已切换至 ASCII 字符树':'已切换至光点粒子树';remember();}
 wake();
}
function pauseUI(){
 const b=by('pause'),label=paused?'播放动效':'暂停动效';
 b.setAttribute('aria-label',label);b.title=label;
 by('pauseIcon').setAttribute('d',paused?'m9 6 9 6-9 6Z':'M9 6v12m6-12v12');
}
by('particles').onclick=()=>setMode('particles');by('ascii').onclick=()=>setMode('ascii');
by('pause').onclick=()=>{ if(!paused){yaw+=t*.226;aim+=t*.226;}else{yaw-=t*.226;aim-=t*.226;} paused=!paused;pauseUI();remember();wake(); };
by('replay').onclick=()=>{
 if(intro<INTRO_LEN)intro=INTRO_LEN;
 else if(paused){by('status').textContent='先恢复动效，再重播开场。';return;}
 else intro=0;
 introUI();wake();
};
by('letter').onclick=()=>by('note').showModal();
by('note').addEventListener('click', e=>{ if(e.target===by('note')){
 const r=by('note').getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)by('note').close();
}});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||held)return;
 canvas.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX,y:e.clientY,angle:aim,drag:false};
});
canvas.addEventListener('pointermove',e=>{
 if(!held||held.id!==e.pointerId)return;
 const dx=e.clientX-held.x;
 if(Math.abs(dx)>5||Math.abs(e.clientY-held.y)>7)held.drag=true;
 if(held.drag){aim=held.angle+dx*.0105;wake();}
});
function ignite(x,y){
 if(paused){by('status').textContent='动效已暂停。';return;}
 if(pulses.length>=7)pulses.shift();
 pulses.push({x,y,at:t,spin:pulses.length*.78+t*.72});
 by('status').textContent='已释放星尘；当前视角和显示模式保持不变。';
 wake();
}
by('spark').onclick=()=>ignite(cx,cy+S*.59);
function release(e,hitAllowed){
 if(!held||held.id!==e.pointerId)return;
 if(held.drag)remember();
 else if(hitAllowed){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(Math.abs(x-cx)<S*.58&&y>cy-S*.11&&y<floor+S*.11)ignite(x,y);
 }
 held=null;
}
canvas.addEventListener('pointerup',e=>release(e,true));
canvas.addEventListener('pointercancel',e=>release(e,false));
canvas.addEventListener('lostpointercapture',e=>release(e,false));
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else wake();});
new ResizeObserver(size).observe(canvas);setMode(mode,false);pauseUI();introUI();size();remember();
})();
