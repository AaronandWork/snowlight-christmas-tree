'use strict';
const enc = new TextEncoder();
function from64(s) {return Uint8Array.from(atob(s), c=>c.charCodeAt(0))}
async function derive(token, answer, salt) {
  const seed=await crypto.subtle.importKey('raw',enc.encode(token+':'+answer),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},seed,{name:'AES-GCM',length:256},false,['decrypt']);
}
const giftSalt="b1+tX2JCGIoR9RMLkHXu8A==";
async function decryptPacket(key,packet,label){
  const bytes=new Uint8Array(packet);
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc.encode(label)},key,bytes.slice(12));
}
async function unwrap(token,answer,packet){
  const key=await derive(token,answer,from64(giftSalt));
  const data=await decryptPacket(key,packet,'holiday-gift-scene-v13');
  const html=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return {html,key};
}
function photoDataUrl(bytes){
  const view=new Uint8Array(bytes);let binary='';
  for(let i=0;i<view.length;i+=8192)binary+=String.fromCharCode(...view.subarray(i,i+8192));
  return 'data:image/jpeg;base64,'+btoa(binary);
}
function giftMusic(frame) {
  let audio, clip, source, gainNode, decode, encoded, at=0, offset=0, muted=false, authorized=false;
  const firstNote=2.04, level=1.24;
  function warm(){
    if(!encoded)encoded=fetch('../audio/piano.mp3',{credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>{if(!r.ok)throw Error('music');return r.arrayBuffer()})
      .catch(()=>{encoded=null;return null});
    return encoded;
  }
  function prepare(){
    if(!audio||decode)return;
    decode=warm().then(b=>{if(!b)throw Error('music');return audio.decodeAudioData(b.slice(0));})
      .then(b=>{clip=b;play()}).catch(()=>{decode=null;state()});
  }
  const state=()=> {
    const f=frame();
    document.documentElement.dataset.giftMusic=source?'playing':'paused';
    f?.contentWindow?.postMessage({type:'gift-audio-state',muted,playing:Boolean(source)},'*');
  };
  const stop=()=>{
    if(source){
      offset=(offset+Math.max(0,audio.currentTime-at))%(clip.duration-firstNote);
      source.stop();source.disconnect();gainNode?.disconnect();source=gainNode=null;
    }
    state();
  };
  const play=()=>{
    if(!authorized||muted||document.hidden||source||!clip||audio.state!=='running'){state();return}
    const node=audio.createBufferSource(),gain=audio.createGain();
    node.buffer=clip;node.loop=true;node.loopStart=firstNote;gainNode=gain;
    node.connect(gain);gain.connect(audio.destination);
    at=audio.currentTime;
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.026);
    node.start(at,firstNote+offset);source=node;state();
  };
  // Called synchronously inside the real submit gesture, before awaiting decryption.
  function prime(){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    try{
      if(!audio){audio=new Context();audio.addEventListener('statechange',play)}
      if(authorized)prepare();audio.resume().then(play,()=>{});
    }catch{}
  }
  function enable(){
    authorized=true;
    prepare();
    play();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else play()});
  window.addEventListener('message',e=>{
    if(e.source!==frame()?.contentWindow||!authorized||e.data?.type!=='gift-audio-set')return;
    muted=Boolean(e.data.muted);if(muted)stop();else{prime();enable()}
  });
  window.addEventListener('pagehide',stop);
  return {prime,enable,warm};
}

function deadline(p,ms,label){
  let timer;
  return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label)),ms)})]).finally(()=>clearTimeout(timer));
}

