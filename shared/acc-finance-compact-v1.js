/* Presentation only, for the accounting frame opted into by PSJERP. */
(()=>{
'use strict';
const d=document,h=d.documentElement,q=new URLSearchParams(location.search);
if(q.get('embed')!=='psjerp'||q.get('compact')!=='finance')return;
const app=d.getElementById('appMain'),section=d.getElementById('smartImportWrap'),nav=d.querySelector('.module-nav'),period=d.querySelector('.period-box'),nativeTools=d.querySelector('.tool-strip');
if(!app||!section||!nav||!period||!nativeTools)return;
const el=(tag,cl)=>{const x=d.createElement(tag);if(cl)x.className=cl;return x;};
const tr=(zh,en,km)=>/^en/i.test(h.lang)?en:/^(kh|km)/i.test(h.lang)?km:zh;
const dialog=el('dialog');dialog.id='accCompactImport';dialog.dataset.noswipe='';dialog.dataset.fx='off';
const top=el('div','acc-compact-box-head'),title=el('strong'),close=el('button');close.type='button';close.textContent='×';close.onclick=()=>dialog.close();top.append(title,close);dialog.append(top);
const compactFooter=el('footer','acc-finance-footer');compactFooter.dataset.noswipe='';compactFooter.id='accFinanceFooter';
const when=el('details'),whenTitle=el('summary'),aux=el('details'),auxTitle=el('summary'),footLinks=el('div','acc-finance-footer-links'),search=el('button'),reference=el('button');
search.type=reference.type='button';when.append(whenTitle,period);aux.append(auxTitle,nativeTools);footLinks.append(search,reference);compactFooter.append(when,aux,footLinks);
app.after(compactFooter);
const notice=d.getElementById('operationNotice');if(notice)section.after(notice);
d.body.append(dialog);dialog.append(section);
const order=d.querySelector('[data-vrt-menu-dock="acc-flow-finance-embedded"]');if(order)nav.prepend(order);
function controller(){try{return window.parent!==window?window.parent.PSJFinanceCompact:null;}catch(_){return null;}}
function openImport(){if(!dialog.open)dialog.showModal();}
search.onclick=()=>controller()?.openSearch();
reference.onclick=()=>controller()?.openReference();
let picker=null;
function sync(){
 const current=app.querySelector(':scope > .mp');
 if(current&&current!==picker){picker?.remove();picker=current;when.append(picker);}
 else if(picker&&!/^((wip|fg))$/.test(d.querySelector('#mainNav .nav-btn.on')?.dataset.page||'')&&!current){picker.remove();picker=null;}
 if(picker)picker.classList.add('acc-finance-month-picker');
 const labels=[[title,tr('智慧匯入','Smart import','នាំចូលឆ្លាតវៃ')],[whenTitle,tr('日期與篩選','Date & filters','កាលបរិច្ឆេទ និងតម្រង')],[auxTitle,tr('雲端與匯出工具','Cloud and export tools','ឧបករណ៍ Cloud និងនាំចេញ')],[search,tr('搜尋','Search','ស្វែងរក')],[reference,'📑 Report Reference']];
 for(const [e,t] of labels)if(e.textContent!==t)e.textContent=t;
 close.setAttribute('aria-label',tr('關閉智慧匯入','Close smart import','បិទការនាំចូល'));
 const outer=!!controller();search.hidden=reference.hidden=!outer;
}
const style=el('style');style.textContent=`
html[data-acc-finance-pilot] .app-header{display:none!important}
html[data-acc-finance-pilot] .module-nav{top:0!important;display:flex;align-items:center;gap:3px;overflow:visible!important;min-width:0;padding:2px 4px}
html[data-acc-finance-pilot] .nav-inner{min-width:0!important;flex:1;display:flex;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;padding:0;margin:0}
html[data-acc-finance-pilot] .nav-inner .nav-btn{min-height:31px!important;padding:4px 6px!important;flex:none!important}
html[data-acc-finance-pilot] .module-nav>[data-vrt-compact-dock]{flex:none;min-width:0}
html[data-acc-finance-pilot] .module-nav .vrt-compact-order>button{min-height:30px!important;padding:3px 5px!important;margin:0!important}
html[data-acc-finance-pilot] .acc-finance-footer{margin:6px 10px 0;padding:7px 0 10px;border-top:1px solid var(--line);display:grid;gap:5px}
html[data-acc-finance-pilot] .acc-finance-footer details{border:1px solid var(--line);border-radius:7px;padding:5px 7px;background:var(--card,#fff)}
html[data-acc-finance-pilot] .acc-finance-footer summary{cursor:pointer;font-size:12px;line-height:28px}
html[data-acc-finance-pilot] .acc-finance-footer .acc-finance-month-picker{margin:5px 0 0}
html[data-acc-finance-pilot] .acc-finance-footer .tool-strip{display:flex!important;flex-wrap:wrap!important;justify-content:flex-start!important;gap:4px!important}
html[data-acc-finance-pilot] .acc-finance-footer-links{display:flex;justify-content:flex-end;gap:5px}
html[data-acc-finance-pilot] .acc-finance-footer-links button{min-height:32px;background:var(--card,#fff);color:var(--ink,#163451);border:1px solid var(--line);border-radius:7px;font:inherit;cursor:pointer;padding:2px 7px}
html[data-acc-finance-pilot] .acc-finance-footer-links button[hidden]{display:none!important}
#accCompactImport{box-sizing:border-box;width:min(540px,calc(100% - 16px));max-width:none;max-height:82vh;overflow:auto;padding:8px;background:var(--card,#fff);color:var(--ink,#182e43);border:1px solid var(--line,#b1bed0);border-radius:12px}
#accCompactImport::backdrop{background:#16304764}
#accCompactImport .acc-compact-box-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;padding:2px 4px}
#accCompactImport .acc-compact-box-head button{min-width:35px;min-height:34px;background:var(--card,#fff);color:var(--ink,#163451);border:1px solid var(--line);border-radius:8px;font-size:18px;cursor:pointer}
#accCompactImport #smartImportWrap{background:transparent;border:0;margin:0}
#accCompactImport .import-inner{padding:3px}
`;d.head.append(style);h.setAttribute('data-acc-finance-pilot','');
window.ACCFinanceCompact={openImport};
new MutationObserver(sync).observe(app,{childList:true,subtree:false});
new MutationObserver(sync).observe(h,{attributes:true,attributeFilter:['lang']});
sync();controller()?.ready();
})();
