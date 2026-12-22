// Workshop visual upgrade: static decor outside playable paths.
export function decorateWorkshop(T,scene,box){
const group=new T.Group();scene.add(group);
const add=(w,h,d,c,x,y,z)=>box(w,h,d,c,x,y,z,group);
for(const x of [-5.85,5.85]){add(.08,.14,13.8,0x353c40,x,.15,0);add(.06,.12,13.8,0x31546a,x,1.05,0);for(let z=-6;z<=6;z+=3)add(.12,3.8,.12,0x626b70,x,1.9,z);}
add(11.8,.12,.08,0x353c40,0,.15,-6.85);add(11.8,.12,.06,0x31546a,0,1.05,-6.85);
for(const x of [-4,0,4])add(.18,.22,13.8,0x49545b,x,3.9,0);
add(12,.12,14,0x777e81,0,4.08,0);
for(const x of [-5.65,5.65])for(let z=-5;z<=5;z+=5){add(.08,.75,1.5,0x34434d,x,2.7,z);add(.09,.62,1.36,0x91aab8,x,2.7,z);add(.11,.65,.035,0x4c5c65,x,2.7,z);}
for(let i=0;i<4;i++){add(.7,.12,.04,0x9ca5a8,-4.8+i*.65,.75,-5.34);add(.7,.025,.06,0x30373c,-4.8+i*.65,.78,-5.3);}
for(const x of [-3,3]){add(.34,.08,.34,0x26343e,x,2.98,0);add(.12,.045,.02,0x46c77b,x,1.18,.18);}
const mat=new T.MeshBasicMaterial({color:0x343936,transparent:true,opacity:.18,depthWrite:false});const geo=new T.CircleGeometry(1,16);for(let i=0;i<7;i++){const mesh=new T.Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(Math.sin(i*2.4)*1.5,.018+i*.0001,Math.cos(i*1.7)*2.3);mesh.scale.set(.18+(i%3)*.12,.12+(i%2)*.15,1);mesh.raycast=()=>{};group.add(mesh);}
}
