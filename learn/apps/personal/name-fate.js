/* Transparent five-grid folk interpretation. Pure calculations; no network or storage. */
(() => {
'use strict';
const maps=[
 ['吉',[1,3,5,6,7,8,11,13,15,16,17,18,21,23,24,25,29,31,32,33,35,37,39,41,45,47,48,52,63,65,67,68,73,81],'這一派把它看成較容易發揮的有利象徵。'],
 ['吉帶凶',[27,30,40,42,43,50,51,53,55,61,71,75,77,78,80],'有發揮空間，但太急或太用力時容易出現反效果。'],
 ['凶帶吉',[26,38,57,58],'先有磨合，靠累積經驗或外力支持，後來有轉圜空間。'],
 ['凶',[2,4,9,10,12,14,19,20,22,28,34,36,44,46,49,54,56,59,60,62,64,66,69,70,72,74,76,79],'這一派把它視為要多留意的關卡，並不是說一定會遇到壞事。']
];
const elements=['木','火','土','金','水'];
const themes={
 木:['生長與拓展','先試做一小步，再把有成果的方法做深。','容易同時開太多方向，留時間把已開始的事做完。'],
 火:['熱情與行動','適合需要主動表達、推進或帶動氣氛的任務。','節奏過快時容易耗力，重要決定可以隔一晚再定。'],
 土:['穩定與累積','透過規律、清楚分工與長期累積建立信任。','穩住不等於什麼都不改；定期檢查哪些習慣不再合用。'],
 金:['判斷與原則','用明確目標、品質標準和界線整理複雜的事。','要求明確之外也要留說明與協商的餘地。'],
 水:['觀察與變通','善用資訊、人脈與調整策略，遇到變動先收集線索。','選擇很多時先訂一個取捨標準，避免一直觀望。']
};
const k={sky:['天格','家緣・先天象徵','看原生環境、長輩支持與既有資源，不用它替個人定吉凶。'],self:['人格','主運・性格事業','看自己做事、帶人與處理壓力的風格，是這套方法最重視的一格。'],base:['地格','前運・基礎','看早期累積、同輩或親密關係的互動，以及安全感如何建立。'],social:['外格','人緣・外在互動','看給人的第一印象、貴人象徵，以及在人脈合作中如何取得支持。'],whole:['總格','總運・後運','看全名的整體走向，也常拿來談成熟階段或後期如何累積與收成。']};
const sum=a=>a.reduce((x,y)=>x+y,0);
function element(n){const d=n%10;return d===0?'水':elements[Math.floor((d-1)/2)];}
function level(n){const used=n>81?((n-2)%80)+2:n;const hit=maps.find(row=>row[1].includes(used));return {used,label:hit[0],note:hit[2]};}
function calc(s,g){
 if(!Array.isArray(s)||!Array.isArray(g)||![1,2].includes(s.length)||![1,2].includes(g.length)||[...s,...g].some(n=>!Number.isInteger(n)||n<1||n>100))throw Error('Invalid strokes');
 const sOnly=s.length===1, gOnly=g.length===1, sNear=s.at(-1);
 const lines={
  sky:sOnly?[s[0],1]:s,self:[sNear,g[0]],base:gOnly?[g[0],1]:g,
  social:[sOnly?1:s[0],gOnly?1:g[1]],whole:[...s,...g]
 };
 return Object.entries(lines).map(([id,values])=>{
  const n=sum(values),kind=element(n),rating=level(n);
  return {id,n,kind,rating,values,name:k[id][0],subtitle:k[id][1],role:k[id][2],theme:themes[kind]};
 });
}
function relation(a,b){
 const x=elements.indexOf(a),y=elements.indexOf(b),delta=(y-x+5)%5;
 if(delta===0)return {label:'同氣',text:'方向一致，力量容易集中；也留空間聽不同做法。'};
 if(delta===1)return {label:'相生',text:a+'生'+b+'，前一格有扶持下一格的象徵。'};
 if(delta===4)return {label:'相生（逆向）',text:b+'生'+a+'，象徵下一格可反過來補足前一格。'};
 if(delta===2)return {label:'相剋',text:a+'剋'+b+'，像是約束或拉扯，適合先分清責任與節奏。'};
 return {label:'相剋（逆向）',text:b+'剋'+a+'，象徵後一格可能反過來制約前一格。'};
}
function lookup(char,ranges){
 let i=0,j=(ranges?.length||0)-1;const p=char.codePointAt(0);
 while(i<=j){const m=(i+j)>>1,[start,strokes]=ranges[m];if(p<start)j=m-1;else if(p>=start+strokes.length)i=m+1;else return strokes.charCodeAt(p-start)-33;}
 return null;
}
globalThis.ACCNameFate={calc,element,relation,lookup,level};
})();
