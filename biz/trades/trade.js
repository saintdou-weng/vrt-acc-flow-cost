/* 365 行學堂・行業頁渲染器（2026-11-30）
   每個行業＝一個 HTML＋一個資料檔（window.TRADE），內容 10 大區：
   開業準備、開辦預算、日常營運 SOP、人員與排班、採購／庫存、收銀與帳務、成本與定價（含損益兩平試算）、常用表單、KPI、常見問題與風險、名詞中英對照。
   排程每週加一個行業：新增資料檔＋HTML，並登記到 trades-list.js。 */
(function(){'use strict';
 const D=window.TRADE;if(!D)return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
 const cur=D.currency||'US$';
 const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
 const table=(head,rows,numCols=[])=>'<div class="tw"><table class="t"><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(numCols.includes(i)?' class="num"':'')+'>'+c+'</td>').join('')+'</tr>').join('')+'</table></div>';
 const SEC=[['prep','開業準備'],['budget','開辦預算'],['sop','日常 SOP'],['staff','人員排班'],['stock','採購庫存'],['cash','收銀帳務'],['price','成本定價'],['forms','常用表單'],['kpi','KPI'],['risk','問題風險'],['gl','名詞中英']];
 document.title=D.name+'｜365 行學堂';
 document.body.insertAdjacentHTML('afterbegin','<header><div class="logo">'+esc(D.icon)+'</div><div><b>'+esc(D.name)+'</b><small>365 行學堂 · '+esc(D.en)+'</small></div><div class="sp"></div><a class="btn" href="index.html">全部行業</a></header><nav class="tabs" id="tabs">'+SEC.map(s=>'<a href="#'+s[0]+'">'+s[1]+'</a>').join('')+'</nav><main id="main"></main>');
 const m=document.getElementById('main');let h='',n=0;
 const card=(id,title,sub,body)=>{n++;h+='<section class="card" id="'+id+'"><h2><span class="n">'+n+'</span>'+esc(title)+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+body+'</section>';};
 h+='<div class="hero"><div class="big">'+esc(D.icon)+'</div><h1>'+esc(D.name)+'</h1><p>'+D.one+'</p><div class="chips">'+(D.chips||[]).map(c=>'<span class="chip">'+esc(c)+'</span>').join('')+'</div></div>';
 card('prep','開業準備：從無到開幕',D.prepNote||'',D.prep.map((p,i)=>'<div class="phase"><h3>'+(i+1)+'. '+esc(p[0])+(p[1]?' <small style="color:var(--muted);font-weight:600">（'+esc(p[1])+'）</small>':'')+'</h3>'+ul(p[2])+'</div>').join(''));
 let tot=0;D.budget.forEach(b=>tot+=b[1]);
 card('budget','開辦預算（示意）',D.budgetNote||'數字為教學示意，實際依地點、規模、裝潢等級差很多。',table(['項目','金額（'+cur+'）','說明'],D.budget.map(b=>[esc(b[0]),fmt(b[1]),esc(b[2])]).concat([['合計',fmt(tot),'']]),[1]).replace(/<tr><td>合計/,'<tr class="tot"><td>合計'));
 card('sop','日常營運 SOP','把「誰、什麼時候、做什麼、做到什麼程度」寫清楚，換人做結果也一樣。','<div class="cols">'+D.sop.map(s=>'<div class="phase"><h3>'+esc(s[0])+'</h3><ol style="margin:4px 0;padding-left:20px">'+s[1].map(x=>'<li>'+x+'</li>').join('')+'</ol></div>').join('')+'</div>'+(D.sopTip?'<div class="tip">💡 '+D.sopTip+'</div>':''));
 card('staff','人員與排班',D.staff.note||'',table(['職務','人數','主要工作'],D.staff.roles.map(r=>[esc(r[0]),esc(r[1]),r[2]]))+'<h3 style="font-size:15px;margin:12px 0 4px">排班範例</h3>'+table(['班別','時間','人數／說明'],D.staff.shifts.map(r=>r.map(esc)))+(D.staff.pay?'<div class="tip">💰 '+D.staff.pay+'</div>':''));
 card('stock','採購與庫存',D.stock.note||'',table(['品項','用途','叫貨原則'],D.stock.items.map(r=>r.map(esc)))+ul(D.stock.tips));
 card('cash','收銀與帳務',D.cash.note||'','<div class="cols"><div class="phase"><h3>每一筆結帳</h3><ol style="margin:4px 0;padding-left:20px">'+D.cash.flow.map(x=>'<li>'+x+'</li>').join('')+'</ol></div><div class="phase"><h3>每日／每月關帳</h3>'+ul(D.cash.close)+'</div></div>'+(D.cash.oops?'<div class="oops">⚠️ '+D.cash.oops+'</div>':''));
 const P=D.price;
 card('price','成本與定價',P.note||'',table(['服務／商品','時長／規格','售價（'+cur+'）','變動成本','每單貢獻'],P.menu.map(r=>[esc(r[0]),esc(r[1]),fmt(r[2]),esc(r[3]),fmt(r[4])]),[2,4])+'<h3 style="font-size:15px;margin:14px 0 4px">🧮 損益兩平試算</h3><div class="calc"><label>每月固定成本（'+cur+'）<input id="cF" type="number" min="0" value="'+P.calc.fixed+'"></label><label>平均客單價（'+cur+'）<input id="cP" type="number" min="0" value="'+P.calc.price+'"></label><label>變動成本率（%）<input id="cV" type="number" min="0" max="99" value="'+P.calc.var+'"></label><label>每日最多可接客數<input id="cC" type="number" min="1" value="'+P.calc.cap+'"></label><label>每月營業天數<input id="cD" type="number" min="1" max="31" value="'+(P.calc.days||30)+'"></label></div><div class="res" id="cR" aria-live="polite"></div>'+(P.tip?'<div class="tip">💡 '+P.tip+'</div>':''));
 card('forms','常用表單','開店第一天就該準備好的表單，紙本或試算表都可以。',table(['表單','什麼時候用','主要欄位'],D.forms.map(r=>r.map(esc))));
 card('kpi','KPI 關鍵指標','每天看前 3 個，每月看全部。參考值為教學示意。','<div class="kpis">'+D.kpi.map(k=>'<div class="kpi"><b>'+esc(k[0])+'</b><span class="f">'+esc(k[1])+'</span><div class="ex">'+esc(k[2])+'</div></div>').join('')+'</div>');
 card('risk','常見問題與風險','<span class="lv h">高</span>先處理　<span class="lv m">中</span>要有對策　<span class="lv l">低</span>留意即可','<div class="faq">'+D.risks.map(r=>'<details><summary><span class="lv '+r[0]+'">'+({h:'高',m:'中',l:'低'}[r[0]])+'</span>'+esc(r[1])+'</summary><p style="margin:6px 0 2px">'+r[2]+'</p></details>').join('')+'</div>');
 card('gl','名詞中英對照','','<input class="gsearch" id="gq" placeholder="搜尋：中文或英文"><div class="gl" id="glist"></div>');
 h+='<p class="note">'+esc(D.name)+' · 365 行學堂 · 上架 '+esc(D.date||'')+'。數字為教學示意；營業登記、衛生、消防、勞動等規定各地不同，開業前請向當地主管機關確認。</p>';
 m.innerHTML=h;
 const calc=()=>{const v=id=>Math.max(0,+document.getElementById(id).value||0);const F=v('cF'),Pp=v('cP'),V=Math.min(99,v('cV')),C=Math.max(1,v('cC')),Dd=Math.max(1,v('cD'));const cm=Pp*(1-V/100),r=document.getElementById('cR');if(cm<=0){r.innerHTML='<div class="r1">每單沒有貢獻</div><small>售價要高於變動成本才可能回本。</small>';return;}const month=Math.ceil(F/cm),day=Math.ceil(month/Dd),u=Math.min(100,day/C*100);r.innerHTML='<div class="r1">每月要 '+fmt(month)+' 位客人 · 每天約 '+fmt(day)+' 位</div><div class="gauge"><i style="width:'+u.toFixed(0)+'%"></i></div><small>每單貢獻 '+cur+fmt(cm)+' · 每天需達最大接客量的 '+u.toFixed(0)+'%'+(u>=80?' — 偏高，要降成本或提高客單價':u>=50?' — 可行，但要穩定客源':' — 門檻不高')+'</small>';};
 m.querySelectorAll('.calc input').forEach(i=>i.addEventListener('input',calc));calc();
 const gl=q=>{q=(q||'').trim().toLowerCase();document.getElementById('glist').innerHTML=D.glossary.filter(g=>!q||g.join(' ').toLowerCase().includes(q)).map(g=>'<div class="it"><b>'+esc(g[0])+'</b> · '+esc(g[1])+'<small>'+esc(g[2])+'</small></div>').join('')||'<p class="sub">找不到，換個關鍵字試試。</p>';};
 document.getElementById('gq').addEventListener('input',e=>gl(e.target.value));gl('');
 const tabs=[...document.querySelectorAll('#tabs a')];
 const spy=()=>{let cur=tabs[0];for(const a of tabs){const s=document.querySelector(a.getAttribute('href'));if(s&&s.getBoundingClientRect().top<140)cur=a;}tabs.forEach(a=>a.classList.toggle('on',a===cur));};
 addEventListener('scroll',spy,{passive:true});spy();
})();
