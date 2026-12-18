import * as THREE from 'three';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const W=1080,H=1920;
const R=new THREE.WebGLRenderer({antialias:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');document.body.append(out);
const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const M=(c,r=.8,m=0,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...(e?{emissive:e,emissiveIntensity:1.5}:{})});
function add(p,geo,mat,x=0,y=0,z=0){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(p,w,h,d,m,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,r,h,m,x,y,z,n=24)=>add(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const noise=(base,v,rep)=>ctex(256,256,c=>{c.fillStyle=base;c.fillRect(0,0,256,256);for(let i=0;i<9000;i++){c.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:255},${rnd()<.5?0:255},${v})`;c.fillRect(rnd()*256,rnd()*256,2,2)}},rep);
function base(top='#3f86d8',bot='#cfe6f7'){const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.45;
 s.background=ctex(4,512,c=>{const gr=c.createLinearGradient(0,0,0,512);gr.addColorStop(0,top);gr.addColorStop(.62,bot);c.fillStyle=gr;c.fillRect(0,0,4,512)});
 s.add(new THREE.HemisphereLight(0xcfe4ff,0x6a5b48,.9));const d=new THREE.DirectionalLight(0xfff0da,2.6);d.position.set(12,22,14);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:80});d.shadow.bias=-.0004;d.shadow.normalBias=.03;s.add(d);s.fog=new THREE.Fog(new THREE.Color(bot),60,220);return s}
function ground(s,col){const m=add(s,new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({map:noise(col,.06,[150,150]),roughness:1}),0,-.02,0);m.rotation.x=-Math.PI/2}
function road(s,axis='x',w=9,len=300){const a=new THREE.Group();s.add(a);if(axis=='z')a.rotation.y=Math.PI/2;
 const m=add(a,new THREE.PlaneGeometry(len,w),new THREE.MeshStandardMaterial({map:noise('#3a3d42',.08,[len/3,3]),roughness:.95}),0,axis=='z'?.004:.002,0);m.rotation.x=-Math.PI/2;
 for(let x=-len/2;x<len/2;x+=5)if(Math.abs(x)>6)box(a,2.4,.01,.14,M(0xf2f2ea),x,.012,0);
 for(const k of[-1,1])for(const sx of[-1,1])box(a,len/2-5,.16,2.6,new THREE.MeshStandardMaterial({map:noise('#aaa69e',.07,[40,2])}),sx*(len/4+2.5),.05,k*(w/2+1.3))}
const wins=['#c9775a','#d9c7a3','#8fa6b8','#b5654c','#e3ddd2','#6f8f8a'].map(col=>ctex(128,128,c=>{c.fillStyle=col;c.fillRect(0,0,128,128);c.fillStyle='#eee8da';c.fillRect(24,20,80,84);const gr=c.createLinearGradient(0,20,128,128);gr.addColorStop(0,'#9fc4dd');gr.addColorStop(.5,'#2e4a66');gr.addColorStop(1,'#1c2c40');c.fillStyle=gr;c.fillRect(30,26,68,72);c.fillStyle='#eee8da';c.fillRect(62,26,4,72)}));
function bldg(s,x,z,w,h,d){const i=Math.floor(rnd()*6);const mk=(a,b)=>{const t=wins[i].clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(a/2.6)),Math.max(1,Math.round(b/3)));return new THREE.MeshStandardMaterial({map:t,roughness:.75})};
 const roof=M(0x55524e);box(s,w,h,d,[mk(d,h),mk(d,h),roof,roof,mk(w,h),mk(w,h)],x,h/2,z);box(s,w+.3,.35,d+.3,M(0xd8d2c4),x,h+.1,z)}
function tree(s,x,z){cyl(s,.14,1.8,M(0x6b4a2f),x,.9,z);for(let i=0;i<6;i++)add(s,new THREE.IcosahedronGeometry(.6+rnd()*.35,2),M(i%2?0x3f8a3a:0x52a043),x+(rnd()-.5)*.9,2.2+rnd()*.9,z+(rnd()-.5)*.9)}
function light(s,x,z,ry){const g_=new THREE.Group();g_.position.set(x,0,z);g_.rotation.y=ry;s.add(g_);cyl(g_,.09,4.2,M(0x333333,.5,.6),0,2.1,0);box(g_,.45,1.25,.4,M(0x1c1c1c),0,4.5,0);[[0xff2010,.38,1],[0x553a00,0,0],[0x063a12,-.38,0]].forEach(([c,y,on])=>add(g_,new THREE.SphereGeometry(.15,20,12),M(c,.3,0,on?c:undefined),0,4.5+y,.2))}
function city(s,cross){ground(s,'#8b877f');road(s,'x');if(cross)road(s,'z');for(let x=-70;x<=70;x+=9){if(cross&&Math.abs(x)<12)continue;bldg(s,x+rnd(),-12.5,8,6+rnd()*11,7);if(Math.abs(x)>24)bldg(s,x,13,8,5+rnd()*5,7)}
 for(let x=-48;x<50;x+=9)if(Math.abs(x)>7)tree(s,x+2.5,-6.4)}
const gl=new GLTFLoader(),fl=new FBXLoader(),tl=new THREE.TextureLoader();
const cars={};for(const n of['red','blue','yellow','white','green']){const o=(await gl.loadAsync(`car_${n}.glb`)).scene;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});cars[n]=o}
function car(s,n){const c=cars[n].clone(true);s.add(c);c.userData.w=[];c.traverse(o=>{if(o.name.startsWith('wheel_'))c.userData.w.push(o)});return c}
function drive(c,x,z,ry){c.position.set(x,0,z);c.rotation.y=ry;const d=x*Math.cos(ry)-z*Math.sin(ry);c.userData.w.forEach(w=>w.rotation.z=-d/.38)}
// Poof
const tex=u=>{const t=tl.load(u);t.colorSpace=THREE.SRGBColorSpace;return t};
const bodyT=await tl.loadAsync('poof_body.jpg'),headT=await tl.loadAsync('poof_head.jpg');bodyT.colorSpace=headT.colorSpace=THREE.SRGBColorSpace;
const hairG=(await gl.loadAsync('hair.glb')).scene;
const clips={};for(const n of['idle','walk','run','wave']){const a=(await fl.loadAsync(n+'.fbx')).animations[0];
 a.tracks=a.tracks.filter(t=>t.name.endsWith('.quaternion')||/Pelvis\.position|Bip01\.position/.test(t.name));clips[n]=a}
const proto=await fl.loadAsync('poof.fbx');
import {clone} from 'three/addons/utils/SkeletonUtils.js';
function poof(s){const m=clone(proto);const root=new THREE.Group();root.add(m);s.add(root);
 m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const f=x=>new THREE.MeshStandardMaterial({name:x.name,map:/head/i.test(x.name)?headT:bodyT,roughness:.75});o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)}});
 root.updateMatrixWorld(true);let bb=new THREE.Box3().setFromObject(m,true);m.scale.multiplyScalar(1.8/(bb.max.y-bb.min.y));root.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(m,true);m.position.y-=bb.min.y;root.updateMatrixWorld(true);
 let head;m.traverse(o=>{if(o.isBone&&/Head$/.test(o.name))head=o});const hp=head.getWorldPosition(new THREE.Vector3());
 const h=hairG.clone(true);h.traverse(o=>{if(o.isMesh)o.castShadow=true});h.position.set(0,1.752,hp.z-.005);h.scale.setScalar(1.12);root.add(h);root.updateMatrixWorld(true);head.attach(h);
 const mix=new THREE.AnimationMixer(m),acts={};for(const n in clips)acts[n]=mix.clipAction(clips[n]);
 const base_={};m.traverse(o=>{if(o.isBone&&/(Pelvis|Bip01)$/.test(o.name))base_[o.name]=[o,o.position.clone()]});
 let cur;root.userData.pose=(n,t)=>{if(cur!==n){mix.stopAllAction();acts[n].play();cur=n}mix.setTime(t%clips[n].duration);
  mix.setTime(0);const start=Object.values(base_).map(([o])=>o.position.clone());mix.setTime(t%clips[n].duration);Object.values(base_).forEach(([o],i)=>{const d=o.position.clone().sub(start[i]);if(/walk|run/.test(n)){o.position.copy(start[i]);const k=['x','y','z'];const big=k.reduce((a,b)=>Math.abs(d[a])>Math.abs(d[b])?a:b);for(const q of k)if(q!==big||Math.abs(d[q])<8)o.position[q]+=d[q]}})};
 return root}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cam=new THREE.PerspectiveCamera(46,W/H,.1,500);
const look=(p,t,f=46)=>{cam.position.copy(p);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(t)};
const L=(a,b,k)=>a+(b-a)*k, ss=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)};
const shots=[];
const GREY=['#6f7b88','#aab4be'];
function rain(s){const N=2200,pos=new Float32Array(N*6),ox=[],oz=[],oy=[];for(let i=0;i<N;i++){ox.push((rnd()-.5)*60);oz.push((rnd()-.5)*60);oy.push(rnd()*30)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const l=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xd8e6f5,transparent:true,opacity:.55}));l.frustumCulled=false;s.add(l);
 return(t,c)=>{for(let i=0;i<N;i++){const y=((oy[i]-t*28)%30+30)%30,x=c.x+ox[i]*.7,z=c.z+oz[i]*.7-12;pos.set([x,y,z,x-.04,y+.7,z-.03],i*6)}geo.attributes.position.needsUpdate=true}}
function water(s,col=0x4f6f86){const w=add(s,new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:col,roughness:.12,metalness:.1,transparent:true,opacity:.82}),0,.05,0);w.rotation.x=-Math.PI/2;w.castShadow=false;return w}
function house(s,x,z,c=0xe6d8c0){const g_=new THREE.Group();g_.position.set(x,0,z);s.add(g_);box(g_,5,3,4,M(c),0,1.5,0);const r=add(g_,new THREE.ConeGeometry(3.6,1.8,4),M(0x9a4a35),0,3.9,0);r.rotation.y=Math.PI/4;box(g_,.9,1.6,.1,M(0x5a3a28),0,.8,2.02);box(g_,1,.9,.1,M(0x9fc4dd),-1.5,1.9,2.02);return g_}
// 0 intro
{const s=base(...GREY);city(s);const p=poof(s),rn=rain(s);shots.push([s,(k,t)=>{p.position.set(0,.13,5.8);p.userData.pose('idle',t);look(V(L(.4,0,k),1.7,10),V(0,1.45,3),44);rn(t,cam.position)}])}
// 1 streets
{const s=base(...GREY);city(s,true);const w=water(s),rn=rain(s);const a=car(s,'red'),b=car(s,'blue');shots.push([s,(k,t)=>{w.position.y=.05+k*1.1;drive(a,-3,2.2,0);drive(b,8,-2.2,Math.PI);a.position.y=b.position.y=Math.max(0,w.position.y-.6)*.6;look(V(L(-8,-5,k),L(5,4,k),14),V(1,.4,0),52);rn(t,cam.position)},k=>stat('DAY 3','streets become rivers')])}
// 2 towns
{const s=base('#566170','#9aa5b0');ground(s,'#6c8456');for(let i=0;i<9;i++)house(s,(i%3-1)*13,-Math.floor(i/3)*12);for(let i=0;i<14;i++)tree(s,-25+rnd()*50,-30+rnd()*40);const w=water(s),rn=rain(s);shots.push([s,(k,t)=>{w.position.y=.05+k*3.2;look(V(L(-18,-10,k),L(16,14,k),L(22,18,k)),V(0,1,-10),50);rn(t,V(0,0,-2))},k=>stat('WEEK 3','towns go under')])}
// 3 crops
{const s=base('#6a7380','#a8b0b8');ground(s,'#5a4b34');for(let r=-10;r<=10;r++)for(let x=-30;x<30;x+=2){const c=M(Math.abs(x+r)%3?0x7a8a3a:0x6d5a2c);box(s,.5,.35+rnd()*.3,.5,c,x,.2,r*2.2)}const w=water(s,0x6b5a40),rn=rain(s);shots.push([s,(k,t)=>{w.position.y=.05+k*.35;look(V(L(-6,6,k),L(6,4,k),L(14,10,k)),V(0,.2,0),56);rn(t,cam.position)},k=>stat('CROPS ROT','food runs short')])}
// 4 solar
{const s=base('#454c57','#7b8490');ground(s,'#5f7447');const rn=rain(s);for(let r=0;r<4;r++)for(let x=-12;x<=12;x+=3.2){const pn=box(s,2.8,.08,1.8,M(0x1a2a4a,.2,.8),x,1.1,-r*3.5);pn.rotation.x=-.5;cyl(s,.06,1.1,M(0x666666),x,.55,-r*3.5)}shots.push([s,(k,t)=>{look(V(L(-9,9,k),3.2,9),V(0,.9,-4),50);rn(t,cam.position)},k=>stat('LESS SUNLIGHT','plants & solar struggle')])}
// 5 mould
{const s=base(...GREY);ground(s,'#6c8456');const tx=ctex(512,512,c=>{c.fillStyle='#e6d8c0';c.fillRect(0,0,512,512);c.fillStyle='#e0cfb0';for(let i=0;i<200;i++)c.fillRect(rnd()*512,rnd()*512,30,3)});const wl=box(s,9,6,.4,new THREE.MeshStandardMaterial({map:tx}),0,3,0);const sp=[];for(let i=0;i<60;i++){const m=add(s,new THREE.CircleGeometry(.25+rnd()*.45,16),M(i%3?0x2a3a22:0x1a1f1a,1),(rnd()-.5)*8.4,.4+rnd()*5.2,.22);m.scale.setScalar(.001);sp.push([m,rnd()])}box(s,1.6,2.4,.1,M(0x5a3a28),-2,1.2,.22);const rn=rain(s);shots.push([s,(k,t)=>{sp.forEach(([m,d])=>m.scale.setScalar(Math.max(.001,Math.min(1,(k*1.6-d*.8)*1.5))));look(V(L(-3,2,k),3,L(9,7,k)),V(0,3,0),50);rn(t,cam.position)},k=>stat('MOULD','creeps through homes')])}
// 6 valley
{const s=base('#505a66','#8f9aa6');ground(s,'#5e7448');for(let i=0;i<7;i++)house(s,-25+i*9,-6-(i%2)*8);for(let i=0;i<40;i++)tree(s,-40+rnd()*80,-30+rnd()*40);const w=water(s,0x56707f);w.position.y=2.4;const rn=rain(s);shots.push([s,(k,t)=>{w.position.y=2.4+Math.sin(t*2)*.05+k*.8;look(V(L(-20,20,k),10,24),V(0,1.5,-6),54);rn(t,V(0,0,0))},k=>stat('MONTHS LATER','valleys stay flooded')])}
// 7 live high
{const s=base('#5a6573','#9ca7b2');ground(s,'#6c8456');const hill=add(s,new THREE.CylinderGeometry(4.5,9,6,32),M(0x5f7a45,1),0,3,0);const p=poof(s);const w=water(s);w.position.y=2.2;const rn=rain(s);for(let i=0;i<5;i++)tree(s,-20+rnd()*40,-14+rnd()*8);shots.push([s,(k,t)=>{w.position.y=2.2+k*1;p.position.set(0,6.02,0);p.userData.pose('wave',t+.5);look(V(L(-.8,.6,k),7.7,L(7,5.5,k)),V(0,7,0),42);rn(t,cam.position)},k=>stat('LIVE HIGH','stay dry')])}
// 8 outro
{const s=base('#8aa0b8','#f0c08a');city(s);const p=poof(s),rn=rain(s);shots.push([s,(k,t)=>{p.position.set(0,.13,5.8);p.userData.pose('idle',t);look(V(0,1.72,L(9.6,8.4,k)),V(0,1.5,5),40);rn(t,cam.position)}])}
function text(str,y,size,col='#fff'){g.font=`900 ${size}px Inter,"DejaVu Sans",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle='#000';g.strokeText(str,540,y);g.fillStyle=col;g.fillText(str,540,y)}
function stat(a,b){text(a,300,110,'#ffd21a');text(b,420,64)}
const cues=await(await fetch('cues.json')).json();
window.DUR=cues.at(-1).end+.4;
window.frame=t=>{let i=0;while(i<cues.length-1&&t>=cues[i].end)i++;const c=cues[i],lt=t-c.start,k=Math.min(1,lt/(c.end-c.start));
 const[s,u,h]=shots[i];u(k,lt);R.render(s,cam);g.drawImage(R.domElement,0,0);h&&h(k);
 if(i==0)text('NEVER STOPS RAINING?',300,74,'#ffd21a');
 const w=c.text.split(' '),ch=[];for(let j=0;j<w.length;){let e=j+1;while(e<w.length&&e-j<3&&w.slice(j,e+1).join(' ').length<=17&&!/[.?!,]$/.test(w[e-1]))e++;ch.push(w.slice(j,e).join(' '));j=e}
 const tot=ch.join('').length;let acc=0,cur=ch.at(-1);for(const x of ch){acc+=x.length;if(lt/c.speech<=acc/tot){cur=x;break}}
 text(cur.toUpperCase(),1340,82);return out.toDataURL('image/jpeg',.93)};
window.ready=true;
