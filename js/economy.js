export const contracts=Object.freeze([
{id:'repair',name:'Oprava vozidla',cost:80,reward:180,seconds:12,start:0,end:0,cargo:'Opravené vozidlo'},
{id:'delivery',name:'Preprava materiálu',cost:20,reward:90,seconds:5,start:1,end:3,cargo:'Materiál'},
{id:'salvage',name:'Recyklácia stroja',cost:200,reward:380,seconds:18,start:2,end:1,cargo:'Spracovaný kov'}]);
export function freshEconomy(){return {cash:500,completed:0,job:null,tools:0,storage:0,earnings:0}}
export function restoreEconomy(raw){if(!raw||!Number.isSafeInteger(raw.cash)||raw.cash<0||!Number.isSafeInteger(raw.completed)||raw.completed<0)return freshEconomy();const j=raw.job,c=contracts.find(c=>c.id===j?.id);return {cash:raw.cash,completed:raw.completed,tools:raw.tools===1?1:0,storage:raw.storage===1?1:0,earnings:Number.isSafeInteger(raw.earnings)&&raw.earnings>=0?raw.earnings:0,job:c&&Number.isFinite(j.remaining)&&j.remaining>=0&&j.remaining<=c.seconds?{id:c.id,remaining:j.remaining}:null}}
export function accept(s,id,site){const c=contracts.find(c=>c.id===id);if(!c||s.job||s.cash<c.cost||site!==c.start)return false;s.cash-=c.cost;s.job={id,remaining:c.seconds};return true}
export function tick(s,dt,site){if(!s.job)return;const c=contracts.find(c=>c.id===s.job.id);if(site===c.start)s.job.remaining=Math.max(0,s.job.remaining-dt*(s.tools&&c.id==='repair'?1.75:1))}
export function deliver(s,site){if(!s.job||s.job.remaining>0)return false;const c=contracts.find(c=>c.id===s.job.id);if(site!==c.end)return false;s.cash+=c.reward;s.completed++;s.earnings+=c.reward-c.cost;s.job=null;return true}

export const upgrades=[{id:'tools',name:'Profesionálne náradie',price:250,site:0,description:'Opravy o 75 % rýchlejšie'},{id:'storage',name:'Skladové regály',price:150,site:3,description:'Kapacita skladu 20 → 60 ks'}];
export function buyUpgrade(s,id,site){const u=upgrades.find(u=>u.id===id);if(!u||s[u.id]||site!==u.site||s.cash<u.price)return false;s.cash-=u.price;s[u.id]=1;return true}
export function cargo(s){const c=contracts.find(c=>c.id===s.job?.id);return c&&s.job.remaining===0?{name:c.cargo,quantity:1}:null}
