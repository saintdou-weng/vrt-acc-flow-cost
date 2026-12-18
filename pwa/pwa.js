/* Registers the ACC Flow app service worker (scope: this site only). */
(function(){
  if(!('serviceWorker' in navigator))return;
  var s=document.currentScript&&document.currentScript.src;
  if(!s)return;
  var root=new URL('../',s);
  window.addEventListener('load',function(){navigator.serviceWorker.register(new URL('sw.js',root).href,{scope:root.pathname}).catch(function(){});});
})();
