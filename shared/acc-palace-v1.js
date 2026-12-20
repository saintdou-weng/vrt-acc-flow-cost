/* ACC Flow visual-only Japanese palace. Standalone launcher opt-in; no data or network. */
(()=>{
'use strict';
const D=document,H=D.documentElement,A=D.getElementById('appMain'),q=new URLSearchParams(location.search);
if(!A||window.top!==window.self||q.has('embed')||q.get('legacy')==='1'||q.has('tool')||!H.classList.contains('acc-hub'))return;
if(D.getElementById('accPalaceSettings'))return;
const K='acc_flow_palace_v1',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const text={
 zh:['3D 選單','首頁場景','關閉','日式宮殿','單指拖曳轉向，雙指張開或捏合可縮放。','暫停人物','播放人物','向左轉','向右轉','還原視角','安裝 App','若瀏覽器支援，安裝按鈕會出現在這裡。也可用瀏覽器選單的「安裝」或「加到主畫面」。','這個瀏覽器無法開啟 3D，原本選單仍可使用。','日式宮殿與往返庭院的人物'],
 en:['3D menu','Home scene','Off','Japanese palace','Drag with one finger to orbit. Pinch with two fingers to zoom.','Pause visitors','Animate visitors','Rotate left','Rotate right','Reset view','Install app','The install button appears here when supported. You can also use Install or Add to Home Screen from your browser.','3D is unavailable in this browser. All navigation still works.','Japanese palace courtyard and visitors'],
 km:['ម៉ឺនុយ 3D','ទិដ្ឋភាពទំព័រដើម','បិទ','វិមានជប៉ុន','អូសម្រាមមួយដើម្បីបង្វិល និងប្រើម្រាមពីរដើម្បីពង្រីក។','ផ្អាកតួអង្គ','បើកចលនា','បង្វិលឆ្វេង','បង្វិលស្តាំ','កំណត់ទិដ្ឋភាពដើម','ដំឡើង App','ប៊ូតុងដំឡើងបង្ហាញនៅទីនេះ បើកម្មវិធីរុករកគាំទ្រ។','កម្មវិធីរុករកនេះមិនគាំទ្រ 3D។ ម៉ឺនុយនៅតែប្រើបាន។','វិមានជប៉ុន និងភ្ញៀវ']};
const L=i=>(text[(H.lang||'').slice(0,2)]||text.zh)[i],el=(tag,cls)=>{const x=D.createElement(tag);if(cls)x.className=cls;return x;};
const wrap=el('section','acc-palace-wrap'), menu=el('dialog','acc-palace-menu acc-scene-dialog'), summary=el('strong'),label=el('label'),lab=el('span'),select=el('select'),off=el('option'),on=el('option'),install=el('div','acc-palace-install'),title=el('strong'),fallback=el('small'),scene=el('div','acc-palace-scene'),bad=el('p','acc-palace-status'),canvas=el('canvas'),hint=el('span','acc-palace-hint'),bar=el('div','acc-palace-controls');
const pText={
 zh:['日景','黃昏','夜景','光線','速度','放大','縮小','重設縮放','全螢幕','離開全螢幕'],
 en:['Day','Dusk','Night','Lighting','Speed','Zoom in','Zoom out','Reset zoom','Full screen','Exit full screen'],
 km:['ថ្ងៃ','ព្រលប់','យប់','ពន្លឺ','ល្បឿន','ពង្រីក','បង្រួម','កំណត់ទំហំដើម','ពេញអេក្រង់','បិទពេញអេក្រង់']
};
const P=i=>(pText[(H.lang||'').slice(0,2)]||pText.zh)[i];
const layoutText={
 zh:['場景選單','收合','展開','人物動線','自動走動','庭院散步','宮門進出'],
 en:['Scene menu','Collapse','Expand','Visitor routes','Mixed routes','Garden walks','Entrance tours'],
 km:['ម៉ឺនុយទិដ្ឋភាព','បង្រួម','ពង្រីក','ផ្លូវភ្ញៀវ','ផ្លូវចម្រុះ','ដើរក្នុងសួន','ចូល និងចេញ']
};
const R=i=>(layoutText[(H.lang||'').slice(0,2)]||layoutText.zh)[i];
const button=fn=>{const b=el('button');b.type='button';b.onclick=fn;return b};
const dock=D.querySelector('[data-acc-lean] [data-acc-top-tools]');
const launcher=button(()=>openMenu(launcher));
let menuOrigin=null;
function openMenu(origin){if(menu.open)return;menuOrigin=origin;menu.showModal();for(const b of [launcher,sceneMenu])b.setAttribute('aria-expanded','true');select.focus();}
launcher.textContent='3D';launcher.dataset.accTool='scene';launcher.className='acc-scene-launcher';
launcher.setAttribute('aria-controls','accSceneDialog');launcher.setAttribute('aria-expanded','false');launcher.hidden=true;
// Touch input after a canvas pinch can suppress the next synthetic click. The scene
// header still responds to a short deliberate tap, without double-firing native clicks.
function enableHeaderTap(b,action){
 let press=null,lastTap=-Infinity;
 b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')press=[e.pointerId,e.clientX,e.clientY];});
 b.addEventListener('pointercancel',()=>{press=null;});
 b.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'||press?.[0]!==e.pointerId)return;
  const near=Math.hypot(e.clientX-press[1],e.clientY-press[2])<=12;press=null;
  if(!near)return;
  lastTap=performance.now();e.preventDefault();action();
 });
 b.onclick=e=>{if(e.detail>0&&performance.now()-lastTap<850)return;action();};
}
const close=button(()=>menu.close());close.className='acc-scene-close';close.textContent='×';close.setAttribute('aria-label','Close');
const menuHead=el('div','acc-scene-dialog-head');menuHead.append(summary,close);
menu.id='accSceneDialog';menu.setAttribute('data-noswipe','');
menu.addEventListener('close',()=>{for(const b of [launcher,sceneMenu])b.setAttribute('aria-expanded','false');if(menuOrigin?.isConnected&&home)menuOrigin.focus({preventScroll:true});menuOrigin=null;});
let backdropDown=false;
menu.addEventListener('pointerdown',e=>{backdropDown=e.target===menu;});
menu.addEventListener('pointercancel',()=>{backdropDown=false;});
menu.addEventListener('click',e=>{if(e.target===menu&&backdropDown)menu.close();backdropDown=false;});
const left=button(()=>view(-.28)),right=button(()=>view(.28)),reset=button(()=>{yaw=.32;pitch=.42;setZoom(1);}),motion=button(()=>{setMoving(!moving);});
const sceneHead=el('div','acc-palace-scene-head'), body=el('div','acc-palace-body');
body.id='accPalaceBody';
const topbar=el('div','acc-palace-topbar'),bottomBar=el('div','acc-palace-motionbar'),scTitle=el('strong','acc-palace-title'),light=el('select','acc-palace-light'),pace=el('select','acc-palace-pace'),paths=el('select','acc-palace-paths'),zoomLabel=el('output','acc-palace-zoom');
const mzoom=button(()=>setZoom(zoom-.12)),pzoom=button(()=>setZoom(zoom+.12)),fit=button(()=>setZoom(1)),wide=button(toggleWide);
const fold=button(()=>setExpanded(!expanded)),sceneMenu=button(()=>openMenu(sceneMenu));
enableHeaderTap(fold,()=>setExpanded(!expanded));enableHeaderTap(sceneMenu,()=>openMenu(sceneMenu));
fold.className='acc-palace-fold';fold.setAttribute('aria-controls',body.id);
sceneMenu.className='acc-palace-scene-menu';sceneMenu.setAttribute('aria-controls','accSceneDialog');sceneMenu.setAttribute('aria-haspopup','dialog');sceneMenu.setAttribute('aria-expanded','false');
mzoom.textContent='−';pzoom.textContent='＋';fit.textContent='1:1';wide.textContent='⛶';
for(const v of ['day','dusk','night']){const o=el('option');o.value=v;light.append(o);}
for(const v of [.55,1,1.5,2]){const o=el('option');o.value=v;o.textContent=v+'×';pace.append(o);}
for(const v of ['auto','garden','entry']){const o=el('option');o.value=v;paths.append(o);}
sceneHead.append(scTitle,sceneMenu,fold);
topbar.append(paths,light,pace,wide);bottomBar.append(left,right,reset,motion,mzoom,zoomLabel,pzoom,fit);
wrap.id='accPalaceSettings';wrap.dataset.fx='off';wrap.dataset.noswipe='';wrap.dataset.vt='off';wrap.hidden=true;
off.value='off';on.value='palace';select.append(off,on);label.append(lab,select);install.append(title,fallback);const menuBody=el('div','acc-scene-dialog-body');menuBody.append(menuHead,label,install);menu.append(menuBody);
canvas.setAttribute('role','img');canvas.classList.add('vp-keep');canvas.dataset.noswipe='';canvas.tabIndex=0;
bad.setAttribute('role','status');bar.append(topbar,bottomBar);body.append(bar,canvas,hint,bad);scene.append(sceneHead,body);scene.hidden=true;bad.hidden=true;
wrap.append(scene);A.before(wrap);D.body.append(menu);if(dock)dock.append(launcher);
let mode='off';try{if(localStorage.getItem(K)==='palace')mode='palace'}catch(_){}
let yaw=.32,pitch=.42,moving=!reduce.matches,raf=0,game=null,vis=true,home=false,last=0,t=0,failed=false,zoom=1,lightMode='day',speed=1,expanded=true,peopleMode='auto';
const pointers=new Map();let pinch=null;
try{const p=JSON.parse(localStorage.getItem(K+'_presentation')||'{}');if(['day','dusk','night'].includes(p.light))lightMode=p.light;if([.55,1,1.5,2].includes(p.speed))speed=p.speed;if(typeof p.expanded==='boolean')expanded=p.expanded;if(['auto','garden','entry'].includes(p.peopleMode))peopleMode=p.peopleMode;}catch(_){}
function savePresentation(){try{localStorage.setItem(K+'_presentation',JSON.stringify({light:lightMode,speed,expanded,peopleMode}));}catch(_){}}
function setZoom(n){zoom=Math.max(.64,Math.min(1.72,Math.round(n*100)/100));zoomLabel.textContent=Math.round(100*zoom)+'%';mzoom.disabled=zoom<=.64;pzoom.disabled=zoom>=1.72;dirty();}
function isWide(){return D.fullscreenElement===scene||scene.classList.contains('acc-palace-wide');}
function reflectWide(){wide.setAttribute('aria-pressed',String(isWide()));wide.setAttribute('aria-label',P(isWide()?9:8));wide.title=P(isWide()?9:8);dirty();}
function leaveWide(){if(D.fullscreenElement===scene)D.exitFullscreen?.().catch(()=>{});scene.classList.remove('acc-palace-wide');reflectWide();}
function toggleWide(){if(isWide()){leaveWide();return;}if(scene.requestFullscreen){scene.requestFullscreen().then(reflectWide).catch(()=>{scene.classList.add('acc-palace-wide');reflectWide();});}else{scene.classList.add('acc-palace-wide');reflectWide();}}
D.addEventListener('fullscreenchange',reflectWide);
D.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene.classList.contains('acc-palace-wide'))leaveWide();});
scene.dataset.palaceLight=lightMode;light.value=lightMode;pace.value=String(speed);paths.value=peopleMode;zoomLabel.textContent='100%';
paths.onchange=()=>{peopleMode=paths.value;savePresentation();dirty();};
light.onchange=()=>{lightMode=light.value;scene.dataset.palaceLight=lightMode;savePresentation();dirty();};
pace.onchange=()=>{speed=+pace.value;savePresentation();};
function reflectExpanded(){body.hidden=!expanded;fold.setAttribute('aria-expanded',String(expanded));fold.textContent=expanded?'▴ '+R(1):'▾ '+R(2);fold.setAttribute('aria-label',R(expanded?1:2));}
function setExpanded(show,save=true){
 if(!show&&body.contains(D.activeElement))fold.focus({preventScroll:true});
 expanded=show;reflectExpanded();
 if(!expanded){pointers.clear();pinch=null;if(isWide())leaveWide();}
 if(save)savePresentation();
 refresh();
}
function labels(){summary.textContent=L(0);launcher.title=L(0);launcher.setAttribute('aria-label',L(0));menu.setAttribute('aria-label',L(0));close.setAttribute('aria-label',L(2));lab.textContent=L(1);off.textContent=L(2);on.textContent=L(3);hint.textContent=L(4);motion.textContent=L(moving?5:6);left.textContent='↶';right.textContent='↷';reset.textContent='⟲';[[left,7],[right,8],[reset,9]].forEach(([b,i])=>{b.title=L(i);b.setAttribute('aria-label',L(i))});title.textContent=L(10);fallback.textContent=L(11);bad.textContent=L(12);canvas.setAttribute('aria-label',L(13));motion.setAttribute('aria-pressed',String(!moving));scTitle.textContent=L(3);sceneMenu.textContent='☰ '+R(0);paths.title=R(3);paths.setAttribute('aria-label',R(3));[...paths.options].forEach((o,i)=>{o.textContent=R(i+4)});reflectExpanded();[...light.options].forEach((o,i)=>{o.textContent=P(i)});light.title=P(3);light.setAttribute('aria-label',P(3));pace.title=P(4);pace.setAttribute('aria-label',P(4));[[pzoom,5],[mzoom,6],[fit,7]].forEach(([b,i])=>{b.title=P(i);b.setAttribute('aria-label',P(i));});reflectWide();}
const header=D.querySelector('.header-row');
function moveInstall(){const b=D.getElementById('accInstallBtn');if(home&&b&&b.parentNode!==install){ b.style.position='';b.style.left='';b.style.bottom='';b.style.zIndex='';install.append(b); }else if(!home&&b&&b.parentNode===install&&header)header.append(b);fallback.hidden=home&&!!install.querySelector('#accInstallBtn');}
function setMoving(v){moving=!!v;labels();if(moving)dirty();}
function view(dx){yaw+=dx;dirty();}
function dirty(){if(!raf&&home&&expanded&&mode==='palace'&&vis&&!D.hidden&&!failed)raf=requestAnimationFrame(frame);}
function frame(ts){raf=0;if(!home||!expanded||mode!=='palace'||!vis||D.hidden||failed)return;t+=last&&moving?speed*Math.min(.065,(ts-last)/1000):0;last=moving?ts:0;game?.draw(yaw,pitch,t,zoom,peopleMode);if(moving)dirty();}
function refresh(){
 home=!!A.querySelector('.hub-tiles[data-vrt-home-nav="acc-flow"]');launcher.hidden=!home;if(!home&&menu.open)menu.close();moveInstall();
 const show=home&&mode==='palace';
 wrap.hidden=!show;scene.hidden=!show;if(!show||!expanded){if(isWide())leaveWide();if(raf)cancelAnimationFrame(raf);raf=0;last=0;return;}
 if(!game&&!failed){try{game=makeGame(canvas);}catch(_){failed=true;bad.hidden=false;canvas.hidden=true;bar.hidden=true;}}
 dirty();
}
select.value=mode;select.onchange=()=>{mode=select.value;try{localStorage.setItem(K,mode)}catch(_){}if(mode==='palace')setExpanded(true);else refresh();if(menu.open)menu.close();};
reduce.addEventListener?.('change',()=>setMoving(!reduce.matches));
D.addEventListener('visibilitychange',()=>{last=0;if(D.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else dirty();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;failed=true;bad.hidden=false;canvas.hidden=true;bar.hidden=true;});
const touchDistance=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
function rebase(){pinch=pointers.size===2?{dist:Math.max(18,touchDistance()),zoom}:null;}
canvas.addEventListener('pointerdown',e=>{
 if(!expanded||pointers.size>=2||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{canvas.setPointerCapture(e.pointerId);}catch(_){}
 rebase();
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
 pointers.set(e.pointerId,{x,y});
 if(pinch&&pointers.size===2){const dist=touchDistance();if(dist>8)setZoom(pinch.zoom*(dist/pinch.dist));return;}
 if(pointers.size===1){yaw-=dx*.009;pitch=Math.max(.12,Math.min(.85,pitch+dy*.006));dirty();}
});
function release(e){if(pointers.delete(e.pointerId))rebase();}
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
canvas.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view(e.key==='ArrowLeft'?-.23:.23);}
 else if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();setZoom(zoom+(e.key==='-'?-.12:.12));}
});
if(typeof IntersectionObserver==='function')new IntersectionObserver(([e])=>{vis=e.isIntersecting;last=0;if(!vis&&raf){cancelAnimationFrame(raf);raf=0;}else dirty();}).observe(scene);
if(typeof ResizeObserver==='function')new ResizeObserver(dirty).observe(canvas);else window.addEventListener('resize',dirty,{passive:true});
new MutationObserver(refresh).observe(A,{childList:true});
if(header)new MutationObserver(moveInstall).observe(header,{childList:true});
new MutationObserver(moveInstall).observe(install,{childList:true});
new MutationObserver(labels).observe(H,{attributes:true,attributeFilter:['lang']});
labels();refresh();
function makeGame(c){
 // Preserve original render colors under the shared palette's whole-page inversion.
 c.classList.add('vp-keep');
 const g=c.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
 const flat=g?null:c.getContext('2d',{alpha:true});if(!g&&!flat)throw Error('Canvas unavailable');
 const vs='attribute vec3 pos;attribute vec3 col;uniform mat4 vp;varying vec3 tint;varying float depth;void main(){gl_Position=vp*vec4(pos,1.0);tint=col;depth=gl_Position.w;}';
 const fs='precision mediump float;varying vec3 tint;varying float depth;void main(){gl_FragColor=vec4(mix(tint,vec3(.70,.66,.60),smoothstep(28.,70.,depth)*.33),1.); }';
 function shader(type,src){const x=g.createShader(type);g.shaderSource(x,src);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x;}
 let pos,col,uniform;
 if(g){const p=g.createProgram();g.attachShader(p,shader(g.VERTEX_SHADER,vs));g.attachShader(p,shader(g.FRAGMENT_SHADER,fs));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);pos=g.getAttribLocation(p,'pos');col=g.getAttribLocation(p,'col');uniform=g.getUniformLocation(p,'vp');
 g.enableVertexAttribArray(pos);g.enableVertexAttribArray(col);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);}
 const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
 const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sun=norm([-.54,1,.38]);
 const color=h=>h.match(/../g).map(x=>parseInt(x,16)/255);
 const wood=color('754437'),dark=color('392e30'),plaster=color('f5dcb0'),gold=color('c39452'),roofC=color('394b52'),ridge=color('657577'),stone=color('9d9e91'),pebble=color('bdad8b'),grass=color('648f6d'),pink=color('e898ab');
 let pieces=[];
 function tri(a,b,c,co){
   const n=norm(cross(sub(b,a),sub(c,a))),l=.57+.43*Math.max(0,dot(n,sun)),p=co.map(x=>x*l);
   pieces.push(...a,...p,...b,...p,...c,...p);
 }
 function quad(a,b,c,d,co){tri(a,b,c,co);tri(a,c,d,co);}
 function box(x,y,z,w,h,d,co,rot=0,showTop=true){
   const s=Math.sin(rot),c=Math.cos(rot),v=(a,b,c0)=>[x+a*c+c0*s,y+b,z+c0*c-a*s],a=v(-w/2,0,-d/2),b=v(w/2,0,-d/2),c1=v(w/2,0,d/2),d1=v(-w/2,0,d/2),e=v(-w/2,h,-d/2),f=v(w/2,h,-d/2),g=v(w/2,h,d/2),h1=v(-w/2,h,d/2);
   quad(a,e,f,b,co);quad(b,f,g,c1,co);quad(c1,g,h1,d1,co);quad(d1,h1,e,a,co);if(showTop)quad(e,h1,g,f,co);
 }
 function prism(x,y,z,rx,h,rz,co,n=7){
   for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;
    const v=(t,k)=>[x+Math.cos(t)*rx,y+k,z+Math.sin(t)*rz];quad(v(a,0),v(b,0),v(b,h),v(a,h),co);tri([x,y+h,z],v(b,h),v(a,h),co);
   }
 }
 function crown(x,y,z,rx,h,rz,co){
   for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4;const v=t=>[x+Math.cos(t)*rx,y,z+Math.sin(t)*rz];
    tri(v(a),[x,y+h,z],v(b),co);tri(v(b),[x,y-h*.55,z],v(a),co);
   }
 }

 // Independent, private-reference inspired closed courtyard. All mesh vertices are original.
 const red=color('8c3f2c'),cream=color('e5d8bd'),lime=color('f3e7cf'),greyWall=color('d6cfbe');
 const mortar=color('6c665c'),tile=color('8d887d'),topStone=color('a6a292'),earth=color('8f6b51'),rim=color('a47f64');
 const darkWood=color('46362b'),teak=color('775b47'),panelWood=color('504031');
 const charcoal=['243446','27374a','304055','344558','36475a','3b4c5f','293b4c'].map(color);
 const greenery=['405438','526342','677953','566638','6d804c'].map(color);
 const foliage=['75824a','839052','556d43','9b9355'].map(color);
 const floorY=.45;
 const cap=(x,y,z,w,d,co)=>quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],co);
 const line=(x,y,z,ex,ez,w,h,co)=>{const dx=ex-x,dz=ez-z;box((x+ex)/2,y,(z+ez)/2,w,h,Math.hypot(dx,dz),co,Math.atan2(dx,dz));};
 function rod(a,b,r,co,sides=6){
   const axis=norm(sub(b,a));const u=norm(cross(axis,Math.abs(axis[1])>.91?[1,0,0]:[0,1,0])),v=cross(axis,u);
   const at=(p,t)=>p.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));
   for(let j=0;j<sides;j++){const t=j*Math.PI*2/sides,n=(j+1)*Math.PI*2/sides;quad(at(a,n),at(a,t),at(b,t),at(b,n),co);}
 }
 // Swept roof surface from level eaves to narrow ridge, with prominent upward tips.
 function roof(x,y,z,w,d,height,idx=0){
   const W=w/2,D=d/2,n=Math.max(12,Math.round(w*5.4));
   const rows=[0,.16,.34,.54,.75,.91,.998,1],rise=t=>height*(.27*t+.73*t*t);
   const p=(side,k,u)=>{const f=rows[k],xx=W*(1-.28*f)*u,zz=side*D*(1-f),tip=Math.pow(Math.abs(u),7);
    return [x+xx,y+rise(f)+tip*((.30+.14*idx)*Math.pow(1-f,3)+.26*Math.pow(f,3)),z+zz];
   };
   for(const side of [-1,1]){
     for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
       const a=2*i/n-1,b=2*(i+1)/n-1;
       const co=charcoal[(i%5===0?1:2+(i*13+idx)%4)];
       const A=p(side,j,a),B=p(side,j,b),C=p(side,j+1,b),D=p(side,j+1,a);
       if(side>0)quad(A,B,C,D,co);else quad(B,A,D,C,co);
     }
     for(let i=0;i<n;i++){const a=p(side,0,2*i/n-1),b=p(side,0,2*(i+1)/n-1);quad(a,b,[b[0],b[1]-.13,b[2]],[a[0],a[1]-.13,a[2]],dark);}
   }
   // Hip ends follow the same curve, never open or triangular billboard.
   for(const sign of [-1,1])for(const side of [-1,1])for(let j=0;j<rows.length-1;j++){
     const a=p(side,j,sign),b=p(side,j+1,sign),a2=[x+sign*W*(1-.28*rows[j]),y+.085+rise(rows[j])*.69,z+side*D*(1-rows[j])*.48],b2=[x+sign*W*(1-.28*rows[j+1]),y+.085+rise(rows[j+1])*.69,z+side*D*(1-rows[j+1])*.48];
     quad(a,b,b2,a2,charcoal[(j+2)%5]);if(j<rows.length-2){const lower=[a2[0],y-.12,a2[2]],next=[b2[0],y-.12,b2[2]];quad(a2,b2,next,lower,charcoal[1]);}
   }
   const K=color('42474b');
   for(let j=0;j<12;j++){const a=j/6-1,b=(j+1)/6-1;const p1=p(1,7,a),p2=p(1,7,b);p1[1]+=.037;p2[1]+=.037;rod(p1,p2,.052,K,5);}
   for(const side of [-1,1])for(const end of [-1,1]){const a=p(side,0,end),b=[a[0]+end*.12,a[1]+.16,a[2]+side*.04],c=[b[0]+end*.17,b[1]+.12,b[2]+side*.03];rod(a,b,.038,K,5);rod(b,c,.027,K,5);}
 }
 function lattice(x,y,z,w,h,ang=0,lit=false){
   const u=[Math.cos(ang),0,-Math.sin(ang)],v=[Math.sin(ang),0,Math.cos(ang)];
   const put=(dx,dy,dz,a,b,c,co)=>box(x+dx*u[0]+dz*v[0],y+dy,z+dx*u[2]+dz*v[2],a,b,c,co,ang);
   put(0,-.034,0,w+.11,h+.076,.05,teak);
   put(0,0,.039,w-.052,h-.02,.036,lit?color('a77e57'):panelWood);
   for(let i=0;i<5;i++)put((i-2)*w/5.7,.01,.071,.023,h-.017,.032,darkWood);
   for(let j=0;j<4;j++)put(0,.025+j*(h-.05)/3,.07,w-.025,.024,.031,teak);
   put(0,-.057,.094,w+.16,.062,.076,greyWall);
   put(0,h+.026,.043,w+.12,.047,.07,darkWood);
 }
 function lightBlock(x,y,z,w,h,d,co){box(x,y,z,w,h,d,co);box(x,y-.025,z,w+.05,.057,d+.05,greyWall);}
 function meshBalcony(y,width,front,depth){
   box(0,y,front-depth*.5,width,.16,depth,darkWood);
   for(const z of [front,front-.065])for(const h of [.17,.68])box(0,y+h,z,width+.05,.042,.043,teak);
   for(let i=0;i<=22;i++){const x=width*(i/22-.5);box(x,y+.17,front,.027,.53,.027,i%6===0?darkWood:teak);}
   for(const s of [-1,1]){for(const h of [.17,.68])box(s*width*.5,y+h,front-depth*.5,.049,.041,depth,teak);for(let i=0;i<4;i++)box(s*width*.5,y+.17,front-i*depth/4,.032,.53,.028,teak);}
 }
 // A low warm-brown square display tray, paved compound, stone copings, and planted beds.
 const shadowTones=['897a6c','938476','9f9083','a99b8e','b3a699','c0b2a5','c9bcaf'];
 for(let i=0;i<shadowTones.length;i++){
   // Studio cast shadow lies outside the tray instead of intersecting its software faces.
   cap(7.81+i*.27,-.246,-.13-i*.09,.31,14.01+i*.12,color(shadowTones[i]));
   cap(.52+i*.04,-.246,-7.17-i*.19,14.45,.24,color(shadowTones[i]));
 }
 box(0,-.24,0,15.4,.59,14.3,earth,0,false);
 box(0,.28,0,15.15,.12,14.04,rim,0,false);
 // Split large tops for correct depth in the low-power software renderer.
 for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++){
   cap(i, .404,j*1.05,.998,1.048,(i===0||Math.abs(i)===6)?tile:topStone);
 }
 for(const side of [-1,1]){
   box(side*7.44,.35,0,.39,.32,14.24,rim);
   box(0,.35,side*6.97,14.55,.32,.37,rim);
 }
 const outer=6.15,far=-5.65,front=5.66,insetY=.438;
 function wall(x,y,z,w,d,axis='x'){
   box(x,y,z,w,.77,d,cream);
   const count=Math.round(Math.max(w,d)/.8);for(let i=0;i<count;i++){
     const delta=(i-(count-1)*.5)*Math.max(w,d)/count;
     const a=axis==='x'?x+delta:x,b=axis==='x'?z:z+delta;
     box(a,y+.77,b,axis==='x'?Math.max(w,d)/count-.012:w+.165,.112,axis==='x'?d+.165:Math.max(w,d)/count-.012,charcoal[i%5]);
     if((i+2)%3===0){const side=axis==='x'?1:-1;
       if(axis==='x')lattice(a,y+.31,b+side*d*.53,.26,.19,0);else lattice(a+side*w*.55,y+.31,b,.24,.18,Math.PI*-.5);
     }
   }
 }
 wall(0,insetY,far,12.55,.22);wall(-outer,insetY,.03,.22,11.52,'z');wall(outer,insetY,.03,.22,11.52,'z');
 for(const s of [-1,1])wall(s*3.69,insetY,front,5.0,.25);
 for(const s of [-1,1]){
   box(s*1.08,insetY,front,.28,1.55,.43,lime);box(s*1.13,insetY,front+.14,.29,.11,.46,topStone);
   box(s*.73,.53,front-.83,.743,1.10,.10,panelWood,(s>0?1:-1)*.55);
 }
 box(0,1.87,front,2.55,.14,.54,darkWood);roof(0,2.0,front,3.13,1.43,.49);
 for(let j=0;j<15;j++){const z=6.44-j*.47;for(let i=-2;i<=2;i++){const x=i*.432;cap(x,.432,z,.423,.459,(i+j)%4===0?topStone:tile);}}
 for(let j=0;j<3;j++)box(0,.43+j*.057,2.82-j*.155,2.43,.063,.35,greyWall);
 // Three stacked creamy levels. The front ground passage remains geometrically open.
 const centerZ=-1.07;
 lightBlock(-1.90,.49,centerZ,2.00,1.52,4.10,cream);
 lightBlock(1.90,.49,centerZ,2.00,1.52,4.10,cream);
 lightBlock(0,.49,-3.02,5.82,1.52,.20,cream);
 lightBlock(0,1.98,centerZ,5.80,1.35,4.16,lime);
 lightBlock(0,3.30,centerZ-.13,5.37,1.29,3.85,lime);
 for(const z of [.99,-3.18])for(const height of [2.0,3.28,4.48])box(0,height,z,5.80,.10,.11,teak);
 for(const x of [-2.18,2.18])lattice(x,.86,1.009,1.23,.86,0);
 for(const x of [-1.95,-.64,.64,1.95])lattice(x,2.17,1.053,.91,.91,0,true);
 for(const x of [-1.77,-.60,.60,1.77])lattice(x,3.53,.771,.87,.83,0);
 for(const s of [-1,1])for(const z of [.23,-1.07,-2.27]){
   lattice(s*2.936,2.27,z,.70,.69,s*Math.PI*.5);
   lattice(s*2.712,3.54,z-.12,.72,.69,s*Math.PI*.5);
 }
 for(const x of [-1.65,-.55,.55,1.65])for(const y of [2.19,3.57])lattice(x,y,y>3.0?-3.18:-3.30,.81,.71,Math.PI);
 for(const y of [1.99,3.31])meshBalcony(y,y>3?5.21:5.55,y>3?1.49:2.10,.93);
 for(const x of [-2.55,-.98,.98,2.55]){box(x,.51,1.99,.138,1.60,.147,red);box(x,2.08,1.59,.101,1.22,.112,red);}
 for(const y of [1.82,3.24])box(0,y,y>2?1.59:1.99,y>2?5.36:5.46,.085,.14,red);
 box(0,4.51,-1.18,5.83,.24,4.37,darkWood);
 roof(0,4.73,-1.18,7.05,5.66,1.78,2);
 // Two compact cream wings sit below the main roof and recede from the lower balcony.
 for(const side of [-1,1]){
   const x=side*3.83,z=-1.08+(side>0?.01:-.19),w=side>0?2.53:2.43,h=side>0?2.79:2.45,d=3.49;
   lightBlock(x,.48,z,w,h,d,side>0?cream:lime);
   box(x,.48+h-.105,z,w+.14,.16,d+.16,darkWood);
   box(x,1.87,z+d*.51,w,.075,.071,teak);
   for(const y of [.81,2.02]){lattice(x,y,z+d*.513,1.52,.75,0);for(const dz of [-1.0,.18,1.11])lattice(x+side*(w*.5+.035),y,z+dz,.59,.67,side*Math.PI*.5);}
   for(const y of [.78,1.98])lattice(x,y,z-d*.51,1.18,.68,Math.PI);
   roof(x,.51+h,z,w+.68,d+.54,.70,1);
 }
 // Low landscape, individual plants, and autumn trees; no sky, mountains, or giant pink foliage.
 for(const side of [-1,1]){
   for(let j=0;j<12;j++){const z=-4.89+j*.87,x=side*6.52;cap(x,.437,z,.7,.8,color('6b7446'));
     for(let k=0;k<3;k++){const p=x+(k-1)*.19,q=z+.12*Math.sin(j*9+k);crown(p,.61,q,.178+(j%3)*.017,.197+(k%2)*.034,.166,greenery[(j+k+1)%5]);}
   }
 }
 function tree(x,z,h,colours){
   const y=.449;prism(x,y,z,.071,h*.73,.069,darkWood,7);
   for(let i=0;i<11;i++){
     const a=i*2.39996,b=(i*.31)%1,r= (i===0?0:.16+.59*b)*h*.56;
     const cx=x+Math.sin(a)*r,cz=z+Math.cos(a)*r,cy=y+h*(.70+(i*.173)% .34);
     rod([x,y+h*.45,z],[cx,cy-.16,cz],.024,teak,5);
     const sz=h*(.13+(Math.sin(i*17)*.035));crown(cx,cy,cz,sz,sz*.78,sz*.87,colours[i%colours.length]);
   }
 }
 for(const [x,z,h] of [[-4.28,3.32,2.17],[4.48,2.28,1.38],[4.95,-3.82,1.91],[-4.79,-3.76,2.53]])tree(x,z,h,x<0&&z>0?['975c2d','b9652c','ab782e','7d502b','c08036'].map(color):foliage);
 for(let i=0;i<11;i++){const x=-5.27+(i%4)*.13,z=-.90+Math.floor(i/4)*.25,ht=1.8+(i%5)*.18,bamboo=color(i%2?'638060':'556947');rod([x,.44,z],[x-.13,ht+.44,z+.08],.022,bamboo,5);for(let k=0;k<3;k++)crown(x-.14+(k-1)*.091,ht*.64+.38+k*.21,z,.117,.055,.128,greenery[(i+k)%5]);}

 // Tea-garden details from the PSJ presentation, built as original meshes.
 const blush=['b56f85','d68ca7','e5a9bd','f0bdca','e5a0b7','f5d0d8'].map(color);
 tree(-4.72,1.86,2.44,blush);tree(5.08,1.19,2.18,blush);
 const pondX=-3.61,pondZ=3.86,pondRX=1.26,pondRZ=.84;
 const water=[color('2f7c7d'),color('398e90'),color('68aaa5'),color('4f9798'),color('5eaaab')];
 for(let i=0;i<26;i++){
    const t=i*Math.PI/13,n=(i+1)*Math.PI/13,pt=(a,f)=>[pondX+pondRX*f*Math.cos(a),.491,pondZ+pondRZ*f*Math.sin(a)];
    quad(pt(t,.57),pt(n,.57),pt(n,1),pt(t,1),water[(i*7)%5]);
    tri([pondX,.497,pondZ],pt(n,.57),pt(t,.57),water[(i+2)%5]);
    const h=.11+((i*29)%7)*.015;
    crown(pondX+pondRX*Math.cos(t),.54,pondZ+pondRZ*Math.sin(t),.175+(i%2)*.04,h,.145,i%3===0?greyWall:stone);
 }
 for(const [x,z,r] of [[-.43,.24,.115],[.36,-.26,.12],[.68,.30,.11],[-.75,-.29,.10]])cap(pondX+x,.526,pondZ+z,r*2,r,greenery[1]);
 const bridge=color('a75b47'),rail=color('90452f');
 for(let i=0;i<12;i++){
    const x=pondX+1.61*(i/11-.5),y=.52+.29*Math.sin(Math.PI*i/11);
    box(x,y,pondZ,.139,.046,.425,bridge);for(const s of [-1,1]){
      if(i%2===0)box(x,y,pondZ+s*.23,.035,.27,.038,rail);
      if(i<11){const nx=pondX+1.61*((i+1)/11-.5),ny=.52+.29*Math.sin(Math.PI*(i+1)/11);rod([x,y+.25,pondZ+s*.237],[nx,ny+.25,pondZ+s*.237],.029,rail,5);}
    }
 }
 for(let j=0;j<11;j++){
   const x=1.92+j*.295;cap(x,.438,4.82,.287,.67,color('66735b'));
   crown(x,.54,4.8,.17,.126,.25,greenery[(j+2)%greenery.length]);if(j%2===0)crown(x,.625,4.78,.039,.035,.048,blush[j%blush.length]);
 }
 for(let j=0;j<15;j++){const x=1.28+j*.237;cap(x,.442,3.35,.228,1.33,j%4===0?teak:color('aa8763'));}
 for(const [x,z] of [[2.79,3.26],[4.06,3.6]]){
   prism(x,.45,z,.07,.27,.07,darkWood,8);prism(x,.719,z,.37,.052,.26,teak,10);
   prism(x-.08,.775,z,.072,.095,.066,color('758b79'),7);prism(x+.14,.775,z+.04,.047,.042,.047,greyWall,6);
   for(const s of [-1,1]){cap(x,.447,z+s*.45,.46,.35,s>0?color('985b54'):color('557083'));crown(x,.742,z+s*.43,.106,.143,.100,s>0?color('354b74'):color('ae854e'));prism(x,.813,z+s*.43,.069,.103,.064,color('bc9778'),7);prism(x,.901,z+s*.43,.073,.035,.064,darkWood,6);}
 }
 for(const s of [-1,1])for(let j=0;j<7;j++){
   const x=s*(1.03+j*.228);
   box(x,.57,1.038,.211,.47,.018,j%3===0?darkWood:teak);
 }
 for(const [x,z] of [[-2.03,3.31],[2.03,3.31],[-4.54,3.92],[4.52,3.90]]){
   prism(x,.44,z,.19,.103,.19,stone,6);prism(x,.543,z,.068,.24,.069,stone,6);box(x,.78,z,.19,.105,.19,topStone);crown(x,.925,z,.146,.075,.145,greyWall);
 }
 const fixedData=new Float32Array(pieces),fixed=g?.createBuffer(),visitors=g?.createBuffer(),vertices=fixedData.length/6;
 if(g){g.bindBuffer(g.ARRAY_BUFFER,fixed);g.bufferData(g.ARRAY_BUFFER,fixedData,g.STATIC_DRAW);}
 const looks=['607f9d','a34952','d9a34f','4f8776','8d739f','c06f52'].map(color);

 // A set of continuous walkable tours rather than a stream of figures on one line.
 // x/z are measured in mesh coordinates; third value is an optional stop in seconds.
 const portalTours=[
   [[-.32,6.44,.8],[-.19,5.60],[-.16,4.55],[-1.37,3.85,.6],[-.63,3.08],[-.43,2.41],[-.47,1.02],[-.42,-.58,1.7],[.32,-.79],[.32,.92],[.36,2.32],[1.29,2.78],[1.46,4.31,.45],[.28,4.59],[.28,5.62],[.35,6.39],[-.32,6.44]],
   [[.48,6.41],[.27,5.66],[.23,4.55],[1.52,4.22],[2.11,4.06,.9],[2.05,2.43],[.61,2.35],[.53,1.01],[.44,-1.66,1.4],[-.36,-1.41],[-.53,1.01],[-.47,2.33],[-1.48,3.07],[-1.76,4.42,.7],[-.25,4.54],[-.35,5.66],[-.42,6.47],[.48,6.41]],
   [[-.53,6.42],[-.25,5.64],[-.23,4.59],[-2.00,4.52,.8],[-2.07,2.76],[-.54,2.43],[-.51,1.04],[-.46,-2.13,1.5],[.51,-2.07],[.50,1.09],[.47,2.42],[1.13,2.97,.35],[1.10,4.31],[.23,4.53],[.36,5.67],[.49,6.48],[-.53,6.42]],
   [[.18,6.62,1.03],[.17,5.61],[.18,4.63],[1.39,4.31],[1.38,2.27,.5],[.33,2.28],[.23,1.03],[.23,-1.18,1.9],[-.21,-1.11],[-.36,1.01],[-.38,2.42],[-1.21,2.96],[-1.45,4.48,.45],[-.22,4.58],[-.14,5.72],[-.22,6.38],[.18,6.62]],
   [[-.44,6.53],[-.30,5.66],[-.20,4.64],[-1.12,4.43],[-1.64,3.67],[-1.21,3.04,.9],[-.50,2.49],[-.50,1.02],[-.33,-.30,1.25],[.40,-.20],[.36,1.0],[.30,2.45],[1.16,3.06],[1.38,4.34,.38],[.25,4.55],[.20,5.69],[.33,6.51],[-.44,6.53]],
   [[.43,6.51,.3],[.22,5.65],[.18,4.55],[1.09,4.28],[1.37,3.72,1.0],[1.29,2.53],[.48,2.33],[.52,.96],[.50,-2.41,1.55],[-.48,-2.28],[-.53,.90],[-.50,2.35],[-1.23,2.92],[-1.78,4.42,.48],[-.23,4.58],[-.26,5.71],[-.38,6.56],[.43,6.51]]
 ];
 const gardenTours=[
   [[-2.12,4.89,.6],[-2.15,4.45],[-1.83,4.33],[-1.83,3.70],[-2.14,3.33],[-2.26,2.74,.65],[-3.07,2.69],[-4.75,2.83],[-5.44,3.67],[-5.31,4.95],[-3.55,5.06],[-2.12,4.89]],
   [[1.55,4.27],[2.47,4.25,.7],[4.68,4.28],[5.45,3.47],[5.56,2.03],[5.53,.24],[5.50,-1.75],[5.42,-3.81], [4.45,-4.38,.8],[5.57,-4.46],[5.73,-2.64],[5.74,.7],[5.61,4.30],[4.83,4.56],[2.7,4.53],[1.55,4.27]],
   [[-5.53,1.40],[-5.59,-.62],[-5.66,-2.31],[-5.43,-4.37,.78],[-3.29,-4.53],[-1.3,-4.54],[.56,-4.47,.55],[-1.14,-4.94],[-3.34,-4.96],[-5.65,-4.83],[-5.82,-2.31],[-5.78,.65],[-5.53,1.40]],
   [[.38,6.39], [.23,5.62],[.19,4.63],[-1.38,4.50],[-1.73,3.96,.8],[-1.51,3.51],[-.60,3.24],[.6,3.27],[1.51,3.47],[1.48,4.32,.58],[.44,4.60],[.38,5.65],[.38,6.39]],
   [[4.97,4.35],[5.46,3.66],[5.41,2.28,.8],[5.48,.81],[5.52,-2.61],[5.66,-4.65],[3.32,-4.82], [1.37,-4.87,.5],[3.51,-4.46],[5.4,-4.29], [5.65,-1.31],[5.72,2.53],[5.50,4.53],[4.97,4.35]],
   [[-.39,6.42],[-.27,5.68],[-.22,4.63],[.32,4.42],[1.29,4.38],[1.51,3.62,.7],[1.60,2.49],[.59,2.43],[-.28,2.51],[-1.36,2.66,.65],[-1.54,4.43],[-.25,4.6],[-.28,5.64],[-.39,6.42]]
 ];
 const walkSpeed=[.64,.74,.69,.81,.67,.73],offTime=[.6,5.8,12.3,18.5,23.4,31.0];
 function compileTour(points,i){
   let cursor=0,distance=0;const legs=[];
   for(let j=0;j<points.length-1;j++){
     const a=points[j],b=points[j+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
     if(len<.009)continue;
     const facing=Math.atan2(dx,dz),hold=a[2]||0,dt=len/walkSpeed[i];
     legs.push({a,dx,dz,len,facing,hold,distance,start:cursor,end:cursor+hold+dt,dt});
     cursor+=hold+dt;distance+=len;
   }
   return {legs,cursor,shift:offTime[i]};
 }
 const routesIn=portalTours.map(compileTour),routesYard=gardenTours.map(compileTour);
 const routesAuto=[routesIn[0],routesYard[1],routesIn[2],routesIn[3],routesYard[0],routesIn[5]];
 function sampleTour(route,t){
   const n=((t+route.shift)%route.cursor+route.cursor)%route.cursor,leg=route.legs.find(a=>n<a.end)||route.legs[route.legs.length-1];
   const p=Math.max(0,Math.min(1,(n-leg.start-leg.hold)/leg.dt)),x=leg.a[0]+leg.dx*p,z=leg.a[1]+leg.dz*p;
   const y=Math.abs(x)<.78&&z<2.96&&z>1.01? .45+Math.min(.12,Math.max(0,(2.96-z)*.254)):Math.abs(x)<.88&&z<=1.01?.56:.45;
   return {x,z,y,facing:leg.facing,phase:(leg.distance+leg.len*p)*18,moving:n>=leg.start+leg.hold};
 }
 function person(x,z,y,facing,phase,walking,co){
   const c0=Math.cos(facing),s0=Math.sin(facing),stride=walking?Math.sin(phase)*.133:0,bob=walking?Math.cos(phase*2)*.013:0;
   const add=(dx,dy,dz,w,h,d,k)=>box(x+dx*c0+dz*s0,y+dy+bob,z+dz*c0-dx*s0,w,h,d,k,facing);
   const skin=color('d5a688'),leggings=color('453d49');
   for(const sign of [-1,1]){
     const step=stride*sign;
     add(sign*.072,0,step,.095,.34,.108,leggings);
     add(sign*.18,.43,-step,.09,.31,.09,co);
     add(sign*.073,-.001,step+.026,.10,.083,.18,dark);
   }
   add(0,.32,0,.31,.45,.18,co);add(0,.47,.099,.26,.06,.035,gold);
   add(0,.76,0,.16,.17,.15,skin);add(0,.886,-.009,.169,.066,.168,dark);
 }
 function mul(a,b){let c=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)c[i*4+j]+=a[k*4+j]*b[i*4+k];return c;}
 function matrix(yaw,pitch,aspect,zoom){
   const target=[0,1.56,.0],dist=aspect<1.15?34:aspect<1.53?30:28.3;
   yaw+=.19;pitch=Math.max(.23,Math.min(.92,pitch+.15));
   const eye=[dist*Math.sin(yaw)*Math.cos(pitch),target[1]+dist*Math.sin(pitch),target[2]+dist*Math.cos(yaw)*Math.cos(pitch)];
   const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x),f=zoom/Math.tan(Math.PI/9.8),n=.1,far=75;
   const view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
   return mul([f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0],view);
 }
 function render(buffer,n){g.bindBuffer(g.ARRAY_BUFFER,buffer);g.vertexAttribPointer(pos,3,g.FLOAT,false,24,0);g.vertexAttribPointer(col,3,g.FLOAT,false,24,12);g.drawArrays(g.TRIANGLES,0,n);}
 // Browser fallback: re-use the actual meshes, camera and animated actors in a CPU 3D
 // perspective projection. Cache sorted static faces when the camera is unchanged.
 let staticView=[],lastView='',lastFrame=-Infinity;
 function faces(source,m,w,h){
   const out=[],hw=w*.5,hh=h*.5;
   for(let i=0;i<source.length;i+=18){
     const p=[0,0,0,0,0,0];let d=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,ok=true;
     for(let v=0;v<3;v++){
       const j=i+v*6,x=source[j],y=source[j+1],z=source[j+2];
       const k=m[3]*x+m[7]*y+m[11]*z+m[15];if(k<=.09){ok=false;break;}d+=k;
       const a=hw+hw*(m[0]*x+m[4]*y+m[8]*z+m[12])/k,e=hh-hh*(m[1]*x+m[5]*y+m[9]*z+m[13])/k;
       p[v*2]=a;p[v*2+1]=e;if(a<minX)minX=a;if(a>maxX)maxX=a;if(e<minY)minY=e;if(e>maxY)maxY=e;
     }
     if(!ok||maxX<0||maxY<0||minX>w||minY>h)continue;
     const area=(p[2]-p[0])*(p[5]-p[1])-(p[3]-p[1])*(p[4]-p[0]);if(Math.abs(area)<.16)continue;
     d/=3;let fog=Math.max(0,Math.min(1,(d-28)/42));fog=.33*fog*fog*(3-2*fog);
     const r=Math.round(255*((1-fog)*source[i+3]+fog*.70)),g=Math.round(255*((1-fog)*source[i+4]+fog*.66)),b=Math.round(255*((1-fog)*source[i+5]+fog*.60));
     out.push({p,d,c:'rgb('+r+','+g+','+b+')'});
   }
   return out.sort((a,b)=>b.d-a.d);
 }
 function drawFlat(actors,mat,w,h,key){
   if(key!==lastView){staticView=faces(fixedData,mat,w,h);lastView=key;}
   const dynamic=faces(actors,mat,w,h);flat.clearRect(0,0,w,h);
   let i=0,j=0;
   while(i<staticView.length||j<dynamic.length){
      const f=j>=dynamic.length||(i<staticView.length&&staticView[i].d>=dynamic[j].d)?staticView[i++]:dynamic[j++];
      const p=f.p;flat.fillStyle=f.c;flat.beginPath();flat.moveTo(p[0],p[1]);flat.lineTo(p[2],p[3]);flat.lineTo(p[4],p[5]);flat.closePath();flat.fill();
   }
 }
 c.dataset.palaceRenderer=g?'webgl':'canvas3d';
 return {draw(yaw,pitch,t,zoom=1,peopleMode='auto'){
   const rect=c.getBoundingClientRect(),px=Math.min(window.devicePixelRatio||1,g?1.45:1.15);
   const w=Math.max(1,Math.round(rect.width*px)),h=Math.max(1,Math.round(rect.height*px)),key=[w,h,yaw,pitch,zoom].join('|')+'|'+peopleMode;
   if(!g&&lastView===key&&t!==lastFrame&&t-lastFrame<1/21)return;if(!g)lastFrame=t;
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const mat=matrix(yaw,pitch,w/h,zoom);
   if(g){g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(uniform,false,mat);render(fixed,vertices);}
   const routes=peopleMode==='garden'?routesYard:peopleMode==='entry'?routesIn:routesAuto;
   pieces=[];looks.forEach((co,i)=>{
      const p=sampleTour(routes[i],t);
      person(p.x,p.z,p.y,p.facing,p.phase,p.moving,co);
   });
   const data=new Float32Array(pieces);if(g){g.bindBuffer(g.ARRAY_BUFFER,visitors);g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);render(visitors,data.length/6);}else drawFlat(data,mat,w,h,key);
 }};
}
})();
