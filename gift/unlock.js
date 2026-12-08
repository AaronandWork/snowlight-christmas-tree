'use strict';
const enc = new TextEncoder();
function from64(s) {return Uint8Array.from(atob(s), c=>c.charCodeAt(0))}
async function derive(token, answer, salt) {
  const seed=await crypto.subtle.importKey('raw',enc.encode(token+':'+answer),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},seed,{name:'AES-GCM',length:256},false,['decrypt']);
}
async function unwrap(token, answer, params, cipher) {
  const key=await derive(token,answer,from64(params.salt));
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(params.iv),additionalData:enc.encode('holiday-gift-v1')},key,cipher);
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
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
  let payload;
  async function load() {
    const params=await get('params.json');
    if(!Number.isInteger(params.count)||params.count<1||params.count>20)throw new Error('bad payload');
    const chunks=await Promise.all(Array.from({length:params.count},(_,i)=>get('card-'+i+'.bin')));
    const cipher=new Uint8Array(chunks.reduce((n,b)=>n+b.byteLength,0));
    let offset=0;
    for(const buf of chunks){cipher.set(new Uint8Array(buf),offset);offset+=buf.byteLength}
    return {params,cipher};
  }
  if(!/^[A-Za-z0-9_-]{32}$/.test(token)){
    status.textContent='这个链接不完整，请从收到的消息里重新打开。';btn.disabled=true;input.disabled=true;
  } else form.addEventListener('submit',async ev=>{
    ev.preventDefault(); if(btn.disabled)return;
    if(!globalThis.crypto?.subtle||!globalThis.DecompressionStream){status.textContent='请复制完整链接，用较新的浏览器打开。';return}
    btn.disabled=true;status.textContent='正在拆开礼物…';
    try{
      try {payload??=load();await payload} catch(e){payload=undefined;status.textContent='礼物还没载入，请再试一次。';return}
      const {params,cipher}=await payload;
      let html;
      try {html=await unwrap(token,input.value.trim(),params,cipher)}
      catch(e){status.textContent=e.name==='OperationError'?'答案不对，再试一次。':'礼物暂时打不开，请换个浏览器再试。';input.focus();input.select();return}
      const f=document.createElement('iframe');
      f.title='圣诞礼物';f.setAttribute('sandbox','allow-scripts allow-modals');f.setAttribute('allow','autoplay');f.referrerPolicy='no-referrer';
      f.addEventListener('load',()=>{f.classList.add('ready');main.remove();f.focus()},{once:true});
      input.value='';f.srcdoc=html;document.body.append(f);
    }finally {btn.disabled=false}
  });
}
