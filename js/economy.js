export const contracts=Object.freeze([
{id:'repair',name:'Oprava vozidla',cost:80,reward:180,seconds:12,start:0,end:0,cargo:'Opravené vozidlo'},
{id:'delivery',name:'Preprava materiálu',cost:20,reward:90,seconds:5,start:1,end:3,cargo:'Materiál'},
{id:'salvage',name:'Recyklácia stroja',cost:200,reward:380,seconds:18,start:2,end:1,cargo:'Spracovaný kov'}]);
export function freshEconomy(){return {cash:500,completed:0,job:null,tools:0,storage:0,earnings:0,market:{scrap:15,metal:30,clock:0,day:0},worker:false,machine:false,auto:false,cycle:0,autoProfit:0,stock:{scrap:0,metal:0},load:{scrap:0,metal:0}}}
export function restoreEconomy(raw){if(!raw||!Number.isSafeInteger(raw.cash)||raw.cash<0||!Number.isSafeInteger(raw.completed)||raw.completed<0)return freshEconomy();const j=raw.job,c=contracts.find(c=>c.id===j?.id);return {cash:raw.cash,completed:raw.completed,market:restoreMarket(raw.market),worker:raw.worker===true,machine:raw.machine===true,auto:raw.auto===true&&raw.worker===true&&raw.machine===true,cycle:Number.isFinite(raw.cycle)?Math.max(0,Math.min(15,raw.cycle)):0,autoProfit:Number.isSafeInteger(raw.autoProfit)?raw.autoProfit:0,extraStorage:Number.isInteger(raw.extraStorage)?Math.max(0,Math.min(400,raw.extraStorage)):0,stock:cleanStock(raw.stock,(raw.storage===1?60:20)+(Number.isInteger(raw.extraStorage)?Math.max(0,Math.min(400,raw.extraStorage)):0)),load:cleanStock(raw.load,10),tools:raw.tools===1?1:0,storage:raw.storage===1?1:0,earnings:Number.isSafeInteger(raw.earnings)&&raw.earnings>=0?raw.earnings:0,job:c&&Number.isFinite(j.remaining)&&j.remaining>=0&&j.remaining<=c.seconds?{id:c.id,remaining:j.remaining}:null}}
export function accept(s,id,site){const c=contracts.find(c=>c.id===id);if(!c||s.job||s.cash<c.cost||site!==c.start)return false;s.cash-=c.cost;s.job={id,remaining:c.seconds};return true}
export function tick(s,dt,site){if(!s.job)return;const c=contracts.find(c=>c.id===s.job.id);if(site===c.start)s.job.remaining=Math.max(0,s.job.remaining-dt*(s.tools&&c.id==='repair'?1.75:1))}
export function deliver(s,site){if(!s.job||s.job.remaining>0)return false;const c=contracts.find(c=>c.id===s.job.id);if(site!==c.end)return false;s.cash+=c.reward;s.completed++;s.earnings+=c.reward-c.cost;s.job=null;return true}

export const upgrades=[{id:'tools',name:'Profesionálne náradie',price:250,site:0,description:'Opravy o 75 % rýchlejšie'},{id:'storage',name:'Skladové regály',price:150,site:3,description:'Kapacita skladu 20 → 60 ks'}];
export function buyUpgrade(s,id,site){const u=upgrades.find(u=>u.id===id);if(!u||s[u.id]||site!==u.site||s.cash<u.price)return false;s.cash-=u.price;s[u.id]=1;return true}
export function cargo(s){const c=contracts.find(c=>c.id===s.job?.id);return c&&s.job.remaining===0?{name:c.cargo,quantity:1}:null}

function cleanStock(raw,cap){const n=k=>Number.isSafeInteger(raw?.[k])?Math.max(0,Math.min(cap,raw[k])):0;const scrap=n('scrap');return {scrap,metal:Math.min(cap-scrap,n('metal'))}}
export const total=o=>o.scrap+o.metal;
export function trade(s,action,site,nearVan){if(!nearVan)return false;const l=s.load,t=s.stock;if(action==='buy'&&site===1&&s.cash>=s.market.scrap&&total(l)<10){s.cash-=s.market.scrap;l.scrap++;return true}if(action==='sell'&&site===1&&l.metal>=1){l.metal--;s.cash+=s.market.metal;return true}if(action==='process'&&site===2&&l.scrap>=1&&s.cash>=5){l.scrap--;l.metal++;s.cash-=5;return true}if(site===3){for(const k of ['scrap','metal']){if(action==='unload-'+k&&l[k]>0&&total(t)<((s.storage?60:20)+(s.extraStorage||0))){l[k]--;t[k]++;return true}if(action==='load-'+k&&t[k]>0&&total(l)<10){t[k]--;l[k]++;return true}}}return false}

export function businessAction(s,id){if(id==='hire'&&!s.worker&&s.cash>=200){s.cash-=200;s.worker=true;return true}if(id==='machine'&&!s.machine&&s.cash>=350){s.cash-=350;s.machine=true;return true}if(id==='toggle'&&s.worker&&s.machine){s.auto=!s.auto;return true}return false}
// One cycle consumes one stored scrap, €5 processing and €3 piecework wage.
export function automationTick(s,dt){if(!s.auto||!s.worker||!s.machine||s.stock.scrap<1||s.cash<8)return false;s.cycle+=dt;if(s.cycle<15)return false;s.cycle=0;s.stock.scrap--;s.stock.metal++;s.cash-=8;s.autoProfit-=8;return true}

function restoreMarket(m){return {scrap:Number.isInteger(m?.scrap)?Math.max(9,Math.min(24,m.scrap)):15,metal:Number.isInteger(m?.metal)?Math.max(20,Math.min(45,m.metal)):30,clock:Number.isFinite(m?.clock)?Math.max(0,Math.min(60,m.clock)):0,day:Number.isSafeInteger(m?.day)&&m.day>=0?m.day:0}}
export function marketTick(s,dt){const m=s.market;m.clock+=dt;if(m.clock<60)return false;m.clock-=60;m.day++;m.scrap=Math.max(9,Math.min(24,m.scrap+Math.floor(Math.random()*7)-3));m.metal=Math.max(20,Math.min(45,m.metal+Math.floor(Math.random()*11)-5));return true}
