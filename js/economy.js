export const contracts=Object.freeze([
{id:'repair',name:'Oprava vozidla',cost:80,reward:180,seconds:12,start:0,end:0,cargo:'Opravené vozidlo'},
{id:'delivery',name:'Preprava materiálu',cost:20,reward:90,seconds:5,start:1,end:3,cargo:'Materiál'},
{id:'salvage',name:'Recyklácia stroja',cost:200,reward:380,seconds:18,start:2,end:1,cargo:'Spracovaný kov'}]);
export function freshEconomy(){return {cash:500,completed:0,job:null}}
export function restoreEconomy(raw){if(!raw||!Number.isSafeInteger(raw.cash)||raw.cash<0||!Number.isSafeInteger(raw.completed)||raw.completed<0)return freshEconomy();const j=raw.job,c=contracts.find(c=>c.id===j?.id);return {cash:raw.cash,completed:raw.completed,job:c&&Number.isFinite(j.remaining)&&j.remaining>=0&&j.remaining<=c.seconds?{id:c.id,remaining:j.remaining}:null}}
export function accept(s,id,site){const c=contracts.find(c=>c.id===id);if(!c||s.job||s.cash<c.cost||site!==c.start)return false;s.cash-=c.cost;s.job={id,remaining:c.seconds};return true}
export function tick(s,dt,site){if(!s.job)return;const c=contracts.find(c=>c.id===s.job.id);if(site===c.start)s.job.remaining=Math.max(0,s.job.remaining-dt)}
export function deliver(s,site){if(!s.job||s.job.remaining>0)return false;const c=contracts.find(c=>c.id===s.job.id);if(site!==c.end)return false;s.cash+=c.reward;s.completed++;s.job=null;return true}
