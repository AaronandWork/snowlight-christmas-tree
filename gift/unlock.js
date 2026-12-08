'use strict';
const enc = new TextEncoder();
function from64(s) {return Uint8Array.from(atob(s), c=>c.charCodeAt(0))}
async function derive(token, answer, salt) {
  const seed=await crypto.subtle.importKey('raw',enc.encode(token+':'+answer),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},seed,{name:'AES-GCM',length:256},false,['decrypt']);
}
async function patchTree(key, packet) {
  const bytes=new Uint8Array(packet);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc.encode('holiday-gift-tree-v4')},key,bytes.slice(12));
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

if(typeof document!=='undefined'){
  const form=document.querySelector('form'), input=form.querySelector('input'), btn=form.querySelector('button'), status=document.querySelector('[role=status]');
  const main=document.querySelector('main');
  let state=8655;
  const seeded=()=>((state=(16807*state)%2147483647)/2147483647);
  for(let j=0;j<52;j++){
    const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
    dot.style.cssText='left:'+seeded()*100+'%;top:'+seeded()*100+'%;opacity:'+(.21+seeded()*.53)+';animation-delay:-'+(seeded()*5)+'s';
    main.prepend(dot);
  }
  const token=location.hash.slice(1);
  async function get(name) {
    const r=await fetch('./'+name,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw new Error('network');
    return name.endsWith('.json')?r.json():r.arrayBuffer();
  }
  let payload, giftFrame;
  const soundtrack=giftMusic(()=>giftFrame);
  async function load() {
    const params=await get('params.json');
    if(!Number.isInteger(params.count)||params.count<1||params.count>20)throw new Error('bad payload');
    const [patch,...chunks]=await Promise.all([get('tree-v4.bin'),...Array.from({length:params.count},(_,i)=>get('card-'+i+'.bin'))]);
    const cipher=new Uint8Array(chunks.reduce((n,b)=>n+b.byteLength,0));
    let offset=0;
    for(const buf of chunks){cipher.set(new Uint8Array(buf),offset);offset+=buf.byteLength}
    return {params,cipher,patch};
  }
  if(!/^[A-Za-z0-9_-]{32}$/.test(token)){
    status.textContent='这个链接不完整，请从收到的消息里重新打开。';btn.disabled=true;input.disabled=true;
  } else {
    soundtrack.warm();
    form.addEventListener('submit',async ev=>{
    ev.preventDefault(); if(btn.disabled)return;
    if(!globalThis.crypto?.subtle||!globalThis.DecompressionStream){status.textContent='请复制完整链接，用较新的浏览器打开。';return}
    soundtrack.prime();
    btn.disabled=true;status.textContent='正在拆开礼物…';
    try{
      try {payload??=load();await payload} catch(e){payload=undefined;status.textContent='礼物还没载入，请再试一次。';return}
      const {params,cipher,patch}=await payload;
      let html;
      try {html=await unwrap(token,input.value.trim(),params,cipher,patch)}
      catch(e){status.textContent=e.name==='OperationError'?'答案不对，再试一次。':'礼物暂时打不开，请换个浏览器再试。';input.focus();input.select();return}
      const f=document.createElement('iframe');giftFrame=f;
      f.title='圣诞礼物';f.setAttribute('sandbox','allow-scripts allow-modals');f.setAttribute('allow','autoplay');f.referrerPolicy='no-referrer';
      f.addEventListener('load',()=>{f.classList.add('ready');main.remove();f.focus();soundtrack.enable()},{once:true});
      input.value='';f.srcdoc=html;document.body.append(f);
    }finally {btn.disabled=false}
    });
  }
}
