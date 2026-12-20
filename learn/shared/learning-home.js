/* Learning only: continue, filter courses, or browse local reading history. */
(()=>{
'use strict';
const d=document,R=ACReading,E=Admin.escape,box=d.getElementById('learningProgress'),content=d.getElementById('content');
if(d.documentElement.dataset.accScope!=='learning')return;
const params=new URLSearchParams(location.search),historyPage=params.get('focus')==='progress';
const categories=window.AC_LEARNING_CATEGORIES||{};
const subjects={
 garment:['Garment','ជំនាញកាត់ដេរ'],business:['Business','ការគ្រប់គ្រង'],science:['Science and engineering','វិទ្យាសាស្ត្រ'],creative:['AI and creative work','AI និងការច្នៃប្រឌិត'],manga:['Comics','រឿងគំនូរ'],personal:['Interests','ចំណាប់អារម្មណ៍'],classics:['Classics and culture','វប្បធម៌'],general:['Fundamentals','មុខវិជ្ជាមូលដ្ឋាន'],drinks:['Tea, coffee and wine','តែ កាហ្វេ និងស្រា']
};
const t=(z,e,k)=>Admin.l(z,e,k);
let course=Object.hasOwn(categories,params.get('category'))?params.get('category'):'';
let byCategory='',byState='',limit=12;
const stateNames=()=>({reading:t('進行中','In progress','កំពុងអាន'),completed:t('已完成','Completed','បានបញ្ចប់'),paused:t('已暫停','Paused','បានផ្អាក')});
const cat=t=>subjects[t]?Admin.l(categories[t],...subjects[t]):Admin.l('未分類','Uncategorized','មិនទាន់ចាត់ថ្នាក់');
const isCourse=path=>/^apps\/(learning|courses)\//.test(path);
const catalog=new Map();
for(const c of AC_CATALOG.filter(c=>c.group==='learning'))for(const a of c.links||[]){try{const path=R.id(a.url);if(isCourse(path))catalog.set(path,c)}catch(_){}}
function records(){try{return R.all()}catch(_){return []}}
function categoryOf(r){return Object.hasOwn(categories,r.category)?r.category:catalog.get(r.path)?.category||'other'}
function section(r){return r.chapter||(r.chapterIndex?t('第 '+r.chapterIndex+' 章','Chapter '+r.chapterIndex,'ជំពូក '+r.chapterIndex):t('已保存位置','Position saved','បានរក្សាទុកទីតាំង'))}
const fmt=ts=>new Intl.DateTimeFormat({zh:'zh-TW',en:'en-GB',km:'km-KH'}[Admin.lang()]||'zh-TW',{dateStyle:'short',timeStyle:'short'}).format(ts);
function recordHTML(r,showState){
 const name=stateNames()[r.status],path=new URL(r.path,location.href);
 return '<article class="ac-progress-item"><div><strong>'+E(r.title)+'</strong><small>'+E(cat(categoryOf(r))+' · '+name+' · '+section(r))+'</small><small>'+E(t('上次閱讀 ','Last opened ','អានចុងក្រោយ ')+fmt(r.updated))+'</small></div><a class="button primary" href="'+E(path.href)+'">'+E(t('續讀','Resume','បន្តអាន'))+'</a>'+(showState&&r.status!=='completed'?'<button type="button" data-read-state="'+E(r.path)+'">'+E(r.status==='reading'?t('暫停','Pause','ផ្អាក'):t('恢復','Resume tracking','បន្តតាមដាន'))+'</button>':'')+'</article>';
}
function options(k,group,label){
 return '<option value="">'+E(label)+'</option>'+group.map(([value,text])=>'<option value="'+value+'"'+(value===k?' selected':'')+'>'+E(text)+'</option>').join('');
}
const chooser=d.createElement('section');chooser.id='courses';chooser.className='ac-course-chooser';content.before(chooser);
function jumpCourse(next){
 course=next;const u=new URL(location.href);
 course?u.searchParams.set('category',course):u.searchParams.delete('category');
 history.replaceState(null,'',u);refresh();
}
function updateCourseCards(){
 for(const card of content.querySelectorAll('[data-tool-id]')){
  card.querySelector('.ac-read-card-progress')?.remove();
  const c=AC_CATALOG.find(x=>x.id===card.dataset.toolId),path=c?.links?.length?R.id(c.links[0].url):'';
  const r=path?R.get(path):null;
  card.hidden=!!course&&c?.category!==course;
  if(r){const label=d.createElement('p');label.className='ac-read-card-progress';label.textContent=(r.status==='completed'?'✓ '+stateNames().completed:'↻ '+section(r))+' · '+fmt(r.updated);card.append(label)}
 }
}
function refresh(){
 const saved=records().filter(r=>isCourse(r.path)),active=saved.filter(r=>r.status==='reading');
 const selected=saved.filter(r=>(!byState||r.status===byState)&&(!byCategory||categoryOf(r)===byCategory));
 const header='<div class="ac-continue-head"><h2 id="continue-reading">'+E(historyPage?t('閱讀歷史紀錄','Reading history','ប្រវត្តិអាន'):t('繼續上次閱讀','Continue reading','បន្តអាន'))+'</h2>'+(historyPage?'':'<a href="?view=learning&focus=progress">'+E(t('歷史紀錄 →','History →','ប្រវត្តិ →'))+'</a>')+'</div>';
 const filters='<div class="ac-history-controls"><label>'+E(t('課程分類','Category','ប្រភេទ'))+' <select id="ac-history-category">'+options(byCategory,[...Object.keys(categories),...(saved.some(r=>categoryOf(r)==='other')?['other']:[])].map(k=>[k,cat(k)]),t('全部分類','All categories','គ្រប់ប្រភេទ'))+'</select></label><label>'+E(t('閱讀狀態','Status','ស្ថានភាព'))+' <select id="ac-history-status">'+options(byState,Object.entries(stateNames()),t('全部狀態','All statuses','គ្រប់ស្ថានភាព'))+'</select></label></div>';
 const backup='<details class="ac-reading-backup"><summary>'+E(t('進度備份','Progress backup','បម្រុងទុកវឌ្ឍនភាព'))+'</summary><button type="button" id="ac-reading-export">'+E(t('匯出備份','Export backup','នាំចេញ'))+'</button> <button type="button" id="ac-reading-import">'+E(t('匯入進度','Import progress','នាំចូល'))+'</button><input id="ac-reading-file" type="file" accept=".json" hidden></details>';
 const rows=historyPage?selected.slice(0,limit):active.slice(0,3);
 const empty=historyPage?t('沒有符合條件的閱讀紀錄。','No matching reading records.','មិនមានប្រវត្តិត្រូវគ្នា។'):t('目前沒有進行中的課程。開始閱讀後會自動保存位置。','No courses in progress. Your position is saved when you start reading.','មិនមានមេរៀនកំពុងអាន។ ទីតាំងនឹងត្រូវបានរក្សាទុក។');
 box.hidden=false;
 box.innerHTML='<div class="ac-reading-summary" id="acReadingSummary">'+header+(historyPage?filters:'')+'<p class="ac-reading-count">'+E(historyPage?t('符合 '+selected.length+' 筆 · 紀錄保存在此瀏覽器。',selected.length+' results · Saved in this browser.',selected.length+' លទ្ធផល។'):t(active.length+' 項進行中',active.length+' in progress',active.length+' កំពុងអាន'))+'</p>'+(rows.length?rows.map(r=>recordHTML(r,historyPage)).join(''):'<p>'+E(empty)+'</p>')+(historyPage&&selected.length>limit?'<button type="button" id="ac-history-more">'+E(t('顯示更多','Show more','បង្ហាញបន្ថែម'))+'</button>':'')+(historyPage?backup:'')+'</div>';
 chooser.hidden=historyPage;
 if(!historyPage){
  const focus=d.activeElement?.id;
  chooser.innerHTML='<label>'+E(t('課程分類','Course category','ប្រភេទមេរៀន'))+' <select id="ac-course-category">'+options(course,Object.keys(categories).map(k=>[k,cat(k)]),t('全部課程','All courses','គ្រប់មេរៀន'))+'</select></label>';
  const sel=d.getElementById('ac-course-category');sel.onchange=()=>jumpCourse(sel.value);
  if(focus===sel.id)sel.focus({preventScroll:true});
  updateCourseCards();
  return;
 }
 const set=(id,fn)=>{const el=d.getElementById(id);if(el)el.onchange=()=>{fn(el.value);limit=12;refresh();d.getElementById(id).focus({preventScroll:true})}};
 set('ac-history-category',k=>byCategory=k);set('ac-history-status',k=>byState=k);
 const more=d.getElementById('ac-history-more');if(more)more.onclick=()=>{limit+=12;refresh()};
 const file=d.getElementById('ac-reading-file');
 d.getElementById('ac-reading-export').onclick=()=>Admin.download('AC_Reading_Progress_'+new Date().toISOString().slice(0,10)+'.json',{schema:'ac-reading-backup-v1',records:records()});
 d.getElementById('ac-reading-import').onclick=()=>file.click();
 file.onchange=async()=>{try{
  const f=file.files[0];if(!f)return;if(f.size>5*1024*1024)throw Error('進度檔過大');
  const data=JSON.parse(await f.text());
  if(data.schema!=='ac-reading-backup-v1'||!Array.isArray(data.records)||data.records.length>1000||!data.records.every(R.valid)||new Set(data.records.map(v=>v.path)).size!==data.records.length)throw Error('進度檔格式不正確，未匯入任何紀錄');
  const incoming=data.records.filter(v=>!R.get(v.path)||R.get(v.path).updated<v.updated);
  if(!incoming.length){Admin.toast('本機進度已是最新，沒有重複匯入。');return;}
  if(!confirm('將新增或更新 '+incoming.length+' 筆較新的閱讀紀錄；較新的本機紀錄會保留。是否匯入？'))return;
  Admin.download('AC_Reading_Before_Import.json',{schema:'ac-reading-backup-v1',records:records()});
  batching=true;
  try{incoming.forEach(R.put)}finally{batching=false;window.AC_HOME_REFRESH()}
  Admin.toast('已合併 '+incoming.length+' 筆進度。');
 }catch(e){Admin.toast(e.message,true)}};
 box.querySelectorAll('[data-read-state]').forEach(button=>button.onclick=()=>{
  const r=R.get(button.dataset.readState);
  if(!r||r.status==='completed')return;
  r.status=r.status==='reading'?'paused':'reading';r.updated=Date.now();
  try{R.put(r);window.AC_HOME_REFRESH()}catch(e){Admin.toast('未能儲存：'+e.message,true)}
 });
}
let batching=false;
new MutationObserver(refresh).observe(content,{childList:true});
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(R.prefix))window.AC_HOME_REFRESH()});
window.addEventListener('ac-reading-changed',()=>{if(!batching)refresh()});
refresh();
})();
