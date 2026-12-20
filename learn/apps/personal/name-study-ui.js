(() => {
'use strict';
const d=document,$=id=>d.getElementById(id),m=globalThis.ACCNameFate;
const form=$('profile'),input=$('fullName'),mode=$('method'),surn=$('surname'),grid=$('strokes'),live=$('status'),res=$('result');
let current=[],manual=new Map();
const sum=(a)=>a.join('＋');
function el(tag,text,cls){const e=d.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function parse(){
 const name=input.value.replace(/\s/gu,'');const chars=Array.from(name),s=+surn.value;
 if(chars.length<s+1||chars.length>s+2||chars.some(c=>!/^\p{Unified_Ideograph}$/u.test(c)))return null;
 return {chars,s};
}
function redraw(){
 const f=parse(),same=f&&f.chars.join('')===current.join('');
 if(!same)manual.clear();
 current=f?.chars||[];grid.replaceChildren();res.hidden=true;live.textContent='';
 if(!f)return;
 f.chars.forEach((c,i)=>{
  const detected=m.lookup(c,globalThis.ACC_NAME_STROKES)||null;
  if(mode.value==='manual'||!detected){
   const l=el('label'),v=el('input');v.type='number';v.min='1';v.max='100';v.step='1';v.inputMode='numeric';
   v.dataset.charIndex=i;v.placeholder='填筆畫';v.value=manual.get(i)||'';v.setAttribute('aria-label',c+' 的筆畫');
   v.addEventListener('input',()=>{manual.set(i,v.value);res.hidden=true;live.textContent='';});
   l.append(el('span',c+(i<f.s?'・姓':'・名')),v);grid.append(l);
  }else grid.append(el('span',c+' '+detected+' 畫','char'));
 });
}
function reading(e){
 e?.preventDefault();
 const f=parse();
 if(!f){res.hidden=true;live.textContent='請輸入中文姓名，並確認單姓／複姓；此頁支援一或兩字的名。';input.focus();return;}
 let missing=-1;
 const vals=f.chars.map((c,i)=>{
  const manualField=grid.querySelector('[data-char-index="'+i+'"]');
  const v=manualField?Number(manualField.value):m.lookup(c,globalThis.ACC_NAME_STROKES);
  if(!Number.isInteger(v)||v<1||v>100)missing=missing<0?i:missing;
  return v;
 });
 if(missing>=0){res.hidden=true;live.textContent='請補上「'+f.chars[missing]+'」的有效筆畫（1 至 100）。';grid.querySelector('[data-char-index="'+missing+'"]')?.focus();return;}
 const [sky,self,base,social,whole]=m.calc(vals.slice(0,f.s),vals.slice(f.s));
 const all=[sky,self,base,social,whole],tri=[sky,self,base];
 $('resultTitle').textContent=f.chars.join('')+'・命盤';
 $('basis').textContent=mode.value==='manual'?'筆畫口徑：手填（依你提供的字表）。':grid.querySelector('input')?'筆畫口徑：現代自動＋缺字手填，不是純康熙算法。':'筆畫口徑：Unicode 17 現代字形試算，不等同康熙字表。';
 $('digits').replaceChildren(...f.chars.map((char,i)=>{const tag=el('span',null,'char');tag.append(el('b',char),d.createTextNode(vals[i]+' 畫'));return tag;}));
 $('cards').replaceChildren(...all.map(x=>{
  const tile=el('article',null,'tile'+(x.id==='self'?' self':''));
  const heading=el('h3',x.name+'｜'+x.subtitle);
  const n=el('p');n.append(el('strong',x.n,'value'),d.createTextNode('畫 · '+x.kind),el('span',x.rating.label,'pill'));
  tile.append(heading,n,el('p',sum(x.values)+'＝'+x.n+(x.rating.used===x.n?'':'（取數理 '+x.rating.used+'）'),'muted'),el('p',x.role),el('p',x.rating.note+' 五行主題：'+x.theme[0]+'。'));
  return tile;
 }));
 const r1=m.relation(sky.kind,self.kind),r2=m.relation(self.kind,base.kind);
 $('trio').replaceChildren(el('strong',tri.map(x=>x.kind).join('・')));
 $('pairs').textContent='天與人：'+r1.label+'。'+r1.text+' 人與地：'+r2.label+'。'+r2.text;
 const analyses=[
  ['性格與事業｜人格', '主運以'+self.kind+'的「'+self.theme[0]+'」來看。'+self.theme[1]+' '+self.theme[2]+' 人格 '+self.n+' 屬'+self.rating.label+'，在這套方法中代表做事風格的順逆，不等同實際職涯或收入。'],
  ['前運與感情｜地格','前段的主題是'+base.theme[0]+'，可用來看自己需要什麼樣的安全感。'+base.theme[1]+' 關係上把需求說清楚，比只憑名字判合不合適更有用。'],
  ['人緣與貴人｜外格','外格 '+social.n+' 帶'+social.kind+'，可把「'+social.theme[0]+'」視作別人看見你的方式。'+social.theme[1]+' 人脈能否長久，取決於實際互動。'],
  ['整體與後運｜總格','總格 '+whole.n+' 為'+whole.rating.label+'，傳統會借'+whole.kind+'談後段的累積方式。'+whole.theme[1]+' 財運部分可拿來反思怎麼累積資源，不把數理當成進財保證。']
 ];
 $('summary').replaceChildren(...analyses.map(([title,body])=>{const item=el('article',null,'tile');item.append(el('h3',title),el('p',body));return item;}));
 live.textContent='已完成五格、三才和四項合看。';
 res.hidden=false;res.focus({preventScroll:true});res.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function example(name,strokes){
 input.value=name;surn.value='1';mode.value=strokes?'manual':'modern';redraw();
 if(strokes)strokes.forEach((n,i)=>{manual.set(i,String(n));grid.querySelector('[data-char-index="'+i+'"]').value=String(n);});
 reading();
}
form.addEventListener('submit',reading);
input.addEventListener('input',redraw);
surn.addEventListener('change',redraw);
mode.addEventListener('change',()=>{manual.clear();redraw();});
$('example').onclick=()=>example('王如意',null);
$('sample2').onclick=()=>example('林志玲',[8,7,10]);
$('clear').onclick=()=>{form.reset();manual.clear();redraw();input.focus();};
})();