const resourceBytes=Object.freeze({"photo-v13-1.bin":63258,"photo-v13-2.bin":61365,"photo-v13-3.bin":89112,"photo-v13-4.bin":71968,"photo-v13-5.bin":68895,"photo-v13-6.bin":61239,"scene-v13.bin":68840});
function verifyPartLength(name,n){if(resourceBytes[name]&&n!==resourceBytes[name])throw new Error('gift-part-size');}
async function readGiftBody(name,r,report,beat=()=>{}){
  if(name.endsWith('.json')){const v=await r.json();beat();report(name,resourceBytes[name],true);return v}
  if(!r.body||typeof r.body.getReader!=='function'){
    beat(90000);
    const v=await r.arrayBuffer();verifyPartLength(name,v.byteLength);report(name,v.byteLength,true);return v;
  }
  const reader=r.body.getReader(),chunks=[];let size=0;
  try{
    for(;;){
      const p=await reader.read();if(p.done)break;
      if(!p.value?.byteLength)continue;
      chunks.push(p.value);size+=p.value.byteLength;beat();report(name,size,false);
    }
  }finally{reader.releaseLock();}
  verifyPartLength(name,size);
  const v=new Uint8Array(size);let offset=0;
  for(const c of chunks){v.set(c,offset);offset+=c.byteLength}
  report(name,size,true);return v.buffer;
}
async function getGiftPart(name,limits=[17000,25000],fetcher=fetch,report=()=>{}){
  for(let i=0;i<limits.length;i++){
    const ctrl=new AbortController();let timer,active=true;
    const reportIfActive=(...parts)=>{if(active)report(...parts)};
    let fail;
    const idle=new Promise((_,reject)=>{fail=reject});
    const beat=(delay=limits[i])=>{
      if(!active)return;
      clearTimeout(timer);
      timer=setTimeout(()=>fail(new Error('gift-download-idle')),delay);
    };
    reportIfActive(name,0,false);beat();
    try{
      const read=(async()=>{
        const r=await fetcher('./'+name,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:i?'reload':'default'});
        if(!r.ok)throw new Error('gift-http');
        beat();return await readGiftBody(name,r,reportIfActive,beat);
      })();
      return await Promise.race([read,idle]);
    }catch(e){
      if(i===limits.length-1)throw e;
    }finally{active=false;clearTimeout(timer);ctrl.abort()}
  }
}
if(typeof document!=='undefined'){
  const form=document.querySelector('form'),input=form.querySelector('input'),btn=form.querySelector('button'),status=document.querySelector('[role=status]'),main=document.querySelector('main');
  let state=8655;
  const seeded=()=>((state=(16807*state)%2147483647)/2147483647);
  for(let j=0;j<52;j++){
    const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
    dot.style.cssText='left:'+seeded()*100+'%;top:'+seeded()*100+'%;opacity:'+(.21+seeded()*.53)+';animation-delay:-'+(seeded()*5)+'s';
    main.prepend(dot);
  }
  const token=location.hash.slice(1);
  let payload,giftFrame,giftKey,shownPercent=0;
  const photoLoads=new Map();
  const soundtrack=giftMusic(()=>giftFrame);
  const meter=document.getElementById('giftDownload'),bar=meter?.querySelector('progress'),pct=meter?.querySelector('output'),label=meter?.querySelector('label');
  function renderMeter(n,done){
    if(!meter)return;
    shownPercent=done?100:Math.max(shownPercent,Math.min(99,n));
    meter.hidden=false;bar.value=shownPercent;pct.value=shownPercent+'%';
    label.textContent=done?'圣诞树已下载':'正在下载圣诞树';
  }
  const hint='请用这个完整链接在系统浏览器里打开。';
  function update(key,label){status.dataset.stage=key;status.textContent=label;}
  const sceneName='scene-v13.bin';
  function warmGift(){
    if(payload)return payload;
    renderMeter(shownPercent,false);
    const request=getGiftPart(sceneName,undefined,undefined,(name,bytes,done)=>{
      renderMeter(Math.floor(bytes*100/resourceBytes[sceneName]),done);
    }).catch(e=>{
      if(payload===request){payload=undefined;if(meter)meter.hidden=true}
      throw e;
    });
    payload=request;return request;
  }
  window.addEventListener('message',e=>{
    const msg=e.data,from=giftFrame?.contentWindow;
    if(!giftKey||e.source!==from||msg?.type!=='gift-photo-request'||!Number.isInteger(msg.id)||msg.id<1||msg.id>6)return;
    const id=msg.id;
    if(!photoLoads.has(id)){
      const name='photo-v13-'+id+'.bin';
      const get=getGiftPart(name).then(p=>decryptPacket(giftKey,p,'holiday-gift-photo-v13-'+id)).then(photoDataUrl);
      photoLoads.set(id,get);
      get.catch(()=>{if(photoLoads.get(id)===get)photoLoads.delete(id)});
    }
    const reply=src=>{if(from===giftFrame?.contentWindow)from.postMessage({type:'gift-photo-reply',id,src},'*');};
    photoLoads.get(id).then(reply,()=>reply(null));
  });
  async function openFrame(html,alternate){
    const f=document.createElement('iframe');
    f.title='圣诞礼物';f.setAttribute('sandbox','allow-scripts allow-modals');f.setAttribute('allow','autoplay');f.referrerPolicy='no-referrer';
    let obj, onMessage, accepted=false;
    try{
      const ready=new Promise(resolve=>{
        onMessage=e=>{if(e.source===f.contentWindow&&e.data?.type==='gift-scene-ready')resolve()};
        window.addEventListener('message',onMessage);
      });
      if(alternate){
        obj=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));f.src=obj;
      }else f.srcdoc=html;
      giftFrame=f;
      document.body.append(f);
      await deadline(ready,alternate?6500:5200,'gift-scene-timeout');
      accepted=true;
      f.classList.add('ready');main.remove();f.focus();
      soundtrack.enable();
    }finally{
      window.removeEventListener('message',onMessage);
      if(!accepted){giftFrame=undefined;f.remove()}
      if(obj)URL.revokeObjectURL(obj);
    }
  }
  if(!/^[A-Za-z0-9_-]{32}$/.test(token)){
    update('link','这个链接不完整，请从收到的消息里重新打开。');btn.disabled=true;input.disabled=true;
  }else if(!globalThis.crypto?.subtle||!globalThis.DecompressionStream||!globalThis.AbortController){
    update('browser','这个浏览器打不开礼物。'+hint);btn.disabled=true;
  }else{
    warmGift().catch(()=>{});
    form.addEventListener('submit',async ev=>{
      ev.preventDefault();if(btn.disabled)return;
      soundtrack.prime();btn.disabled=true;
      update('network','正在取回礼物…');
      let networkHint=setTimeout(()=>update('network-slow','网络有点慢，下载会继续，不用重新点…'),6300);
      try {
        let data;
        try{data=await warmGift();}
        catch{payload=undefined;if(meter)meter.hidden=true;update('network-error','礼物没传过来。检查网络后可再点一次「打开礼物」。');return}
        finally{clearTimeout(networkHint);}
        if(meter)meter.hidden=true;
        update('decrypt','正在拆开礼物…');
        let html;
        try{const decoded=await deadline(unwrap(token,input.value.trim(),data),9800,'gift-decrypt-timeout');html=decoded.html;giftKey=decoded.key;}
        catch(e){
          if(e.name==='OperationError')update('answer','答案不对，再试一次。');
          else update('decrypt-error','礼物没能拆开。可以再试一次，或换个浏览器。');
          input.focus();input.select();return;
        }
        update('scene','正在点亮圣诞树…');
        try{await openFrame(html,false)}
        catch{
          update('scene-fallback','正在换一种方式打开礼物…');
          try{await openFrame(html,true)}
          catch{update('scene-error','圣诞树没能启动。'+hint);return}
        }
        input.value='';
      }finally{clearTimeout(networkHint);btn.disabled=false;}
    });
  }
}
