import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
const statusEl = $('#status');
const loadingEl = $('#loading');
const startScreen = $('#start-screen');
let chosenGender = 'male';
document.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => {
  chosenGender = btn.dataset.gender;
  document.querySelectorAll('.choice').forEach(b => b.classList.toggle('selected', b === btn));
}));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eb9c7);
scene.fog = new THREE.FogExp2(0x9eb9c7, 0.009);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
$('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x56634c, 2.0));
const sun = new THREE.DirectionalLight(0xffe4bd, 3.1);
sun.position.set(-45,75,35); sun.castShadow = true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-85; sun.shadow.camera.right=85; sun.shadow.camera.top=85; sun.shadow.camera.bottom=-85;
sun.shadow.bias=-0.00025;
scene.add(sun);

const mat = (color, roughness=0.85, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x627b63), asphalt=mat(0x303943), sidewalk=mat(0x9a9b94), white=mat(0xe4e6df);
const buildingMats=[0xaaaeb0,0xb7a99d,0x899da7,0xc0b8ad,0x8f9b9d,0xb2b9b5].map(c=>mat(c));
const glass=mat(0x38566a,0.32,0.2), dark=mat(0x202a30), green=mat(0x476b4c), leaf=mat(0x3e704f);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function cube(parent, w,h,d, material,x,y,z, cast=true) {
  const m=new THREE.Mesh(boxGeo,material); m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
}
function ground(){
  cube(scene,260,0.5,260,groundMat,0,-0.38,0,false);
  // Long crossing roads and sidewalks
  cube(scene,18,0.08,230,asphalt,0,-0.08,0,false);
  cube(scene,230,0.08,18,asphalt,0,-0.07,0,false);
  for(let z=-108;z<110;z+=8) cube(scene,.18,.025,3.3,white,0,0.0,z,false);
  for(let x=-108;x<110;x+=8) cube(scene,3.3,.025,.18,white,x,0.01,0,false);
  for(const [x,z,w,d] of [[-10,0,2,230],[10,0,2,230],[0,-10,230,2],[0,10,230,2]])
    cube(scene,w,.14,d,sidewalk,x,.0,z,false);
  // small lane edge markings
  for(let z=-105;z<108;z+=12){cube(scene,.12,.025,5,white,-5.5,.015,z,false);cube(scene,.12,.025,5,white,5.5,.015,z,false);}
}
function makeWindowTexture(){
  const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
  g.fillStyle='#87949a';g.fillRect(0,0,256,256);
  for(let y=9;y<250;y+=31) for(let x=9;x<250;x+=34){
    const lit=Math.random()>.48;
    g.fillStyle=lit?'#b8d0d4':'#344b5a';g.fillRect(x,y,24,21);
    g.fillStyle='#ffffff22';g.fillRect(x+2,y+2,3,17);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const windowTex=makeWindowTexture();
function building(x,z,w,d,h,idx){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[idx%buildingMats.length]);
  body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;group.add(body);
  const winMat=new THREE.MeshStandardMaterial({map:windowTex,roughness:.5});
  // front and side facade panels
  for(const side of [-1,1]){
    const front=new THREE.Mesh(new THREE.PlaneGeometry(w*.88,h*.88),winMat);
    front.position.set(0,h*.51,side*(d/2+.012)); if(side<0)front.rotation.y=Math.PI;group.add(front);
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(d*.85,h*.88),winMat);
    pane.position.set(side*(w/2+.012),h*.51,0);pane.rotation.y=side*Math.PI/2;group.add(pane);
  }
  cube(group,w+0.5,.7,d+0.5,mat(0x555e62),0,h+.3,0);
  cube(group,w*.35,.18,d*.35,mat(0x6d7779),0,h+.75,0);
}
function tree(x,z,s=1){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.24*s,2.3*s,7),mat(0x594638));trunk.position.y=1.15*s;trunk.castShadow=true;g.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35*s,1),leaf);crown.position.y=3*s;crown.castShadow=true;g.add(crown);
}
function streetlight(x,z,rot=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5,8),dark);pole.position.y=2.5;pole.castShadow=true;g.add(pole);
  cube(g,1.5,.12,.15,dark,.68,4.95,0);cube(g,.35,.16,.28,mat(0xffe5a8,.35),1.3,4.88,0,false);
}
function car(x,z,color,rot=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  const body=cube(g,2.1,.65,4,mat(color,.4,.18),0,.65,0);
  cube(g,1.65,.65,1.9,mat(0x9bb9c5,.25,.12),0,1.25,-.1);
  const wheelMat=mat(0x15191c);
  for(const xx of [-.92,.92])for(const zz of [-1.25,1.25]){
    const wh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(xx,.42,zz);wh.castShadow=true;g.add(wh);
  }
  cube(g,1.7,.12,.08,mat(0xf4e5b5),0,.7,2.02,false);
  return g;
}
function makeCity(){
  ground();
  const blocks=[[-22,-22],[-22,22],[22,-22],[22,22],[-42,-4],[42,4],[-4,-42],[4,42]];
  blocks.forEach(([x,z],i)=>{
    building(x,z,12+(i%3)*3,13+(i%2)*4,18+(i%4)*7,i);
    building(x+(x<0?-10:10),z+(z<0?-8:8),9,10,13+(i%3)*5,i+2);
  });
  for(let i=-5;i<=5;i++){
    tree(i*7,-14,.75+(i%2)*.1);tree(i*7,14,.75);
  }
  for(const [x,z,r] of [[-13,-12,0],[13,12,Math.PI],[12,-13,Math.PI/2],[-12,13,-Math.PI/2]])streetlight(x,z,r);
  car(7,-5,0xd0a52e,Math.PI/2);car(-7,8,0x486f8c,-Math.PI/2);car(3,28,0x7d4540,Math.PI);
}
makeCity();

