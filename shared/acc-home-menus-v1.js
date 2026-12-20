/* Four ACC Home groups shared by the flat and 3D display. No navigation state leaves the device. */
(()=>{
'use strict';
const d=document,h=d.documentElement,app=d.getElementById('appMain');
if(!app||!h.classList.contains('acc-hub')||window.top!==window.self)return;
const roots={
 knowledge:[['🎓','知識學習中心','Knowledge Center','មជ្ឈមណ្ឌលចំណេះដឹង','os/index.html?view=edu'],[
   ['🏢','企業營運中心','Business OS','មជ្ឈមណ្ឌលប្រតិបត្តិការ','os/index.html?view=biz']]],
 learning:[['📚','學習中心','Learning Center','មជ្ឈមណ្ឌលសិក្សា','learn/index.html?view=learning'],[
   ['↻','繼續閱讀','Continue reading','បន្តអាន','learn/index.html?view=learning&focus=progress']]],
 personal:[['👤','個人專用','Personal','ផ្ទាល់ខ្លួន','learn/index.html?view=personal'],[
   ['👤','個人工具','Personal tools','ឧបករណ៍ផ្ទាល់ខ្លួន','os/index.html?view=acc'],
   ['🧰','工具','Tools','ឧបករណ៍','learn/index.html?view=tools'],
   ['🌐','語言學習','Language learning','ការសិក្សាភាសា','modules/language-learning.html']]],
 finance:[['💰','財務會計','Finance & accounting','ហិរញ្ញវត្ថុ','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-overview'],[]]
};
const lang=()=>/^en/i.test(h.lang)?2:/^(km|kh)/i.test(h.lang)?3:1;
const L=(z,e,k)=>[null,z,e,k][lang()];
const key='acc_flow_3d_home_menu_position_v1';
const viewLabels={
 sides:['左右','Left / right','ឆ្វេង / ស្តាំ'],
 rows:['上下','Top / bottom','លើ / ក្រោម'],
 orbit:['環繞房屋','Around the house','ជុំវិញផ្ទះ'],
 none:['無','None','គ្មាន']
};
const mk=(tag,cls)=>{const el=d.createElement(tag);if(cls)el.className=cls;return el;};
let position='sides';
try{const p=localStorage.getItem(key);if(Object.hasOwn(viewLabels,p))position=p;}catch(_){}
const dialog=mk('dialog','acc-home-group-dialog');dialog.id='accHomeGroupDialog';dialog.dataset.noswipe='';dialog.dataset.fx='off';dialog.dataset.vt='off';
const header=mk('div','acc-home-group-header'),title=mk('strong'),list=mk('nav','acc-home-group-links'),close=mk('button');
title.id='accHomeGroupTitle';dialog.setAttribute('aria-labelledby',title.id);
close.type='button';close.textContent='×';close.onclick=()=>dialog.close();
header.append(title,close);dialog.append(header,list);
let from=null,selected=null,pointerOnBackdrop=false;
dialog.addEventListener('close',()=>{if(from?.isConnected)from.focus({preventScroll:true});from=null;selected=null;});
dialog.addEventListener('pointerdown',e=>{pointerOnBackdrop=e.target===dialog;});
dialog.addEventListener('pointercancel',()=>{pointerOnBackdrop=false;});
dialog.addEventListener('click',e=>{if(pointerOnBackdrop&&e.target===dialog)dialog.close();pointerOnBackdrop=false;});
d.body.append(dialog);
function caption(row){return row[0]+' '+row[lang()];}
function groupContents(id){
 const [primary,other]=roots[id];const l=lang();
 title.textContent=caption(primary);list.setAttribute('aria-label',primary[l]);close.setAttribute('aria-label',L('關閉選單','Close menu','បិទម៉ឺនុយ'));
 list.replaceChildren(...[primary,...other].map((row,i)=>{
  const a=mk('a');a.href=row[4];a.textContent=i?caption(row):L('進入','Open','បើក')+' '+caption(row)+' →';
  if(!i)a.className='primary';return a;
 }));
}
function deck(){return app.querySelector('.hub-tiles[data-vrt-home-nav="acc-flow"]');}
function onClick(e){
 const a=e.target.closest('a[data-acc-home-group]');
 if(!a||!deck()||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 const id=a.dataset.accHomeGroup;if(!Object.hasOwn(roots,id)||!roots[id][1].length)return; // Finance is a direct link.
 e.preventDefault();if(dialog.open)return;
 selected=id;from=a;groupContents(id);dialog.showModal();list.querySelector('a')?.focus({preventScroll:true});
}
d.addEventListener('click',onClick);
const overlays=new Set();
function menuOrder(){
 const items=Array.from(deck()?.querySelectorAll(':scope > a[data-acc-home-group]')||[]).map(a=>a.dataset.accHomeGroup).filter(id=>Object.hasOwn(roots,id));
 return items.length===4?items:Object.keys(roots);
}
function refreshNav(entry){
 const order=menuOrder();
 entry.nav.dataset.layout=position;entry.nav.hidden=position==='none';
 entry.select.value=position;
 const l=lang(),signature=JSON.stringify([order,l]);
 if(signature!==entry.signature){
  entry.signature=signature;entry.nav.setAttribute('aria-label',L('3D 首頁功能選單','3D home functions','ម៉ឺនុយមុខងារ 3D'));
  const optionNames=[...entry.select.options];optionNames.forEach(o=>{o.textContent=viewLabels[o.value][l-1]});
  entry.select.setAttribute('aria-label',L('3D 功能選單位置','3D function menu layout','ទីតាំងម៉ឺនុយ 3D'));
  entry.select.title=entry.select.getAttribute('aria-label');
  entry.nav.replaceChildren(...order.map(id=>{
   const data=roots[id][0],a=mk('a','acc-3d-group'), icon=mk('span','acc-3d-group-icon'),name=mk('span','acc-3d-group-name');
   a.href=data[4];a.dataset.accHomeGroup=id;icon.textContent=data[0];icon.setAttribute('aria-hidden','true');name.textContent=data[l];
   a.title=data[l];a.setAttribute('aria-label',data[l]);if(roots[id][1].length)a.setAttribute('aria-haspopup','dialog');a.append(icon,name);return a;
  }));
 }
}
function mount(stage,slots){
 const nav=mk('nav','acc-3d-home-nav');nav.dataset.noswipe='';
 const select=mk('select','acc-3d-menu-position');
 for(const v of Object.keys(viewLabels)){const o=mk('option');o.value=v;select.append(o);}
 select.onchange=()=>{position=select.value;try{localStorage.setItem(key,position);}catch(_){}for(const e of overlays)refreshNav(e);};
 stage.append(nav);slots.append(select);const entry={nav,select,signature:''};overlays.add(entry);refreshNav(entry);
}
function refresh(){
 const main=deck();if(!main&&dialog.open)dialog.close();
 const top=d.getElementById('mainNav'),headLinks=Array.from(top?.querySelectorAll(':scope > a[data-acc-home-group]')||[]);
 for(const a of headLinks){
  const row=roots[a.dataset.accHomeGroup]?.[0];if(row&&a.textContent!==caption(row))a.textContent=caption(row);
 }
 const order=menuOrder();
 if(headLinks.length===4&&headLinks.some((a,i)=>a.dataset.accHomeGroup!==order[i])){
  const after=headLinks.at(-1).nextSibling;
  for(const id of order){const a=headLinks.find(el=>el.dataset.accHomeGroup===id);if(a)top.insertBefore(a,after);}
 }
 for(const e of overlays)refreshNav(e);
}
let langSeen=lang();
new MutationObserver(()=>{const now=lang();refresh();if(selected&&dialog.open&&now!==langSeen)groupContents(selected);langSeen=now;}).observe(h,{attributes:true,attributeFilter:['lang']});
new MutationObserver(refresh).observe(app,{childList:true,subtree:true});
window.ACCHomeMenus={mount};
refresh();
})();
