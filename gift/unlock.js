'use strict';
const enc = new TextEncoder();
function from64(s) {return Uint8Array.from(atob(s), c=>c.charCodeAt(0))}
async function derive(token, answer, salt) {
  const seed=await crypto.subtle.importKey('raw',enc.encode(token+':'+answer),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},seed,{name:'AES-GCM',length:256},false,['decrypt']);
}
async function patchTree(key, packet) {
  const bytes=new Uint8Array(packet);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc.encode('holiday-gift-tree-v9')},key,bytes.slice(12));
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
async function unwrap(token, answer, params, cipher, patch) {
  const key=await derive(token,answer,from64(params.salt));
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(params.iv),additionalData:enc.encode('holiday-gift-v1')},key,cipher);
  const html=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const script=await patchTree(key,patch);
  const marker='</script>\n<script>\n';
  const start=html.indexOf(marker,html.indexOf('id="gift-assets"'));
  const end=html.lastIndexOf('</script>');
  if(start<0||end<=start)throw new Error('gift structure');
  return (html.slice(0,start+marker.length)+script+html.slice(end)).replace('<html lang="zh-CN">','<html lang="zh-CN" data-hosted-gift>');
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
      prepare();audio.resume().then(play,()=>{});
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

const resourceBytes=Object.freeze({"card-0.bin":240000,"card-1.bin":240000,"card-2.bin":240000,"card-3.bin":240000,"card-4.bin":235321,"params.json":74,"tree-v9.bin":24169});
function makeGiftMeter(sizes,render){
  const keys=Object.keys(sizes),total=keys.reduce((s,k)=>s+sizes[k],0),bytes={};
  const finished=new Set();
  return (name,n,done)=>{
    if(!Object.prototype.hasOwnProperty.call(sizes,name))return;
    bytes[name]=Math.min(n,sizes[name]);
    if(done)finished.add(name);else finished.delete(name);
    const all=finished.size===keys.length;
    const count=keys.reduce((s,k)=>s+(bytes[k]||0),0);
    render(all?100:Math.min(99,Math.floor(count*100/total)),all);
  };
}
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
const downloadedGiftParts=new Map();
async function packedGift(report){
  const part=async name=>{
    if(downloadedGiftParts.has(name)){
      report(name,resourceBytes[name],true);
      return downloadedGiftParts.get(name);
    }
    const data=await getGiftPart(name,undefined,undefined,report);
    downloadedGiftParts.set(name,data);
    return data;
  };
  const params=await part('params.json');
  if(!Number.isInteger(params.count)||params.count<1||params.count>12)throw new Error('bad payload');
  const [patch,...chunks]=await Promise.all([part('tree-v9.bin'),...Array.from({length:params.count},(_,i)=>part('card-'+i+'.bin'))]);
  const length=chunks.reduce((n,b)=>n+b.byteLength,0);
  if(length<1024||length>8*1024*1024||patch.byteLength<28)throw new Error('bad payload');
  const cipher=new Uint8Array(length);
  let offset=0;
  for(const buf of chunks){cipher.set(new Uint8Array(buf),offset);offset+=buf.byteLength}
  return {params,cipher,patch};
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
  let payload,giftFrame;
  const soundtrack=giftMusic(()=>giftFrame);
  const meter=document.getElementById('giftDownload'),bar=meter?.querySelector('progress'),pct=meter?.querySelector('output'),label=meter?.querySelector('label');
  function renderMeter(n,done){
    if(!meter)return;
    meter.hidden=false;bar.value=n;pct.value=n+'%';
    label.textContent=done?'礼物已下载':'正在下载礼物';
  }
  const hint='请用这个完整链接在系统浏览器里打开。';
  function update(key,label){status.dataset.stage=key;status.textContent=label;}
  function warmGift(){
    if(payload)return payload;
    renderMeter(0,false);
    const track=makeGiftMeter(resourceBytes,renderMeter);
    const request=Promise.resolve().then(()=>packedGift((...parts)=>{if(payload===request)track(...parts)})).catch(e=>{
      if(payload===request){payload=undefined;if(meter)meter.hidden=true}throw e;
    });
    payload=request;return request;
  }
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
    soundtrack.warm();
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
        try{html=await deadline(unwrap(token,input.value.trim(),data.params,data.cipher,data.patch),9800,'gift-decrypt-timeout')}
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