// Character with layered shapes, simple but more detailed than the first block avatar.
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc98f6c), shirt=mat(0x287e9c), pants=mat(0x273746), shoes=mat(0x171e24), hair=mat(0x20252b);
function limb(parent,r1,r2,len,material,x,y,z){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,10),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
const torso=cube(player,.72,.92,.38,shirt,0,1.48,0);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,18,14),skin);head.position.set(0,2.18,0);head.castShadow=true;player.add(head);
const haircap=new THREE.Mesh(new THREE.SphereGeometry(.275,16,10,0,Math.PI*2,0,Math.PI*.48),hair);haircap.position.set(0,2.23,0);player.add(haircap);
const legs=[];
for(const x of [-.2,.2]){
  const leg=limb(player,.14,.16,.72,pants,x,.75,0);legs.push(leg);
  const foot=cube(player,.24,.14,.38,shoes,x,.16,.09);
}
const arms=[];
for(const x of [-.47,.47]) arms.push(limb(player,.105,.13,.68,skin,x,1.45,0));
function setGender(g){
  shirt.color.setHex(g==='female'?0x8b5797:0x287e9c);
  if(g==='female') torso.scale.x=.82; else torso.scale.x=1;
}
setGender('male');

const npcGroup=new THREE.Group();scene.add(npcGroup);npcGroup.position.set(-3,0,5);
const npcBody=cube(npcGroup,.55,.8,.32,mat(0x657d9b),0,1.25,0);
const npcHead=new THREE.Mesh(new THREE.SphereGeometry(.23,14,12),mat(0xc28c6b));npcHead.position.y=1.82;npcGroup.add(npcHead);

