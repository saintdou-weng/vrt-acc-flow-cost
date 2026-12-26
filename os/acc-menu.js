/* ACC Flow 平台選單 v1.1（2026-11-21）
   v1.1：餐廳經營（含 Saintdou Premium）、超市進銷存移進企業營運；外幹薪資／年假／合約等工廠工具移到 Admin OS 最底下。
   Paul：除了 Telegram 群組的選單，平台本身也要能從選單進各分類。
   · window.ACC_OS_GROUPS：四大分類與入口（os/index.html 也用這一份，改一個地方兩邊一起變）。
   · 每頁左下角一顆「◈ 選單」按鈕 → 側邊選單：ACC 首頁、四大分類（點開看全部入口）、工廠數位地圖、會計 → VRT ERP 財務。
   · 路徑都相對於 os/ 資料夾，這支程式會自己換成正確網址，所以根目錄、os/、biz/、law/ 頁面都能用。
   · 被嵌在別的頁面裡（iframe，例如 PSJERP 財務）時不顯示按鈕。只加按鈕，不動頁面原本的功能與資料。 */
(function(){
  'use strict';
  var GROUPS=[
    {id:'biz',icon:'🏢',zh:'企業營運',en:'Business OS',color:'#13786d',items:[
      ['📘','開業 SOP 學院','Startup SOP Academy','../biz/sop.html','五種生意從無到有・圖解・名詞・中英'],
      ['🏬','365 行學堂','365 Trades','../biz/trades/index.html','一週一行・最新：洗衣店'],
      ['🏨','精品酒店','Hotel OS','../biz/hotel.html','訂房・房務・餐飲・USALI 財務'],
      ['🍽️','餐廳經營','Restaurant OS','../biz/restaurant.html','Saintdou Premium 菜單・帳單＋餐飲營運'],
      ['🛒','超市進銷存','Supermarket','../biz/supermarket.html','進貨・銷售・庫存・報表'],
      ['☕','咖啡店','Café OS','../biz/cafe.html','營運・POS・採購・庫存'],
      ['👞','鞋廠','Shoe OS','../biz/shoe.html','製造・原料・成品・人事'],
      ['🛠️','五金百貨','Hardware OS','../biz/hbs.html','進銷存・採購・零售'],
      ['🏪','超商','Convenience OS','../biz/cvs.html','POS・庫存・人事'],
      ['🧵','成衣專業','Garment','../learn/index.html?view=learning&category=garment','既有專業教材'],
      ['📈','經營管理','Management','../learn/index.html?view=learning&category=business','既有經營管理教材']]},
    {id:'law',icon:'⚖️',zh:'全球法規',en:'Global Law',color:'#385faf',items:[
      ['🌐','跨國法規','Global Law OS','../law/global.html','法規・比較・追蹤']]},
    {id:'edu',icon:'🎓',zh:'知識學習',en:'Knowledge OS',color:'#7752a1',items:[
      ['📚','學習中心','Courses','../learn/index.html?view=learning','全部既有課程'],
      ['↻','繼續閱讀','Continue reading','../learn/index.html?view=learning#continue-reading','回到上次章節'],
      ['🕘','歷史紀錄','Reading history','../learn/index.html?view=learning&focus=progress','可依課程及閱讀狀態篩選'],
      ['🌍','語言學習','Languages','../modules/language-learning.html','既有語言課程'],
      ['⭐','個人喜好','Interests','../learn/index.html?view=learning&category=personal','興趣課程'],
      ['🔧','科技工程','Technology','../learn/index.html?view=learning&category=science','既有科技課程'],
      ['🎬','AI 與創作','AI & Creation','../learn/index.html?view=learning&category=creative','既有創作課程'],
      ['📜','古書與傳統文化','Classics','../learn/index.html?view=learning&category=classics','既有文化教材'],
      ['📐','基礎學科','Fundamentals','../learn/index.html?view=learning&category=general','既有基礎學科'],
      ['📅','每日一課','Daily Lesson','../learn/daily/index.html','企業・個人・高棉語・馬來語每日摘要'],
      ['📑','知識庫','Knowledge library','../learn/reference_library.html','參考資料與知識文件'],
      ['📖','課程總覽','All courses','../learn/index.html?view=learning#courses','查看全部課程'],
      ['📚','書庫','Library','../learn/library/index.html','雲端電子書・漫畫，記進度、翻頁、夜間模式'],
      ['🍵','茶・咖啡・酒','Tea · Coffee · Wine','../learn/index.html?view=learning&category=drinks','茶、咖啡、酒三門入門到專業課程']]},
    {id:'acc',icon:'👤',zh:'個人工具',en:'Personal Tools',color:'#9a713c',items:[
      ['👤','個人專用','Personal','../learn/index.html?view=personal','原有個人中心'],
      ['📄','履歷表','Resume','https://claude.ai/artifact/V8zDYzGdABrWHfRtE9vKNj','中英文・只有本人登入才能開'],
      ['🧰','全部工具','All tools','../learn/index.html?view=personal&section=tools','個人專用工具'],
      ['⌨️','嘸蝦米','Boshiamy','../learn/apps/personal/boshiamy.html#boshiamy-study','輸入法練習'],
      ['📈','台股財報','TWSE','../modules/twse-stock-analyzer.html','財報研究'],
      ['🗂️','個人管理','Life Manager','../modules/life-manager.html','個人生活'],
      ['✈️','旅遊規劃','Travel','../modules/travel-planner.html','旅行'],
      ['🎬','影片分析','Video Analysis','../modules/video-analyzer.html','影片工具'],
      ['📊','AI 簡報','AI Presentation','../modules/ai-ppt-generator.html','簡報'],
      ['🎨','漫畫','Manga','../modules/manga-generator.html','創作'],
      ['🎞️','小說影片','Novel Video','../modules/novel-to-video.html','小說影片'],
      ['🔎','OCR','OCR','../modules/ocr-tool.html','文字辨識'],
      ['🎱','樂透統計','Lottery','../modules/lottery-ai.html','統計'],
      ['🕹️','小遊戲','Arcade','../games/index.html','像素小遊戲・無限關・記進度・可選關選角色'],
      ['💰','PSJERP 財務','ERP Finance','https://saintdou-weng.github.io/PSJERP/?s=fin','ERP 原入口']]}
  ];
  window.ACC_OS_GROUPS=GROUPS;

  var me=document.currentScript;
  var BASE=me&&me.src?new URL('.',me.src).href:new URL('/vrt-acc-flow-cost/os/',location.href).href;
  function abs(p){try{return new URL(p,BASE).href;}catch(e){return p;}}
  function lang(){try{return localStorage.getItem('acc_os_hub_lang')||'zh';}catch(e){return 'zh';}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var inFrame=false;try{inFrame=window.top!==window.self;}catch(e){inFrame=true;}
  if(inFrame){window.ACCMenu={open:function(){},close:function(){},groups:GROUPS};return;}

  var css='#accMenuBtn{position:fixed;left:12px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:9;border:0;border-radius:999px;padding:8px 12px;background:#183247;color:#fff;font:700 13px system-ui,-apple-system,"Noto Sans TC",sans-serif;box-shadow:0 6px 18px rgba(16,40,60,.28);cursor:pointer;opacity:.92}'+
    '#accMenuBtn:hover{opacity:1}'+
    '#accMenuVeil{position:fixed;inset:0;z-index:2147482000;background:rgba(12,30,44,.45);display:none}'+
    '#accMenu{position:fixed;z-index:2147482001;top:0;bottom:0;left:0;width:min(360px,90vw);background:#f4f7fa;color:#182d40;box-shadow:10px 0 40px rgba(0,0,0,.25);transform:translateX(-105%);transition:transform .22s;display:flex;flex-direction:column;font:14px/1.45 system-ui,-apple-system,"Noto Sans TC",sans-serif}'+
    '#accMenu.on{transform:none}#accMenu header{display:flex;align-items:center;gap:8px;padding:14px;background:#183247;color:#fff}#accMenu header b{font-size:16px}#accMenu header small{display:block;opacity:.75;font-size:11px}'+
    '#accMenu header button{margin-left:auto;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:10px;padding:6px 10px;font:inherit;cursor:pointer}'+
    '#accMenu .am-body{overflow:auto;padding:10px 10px 24px;-webkit-overflow-scrolling:touch}'+
    '#accMenu a.am-row,#accMenu summary{display:flex;align-items:center;gap:9px;padding:11px 12px;margin:5px 0;border-radius:12px;background:#fff;border:1px solid #dce5ed;color:#1b3348;text-decoration:none;font-weight:700;cursor:pointer;list-style:none}'+
    '#accMenu summary::-webkit-details-marker{display:none}#accMenu summary:after{content:"▾";margin-left:auto;color:#7a8b9b}#accMenu details[open] summary:after{content:"▴"}'+
    '#accMenu details[open] summary{background:var(--t);color:#fff;border-color:var(--t)}'+
    '#accMenu .am-sub{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:2px 2px 6px}#accMenu .am-sub a{display:block;padding:9px 10px;border-radius:10px;background:#fff;border:1px solid #e1e8ef;color:#1b3348;text-decoration:none;font-size:13px;font-weight:650}'+
    '#accMenu .am-sub a small{display:block;font-weight:400;color:#6a7c8d;font-size:11px}#accMenu .am-sub a.cur{border-color:var(--t);box-shadow:inset 0 0 0 1px var(--t)}'+
    '#accMenu .am-more{font-size:12px;color:#556a7d;text-decoration:none;display:block;text-align:right;padding:2px 6px 8px}';
  var st=document.createElement('style');st.textContent=css+"#accMenu .am-style-strip{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px}#accMenu .am-style-btn{border:1px solid #b8cad7;background:#e6eff6;color:#142d40;border-radius:8px;min-height:34px;padding:4px 8px;font:inherit;cursor:pointer}#accMenu .am-style-btn:disabled{opacity:.38;cursor:default}#accMenu .am-group-row{margin:5px 0}#accMenu .am-summary{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;text-align:start;padding:10px 12px;border:1px solid #c5d5e2;border-radius:11px;background:#e5eef6;color:#173145;font:700 14px system-ui;cursor:pointer}#accMenu .am-summary:after{content:'▸';margin-inline-start:auto}#accMenu .am-summary[aria-expanded=true]:after{content:'▾'}#accMenu .am-summary[aria-expanded=true]{box-shadow:inset 0 0 0 1px #7490a7}#accMenu .am-sub{grid-template-columns:repeat(2,minmax(0,1fr))}#accMenu .am-sub a{box-sizing:border-box;min-height:66px;overflow-wrap:anywhere}#accMenu .am-sub a small{color:inherit;opacity:.78}#accMenu .am-custom{background:var(--am-bg)!important;color:var(--am-ink)!important}#accMenu .am-edit-row{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}#accMenu .am-edit-row input[type=color]{width:34px;height:34px;padding:1px;border:1px solid #b8cad7;background:#fff;border-radius:8px}#accMenu [hidden]{display:none!important}[data-acc-palette-dock]{display:inline-flex;align-items:center;flex:none}[data-acc-palette-dock]:empty{display:none}[data-acc-palette-dock] .am-top-palette{display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:36px;padding:2px 7px;border:1px solid #a6b7c5;border-radius:10px;background:#edf4fa;color:#17354b;font-size:19px;cursor:pointer}";(document.head||document.documentElement).appendChild(st);

  (function(){
  const A=document.createElement('style');A.textContent="#accMenu{width:min(315px,86vw);background:#f4f7fb;color:#172f45;box-shadow:8px 0 30px #0d29462e}#accMenu>header{background:#f4f7fb;color:#172f45;padding:12px 12px 11px;border-bottom:1px solid #ccd8e5;min-height:60px;box-sizing:border-box}#accMenu>header .am-mark{background:linear-gradient(135deg,#2563eb,#1d4ed8);border-radius:10px;display:grid;place-items:center;color:#fff;height:38px;width:38px;font-weight:800;flex:none}#accMenu>header .am-heading{min-width:0;flex:1}#accMenu>header .am-heading small{color:#556b7f;opacity:1}#accMenu>header button{background:#e7eff8;color:#172f45;border:1px solid #c7d5e3;min-height:38px;min-width:38px}#accMenu .am-search[hidden]{display:none!important}#accMenu .am-search{display:flex;align-items:center;gap:7px;margin:9px 10px 4px;padding:5px 9px;border:1px solid #c6d4e2;border-radius:9px;background:#fff}#accMenu .am-search input{flex:1;min-width:0;width:100%;background:transparent;color:#172f45;border:0;min-height:30px;font:inherit}#accMenu>.am-style-strip{margin:4px 10px 5px}#accMenu>.am-style-strip .am-style-btn{min-height:37px}#accMenu .am-body{flex:1;overscroll-behavior:contain;padding:0 9px calc(20px + env(safe-area-inset-bottom,0px))}#accMenu .am-summary{background:#edf3fa;background:color-mix(in srgb,var(--am-accent,#2563eb) 10%,#fff);border:0;border-inline-start:4px solid var(--am-accent,#2563eb);min-height:44px;gap:8px;padding:8px 10px;text-align:start;box-shadow:none}#accMenu .am-summary[aria-expanded=true]{box-shadow:none;background:#e5eef8;background:color-mix(in srgb,var(--am-accent,#2563eb) 16%,#fff)}#accMenu .am-summary.am-custom{background:color-mix(in srgb,var(--am-accent,#2563eb) 18%,#fff)!important;color:#172f45!important}#accMenu .am-summary .am-count{color:inherit;font-size:11px;font-weight:600;min-width:15px}#accMenu .am-icon{display:inline-grid;place-items:center;width:22px;flex:none}#accMenu .am-label{flex:1;min-width:0;overflow-wrap:anywhere}#accMenu .am-summary:after{margin-inline-start:0}#accMenu .am-sub{display:block;padding:3px 0 0 11px}#accMenu .am-sub a,#accMenu a.am-row{display:flex;align-items:center;gap:8px;min-height:43px;padding:7px 9px;margin:0;border-color:transparent;background:transparent;color:#173149;font-weight:650;text-decoration:none}#accMenu .am-sub a:hover,#accMenu a.am-row:hover{background:#e7eef9}#accMenu .am-sub a.cur{border-color:transparent;box-shadow:inset 3px 0 #2563eb;background:#deeafa;color:#153f8f}#accMenu .am-more{padding:1px 5px 7px;color:#315b88}#accMenu .am-empty{padding:12px;color:#516779}#accMenu .am-item{margin-bottom:1px}#accMenuBtn.am-in-header{position:static;opacity:1;flex:none;min-width:38px;min-height:36px;padding:1px 7px;border-radius:9px;background:#edf4fa;color:#17354b;border:1px solid #9aadc1;box-shadow:none;z-index:auto;font-size:12px}#accMenuBtn:focus-visible,#accMenu button:focus-visible,#accMenu a:focus-visible{outline:2px solid #2563eb;outline-offset:2px}";document.head.append(A);
  const D=document, KEY='psj_acc_sidebar_preferences_v1';
  let prefs={};try{prefs=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(_){}
  if(typeof prefs!=='object'||Array.isArray(prefs))prefs={};
  for(const k of ['orders','colors','fold'])if(!prefs[k]||typeof prefs[k]!=='object'||Array.isArray(prefs[k]))prefs[k]={};
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}};
  const safeColor=(v)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null;
  const e=(tag,txt,cls)=>{const n=D.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
  const label=(zh,en)=>lang()==='en'?en:zh;
  const button=(txt,action,aria)=>{const b=e('button',txt,'am-style-btn');b.type='button';if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',action);return b};
  const navName=(x)=>lang()==='en'?x[2]:x[1];
  const ids=(scope,list)=>Array.from(new Set([...(Array.isArray(prefs.orders[scope])?prefs.orders[scope]:[]),...list])).filter(k=>list.includes(k));
  const skin=(n,key,base='#ffffff',strong=false)=>{const v=safeColor(prefs.colors[key]);if(!v)return;const x=parseInt(v.slice(1),16),rgb=[x>>16,(x>>8)&255,x&255],light=[.2126,.7152,.0722].reduce((a,w,i)=>a+w*rgb[i],0);n.style.setProperty('--am-bg',v);n.style.setProperty('--am-ink',light>142?'#132638':'#ffffff');n.classList.add('am-custom');};
  function paintEditable(row,key,name,scope,sequence,again){
    const controls=e('span','','am-edit-row');const idx=sequence.indexOf(key);
    for(const [delta,glyph] of [[-1,'↑'],[1,'↓']]){const b=button(glyph,()=>{const seq=[...sequence];const j=idx+delta;if(j<0||j>=seq.length)return;[seq[idx],seq[j]]=[seq[j],seq[idx]];prefs.orders[scope]=seq;save();again();},label(delta<0?'前移：':'後移：',delta<0?'Move earlier: ':'Move later: ')+name);b.disabled=idx+delta<0||idx+delta>=sequence.length;controls.append(b)}
    const color=e('input');color.type='color';color.value=safeColor(prefs.colors[key])||'#ffffff';color.setAttribute('aria-label',label('顏色：','Color: ')+name);color.onchange=()=>{prefs.colors[key]=color.value;save();again()};controls.append(color,button('↺',()=>{delete prefs.colors[key];save();again()},label('恢復預設色：','Restore default color: ')+name));
    row.append(controls);
  }
  const match=(href)=>{try{const u=new URL(href),p=new URL(location.href),params=q=>[...q.searchParams].filter(([k])=>k!=='v'&&k!=='source'&&k!=='vrtos').sort();return u.origin===p.origin&&u.pathname===p.pathname&&JSON.stringify(params(u))===JSON.stringify(params(p))&&(u.hash?u.hash===p.hash:true)}catch(_){return false}};
  const groupKeys=GROUPS.filter(g=>g.id!=='law').map(g=>g.id), panelUI={editing:false};
  function addPalette(){
    const native=D.getElementById('vpBtn');let d=D.querySelector('[data-acc-palette-dock]');
    if(!d&&native&&/\/vrt-acc-flow-cost\/modules\//.test(location.pathname)){
      const heading=D.querySelector('body > header:not(#accMenu header), body > main > header, body > .app > header');
      if(heading){d=e('span');d.setAttribute('data-acc-palette-dock','');heading.append(d);}
    }
    if(!d||!native||d.querySelector('.am-top-palette'))return false;
    if(!D.getElementById('acc-palette-direct-loader')){
      const loader=e('script');loader.id='acc-palette-direct-loader';loader.async=true;loader.src=abs('../shared/acc-palette-direct-v1.js?v=20261220.1');D.head.append(loader);
    }
    const b=button('🎨',ev=>{ev.stopPropagation();if(window.vrtPalette&&typeof window.vrtPalette.open==='function')window.vrtPalette.open(b);else native.click()},label('調色盤','Color palette'));b.title=label('調色盤','Color palette');b.className='am-top-palette';d.append(b);native.style.setProperty('display','none','important');return true;
  }
  function paletteReady(){
    if((!D.querySelector('[data-acc-palette-dock]')&&!/\/vrt-acc-flow-cost\/modules\//.test(location.pathname))||addPalette())return;
    const obs=new MutationObserver(()=>{if(addPalette())obs.disconnect()});
    obs.observe(D.body,{childList:true,subtree:true});setTimeout(()=>obs.disconnect(),30000);
  }
  function renderPanel(){
    const previous=panel.querySelector('.am-body')?.scrollTop||0;panel.replaceChildren();
    const applyFilter=()=>{
      const q=search.value.trim().toLocaleLowerCase(),ws=q.split(/\s+/).filter(Boolean);
      let count=0;
      for(const g of body.querySelectorAll('.am-group')){
        const rows=[...g.querySelectorAll('.am-item')], title=g.dataset.search;
        let matched=0;
        for(const row of rows){const ok=!ws.length||ws.every(w=>(title+' '+row.dataset.search).includes(w));row.hidden=!ok;if(ok)matched++;}
        g.hidden=!!ws.length&&!matched;
        count+=matched;
        const toggle=g.querySelector('.am-summary'), content=g.querySelector('.am-group-contents');
        const show=ws.length?matched>0:toggle.dataset.open==='1';
        toggle.setAttribute('aria-expanded',String(show));content.hidden=!show;
      }
      empty.hidden=!ws.length||count>0;
    };
    const head=e('header'), mark=e('span','PSJ','am-mark'), name=e('div','','am-heading');
    name.append(e('b','ACC Flow'),e('small',label('主選單・學習與個人','Main navigation · Learning and personal')));
    const findBtn=button('🔎',()=>showSearch(finder.hidden),label('搜尋選單','Search menu'));
    head.append(mark,name,findBtn,button('✕',close,label('關閉選單','Close menu')));
    const finder=e('label','','am-search'), search=e('input');search.type='search';search.value=panelUI.query||'';
    finder.id='acc-menu-finder';findBtn.setAttribute('aria-controls',finder.id);
    function showSearch(show,focus=true){panelUI.find=show;finder.hidden=!show;
      findBtn.setAttribute('aria-expanded',String(show));
      if(show&&focus)search.focus({preventScroll:true});
      if(!show&&search.value){search.value='';panelUI.query='';applyFilter();}
    }
    showSearch(!!panelUI.find,false);
    search.placeholder=label('搜尋功能、分類或頁名','Search menu');search.autocomplete='off';search.setAttribute('aria-label',label('搜尋選單','Search menu'));
    finder.append(e('span','🔎'),search);search.addEventListener('input',()=>{panelUI.query=search.value;applyFilter();});
    const body=e('div','','am-body'), tools=e('div','','am-style-strip'), t=button(panelUI.editing?label('完成排版','Finish editing'):label('⚙ 選單外觀與順序','⚙ Menu appearance and order'),()=>{panelUI.editing=!panelUI.editing;panelUI.query='';renderPanel();panel.querySelector('.am-style-strip button')?.focus()});t.setAttribute('aria-pressed',String(panelUI.editing));tools.append(t);
    if(panelUI.editing)tools.append(button(label('恢復原順序','Reset order'),()=>{prefs.orders={};save();renderPanel()}));
    const empty=e('div',label('找不到符合的選單項目','No matching menu items'),'am-empty');empty.hidden=true;
    function pin(text,url){const a=e('a',text,'am-row');a.href=url;body.append(a)}
    pin(label('🏠 ACC 首頁','🏠 ACC Home'),abs('../index.html'));
    const groupSequence=ids('groups',groupKeys);
    for(const key of groupSequence){
      const g=GROUPS.find(x=>x.id===key), groupName=label(g.zh,g.en), itemKeys=g.items.map(x=>g.id+':'+x[3]), order=ids(g.id,itemKeys);
      const wrap=e('div','','am-group'), nameRow=e('div','','am-group-row'), more=e('div','','am-group-contents'), foldKey=g.id;
      const id='acc-menu-group-'+key;more.id=id;wrap.dataset.search=(groupName+' '+g.zh+' '+g.en).toLocaleLowerCase();
      const defaultOpened=g.items.some(x=>match(abs(x[3])));
      let expanded=typeof prefs.fold[foldKey]==='boolean'?prefs.fold[foldKey]:defaultOpened;
      const summary=button('',()=>{if(search.value.trim()){search.value='';panelUI.query='';applyFilter();return}expanded=!expanded;prefs.fold[foldKey]=expanded;save();updateFold()});
      summary.append(e('span',g.icon,'am-icon'),e('span',groupName,'am-label'),e('span',String(g.items.length),'am-count'));
      summary.style.setProperty('--am-accent',safeColor(prefs.colors[g.id])||g.color);
      summary.className='am-summary';summary.setAttribute('aria-controls',id);skin(summary,g.id);
      function updateFold(){summary.dataset.open=expanded?'1':'0';summary.setAttribute('aria-expanded',String(expanded));more.hidden=!expanded;}
      updateFold();nameRow.append(summary);
      if(panelUI.editing)paintEditable(nameRow,key,groupName,'groups',groupSequence,renderPanel);
      wrap.append(nameRow,more);body.append(wrap);
      const links=e('div','','am-sub');more.append(links);
      const moreLink=e('a',label('開分類首頁 →','Open category →'),'am-more');moreLink.href=abs('index.html?view='+g.id);more.append(moreLink);
      for(const itemID of order){
        const x=g.items[itemKeys.indexOf(itemID)], item=e('div','','am-item'), l=e('a',x[0]+' '+navName(x));l.href=abs(x[3]); if(match(l.href)){l.classList.add('cur');l.setAttribute('aria-current','page')}
        rowText(l,x);item.dataset.search=[x[1],x[2],x[3],x[4]].join(' ').toLocaleLowerCase();skin(l,itemID);item.append(l);
        if(panelUI.editing)paintEditable(item,itemID,navName(x),key,order,renderPanel);links.append(item);
      }
    }
    pin(label('🌐 Audit・全球法規 →','🌐 Audit · Global Law →'),'https://saintdou-weng.github.io/ac-audit/ac_audit_platform_v1.html#audit-global-law');
    pin(label('💰 會計 → PSJERP 財務','💰 Accounting → PSJERP Finance'),'https://saintdou-weng.github.io/PSJERP/?s=fin');
    function rowText(a,x){a.textContent='';a.append(e('span',x[0],'am-icon'),e('span',navName(x),'am-label'));if(x[4])a.title=x[4];}
    body.append(empty);panel.append(head,finder,tools,body);applyFilter();body.scrollTop=previous;
  }
  function open(withSearch=false){if(!panel)return;panelUI.editing=false;panelUI.query='';panelUI.find=withSearch===true;renderPanel();panel.inert=false;panel.setAttribute('aria-hidden','false');veil.style.display='block';btn?.setAttribute('aria-expanded','true');requestAnimationFrame(()=>panel.classList.add('on'));(panelUI.find?panel.querySelector('.am-search input'):panel.querySelector('header button:last-child'))?.focus();}
  function close(){panel.classList.remove('on');veil.style.display='none';panel.inert=true;panel.setAttribute('aria-hidden','true');panelUI.editing=false;btn?.setAttribute('aria-expanded','false');btn?.focus({preventScroll:true});}
  let panel, btn, veil;
  function mount(){
    if(D.getElementById('accMenu'))return;
    veil=e('div');veil.id='accMenuVeil';veil.onclick=close;
    panel=e('nav');panel.id='accMenu';panel.inert=true;panel.setAttribute('aria-hidden','true');panel.setAttribute('aria-label','PSJ ACC Flow menu');
    D.body.append(veil,panel);
    const native=D.querySelector('[data-acc-main-toggle]');
    if(native){btn=native;btn.setAttribute('aria-controls','accMenu');btn.setAttribute('aria-expanded','false');btn.addEventListener('click',()=>{if(!panel.inert)close();else open();});}
    else if(!(me&&me.hasAttribute('data-nobutton'))){btn=button('PSJ',()=>{if(!panel.inert)close();else open();},label('主選單','Main navigation'));btn.title=label('主選單','Main navigation');btn.className='';btn.id='accMenuBtn';btn.setAttribute('aria-controls','accMenu');btn.setAttribute('aria-expanded','false');
      const topDock=/^\/vrt-acc-flow-cost\/(?:index\.html)?$/.test(location.pathname)&&!new URLSearchParams(location.search).has('legacy')?D.querySelector('.app-header .header-row'):null;
      if(topDock){btn.textContent='☰';btn.classList.add('am-in-header');topDock.prepend(btn);}else D.body.append(btn);}
    panel.addEventListener('click',ev=>{if(ev.target.closest('a[href]'))close();});
    D.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.inert){ev.preventDefault();close();}});
    window.ACCMenu={open,openSearch:()=>open(true),close,groups:GROUPS};paletteReady();
  }
  window.ACCMenu={open:()=>{mount();open()},groups:GROUPS};
  if(D.body)mount();else D.addEventListener('DOMContentLoaded',mount,{once:true});
})();
})();
