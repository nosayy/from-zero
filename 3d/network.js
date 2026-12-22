// PeerJS prototype: one host, up to three guests, pose relay only.
export function createLocalSession(onPeer,onLeave,onWorld=()=>{},onAction=()=>{}){
const id=globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
let peer=null,links=new Map(),players=new Map(),host=false,room='',status='Offline',generation=0,pose=null;
function remove(k){if(players.delete(k))onLeave(k);}
function leave(){generation++;for(const c of links.values())c.close();links.clear();if(peer)peer.destroy();peer=null;for(const k of players.keys())remove(k);status='Offline';pose=null;}
function send(c,m){if(c.open)c.send(m);}
function broadcast(m,except){for(const c of links.values())if(c!==except)send(c,m);}
function receive(m,c){if(!m||typeof m.id!=='string'||m.id===id)return;
if(host&&m.id!==c.peer)return;if(m.type==='action'){if(host)onAction(m.action,c.peer);return;}if(m.type==='world'){if(!host&&m.id===room)onWorld(m.state);return;}
if(m.type==='leave'){remove(m.id);if(host)broadcast(m,c);return;}
if(m.type!=='pose'||![m.x,m.z,m.yaw].every(Number.isFinite)||Math.abs(m.x)>6||Math.abs(m.z)>7)return;
if(!players.has(m.id)&&players.size>=3)return;
players.set(m.id,Date.now());onPeer(m);if(host)broadcast(m,c);}
function attach(c,g){if(g!==generation){c.close();return;}if(host&&links.size>=3){c.on('open',()=>{send(c,{type:'full'});c.close();});return;}
links.set(c.peer,c);c.on('open',()=>{if(g!==generation)return;status=host?'Hostiteľ online':'Pripojené';if(pose)send(c,pose);});
c.on('data',m=>{if(g!==generation)return;if(m?.type==='full'&&!host){leave();status='Miestnosť je plná';return;}receive(m,c);});
c.on('close',()=>{if(g!==generation)return;links.delete(c.peer);if(host){remove(c.peer);broadcast({type:'leave',id:c.peer});}else{leave();status='Hostiteľ odpojený';}});
c.on('error',()=>{if(g===generation)status='Chyba spojenia';});}
function join(name,asHost=true){leave();if(typeof globalThis.Peer!=='function'){status='PeerJS sa nenačítal';return false;}room='fromzero-v1-'+name.trim().toLowerCase().replace(/[^a-z0-9_-]/g,'-').slice(0,40);if(room==='fromzero-v1-')room+='garage';const g=generation;host=asHost;status=host?'Vytváram miestnosť…':'Pripájam sa k hostiteľovi…';try{const p=new globalThis.Peer(host?room:id);peer=p;p.on('connection',c=>{if(g===generation&&host)attach(c,g);else c.close();});p.on('error',e=>{if(g!==generation)return;leave();status=e.type==='unavailable-id'?'Miestnosť už existuje – použi Pripojiť sa':e.type==='peer-unavailable'?'Hostiteľ nenájdený – skontroluj názov':'Chyba: '+(e.type||'spojenie');});p.on('open',()=>{if(g!==generation)return;if(host)status='Hostiteľ online – čakám na hráčov';else attach(p.connect(room,{reliable:true}),g);});setTimeout(()=>{if(g===generation&&peer&&!host&&![...links.values()].some(c=>c.open)){leave();status='Čas pripojenia vypršal';}},20000);return true;}catch(e){leave();status='PeerJS nedostupný';return false;}}function tick(p){if(!peer)return;pose={type:'pose',id:host?room:id,x:p.x,z:p.z,yaw:p.yaw,moving:!!p.moving};broadcast(pose);for(const [k,t] of players)if(Date.now()-t>15000)remove(k);}
addEventListener('pagehide',leave);return {join,leave,tick,count:()=>players.size,active:()=>!!peer,status:()=>status,playerId:()=>host?room:id,isHost:()=>!!peer&&host,action:action=>{if(peer&&!host)broadcast({type:'action',id,action});},world:state=>{if(peer&&host)broadcast({type:'world',id:room,state});}};}