/* ACC Flow 自動連載課程渲染器（2026-11-30）
   每個連載＝一個 HTML＋一個資料檔（*.data.js，window.AC_SERIES）。
   排程每次只在資料檔的 lessons 陣列尾端加一課，這支程式負責：目錄、課文、範例提示詞複製、小測驗與成績（存本機）。
   章節用 section.lesson，學習中心的 reading-progress.js 會自動記錄閱讀位置。 */
(function(){'use strict';
 const S=window.AC_SERIES;if(!S)return;
 const KEY='ac_series_quiz_'+S.id;
 const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
 const keep=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let done=load();
 const main=document.createElement('main');main.id='series';
 function quizHtml(L){
  if(!L.quiz||!L.quiz.length)return '';
  return '<div class="quiz"><h3>✅ 小測驗</h3>'+L.quiz.map((q,i)=>'<div class="q" data-l="'+L.no+'" data-i="'+i+'"><p>'+(i+1)+'. '+esc(q[0])+'</p><div class="opts">'+q[1].map((o,j)=>'<button type="button" data-j="'+j+'">'+esc(o)+'</button>').join('')+'</div><div class="why" hidden></div></div>').join('')+'<div class="score" id="score-'+L.no+'"></div></div>';
 }
 function status(L){const r=done[L.no];if(!r)return '<span class="st">未測驗</span>';return '<span class="st'+(r.right===r.total?' ok':'')+'">'+(r.right===r.total?'✔ ':'')+r.right+'/'+r.total+'</span>';}
 function render(){
  const ls=S.lessons;
  let h='<div class="hero"><div class="big">'+esc(S.icon||'📘')+'</div><h1>'+esc(S.title)+'</h1><p>'+esc(S.intro||'')+'</p><div class="chips"><span>已上架 '+ls.length+' 課</span>'+(S.next?'<span>下一課：'+esc(S.next)+'</span>':'')+'<span>每課附小測驗</span></div></div>';
  h+='<nav class="toc" aria-label="課程目錄"><h2>📋 目錄</h2><ol>'+ls.map(L=>'<li><a href="#lesson-'+L.no+'">第 '+L.no+' 課　'+esc(L.title)+'</a>'+status(L)+'</li>').join('')+'</ol>'+(S.next?'<p class="soon">⏳ 新課陸續上架中，下一課：'+esc(S.next)+'</p>':'')+'</nav>';
  h+=ls.map(L=>'<section class="lesson" id="lesson-'+L.no+'" data-title="第 '+L.no+' 課 '+esc(L.title)+'"><h2><span class="lno">第 '+L.no+' 課</span>'+esc(L.title)+'</h2>'+(L.goal?'<p class="goal">🎯 '+esc(L.goal)+'</p>':'')+L.html+quizHtml(L)+'</section>').join('');
  h+='<p class="foot">'+esc(S.title)+' · 內容為教學用途，依可靠資料整理；新課上架日期見各課。</p>';
  main.innerHTML=h;
  for(const L of ls){if(done[L.no])showScore(L.no);}
 }
 function showScore(no){const r=done[no],el=document.getElementById('score-'+no);if(el&&r)el.textContent='上次成績：'+r.right+' / '+r.total+(r.right===r.total?'　全對！':'　可再試一次');}
 main.addEventListener('click',e=>{
  const c=e.target.closest('button.copy');
  if(c){const t=c.parentElement.querySelector('.txt')?.textContent||'';navigator.clipboard?.writeText(t).then(()=>{c.textContent='已複製';setTimeout(()=>c.textContent='複製',1200)}).catch(()=>{});return;}
  const b=e.target.closest('.q .opts button');if(!b)return;
  const q=b.closest('.q');if(q.dataset.answered)return;
  const L=S.lessons.find(x=>String(x.no)===q.dataset.l),item=L.quiz[+q.dataset.i],j=+b.dataset.j;
  q.dataset.answered=j===item[2]?'1':'0';
  q.querySelectorAll('button').forEach((x,k)=>{if(k===item[2])x.classList.add('right');else if(k===j)x.classList.add('wrong');});
  const why=q.querySelector('.why');why.hidden=false;why.textContent=(j===item[2]?'答對了！':'正確答案是「'+item[1][item[2]]+'」。')+(item[3]?' '+item[3]:'');
  const all=[...main.querySelectorAll('.q[data-l="'+L.no+'"]')];
  if(all.every(x=>x.dataset.answered)){done[L.no]={right:all.filter(x=>x.dataset.answered==='1').length,total:all.length,at:Date.now()};keep(done);showScore(L.no);const st=main.querySelector('.toc a[href="#lesson-'+L.no+'"]+.st');if(st)st.outerHTML=status(L);}
 });
 function init(){document.body.append(main);render();if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView();}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
