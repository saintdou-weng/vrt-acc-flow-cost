/* ACC Flow visual-only Japanese palace. Standalone launcher opt-in; no data or network. */
(()=>{
'use strict';
const D=document,H=D.documentElement,A=D.getElementById('appMain'),q=new URLSearchParams(location.search);
if(!A||window.top!==window.self||q.has('embed')||q.get('legacy')==='1'||q.has('tool')||!H.classList.contains('acc-hub'))return;
if(D.getElementById('accPalaceSettings'))return;
const K='acc_flow_palace_v1',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const text={
 zh:['3D 選單','首頁場景','關閉','日式宮殿','拖曳旋轉；可用按鈕轉向。','暫停人物','播放人物','向左轉','向右轉','還原視角','安裝 App','若瀏覽器支援，安裝按鈕會出現在這裡。也可用瀏覽器選單的「安裝」或「加到主畫面」。','這個瀏覽器無法開啟 3D，原本選單仍可使用。','日式宮殿與往返庭院的人物'],
 en:['3D menu','Home scene','Off','Japanese palace','Drag to orbit, or use the rotate buttons.','Pause visitors','Animate visitors','Rotate left','Rotate right','Reset view','Install app','The install button appears here when supported. You can also use Install or Add to Home Screen from your browser.','3D is unavailable in this browser. All navigation still works.','Japanese palace courtyard and visitors'],
 km:['ម៉ឺនុយ 3D','ទិដ្ឋភាពទំព័រដើម','បិទ','វិមានជប៉ុន','អូសដើម្បីបង្វិល ឬប្រើប៊ូតុង។','ផ្អាកតួអង្គ','បើកចលនា','បង្វិលឆ្វេង','បង្វិលស្តាំ','កំណត់ទិដ្ឋភាពដើម','ដំឡើង App','ប៊ូតុងដំឡើងបង្ហាញនៅទីនេះ បើកម្មវិធីរុករកគាំទ្រ។','កម្មវិធីរុករកនេះមិនគាំទ្រ 3D។ ម៉ឺនុយនៅតែប្រើបាន។','វិមានជប៉ុន និងភ្ញៀវ']};
const L=i=>(text[(H.lang||'').slice(0,2)]||text.zh)[i],el=(tag,cls)=>{const x=D.createElement(tag);if(cls)x.className=cls;return x;};
const wrap=el('section','acc-palace-wrap'), menu=el('details','acc-palace-menu'), summary=el('summary'),label=el('label'),lab=el('span'),select=el('select'),off=el('option'),on=el('option'),install=el('div','acc-palace-install'),title=el('strong'),fallback=el('small'),scene=el('div','acc-palace-scene'),bad=el('p','acc-palace-status'),canvas=el('canvas'),hint=el('span','acc-palace-hint'),bar=el('div','acc-palace-controls');
const button=fn=>{const b=el('button');b.type='button';b.onclick=fn;return b};
const left=button(()=>view(-.28)),right=button(()=>view(.28)),reset=button(()=>{yaw=.32;pitch=.42;dirty();}),motion=button(()=>{setMoving(!moving);});
wrap.id='accPalaceSettings';wrap.dataset.fx='off';wrap.hidden=true;
off.value='off';on.value='palace';select.append(off,on);label.append(lab,select);install.append(title,fallback);menu.append(summary,label,install);
canvas.setAttribute('role','img');canvas.tabIndex=0;
bad.setAttribute('role','status');bar.append(left,right,reset,motion,hint);scene.append(canvas,bar,bad);scene.hidden=true;bad.hidden=true;
wrap.append(menu,scene);A.before(wrap);
let mode='off';try{if(localStorage.getItem(K)==='palace')mode='palace'}catch(_){}
let yaw=.32,pitch=.42,moving=!reduce.matches,raf=0,game=null,vis=true,home=false,drag=null,last=0,t=0,failed=false;
function labels(){summary.textContent=' ◈ '+L(0);lab.textContent=L(1);off.textContent=L(2);on.textContent=L(3);hint.textContent=L(4);motion.textContent=L(moving?5:6);left.textContent='↶';right.textContent='↷';reset.textContent='⟲';[[left,7],[right,8],[reset,9]].forEach(([b,i])=>{b.title=L(i);b.setAttribute('aria-label',L(i))});title.textContent=L(10);fallback.textContent=L(11);bad.textContent=L(12);canvas.setAttribute('aria-label',L(13));motion.setAttribute('aria-pressed',String(!moving));}
const header=D.querySelector('.header-row');
function moveInstall(){const b=D.getElementById('accInstallBtn');if(home&&b&&b.parentNode!==install){ b.style.position='';b.style.left='';b.style.bottom='';b.style.zIndex='';install.append(b); }else if(!home&&b&&b.parentNode===install&&header)header.append(b);fallback.hidden=home&&!!install.querySelector('#accInstallBtn');}
function setMoving(v){moving=!!v;labels();if(moving)dirty();}
function view(dx){yaw+=dx;dirty();}
function dirty(){if(!raf&&home&&mode==='palace'&&vis&&!D.hidden&&!failed)raf=requestAnimationFrame(frame);}
function frame(ts){raf=0;if(!home||mode!=='palace'||!vis||D.hidden||failed)return;t+=last&&moving?Math.min(.065,(ts-last)/1000):0;last=moving?ts:0;game?.draw(yaw,pitch,t);if(moving)dirty();}
function refresh(){
 home=!!A.querySelector('.hub-tiles[data-vrt-home-nav="acc-flow"]');wrap.hidden=!home;moveInstall();
 const show=home&&mode==='palace';
 scene.hidden=!show;if(!show){if(raf)cancelAnimationFrame(raf);raf=0;last=0;return;}
 if(!game&&!failed){try{game=makeGame(canvas);}catch(_){failed=true;bad.hidden=false;canvas.hidden=true;bar.hidden=true;}}
 dirty();
}
select.value=mode;select.onchange=()=>{mode=select.value;try{localStorage.setItem(K,mode)}catch(_){}refresh();};
reduce.addEventListener?.('change',()=>setMoving(!reduce.matches));
D.addEventListener('visibilitychange',()=>{last=0;if(D.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else dirty();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;failed=true;bad.hidden=false;canvas.hidden=true;bar.hidden=true;});
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY];try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(drag?.[0]!==e.pointerId)return;const x=e.clientX,y=e.clientY;yaw-=(x-drag[1])*.009;pitch=Math.max(.12,Math.min(.85,pitch+(y-drag[2])*.006));drag=[e.pointerId,x,y];dirty();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(drag?.[0]===e.pointerId)drag=null;});
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view(e.key==='ArrowLeft'?-.23:.23);}});
if(typeof IntersectionObserver==='function')new IntersectionObserver(([e])=>{vis=e.isIntersecting;last=0;if(!vis&&raf){cancelAnimationFrame(raf);raf=0;}else dirty();}).observe(scene);
if(typeof ResizeObserver==='function')new ResizeObserver(dirty).observe(canvas);else window.addEventListener('resize',dirty,{passive:true});
new MutationObserver(refresh).observe(A,{childList:true});
if(header)new MutationObserver(moveInstall).observe(header,{childList:true});
new MutationObserver(moveInstall).observe(install,{childList:true});
new MutationObserver(labels).observe(H,{attributes:true,attributeFilter:['lang']});
labels();refresh();
function makeGame(c){
 const g=c.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
 const flat=g?null:c.getContext('2d',{alpha:true});if(!g&&!flat)throw Error('Canvas unavailable');
 const vs='attribute vec3 pos;attribute vec3 col;uniform mat4 vp;varying vec3 tint;varying float depth;void main(){gl_Position=vp*vec4(pos,1.0);tint=col;depth=gl_Position.w;}';
 const fs='precision mediump float;varying vec3 tint;varying float depth;void main(){gl_FragColor=vec4(mix(tint,vec3(.74,.81,.76),smoothstep(23.,50.,depth)*.64),1.); }';
 function shader(type,src){const x=g.createShader(type);g.shaderSource(x,src);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x;}
 let pos,col,uniform;
 if(g){const p=g.createProgram();g.attachShader(p,shader(g.VERTEX_SHADER,vs));g.attachShader(p,shader(g.FRAGMENT_SHADER,fs));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);pos=g.getAttribLocation(p,'pos');col=g.getAttribLocation(p,'col');uniform=g.getUniformLocation(p,'vp');
 g.enableVertexAttribArray(pos);g.enableVertexAttribArray(col);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);}
 const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
 const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sun=norm([-.45,1,.5]);
 const color=h=>h.match(/../g).map(x=>parseInt(x,16)/255);
 const wood=color('754437'),dark=color('392e30'),plaster=color('f5dcb0'),gold=color('c39452'),roofC=color('394b52'),ridge=color('657577'),stone=color('9d9e91'),pebble=color('bdad8b'),grass=color('648f6d'),pink=color('e898ab');
 let pieces=[];
 function tri(a,b,c,co){
   const n=norm(cross(sub(b,a),sub(c,a))),l=.64+.36*Math.max(0,dot(n,sun)),p=co.map(x=>x*l);
   pieces.push(...a,...p,...b,...p,...c,...p);
 }
 function quad(a,b,c,d,co){tri(a,b,c,co);tri(a,c,d,co);}
 function box(x,y,z,w,h,d,co,rot=0){
   const s=Math.sin(rot),c=Math.cos(rot),v=(a,b,c0)=>[x+a*c+c0*s,y+b,z+c0*c-a*s],a=v(-w/2,0,-d/2),b=v(w/2,0,-d/2),c1=v(w/2,0,d/2),d1=v(-w/2,0,d/2),e=v(-w/2,h,-d/2),f=v(w/2,h,-d/2),g=v(w/2,h,d/2),h1=v(-w/2,h,d/2);
   quad(a,b,f,e,co);quad(b,c1,g,f,co);quad(c1,d1,h1,g,co);quad(d1,a,e,h1,co);quad(e,f,g,h1,co);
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
 function roof(x,y,z,w,d,h){
   const levels=[[-.5,0,1],[-.38,.12,.92],[-.20,.40,.77],[0,1,.60],[.20,.40,.77],[.38,.12,.92],[.5,0,1]];
   const n=26;
   const v=(row,u)=>{const [t,k,f]=levels[row];return [x+u*w*f,y+h*k+.27*Math.pow(Math.abs(u)*2,7)*(1-Math.abs(t)*.8),z+t*d];};
   for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){let u=i/n-.5,b=(i+1)/n-.5;
    quad(v(j,u),v(j,b),v(j+1,b),v(j+1,u),i%4===0?ridge:roofC);
   }
   for(const j of [0,levels.length-1]){for(let i=0;i<n;i++){const a=v(j,i/n-.5),b=v(j,(i+1)/n-.5);quad(a,b,[b[0],b[1]-.095,b[2]],[a[0],a[1]-.095,a[2]],dark);}}
   for(const u of [-.5,.5])for(let j=0;j<levels.length-1;j++){const a=v(j,u),b=v(j+1,u);quad(a,b,[b[0],y-.07,b[2]],[a[0],y-.07,a[2]],roofC);}
   box(x,y+h-.012,z,w*.611,.15,.21,ridge);for(const sign of [-1,1])box(x+sign*w*.307,y+h,z,.15,.24,.24,gold);
 }
 const pathZ=6, porchY=.67;
 box(0,-.15,0,58,.12,53,grass);box(0,-.025,8,4.2,.055,22,pebble);box(0,-.022,-.2,16,.052,10,pebble);
 for(let i=0;i<25;i++)box(0,.044,18-i*.70,1.8,.075,.56,i%3===0?stone:color('cdc5af'));
 for(let i=0;i<3;i++)box(0,.1+i*.15,4.4-i*.4,3.7-i*.4,.15,.98,stone);
 box(0,.04,-.05,12,.43,7.45,stone);box(0,.47,-.05,11.8,.2,7.2,wood);
 // Open centre entrance instead of a wall; the path ends inside an actual roofed room.
 box(-3.44,porchY,0,3.91,2.85,5.03,plaster);box(3.44,porchY,0,3.91,2.85,5.03,plaster);
 box(0,.67,-2.46,10.75,2.9,.15,dark);box(0,.68,1.8,2.93,.045,6.4,color('b08a67'));
 for(let j=-5;j<=5;j++){if(j===0)continue;const x=j*1.03;box(x,porchY,2.59,.134,2.94,.19,wood);
   if(Math.abs(j)>1){box(x,1.03,2.61,.85,1.61,.07,dark);box(x,1.13,2.66,.70,1.42,.04,plaster);
     for(let k=-2;k<=2;k++)box(x+k*.14,1.1,2.69,.029,1.49,.025,wood);
     for(let k=0;k<5;k++)box(x,1.15+k*.33,2.69,.73,.031,.026,wood);
   }}
 for(const x of [-5.4,5.4])for(let z=-2.5;z<=2.6;z+=.85)box(x,.67,z,.13,2.9,.14,wood);
 for(const z of [-2.77,2.81])for(const y of [.77,2.73,3.4])box(0,y,z,11,.16,.16,wood);
 box(0,3.44,0,11.6,.22,6.45,wood);roof(0,3.69,0,13,8,1.34);
 box(0,4.39,-.52,6.15,1.23,3.36,plaster);for(let j=-3;j<=3;j++){box(j*.74,4.65,1.21,.46,.79,.15,wood);box(j*.74,4.74,1.30,.26,.62,.05,gold);}
 box(0,5.54,-.52,6.3,.13,3.6,wood);roof(0,5.78,-.52,8,5.2,1.13);
 // Low side wings flank the audience hall around the courtyard.
 for(const side of [-1,1]){const x=side*8.1;box(x,.03,-.03,4.55,.33,4.49,stone);box(x,.36,-.03,4.24,1.83,4.13,plaster);box(x,2.18,-.03,4.52,.19,4.38,wood);
   for(let i=-1;i<=1;i++){const bx=x+i*1.11;box(bx,.62,2.07,.78,1.27,.07,dark);box(bx,.71,2.12,.63,1.06,.04,plaster);for(let k=-1;k<=1;k++){box(bx+k*.19,.71,2.15,.028,1.06,.025,wood);box(bx,.81+(k+1)*.34,2.15,.64,.025,.025,wood);}}
   for(const dx of [-2.05,2.05])box(x+dx,.35,2.11,.13,1.86,.13,wood);roof(x,2.36,-.03,5.53,5.2,1.19);
 }
 // Entrance gate and symmetrical rail, stone lanterns and trees.
 const red=color('a74137');
 for(const x of [-2.15,2.15]){box(x,.05,pathZ,.24,2.45,.24,red);box(x,.02,pathZ,.4,.28,.4,dark);}
 box(0,1.91,pathZ,4.68,.155,.19,red);box(0,2.41,pathZ,5.04,.23,.33,dark);roof(0,2.65,pathZ,5.05,1.18,.38);
 for(const x of [-3,3])for(const z of [4.25,8.15,12.2]){prism(x,.02,z,.39,.14,.39,stone);prism(x,.16,z,.15,.69,.15,stone);box(x,.85,z,.45,.13,.45,stone);box(x,.98,z,.28,.26,.28,gold);crown(x,1.3,z,.37,.24,.37,stone);}
 for(const [x,z] of [[-7,3],[7,3],[-7,9],[7.4,8.8],[-9,-1],[8.8,-2],[-4.9,13.1],[5.5,13.4]]){
   const seq=Math.sin((x+z)*410)*.17;prism(x,.04,z,.16,1.72+seq,.16,wood);crown(x,2.14+seq,z,1.15,.88,1.04,pink);crown(x+.59,1.94+seq,z+.35,.69,.66,.75,color('edb0bb'));crown(x-.48,2.14+seq,z-.36,.76,.61,.73,color('d87997'));crown(x+.08,2.69+seq,z+.12,.61,.58,.71,color('f4bdbe'));
   for(let i=0;i<4;i++)crown(x+i*.6-1, .3,z+1.03,.47,.26,.43,color('5b8063'));
 }
 for(const side of [-1,1]){const x=side*11;box(x,.01,3.6,.19,.52,16.7,plaster);box(x,.53,3.6,.34,.14,16.9,roofC);for(let i=0;i<8;i++)box(x,.01,-4.7+i*2.3,.35,.66,.21,wood);box(side*6.6,.01,11.94,8.8,.46,.18,plaster);box(side*6.6,.47,11.94,8.93,.13,.29,roofC);}
 for(let i=0;i<7;i++)crown((i-3)*8.6,1,-16-Math.abs(i-3),5.9,5.1+i%3*1.3,5,color('718e87'));
 const fixedData=new Float32Array(pieces),fixed=g?.createBuffer(),visitors=g?.createBuffer(),vertices=fixedData.length/6;
 if(g){g.bindBuffer(g.ARRAY_BUFFER,fixed);g.bufferData(g.ARRAY_BUFFER,fixedData,g.STATIC_DRAW);}
 const looks=['607f9d','a34952','d9a34f','4f8776','8d739f','c06f52'].map(color);
 function person(x,z,y,dir,phase,co){
   const turn=dir<0?Math.PI:0,bob=Math.cos(phase*2)*.014;
   const add=(dx,dy,dz,w,h,d,k)=>box(x+dx*dir,y+dy+bob,z+dz*dir,w,h,d,k,turn);
   const skin=color('d5a688'),leggings=color('453d49');for(const sign of [-1,1]){
     const step=Math.sin(phase)*.125*sign;
     add(sign*.072,0,step,.095,.34,.108,leggings);add(sign*.18,.43,-step,.09,.31,.09,co);add(sign*.073,-.001,step+dir*.026,.10,.083,.18,dark);
   }
   add(0,.32,0,.31,.45,.18,co);add(0,.47,.099,.26,.06,.035,gold);
   add(0,.76,0,.16,.17,.15,skin);add(0,.886,-.009,.169,.066,.168,dark);
 }
 function mul(a,b){let c=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)c[i*4+j]+=a[k*4+j]*b[i*4+k];return c;}
 function matrix(yaw,pitch,aspect){
   const target=[0,1.55,2.2],dist=aspect<1.12?24:21;
   const eye=[dist*Math.sin(yaw)*Math.cos(pitch),target[1]+dist*Math.sin(pitch),target[2]+dist*Math.cos(yaw)*Math.cos(pitch)];
   const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(Math.PI/7),n=.1,far=75;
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
     d/=3;let fog=Math.max(0,Math.min(1,(d-23)/27));fog=.64*fog*fog*(3-2*fog);
     const r=Math.round(255*((1-fog)*source[i+3]+fog*.74)),g=Math.round(255*((1-fog)*source[i+4]+fog*.81)),b=Math.round(255*((1-fog)*source[i+5]+fog*.76));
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
 return {draw(yaw,pitch,t){
   const rect=c.getBoundingClientRect(),px=Math.min(window.devicePixelRatio||1,g?1.45:1.15);
   const w=Math.max(1,Math.round(rect.width*px)),h=Math.max(1,Math.round(rect.height*px)),key=[w,h,yaw,pitch].join('|');
   if(!g&&lastView===key&&t!==lastFrame&&t-lastFrame<1/21)return;if(!g)lastFrame=t;
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const mat=matrix(yaw,pitch,w/h);
   if(g){g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(uniform,false,mat);render(fixed,vertices);}
   pieces=[];looks.forEach((co,i)=>{
      const cycle=((t*(.63+i*.043)+i*4.7)%30+30)%30,out=cycle>15;
      const z=out?12.8-(30-cycle):12.8-cycle,x=(i%2?1:-1)*(.42+(i%3)*.27),y=z<3.57?.70:z<4.96?Math.max(.11,.54-(z-3.57)*.36):.12;
      person(x,z,y,out?1:-1,(t+i)*8.1,co);
   });
   const data=new Float32Array(pieces);if(g){g.bindBuffer(g.ARRAY_BUFFER,visitors);g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);render(visitors,data.length/6);}else drawFlat(data,mat,w,h,key);
 }};
}
})();