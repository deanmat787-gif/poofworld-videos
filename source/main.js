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
{const s=base();city(s);const p=poof(s),c=car(s,'red');shots.push([s,(k,t)=>{p.position.set(0,.13,5.8);p.userData.pose('wave',t+.6);drive(c,L(-22,16,k),2.2,0);look(V(L(.5,0,k),1.75,L(10.2,9,k)),V(0,1.45,3),44)}])}
{const s=base();city(s,true);light(s,5.6,5.6,-Math.PI/2);const cs=['red','blue','yellow','white','green'].map(n=>car(s,n));shots.push([s,(k,t)=>{cs.forEach((c,i)=>drive(c,-11+i*4.6+t*5,2.2,0));cs.forEach((c,i)=>{if(i%2)drive(c,13-i*3.4-t*5,-2.2,Math.PI)});look(V(L(3,6,k),L(7,6,k),L(19,16,k)),V(0,.6,0),52)}])}
const hud=[];
{const s=base();city(s);const c=car(s,'blue');for(const z of[-2.2])car(s,'white').position.set(30,0,z);shots.push([s,(k,t)=>{const x=-30+t*16.7;drive(c,x,2.2,0);look(V(x+5.5,2.2,9.5),V(x+.2,.8,2),44)},k=>{stat('60 km/h','could coast 500 m+')}])}
{const s=base('#e8884a','#f7d9a8');city(s,true);light(s,5.6,5.6,0);light(s,-5.6,-5.6,Math.PI);const a=car(s,'red'),b=car(s,'yellow'),c=car(s,'green'),p=poof(s);
 const fx=[];for(let i=0;i<40;i++)fx.push(add(s,new THREE.IcosahedronGeometry(.12+rnd()*.2,0),M(i%3?0x999999:0xffa020,.6,0,i%3?undefined:0xff6000),0,-5,0));
 const dirs=fx.map(()=>V(rnd()-.5,rnd(),rnd()-.5).normalize().multiplyScalar(3+rnd()*5));
 shots.push([s,(k,t)=>{const T=1.7,u=Math.min(t,T),v=Math.max(0,t-T);
  drive(a,-2.2-(T-u)*11+v*1.2,1.6,0);a.rotation.y=ss(v)*.9;drive(b,1.2,-(T-u)*11-.2+v*.8,-Math.PI/2);b.rotation.y=-Math.PI/2+ss(v)*.7;drive(c,L(24,-6,k),-2.4,Math.PI);
  fx.forEach((o,i)=>{if(v>0){o.position.set(.3,1,1).addScaledVector(dirs[i],v);o.position.y-=4*v*v;o.position.y=Math.max(.1,o.position.y);o.rotation.set(v*5+i,v*3,0)}else o.position.y=-5});
  p.position.set(L(-5,3.5,k),.13,6.2);p.rotation.y=Math.PI/2;p.userData.pose('run',t);
  const sh=v>0?Math.max(0,.4-v)*.5:0;look(V(9+Math.sin(t*70)*sh,6.5+Math.cos(t*90)*sh,17),V(0,.8,1),46)}])}
{const s=base('#5a9be0','#dcecf5');ground(s,'#7f9a55');for(const z of[-.75,.75])box(s,400,.14,.12,M(0x777c84,.35,.9),0,.2,z);for(let x=-150;x<150;x+=.9)box(s,.3,.1,2.4,M(0x5a4030),x,.07,0);
 for(let i=0;i<120;i++)tree(s,-120+rnd()*240,(rnd()<.6?-1:1)*(6+rnd()*30)-(rnd()<.6?0:0));
 const tr=new THREE.Group();s.add(tr);const wheel=(x)=>{for(const z of[-.8,.8]){const w=cyl(tr,.45,.18,M(0x222222,.4,.8),x,.7,z);w.rotation.x=Math.PI/2}};
 box(tr,6,2,2.4,M(0xc8361e,.35,.4),0,2,0);box(tr,2,1.3,2.45,M(0x17242f,.1,.7),2.2,3.3,0);box(tr,3.8,.7,2.2,M(0xe8b21c,.4,.3),-.9,3.2,0);box(tr,.1,.4,.4,M(0xfff2cc,.3,0,0xffe9a0),3.05,2,0);[-2.2,-1,1,2.2].forEach(wheel);
 [0x2f6f9f,0x9f7a2f,0x4f8a4a,0x8a3f3f,0x555f6a,0x2f6f9f].forEach((c,i)=>{const x=-7-i*7;box(tr,6.4,2.4,2.4,M(c,.6,.3),x,2.2,0);for(let j=-2.8;j<3;j+=.7)box(tr,.12,2.2,2.46,M(c,.7,.3),x+j,2.2,0);wheel(x-2);wheel(x+2)});
 shots.push([s,(k,t)=>{tr.position.x=-5+t*11;look(V(tr.position.x+L(13,9,k),3.6,L(13,11,k)),V(tr.position.x-2,2,0),56)},k=>stat('4,000+ tonnes','still rolling')])}
{const s=base('#0d1220','#1b2436');s.fog=null;const wall=M(0x6a6f78,.9);box(s,.4,60,3,wall,-2.1,15,0);box(s,.4,60,3,wall,2.1,15,0);box(s,4.6,60,.3,M(0x343a45),0,15,-1.6);
 for(let y=-9;y<40;y+=3.2){box(s,4.2,.18,.2,M(0xd8b43a,.5,.3),0,y,-1.35);box(s,8,.3,3,M(0x9aa0a8),-6.3,y,0);box(s,8,.3,3,M(0x9aa0a8),6.3,y,0)}
 const lift=new THREE.Group();s.add(lift);const steel=M(0xb8bec8,.3,.8);box(lift,3.2,.2,2.4,steel,0,0,0);box(lift,3.2,.2,2.4,steel,0,3,0);box(lift,3.2,3,.1,M(0x9c8a6a,.6),0,1.5,-1.1);for(const x of[-1.55,1.55])box(lift,.1,3,2.4,steel,x,1.5,0);for(const x of[-.3,.3])box(lift,.04,30,.04,M(0x222222,.4,.8),x,18,0);
 const lamp=new THREE.PointLight(0xfff0cc,14,9);lamp.position.set(0,2.6,.4);lift.add(lamp);const fill=new THREE.DirectionalLight(0xffffff,1);fill.position.set(2,3,8);s.add(fill);
 shots.push([s,(k,t)=>{const y=t*t*1.5;lift.position.y=y;look(V(0,y*.92+2,11),V(0,y*.97+1.6,0),48)}])}
{const s=base();ground(s,'#77944f');road(s,'x',14,160);const pl=new THREE.Group();s.add(pl);const wht=M(0xeef0f4,.3,.3),blu=M(0x1b4fa8,.35,.3);
 const f=cyl(pl,1.3,13,wht,0,2.6,0);f.rotation.z=Math.PI/2;const n=add(pl,new THREE.SphereGeometry(1.3,32,20),wht,6.5,2.6,0);n.scale.x=1.6;const tc=add(pl,new THREE.ConeGeometry(1.3,4,32),wht,-8.5,2.6,0);tc.rotation.z=Math.PI/2;
 box(pl,3,.25,16,wht,-.3,2.2,0);box(pl,1.6,.2,6,wht,-8.6,2.9,0);box(pl,2,3.2,.25,blu,-8.6,4.7,0);for(const z of[-4,4]){const e=cyl(pl,.6,2.4,blu,.6,1.4,z);e.rotation.z=Math.PI/2}
 for(let x=-4;x<6;x+=.9)for(const z of[-1.29,1.29])box(pl,.35,.45,.04,M(0x17242f,.1,.7),x,2.9,z);for(const[x,z]of[[5,0],[-1,1.6],[-1,-1.6]]){cyl(pl,.1,1.2,M(0x555555),x,1,z);const w=cyl(pl,.42,.3,M(0x111111),x,.42,z);w.rotation.x=Math.PI/2}
 for(let z=-9;z<=9;z+=1.5)box(s,.3,1,.3,M(0xd33a20),52,.5,z);
 shots.push([s,(k,t)=>{pl.position.x=-12+t*24;const off=Math.max(0,pl.position.x-48);pl.rotation.z=-Math.min(.12,off*.01);look(V(pl.position.x+L(18,12,k),5,22),V(pl.position.x,2.4,0),48)},k=>stat('RUNWAY','running out…')])}
{const s=base();city(s);const c=car(s,'yellow');let X=0;shots.push([s,(k,t)=>{const x=t*9-t*t*1.1;drive(c,x,2.2,0);look(V(x+6,2.6,9),V(x,.9,2),44)},k=>{const gear=k<.33?4:k<.66?3:2;stat('GEAR '+gear,Math.round(60-k*42)+' km/h')}])}
{const s=base('#1d2b52','#f0a878');city(s);const p=poof(s);const c=car(s,'green');shots.push([s,(k,t)=>{p.position.set(0,.13,5.8);p.userData.pose('idle',t);drive(c,L(14,-20,k),-2.2,Math.PI);look(V(0,1.72,L(9.6,8.4,k)),V(0,1.5,5),40)}])}
function text(str,y,size,col='#fff'){g.font=`900 ${size}px Inter,"DejaVu Sans",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle='#000';g.strokeText(str,540,y);g.fillStyle=col;g.fillText(str,540,y)}
function stat(a,b){text(a,300,110,'#ffd21a');text(b,420,64)}
const cues=await(await fetch('cues.json')).json();
window.DUR=cues.at(-1).end+.4;
window.frame=t=>{let i=0;while(i<cues.length-1&&t>=cues[i].end)i++;const c=cues[i],lt=t-c.start,k=Math.min(1,lt/(c.end-c.start));
 const[s,u,h]=shots[i];u(k,lt);R.render(s,cam);g.drawImage(R.domElement,0,0);h&&h(k);
 if(i==0)text('NO MORE BRAKES?',300,100,'#ffd21a');
 const w=c.text.split(' '),ch=[];for(let j=0;j<w.length;){let e=j+1;while(e<w.length&&e-j<3&&w.slice(j,e+1).join(' ').length<=17&&!/[.?!,]$/.test(w[e-1]))e++;ch.push(w.slice(j,e).join(' '));j=e}
 const tot=ch.join('').length;let acc=0,cur=ch.at(-1);for(const x of ch){acc+=x.length;if(lt/c.speech<=acc/tot){cur=x;break}}
 text(cur.toUpperCase(),1340,82);return out.toDataURL('image/jpeg',.93)};
window.ready=true;
