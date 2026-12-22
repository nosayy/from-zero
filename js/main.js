import {contracts,freshEconomy,restoreEconomy,accept,tick,deliver} from './economy.js';
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),hint=document.querySelector('#hint');
const W=1800,H=1200, buildings=[{x:210,y:220,w:220,h:150,name:'GARÁŽ',color:'#b8a17b'},{x:1040,y:220,w:250,h:160,name:'TRH',color:'#b77e65'},{x:1060,y:770,w:290,h:180,name:'RECYKLÁCIA',color:'#839b9b'},{x:220,y:790,w:230,h:140,name:'SKLAD',color:'#a29a80'}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let economy=freshEconomy();
const player={x:330,y:440};let target=null,manager=false,zoom=1,camera={x:330,y:440},vw=1,vh=1,dpr=1;
function save(){try{localStorage.setItem('from-zero-v1',JSON.stringify({version:1,x:player.x,y:player.y,economy}));return true}catch{return false}}
try{const s=JSON.parse(localStorage.getItem('from-zero-v1'));if(s?.version===1&&Number.isFinite(s.x)&&Number.isFinite(s.y)){economy=restoreEconomy(s.economy);player.x=clamp(s.x,16,W-16);player.y=clamp(s.y,16,H-16)}}catch{}
camera={...player};
const panel=document.createElement('section');panel.id='jobs';document.body.append(panel);const cash=document.querySelector('header span');
function site(){return buildings.findIndex(b=>Math.hypot(player.x-(b.x+b.w/2),player.y-(b.y+b.h+25))<100)}
let uiKey='';function refreshJobs(){const at=site(),j=economy.job,c=contracts.find(c=>c.id===j?.id);const key=JSON.stringify([at,j?.id,Math.ceil(j?.remaining||0),economy.cash,economy.completed,manager]);if(key===uiKey)return;uiKey=key;cash.textContent=economy.cash+' €';panel.hidden=manager;panel.replaceChildren();if(manager)return;const title=document.createElement('strong');title.textContent=j?'Aktívna zákazka':'Zákazky · '+economy.completed+' hotových';panel.append(title);const info=document.createElement('p');panel.append(info);function button(label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;panel.append(b)}if(j){info.textContent=c.name+' · '+(j.remaining>0?'Pracuj pri '+buildings[c.start].name+' ('+Math.ceil(j.remaining)+' s)':'Doruč: '+c.cargo+' → '+buildings[c.end].name);if(j.remaining<=0)button('Odovzdať · +'+c.reward+' €',()=>{if(deliver(economy,site())){save();refreshJobs()}},at!==c.end)}else{info.textContent=at<0?'Príď ku vchodu budovy.':buildings[at].name;for(const c of contracts.filter(c=>c.start===at))button(c.name+' · −'+c.cost+' €',()=>{if(accept(economy,c.id,site())){save();refreshJobs()}},economy.cash<c.cost)}}

function resize(){vw=canvas.clientWidth;vh=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr)}
addEventListener('resize',resize);resize();
const keys=new Set();addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();keys.add(e.key);target=null}});addEventListener('keyup',e=>keys.delete(e.key));addEventListener('blur',()=>keys.clear());
function blocked(x,y){return buildings.some(b=>x>b.x-12&&x<b.x+b.w+12&&y>b.y-12&&y<b.y+b.h+12)}
function move(dx,dy){const x=clamp(player.x+dx,16,W-16),y=clamp(player.y+dy,16,H-16);if(!blocked(x,player.y))player.x=x;if(!blocked(player.x,y))player.y=y}
let drag=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!manager)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;camera.x-=dx/zoom;camera.y-=dy/zoom;drag.x=e.clientX;drag.y=e.clientY;drag.moved=true});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;if(!manager){const r=canvas.getBoundingClientRect();target={x:clamp(camera.x+(e.clientX-r.left-vw/2)/zoom,16,W-16),y:clamp(camera.y+(e.clientY-r.top-vh/2)/zoom,16,H-16)};if(blocked(target.x,target.y))target=null}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
document.querySelector('#mode').onclick=e=>{manager=!manager;target=null;zoom=manager?.55:1;e.target.textContent=manager?'Postava':'Manažér';hint.textContent=manager?'Posúvaj mapu prstom. Výstavba pribudne neskôr.':'Dotkni sa mapy alebo použi WASD.'};
document.querySelector('#plus').onclick=()=>zoom=clamp(zoom*1.25,.35,2.5);document.querySelector('#minus').onclick=()=>zoom=clamp(zoom/1.25,.35,2.5);
document.querySelector('#save').onclick=()=>hint.textContent=save()?'Pozícia uložená.':'Uloženie nie je dostupné.';
setInterval(save,10000);addEventListener('pagehide',save);
function update(dt){if(!manager)tick(economy,dt,site());refreshJobs();if(!manager){let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));if(target&&!dx&&!dy){dx=target.x-player.x;dy=target.y-player.y;if(Math.hypot(dx,dy)<5){target=null;dx=dy=0}}const len=Math.hypot(dx,dy);if(len){const step=Math.min(170*dt,target?len:Infinity);const ox=player.x,oy=player.y;move(dx/len*step,dy/len*step);if(target&&Math.hypot(player.x-ox,player.y-oy)<.01)target=null}camera.x=player.x;camera.y=player.y}camera.x=clamp(camera.x,0,W);camera.y=clamp(camera.y,0,H)}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function render(){ctx.setTransform(dpr,0,0,dpr,0,0);rect(0,0,vw,vh,'#172a21');ctx.translate(vw/2,vh/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);rect(0,0,W,H,'#708b54');
for(let y=0;y<H;y+=48)for(let x=0;x<W;x+=48)if((x*13+y*7)%11<4)rect(x,y,48,48,'#78935b');
rect(0,540,W,110,'#a4a69a');rect(0,550,W,90,'#565e60');rect(800,0,110,H,'#a4a69a');rect(810,0,90,H,'#565e60');
for(let x=0;x<W;x+=60)rect(x,593,30,4,'#e0d9b2');for(let y=0;y<H;y+=60)rect(853,y,4,30,'#e0d9b2');
for(const b of buildings){rect(b.x+9,b.y+12,b.w,b.h,'#46513c');rect(b.x,b.y,b.w,b.h,b.color);rect(b.x,b.y,b.w,18,'#d0c8b0');rect(b.x+12,b.y+28,b.w-24,b.h-40,'#64706c');rect(b.x+b.w/2-30,b.y+b.h-35,60,35,'#293b39');ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText(b.name,b.x+b.w/2,b.y+55)}
for(let i=0;i<70;i++){const x=(i*173+55)%W,y=(i*113+40)%H;if((y>510&&y<680)||(x>770&&x<940)||blocked(x,y))continue;rect(x-3,y,6,17,'#5b4938');rect(x-14,y-19,28,28,'#395d39');rect(x-10,y-23,20,20,'#527d43')}
rect(455,420,65,30,'#e2d9bf');rect(490,423,25,24,'#65858c');rect(460,416,12,6,'#29332e');rect(500,450,12,6,'#29332e');
if(target){ctx.strokeStyle='#f8e6a0';ctx.beginPath();ctx.arc(target.x,target.y,8,0,Math.PI*2);ctx.stroke()}
rect(player.x-9,player.y+7,18,5,'#40533a');rect(player.x-8,player.y-5,16,15,'#e3a34c');rect(player.x-6,player.y-15,12,11,'#e9bf99');rect(player.x-7,player.y-17,14,5,'#483b2d');}
let last=performance.now(),acc=0;function frame(now){acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){update(1/60);acc-=1/60}render();requestAnimationFrame(frame)}requestAnimationFrame(frame);