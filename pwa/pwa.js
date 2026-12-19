/* Registers the ACC Flow app service worker (scope: this site only)
   and shows a small "安裝 App" button when the browser allows installing
   (Chrome / Edge on computer and Android). iPhone/iPad: shows how to add to the Home Screen. */
(function(){
  var s=document.currentScript&&document.currentScript.src;
  if(!s)return;
  var root=new URL('../',s);
  if('serviceWorker' in navigator){
    window.addEventListener('load',function(){navigator.serviceWorker.register(new URL('sw.js',root).href,{scope:root.pathname}).catch(function(){});});
  }
  var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  if(standalone||window.top!==window.self)return;
  var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var deferred=null,btn=null;
  function place(){
    if(btn)return btn;
    btn=document.createElement('button');btn.type='button';btn.id='accInstallBtn';
    btn.textContent='📲 安裝 App';btn.title='把 ACC Flow 裝到桌面／主畫面';
    btn.style.cssText='font:inherit;font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px;border:1px solid #d2a832;background:#102a43;color:#f6f0e0;cursor:pointer;white-space:nowrap;line-height:1.2';
    var host=document.querySelector('.ac-header .hub-back')||document.querySelector('header .hin h1')||document.querySelector('.header-row');
    if(host&&(host.classList.contains('hub-back')||host.tagName==='H1'))host.insertAdjacentElement(host.tagName==='H1'?'afterend':'beforebegin',btn);
    else if(host)host.appendChild(btn);
    else{btn.style.position='fixed';btn.style.left='10px';btn.style.bottom='10px';btn.style.zIndex='60';document.body.appendChild(btn);}
    btn.onclick=function(){
      if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;btn.remove();btn=null;});return;}
      if(ios)alert('iPhone／iPad：按瀏覽器的「分享」⬆️，再選「加入主畫面」。');
    };
    return btn;
  }
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;
    if(document.body)place();else document.addEventListener('DOMContentLoaded',place);});
  window.addEventListener('appinstalled',function(){deferred=null;if(btn){btn.remove();btn=null;}});
  if(ios){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',place);else place();}
})();
