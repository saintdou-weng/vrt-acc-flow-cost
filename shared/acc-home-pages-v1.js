/* PSJ-style ACC homepage categories: one full pane per group. */
(()=>{
'use strict';
const d=document,h=d.documentElement,app=d.getElementById('appMain');
if(!app||!h.classList.contains('acc-hub')||window.top!==window.self)return;
const data={
knowledge:{c:'#66417f',l:['🎓','知識學習中心','Knowledge Center','មជ្ឈមណ្ឌលចំណេះដឹង'],items:[
['🎓','知識學習總覽','Knowledge overview','ទិដ្ឋភាពចំណេះដឹង','os/index.html?view=edu'],
['🏢','企業營運','Business OS','ប្រតិបត្តិការអាជីវកម្ម','os/index.html?view=biz'],
['📑','知識庫','Knowledge library','បណ្ណាល័យចំណេះដឹង','learn/reference_library.html'],
['📅','每日一課','Daily lesson','មេរៀនប្រចាំថ្ងៃ','learn/daily/index.html']]},
learning:{c:'#255465',l:['📚','學習中心','Learning Center','មជ្ឈមណ្ឌលសិក្សា'],items:[
['↻','繼續閱讀','Continue reading','បន្តការអាន','learn/index.html?view=learning#continue-reading'],
['🕘','歷史紀錄','Reading history','ប្រវត្តិអាន','learn/index.html?view=learning&focus=progress'],
['📚','課程總覽','All courses','វគ្គសិក្សាទាំងអស់','learn/index.html?view=learning#courses'],
['📖','書庫','Library','បណ្ណាល័យ','learn/library/index.html']]},
personal:{c:'#794523',l:['👤','個人專用','Personal','ផ្ទាល់ខ្លួន'],items:[
['⌨️','嘸蝦米／拼音','Boshiamy / Pinyin','Boshiamy / Pinyin','learn/apps/personal/boshiamy.html#boshiamy-study'],
['🧰','個人工具','Personal tools','ឧបករណ៍ផ្ទាល់ខ្លួន','learn/index.html?view=personal&section=tools'],
['✋','手相學習','Palm study','ការសិក្សាបាតដៃ','learn/apps/personal/palm-study.html'],
['🃏','塔羅牌','Tarot','តារ៉ូ','learn/apps/personal/tarot-study.html'],
['✍️','姓名學','Name study','ការសិក្សាឈ្មោះ','learn/apps/personal/name-study.html'],
['✨','星座與生肖','Zodiac','រាសីចក្រ','learn/apps/personal/zodiac-study.html'],
['👤','個人專用首頁','Personal home','ទំព័រផ្ទាល់ខ្លួន','learn/index.html?view=personal']]},
finance:{c:'#28466b',l:['💰','財務會計','Finance & accounting','ហិរញ្ញវត្ថុ'],items:[
['📊','財務總覽','Financial overview','ទិដ្ឋភាពហិរញ្ញវត្ថុ','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-overview'],
['🧵','在製品','Work in progress','កំពុងផលិត','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-wip'],
['📦','成品','Finished goods','ផលិតផលសម្រេច','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-fg'],
['🧾','費用','Expenses','ចំណាយ','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-expense']]}
};
const cycle=(i,n)=>n>0?(i%n+n)%n:0;
const key='acc_flow_home_group_page_v1',language=()=>/^en/i.test(h.lang)?2:/^(km|kh)/i.test(h.lang)?3:1,reduced=matchMedia('(prefers-reduced-motion: reduce)');
let chosen='',detach=null;
try{chosen=localStorage.getItem(key)||''}catch(_){}
const make=(tag,cls,text)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function mount(){
 const deck=app.querySelector('.acc-home-order-grid');
 if(!deck){if(detach){detach();detach=null}delete h.dataset.accCategoryPages;return;}
 if(deck.dataset.categoryBound)return;
 deck.dataset.categoryBound='1';
 detach?.();
 const wrap=make('section','acc-category-pages'),tabs=make('div','acc-category-tabs'),v=make('div','acc-page-viewport'),strip=make('div','acc-page-strip');
 wrap.dataset.noswipe='';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','ACC Flow');v.tabIndex=0;v.setAttribute('role','region');v.setAttribute('aria-label','ACC Flow');
 const nav=make('nav','acc-page-nav'),prev=make('button','acc-page-arrow','‹'),dots=make('div','acc-page-dots'),nextBtn=make('button','acc-page-arrow','›');prev.type=nextBtn.type='button';nav.append(prev,dots,nextBtn);wrap.append(tabs,v,nav);v.append(strip);deck.before(wrap);
 let ids=[],panes=[],btns=[],markers=[],cursor=0,signature='',queued=0,drag=null,suppress=false;
 const live=()=>wrap.isConnected&&v.clientWidth>0;
 function size(){if(live()&&panes[cursor]){const px=panes[cursor].offsetHeight+'px';if(v.style.height!==px)v.style.height=px}}
 function update(i,remember=false){
  if(i<0||i>=ids.length)return;
  cursor=i;
  btns.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1});
  markers.forEach((b,j)=>{b.setAttribute('aria-current',String(i===j));b.classList.toggle('on',i===j)});
  panes.forEach((p,j)=>{p.inert=i!==j;p.setAttribute('aria-hidden',String(i!==j))});
  if(remember&&chosen!==ids[i]){
   chosen=ids[i];try{localStorage.setItem(key,chosen)}catch(_){}
  }
  const el=btns[i];if(el){
    const a=el.getBoundingClientRect(),b=tabs.getBoundingClientRect();
    if(a.right>b.right||a.left<b.left)tabs.scrollLeft+=a.left-(b.left+(b.width-a.width)/2);
  }
  size();
 }
 let target=-1,settle=0;
 function pick(i,focus=false){
  if(!live()||!ids.length)return;
  const from=cursor,raw=i;i=cycle(i,ids.length);const wrapAround=Math.abs(i-from)>1;
  clearTimeout(settle);target=i;update(i,true);
  v.scrollTo({left:i*v.clientWidth,behavior:reduced.matches||wrapAround?'instant':'smooth'});
  if(wrapAround&&!reduced.matches&&panes[i]?.animate)panes[i].animate([{opacity:.55,transform:'translateX('+(raw>from?12:-12)+'px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'});
  settle=setTimeout(()=>{target=-1;const a=Math.max(0,Math.min(ids.length-1,Math.round(v.scrollLeft/v.clientWidth)));update(a,true)},430);
  if(focus)btns[i].focus({preventScroll:true});
 }
 prev.onclick=()=>pick(cursor-1);nextBtn.onclick=()=>pick(cursor+1);
 function render(){
  const next=[...deck.children].filter(a=>a.matches('a[data-acc-home-group]')&&Object.hasOwn(data,a.dataset.accHomeGroup)).map(a=>a.dataset.accHomeGroup);
  const lang=language(),sig=JSON.stringify([next,lang]);if(!next.length||sig===signature)return;signature=sig;
  ids=next;
  v.setAttribute('aria-label',['','首頁分類，左右滑動換頁','Home categories, swipe to change page','ប្រភេទទំព័រដើម អូសដើម្បីប្ដូរទំព័រ'][lang]);
  btns=[];panes=[];markers=[];nav.setAttribute('aria-label',['','首頁卡片換頁','Home card navigation','ប្ដូរកាតទំព័រដើម'][lang]);prev.setAttribute('aria-label',['','上一張','Previous card','កាតមុន'][lang]);nextBtn.setAttribute('aria-label',['','下一張','Next card','កាតបន្ទាប់'][lang]);prev.title=prev.getAttribute('aria-label');nextBtn.title=nextBtn.getAttribute('aria-label');
  for(const [i,id] of ids.entries()){
   const g=data[id],b=make('button','',g.l[0]+' '+g.l[lang]),p=make('article','acc-page-slide'),panel=make('div','acc-page-panel');
   b.type='button';b.id='acc-home-tab-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls','acc-home-panel-'+id);b.style.setProperty('--c',g.c);
   p.id='acc-home-panel-'+id;p.dataset.accPage=id;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.style.setProperty('--c',g.c);
   b.onclick=()=>pick(i);btns.push(b);panes.push(p);const dot=make('button','acc-page-dot');dot.type='button';dot.dataset.vt='off';dot.dataset.vrtSurfaceIgnore='';dot.setAttribute('aria-label',g.l[lang]);dot.title=g.l[lang];dot.onclick=()=>pick(i);markers.push(dot);
   const head=make('div','acc-page-head'),title=make('h2','',g.l[lang]),count=make('span','acc-page-count',g.items.length+['',' 項',' links',' តំណ'][lang]),links=make('div','acc-page-links');
   head.append(title,count);
   for(const item of g.items){
    const a=make('a','acc-page-tile'),icon=make('span','',item[0]);
    icon.setAttribute('aria-hidden','true');a.href=item[4];a.append(icon,make('span','',item[lang]));links.append(a);
   }
   panel.append(head,links);p.append(panel);
  }
  tabs.replaceChildren(...btns);strip.replaceChildren(...panes);dots.replaceChildren(...markers);nav.hidden=ids.length<2;
  cursor=Math.max(0,ids.indexOf(chosen));
  // Hide the old 2×2 fallback only after the replacement is populated.
  h.dataset.accCategoryPages='1';
  requestAnimationFrame(()=>{if(live())v.scrollTo({left:cursor*v.clientWidth,behavior:'instant'});update(cursor)});
 }
 v.addEventListener('scroll',()=>{
  if(!live()||queued)return;
  queued=requestAnimationFrame(()=>{queued=0;
   const i=Math.max(0,Math.min(ids.length-1,Math.round(v.scrollLeft/v.clientWidth)));
   if(target<0){update(i,true);}else if(Math.abs(v.scrollLeft-target*v.clientWidth)<2){clearTimeout(settle);target=-1;update(i,true);}
  });
 },{passive:true});
 function keyboard(e){
  const i={ArrowLeft:cursor-1,ArrowRight:cursor+1,Home:0,End:ids.length-1}[e.key];if(i===undefined)return;
  e.preventDefault();pick(i,e.currentTarget===tabs);
 }
 tabs.addEventListener('keydown',keyboard);v.addEventListener('keydown',e=>{if(e.target===v)keyboard(e)});
 let touch=null;v.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,left:v.scrollLeft,max:v.scrollWidth-v.clientWidth}:null},{passive:true});
 v.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 v.addEventListener('touchend',e=>{const start=touch;touch=null;if(!start||ids.length<2||!e.changedTouches.length)return;const p=e.changedTouches[0],dx=p.clientX-start.x,dy=p.clientY-start.y;if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy)*1.6)return;const dir=dx<0&&start.left>=start.max-5?1:dx>0&&start.left<=5?-1:0;if(dir){suppress=true;pick(dir===1?ids.length:-1);setTimeout(()=>{suppress=false},350)}},{passive:true});
 v.addEventListener('dragstart',e=>e.preventDefault());
 v.addEventListener('pointerdown',e=>{target=-1;clearTimeout(settle);if(e.pointerType!=='mouse'||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,lastX:e.clientX,left:v.scrollLeft,max:v.scrollWidth-v.clientWidth,moved:false};suppress=false});
 v.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!e.buttons){drag=null;delete v.dataset.dragging;return}
  if(!drag.moved&&Math.abs(e.clientX-drag.x)<7)return;
  if(!drag.moved){drag.moved=true;v.dataset.dragging='';try{v.setPointerCapture(e.pointerId)}catch(_){}}
  e.preventDefault();drag.lastX=e.clientX;v.scrollLeft=drag.left+drag.x-e.clientX;
 });
 function finish(e){
  if(!drag||drag.id!==e.pointerId)return;
  const state=drag;drag=null;delete v.dataset.dragging;
  if(state.moved){const dx=state.lastX-state.x,edge=dx<-42&&state.left>=state.max-5?ids.length:dx>42&&state.left<=5?-1:null;suppress=true;pick(edge===null?Math.max(0,Math.min(ids.length-1,Math.round(v.scrollLeft/v.clientWidth))):edge);setTimeout(()=>{suppress=false},350)}
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(name,finish);
 v.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
 const ob=new MutationObserver(render);ob.observe(deck,{childList:true});ob.observe(h,{attributes:true,attributeFilter:['lang']});
 let width=0;const ro=new ResizeObserver(()=>{if(!live())return;if(width!==v.clientWidth){width=v.clientWidth;v.scrollTo({left:cursor*width,behavior:'instant'})}size()});ro.observe(v);ro.observe(strip);
 detach=()=>{ob.disconnect();ro.disconnect();cancelAnimationFrame(queued);clearTimeout(settle)};
 render();
}
new MutationObserver(mount).observe(app,{childList:true});
mount();
})();
