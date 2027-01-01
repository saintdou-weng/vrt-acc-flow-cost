'use strict';
const CACHE='accflow-yigo-study-v1-20270102';
const PAGE=new URL('index.html',self.location.href).href;
const STATIC=['index.html','icon.svg','manifest.webmanifest'].map(s=>new URL(s,self.location.href).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('accflow-yigo-study-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 const scoped=new URL('./',self.location.href).href;
 if(!url.href.startsWith(scoped))return;
 if(event.request.mode==='navigate'&&(url.pathname===new URL(PAGE).pathname||url.pathname===new URL(scoped).pathname)){
  event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(PAGE,copy));}return response;}).catch(()=>caches.open(CACHE).then(c=>c.match(PAGE))));
 }else if(STATIC.includes(url.href)){
  event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(result=>result||fetch(event.request)));
 }
});
