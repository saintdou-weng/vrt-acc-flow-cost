/* ACC Flow entry convenience lock. NOT server authorization.
   Public GitHub Pages and API endpoints remain directly accessible. */
(function(root){
  'use strict';
  const KEY='accflow_entry_lock_remember_v1';
  const SALT='897c8e7c72cebcc4fc8526fa1ddcd305', CHECK='47e5edc0d421f84a4cbaa4081f3962f8f718404a4a66fe08e701f442935344f2';
  const doc=root.document, html=doc.documentElement;
  let allow=false, resolveReady, attempts=0, until=0;
  const ready=new Promise(r=>{resolveReady=r});
  function authorized(){return allow}
  root.ACCEntryLock={ready,authorized};
  function nestedFinance(){
    try { return root.top!==root.self && new URL(root.location.href).searchParams.get('embed')==='psjerp' && root.parent.location.origin===root.location.origin && /^\/PSJERP(?:\/|$)/i.test(root.parent.location.pathname); }
    catch(_){return false}
  }
  // Browser-local convenience marker, invalidated when the password verifier changes.
  function remembered(){
    try{if(root.localStorage.getItem(KEY)===CHECK)return true}catch(_){}
    try{return root.sessionStorage.getItem(KEY)===CHECK}catch(_){return false}
  }
  function saveRemembered(){
    try{root.localStorage.setItem(KEY,CHECK);return}catch(_){}
    try{root.sessionStorage.setItem(KEY,CHECK)}catch(_){}
  }
  function unlock(remember){
    if(remember)saveRemembered()
    allow=true;html.removeAttribute('data-acc-entry-locked');
    const dialog=doc.getElementById('accEntryLock');if(dialog)dialog.remove();
    resolveReady();
  }
  if(nestedFinance()||remembered()){unlock(false);return}
  html.setAttribute('data-acc-entry-locked','');
  const css=doc.createElement('style');
  css.textContent='html[data-acc-entry-locked] body>*:not(#accEntryLock){visibility:hidden!important;pointer-events:none!important}html[data-acc-entry-locked] body{overflow:hidden!important}#accEntryLock{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#102a43;color:#f7faff;font:16px system-ui,sans-serif;padding:20px;box-sizing:border-box;overflow:auto}#accEntryLock *{box-sizing:border-box}#accEntryLock form{width:min(100%,380px);background:#f7faff;color:#172b3f;border-radius:20px;padding:26px;box-shadow:0 18px 50px #0005}#accEntryLock h1{font-size:24px;margin:0 0 8px}#accEntryLock p{font-size:14px;line-height:1.5;margin:8px 0;color:#50667b}#accEntryLock label{display:block;font-weight:700;margin:18px 0 6px}#accEntryLock input,#accEntryLock button{font:inherit;width:100%;height:46px;border-radius:10px}#accEntryLock input{padding:10px;border:1px solid #bccbda;background:white;color:#172b3f}#accEntryLock button{margin-top:12px;background:#0f6db2;color:white;border:0;font-weight:700;cursor:pointer}#accEntryLock button:disabled{opacity:.6}#accEntryLock [role=status]{min-height:22px;color:#ae342c}';
  doc.head.append(css);
  const bytes=x=>Uint8Array.from(x.match(/../g),v=>parseInt(v,16));
  async function verify(password){
    const key=await root.crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const digest=new Uint8Array(await root.crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes(SALT),iterations:310000,hash:'SHA-256'},key,256));
    const ref=bytes(CHECK);let delta=0;for(let i=0;i<ref.length;i++)delta|=digest[i]^ref[i];return delta===0;
  }
  function mount(){
    const overlay=doc.createElement('div');overlay.id='accEntryLock';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','accLockTitle');
    overlay.innerHTML='<form><h1 id="accLockTitle">ACC Flow</h1><p>請輸入平台密碼 / Enter password</p><label for="accEntryPassword">密碼 / Password</label><input id="accEntryPassword" type="password" autocomplete="current-password" required><button type="submit">進入平台 / Unlock</button><p role="status" aria-live="polite"></p><p>此瀏覽器將記住解鎖狀態 · Remember this browser</p></form>';
    doc.body.append(overlay);const form=overlay.querySelector('form'),input=overlay.querySelector('input'),button=overlay.querySelector('button'),status=overlay.querySelector('[role=status]');
    form.addEventListener('submit',async e=>{e.preventDefault();if(button.disabled)return;if(Date.now()<until){status.textContent='請稍後再試 / Please wait';return}button.disabled=true;try{if(!root.crypto||!root.crypto.subtle)throw Error('crypto unavailable');if(await verify(input.value)){input.value='';unlock(true);return}attempts++;status.textContent='密碼錯誤 / Incorrect password';input.value='';if(attempts>=5){until=Date.now()+30000;attempts=0;status.textContent='請等待 30 秒再次嘗試 / Wait 30 seconds'}input.focus()}catch(_){status.textContent='無法驗證，請使用 HTTPS 重新開啟 / Verification unavailable'}finally{button.disabled=false}});
    input.focus();
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(window);
