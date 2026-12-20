/* Compact ACC utility controls. Reuse native palette/effects and the original search field. */
(() => {
  'use strict';
  const d = document, dock = d.querySelector('[data-acc-top-tools][data-acc-palette-dock]');
  if (!dock) return;
  const glyph = {
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.4a1.8 1.8 0 0 0 1.3-3.1c-.7-.7-.1-1.9.9-1.9h2.2A3.2 3.2 0 0 0 21 12a9 9 0 0 0-9-9Z"/><circle cx="7.6" cy="11.6" r="1.15" fill="#db4887" stroke="none"/><circle cx="10.1" cy="7.7" r="1.2" fill="#f09317" stroke="none"/><circle cx="14.4" cy="7.4" r="1.2" fill="#32a66a" stroke="none"/><circle cx="17.6" cy="10.4" r="1.2" fill="#318de5" stroke="none"/>',
    search: '<circle cx="10.8" cy="10.8" r="5.8"/><path d="m15 15 4.4 4.4"/>',
    fx: '<path d="M11 2.5v15m-7.5-7.5h15M6 5l10 10M6 15 16 5m3 12v5m-2.5-2.5h5"/>'
  };
  const names = {
    search: ['搜尋','Search','ស្វែងរក'], fx: ['特效','Effects','បែបផែន'],
    palette: ['調色盤','Color palette','ក្ដារលាយពណ៌'], close: ['關閉搜尋','Close search','បិទការស្វែងរក'],
    clear: ['清除','Clear','សម្អាត']
  };
  const tr = k => names[k][/^en/i.test(d.documentElement.lang) ? 1 : /^(km|kh)/i.test(d.documentElement.lang) ? 2 : 0];
  const describe = (el,k) => { el.title = tr(k); el.setAttribute('aria-label',tr(k)); };
  const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+glyph[k]+'</svg>';
  function button(key, fn) {
    const b = d.createElement('button');
    b.type = 'button'; b.dataset.accTool = key; b.innerHTML = icon(key);
    describe(b,key); b.addEventListener('click',fn); return b;
  }
  const field = d.querySelector('#search.ac-search');
  let find, dialog, clear, close;
  if (field) {
    dialog = d.createElement('dialog'); dialog.id = 'accFindDialog';
    dialog.className = 'acc-find-dialog'; dialog.setAttribute('data-noswipe',''); dialog.dataset.fx='off';
    const row = d.createElement('div'); row.className = 'acc-find-row';
    field.removeAttribute('hidden'); row.append(field);
    clear = d.createElement('button'); clear.type='button';
    clear.addEventListener('click',() => {
      field.value=''; field.dispatchEvent(new Event('input',{bubbles:true})); field.focus();
    });
    close = d.createElement('button'); close.type='button'; close.textContent='×';
    close.addEventListener('click',()=>dialog.close());
    row.append(clear,close); dialog.append(row); d.body.append(dialog);
    dialog.addEventListener('close',()=>{find.setAttribute('aria-expanded','false');find.focus({preventScroll:true});});
    dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});
    field.addEventListener('input',()=>find.toggleAttribute('data-active-query',Boolean(field.value.trim())));
    d.addEventListener('click',ev=>{if(ev.target.closest('[data-view]'))find.removeAttribute('data-active-query');});
  }
  find = button('search',() => {
    if(!dialog){window.ACCMenu?.openSearch();return;}
    if(dialog.open)return;
    dialog.showModal();
    find.setAttribute('aria-expanded','true');field.focus();
  });
  find.setAttribute('aria-controls',dialog?.id || 'accMenu');
  if(dialog) find.setAttribute('aria-expanded','false');
  const fx = button('fx',ev => {
    ev.stopPropagation();
    const native = d.getElementById('sv-settings');
    if(native){native.click();return;}
    const panel=d.getElementById('vmPanel'), source=d.getElementById('vmMore');
    if (!panel || !source) return;
    if (panel.hidden) source.click();
    const controls=panel.querySelector('[data-fx]');
    if(controls)requestAnimationFrame(() => {
      controls.closest('.fx')?.previousElementSibling?.scrollIntoView({block:'start'});
      (panel.querySelector('[data-fx].on')||controls).focus({preventScroll:true});
    });
  });
  fx.hidden=true;
  dock.prepend(fx,find);
  const homeLang = d.documentElement.classList.contains('acc-hub') && d.querySelector('.app-header[data-acc-lean] .lang-switch');
  if(homeLang){
    const choose=d.createElement('select');choose.id='accCompactLanguage';choose.setAttribute('aria-label','語言 / Language');
    for(const [value,word] of [['zh','中'],['en','EN'],['km','ខ្មែរ']]){
      const option=d.createElement('option');option.value=value;option.textContent=word;choose.append(option);
    }
    const reflect=()=>{const n=homeLang.querySelector('[data-lang].on');if(n)choose.value=n.dataset.lang;};
    choose.addEventListener('change',()=>homeLang.querySelector('button[data-lang="'+choose.value+'"]')?.click());
    new MutationObserver(reflect).observe(homeLang,{subtree:true,attributes:true,attributeFilter:['class']});
    homeLang.after(choose);homeLang.setAttribute('data-acc-lang-proxied','');reflect();
  }

  function sync(){
    const active = d.getElementById('sv-settings') || d.getElementById('vmMore');
    if(fx.hidden===Boolean(active))fx.hidden=!active;
    if(active?.id==='sv-settings')active.classList.add('acc-native-fx');
    const palette=dock.querySelector('.am-top-palette');
    if(palette)for(const nativeMusicControl of d.querySelectorAll('#vmBox button'))if(nativeMusicControl.tabIndex!==-1)nativeMusicControl.tabIndex=-1;
    if(palette&&!palette.hasAttribute('data-acc-tool')){
      palette.dataset.accTool='palette';palette.innerHTML=icon('palette');dock.prepend(palette);describe(palette,'palette');
    }
  }
  function relabel(){
    for(const b of dock.querySelectorAll('[data-acc-tool]'))if(names[b.dataset.accTool])describe(b,b.dataset.accTool);
    if(dialog){dialog.setAttribute('aria-label',tr('search'));field.setAttribute('aria-label',tr('search'));describe(close,'close');clear.textContent=tr('clear');}
  }
  new MutationObserver(sync).observe(d.body,{childList:true,subtree:true});
  new MutationObserver(relabel).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
  relabel();sync();
})();