let started=false, sprinting=false, jumpVelocity=0, grounded=true;
let yaw=0, pitch=.22, camDistance=6.8, joyX=0,joyY=0, movePointer=null, lookPointer=null;
const cameraTarget=new THREE.Vector3();
const cameraPos=new THREE.Vector3();
const clock=new THREE.Clock();
const velocity=new THREE.Vector3();
const tempForward=new THREE.Vector3(),tempRight=new THREE.Vector3();
const moveZone=$('#move-zone'),knob=$('#joy-knob');
let joyCenter={x:0,y:0},lastLook={x:0,y:0};
function setJoy(e){
  const dx=e.clientX-joyCenter.x,dy=e.clientY-joyCenter.y;
  const max=48,len=Math.hypot(dx,dy)||1,scale=Math.min(1,max/len);
  const px=dx*scale,py=dy*scale;
  joyX=px/max;joyY=py/max;
  knob.style.transform=`translate(${px}px,${py}px)`;
}
moveZone.addEventListener('pointerdown',e=>{e.preventDefault();movePointer=e.pointerId;moveZone.setPointerCapture(e.pointerId);const r=moveZone.getBoundingClientRect();joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};setJoy(e);});
moveZone.addEventListener('pointermove',e=>{if(e.pointerId===movePointer){e.preventDefault();setJoy(e);}});
function resetJoy(){movePointer=null;joyX=joyY=0;knob.style.transform='translate(0,0)';}
moveZone.addEventListener('pointerup',resetJoy);moveZone.addEventListener('pointercancel',resetJoy);
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!started || e.clientX<innerWidth*.38)return;
  lookPointer=e.pointerId;lastLook={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(e.pointerId!==lookPointer)return;
  const dx=e.clientX-lastLook.x,dy=e.clientY-lastLook.y;lastLook={x:e.clientX,y:e.clientY};
  yaw-=dx*.005;pitch=THREE.MathUtils.clamp(pitch+dy*.003,-.08,.62);
});
function endLook(e){if(e.pointerId===lookPointer)lookPointer=null;}
renderer.domElement.addEventListener('pointerup',endLook);renderer.domElement.addEventListener('pointercancel',endLook);
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();if(grounded){jumpVelocity=7.2;grounded=false;}});
$('#sprint').addEventListener('pointerdown',e=>{e.preventDefault();sprinting=true;$('#sprint').classList.add('active');});
function stopSprint(){sprinting=false;$('#sprint').classList.remove('active');}
$('#sprint').addEventListener('pointerup',stopSprint);$('#sprint').addEventListener('pointercancel',stopSprint);$('#sprint').addEventListener('pointerleave',stopSprint);
addEventListener('keydown',e=>{if(e.code==='ShiftLeft'||e.code==='ShiftRight')sprinting=true;if(e.code==='Space'&&grounded){jumpVelocity=7.2;grounded=false;}});
addEventListener('keyup',e=>{if(e.code==='ShiftLeft'||e.code==='ShiftRight')sprinting=false;});

$('#start').addEventListener('click',()=>{
  const name=$('#player-name').value.trim()||'Zey';
  setGender(chosenGender);
  $('#player-label').textContent=`Playing as ${name} · ${chosenGender}`;
  startScreen.style.display='none';started=true;statusEl.textContent='Explore freely · Drag the right side to look';
  if(innerWidth<700)$('#look-hint').style.display='block';
});
$('#look-hint').style.display='none';

function update(dt){
  if(!started)return;
  let ix=joyX,iy=joyY;
  if(keys.has('KeyW')||keys.has('ArrowUp'))iy-=1;
  if(keys.has('KeyS')||keys.has('ArrowDown'))iy+=1;
  if(keys.has('KeyA')||keys.has('ArrowLeft'))ix-=1;
  if(keys.has('KeyD')||keys.has('ArrowRight'))ix+=1;
  const mag=Math.hypot(ix,iy);if(mag>1){ix/=mag;iy/=mag;}
  tempForward.set(-Math.sin(yaw),0,-Math.cos(yaw));
  tempRight.set(Math.cos(yaw),0,-Math.sin(yaw));
  const speed=sprinting?8.2:4.2;
  velocity.copy(tempForward).multiplyScalar(-iy*speed).addScaledVector(tempRight,ix*speed);
  player.position.addScaledVector(velocity,dt);
  player.position.x=THREE.MathUtils.clamp(player.position.x,-105,105);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-105,105);
  if(mag>.12){player.rotation.y=Math.atan2(velocity.x,velocity.z);const swing=Math.sin(performance.now()*.012)*(sprinting?.75:.45)*Math.min(1,mag);legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.7;arms[1].rotation.x=swing*.7;}
  else {legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,10,dt));arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,10,dt));}
  if(!grounded){player.position.y+=jumpVelocity*dt;jumpVelocity-=18*dt;if(player.position.y<=0){player.position.y=0;grounded=true;jumpVelocity=0;}}
  cameraTarget.set(player.position.x,player.position.y+1.55,player.position.z);
  const horizontal=Math.cos(pitch)*camDistance;
  cameraPos.set(cameraTarget.x+Math.sin(yaw)*horizontal,cameraTarget.y+Math.sin(pitch)*camDistance+1.1,cameraTarget.z+Math.cos(yaw)*horizontal);
  camera.position.lerp(cameraPos,1-Math.exp(-8*dt));camera.lookAt(cameraTarget);
}
const keys=new Set();
addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code));
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);
  // Soft moving cloud-like sky light variation kept subtle for stable visibility.
  renderer.render(scene,camera);
}
camera.position.set(0,7,10);camera.lookAt(0,1,0);
loadingEl.style.display='none';
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));});
