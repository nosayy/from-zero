const KEY='from-zero-v1';
export function saveGame(state){try{localStorage.setItem(KEY,JSON.stringify({version:1,...state}));return true}catch{return false}}
export function loadGame(){try{const raw=JSON.parse(localStorage.getItem(KEY));return raw?.version===1&&Number.isFinite(raw.x)&&Number.isFinite(raw.y)?raw:null}catch{return null}}