/* Shared responsive controls; keep original handlers and permissions. */
(()=>{const d=document;const src='https://saintdou-weng.github.io/ac-admin/shared/psj-inline-controls-v1.js?v=20261220.inline1';if(!d.querySelector('script[src*="/psj-inline-controls-v1.js"]')){const s=d.createElement('script');s.src=src;d.head.append(s);}})();

/* Existing mobile and desktop ACC selectors stay in their own header. */
(()=>{const d=document;const st=d.createElement('style');st.textContent=`
.app-header[data-acc-lean] .header-row,.ac-header[data-acc-lean]{min-width:0;max-width:100%;box-sizing:border-box}
.ac-header[data-acc-lean]>select#lang,.app-header select#accCompactLanguage{flex:none;max-width:76px;min-height:32px}
@media(max-width:700px){
.ac-header[data-acc-lean],.app-header[data-acc-lean] .header-row{display:flex!important;flex-wrap:wrap!important;gap:4px!important}
.ac-header[data-acc-lean]>.psj-learn-brand{display:none!important}
.ac-header[data-acc-lean]>[data-acc-top-tools]{margin-inline-start:auto}
.app-header[data-acc-lean] .title-group,.app-header[data-acc-lean] .brand-copy{min-width:0;max-width:100%}
}
`;d.head.append(st);})();
