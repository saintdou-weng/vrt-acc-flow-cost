/* ACC Flow homepage only. Keep the original four links and sorting integration. */
(()=>{
'use strict';
const d=document,h=d.documentElement,app=d.getElementById('appMain');
if(!app||!h.classList.contains('acc-hub')||window.top!==window.self)return;
const mounted=new WeakSet(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const T=(z,e,k)=>/^en/i.test(h.lang)?e:/^(km|kh)/i.test(h.lang)?k:z;
let lastKey='',current;
function attach(){
 const v=app.querySelector('.acc-carousel-viewport');if(!v||mounted.has(v))return;mounted.add(v);
 const deck=v.querySelector('.hub-tiles'),nav=v.nextElementSibling,prev=nav.querySelector('[data-step="-1"]'),next=nav.querySelector('[data-step="1"]'),out=nav.querySelector('output');
 const cards=()=>[...deck.children].filter(a=>a.matches('a[data-acc-home-group]'));
 const sorting=()=>d.getElementById('vrt-home-card-order-panel-acc-flow')?.hidden===false;
 function label(){
  v.setAttribute('aria-label',T('首頁四張卡片，可左右滑動','Four home cards, swipe left or right','កាតទំព័រដើម ៤ អាចអូសឆ្វេង ឬស្តាំ'));
  prev.setAttribute('aria-label',T('上一張卡片','Previous card','កាតមុន'));
  next.setAttribute('aria-label',T('下一張卡片','Next card','កាតបន្ទាប់'));
 }
 const offset=a=>{const p=v.getBoundingClientRect(),r=a.getBoundingClientRect();return (r.left+r.right-p.left-p.right)/2};
 function active(list=cards()){let i=0,b=Infinity;list.forEach((a,j)=>{const x=Math.abs(offset(a));if(x<b){b=x;i=j}});return i}
 let frame=0;
 function paint(){
  frame=0;if(!v.isConnected||sorting())return;
  const a=cards(),i=active(a);if(!a.length)return;
  const mark=(i+1)+' / '+a.length;if(out.textContent!==mark)out.textContent=mark;
  prev.disabled=i===0;next.disabled=i>=a.length-1;lastKey=a[i].dataset.accHomeGroup;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 function go(i,instant=false){
  const a=cards()[i];if(!a||sorting())return;
  v.scrollTo({left:v.scrollLeft+offset(a),behavior:instant||reduce.matches?'instant':'smooth'});queue();
 }
 prev.onclick=()=>go(active()-1);next.onclick=()=>go(active()+1);
 v.addEventListener('scroll',queue,{passive:true});
 v.addEventListener('keydown',e=>{if(e.target!==v||sorting())return;const end=cards().length-1,i=active(),n={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:end}[e.key];if(n===undefined)return;e.preventDefault();go(Math.max(0,Math.min(end,n)));});
 let drag=null,suppress=false;
 v.addEventListener('dragstart',e=>{if(e.target.closest?.('a'))e.preventDefault()});
 v.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||sorting()||!e.target.closest?.('.hub-tiles>a'))return;suppress=false;drag={id:e.pointerId,x:e.clientX,left:v.scrollLeft,moved:false};});
 v.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!e.buttons){drag=null;delete v.dataset.dragging;return}
  if(!drag.moved&&Math.abs(e.clientX-drag.x)<7)return;
  if(!drag.moved){drag.moved=true;v.dataset.dragging='';try{v.setPointerCapture(drag.id)}catch(_){}}
  e.preventDefault();v.scrollLeft=drag.left+drag.x-e.clientX;
 });
 function finish(e){
  if(!drag||drag.id!==e.pointerId)return;
  const moved=drag.moved,i=active();drag=null;delete v.dataset.dragging;
  if(moved){suppress=true;go(i,true);setTimeout(()=>{suppress=false},300)}
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(type,finish);
 v.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
 new MutationObserver(queue).observe(deck,{childList:true});
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(queue):null;observer?.observe(v);
 current?.observer?.disconnect();current={observer,label};
 label();nav.hidden=false;
 const desired=lastKey;
 requestAnimationFrame(()=>{const i=cards().findIndex(a=>a.dataset.accHomeGroup===desired);go(Math.max(0,i),true);paint()});
}
new MutationObserver(attach).observe(app,{childList:true});
new MutationObserver(()=>current?.label()).observe(h,{attributes:true,attributeFilter:['lang']});
attach();
})();
