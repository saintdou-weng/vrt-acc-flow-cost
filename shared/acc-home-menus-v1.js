/* Four ACC Home groups shared by the flat and 3D display. No navigation state leaves the device. */
(()=>{
'use strict';
const d=document,h=d.documentElement,app=d.getElementById('appMain');
if(!app||!h.classList.contains('acc-hub')||window.top!==window.self)return;
const roots={
 knowledge:['🎓','知識學習中心','Knowledge Center','មជ្ឈមណ្ឌលចំណេះដឹង','os/index.html?view=edu'],
 learning:['📚','學習中心','Learning Center','មជ្ឈមណ្ឌលសិក្សា','learn/index.html?view=learning'],
 personal:['👤','個人專用','Personal','ផ្ទាល់ខ្លួន','learn/index.html?view=personal'],
 finance:['💰','財務會計','Finance & accounting','ហិរញ្ញវត្ថុ','https://saintdou-weng.github.io/PSJERP/?s=fin#acc-overview']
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
function caption(row){return row[0]+' '+row[lang()];}
function deck(){return app.querySelector('.hub-tiles[data-vrt-home-nav="acc-flow"]');}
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
   const data=roots[id],a=mk('a','acc-3d-group'), icon=mk('span','acc-3d-group-icon'),name=mk('span','acc-3d-group-name');
   a.href=data[4];a.dataset.accHomeGroup=id;icon.textContent=data[0];icon.setAttribute('aria-hidden','true');name.textContent=data[l];
   a.title=data[l];a.setAttribute('aria-label',data[l]);a.append(icon,name);return a;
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
 const top=d.getElementById('mainNav'),headLinks=Array.from(top?.querySelectorAll(':scope > a[data-acc-home-group]')||[]);
 for(const a of headLinks){
  const row=roots[a.dataset.accHomeGroup];if(row&&a.textContent!==caption(row))a.textContent=caption(row);
 }
 const order=menuOrder();
 if(headLinks.length===4&&headLinks.some((a,i)=>a.dataset.accHomeGroup!==order[i])){
  const after=headLinks.at(-1).nextSibling;
  for(const id of order){const a=headLinks.find(el=>el.dataset.accHomeGroup===id);if(a)top.insertBefore(a,after);}
 }
 for(const e of overlays)refreshNav(e);
}
new MutationObserver(refresh).observe(h,{attributes:true,attributeFilter:['lang']});
new MutationObserver(refresh).observe(app,{childList:true,subtree:true});
window.ACCHomeMenus={mount};
refresh();
})();
