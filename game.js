import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const startScreen = document.querySelector('#start-screen');
const startBtn = document.querySelector('#start-btn');
const nameInput = document.querySelector('#player-name');
const loadNote = document.querySelector('#load-note');
const statusEl = document.querySelector('#status');
const objectiveEl = document.querySelector('#objective');
const toastEl = document.querySelector('#toast');
let chosenGender = 'male';
let started = false;
let toastTimer;

document.querySelectorAll('.choice').forEach(btn => {
  btn.addEventListener('click', () => {
    chosenGender = btn.dataset.gender;
    document.querySelectorAll('.choice').forEach(b => b.classList.toggle('selected', b === btn));
  });
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8cc8ec);
scene.fog = new THREE.Fog(0x8cc8ec, 38, 115);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 250);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f1ff, 0x46505b, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(-25, 45, 25); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
scene.add(sun);

const mat = (color, roughness=0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const groundMat = mat(0x54785a);
const roadMat = mat(0x303944);
const sidewalkMat = mat(0x9ba5a8);
const whiteMat = mat(0xe6edf1);
const darkMat = mat(0x202a35);
const buildings = [];
const colliders = [];

function box(w,h,d, material,x,y,z, cast=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y,z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
}

// Ground and compact city grid
box(220, 0.5, 220, groundMat, 0, -0.35, 0, false);
for (let z of [-28, 0, 28]) box(220, 0.08, 9, roadMat, 0, -0.06, z, false);
for (let x of [-28, 0, 28]) box(9, 0.08, 220, roadMat, x, -0.05, 0, false);
for (let z of [-28, 0, 28]) {
  for (let x=-100; x<=100; x+=8) box(3.2,0.035,0.13,whiteMat,x,0.01,z,false);
}
for (let x of [-28,0,28]) {
  for (let z=-100; z<=100; z+=8) box(0.13,0.035,3.2,whiteMat,x,0.01,z,false);
}
for (let x of [-32,-24,-4,4,24,32]) {
  for (let z of [-32,-24,-4,4,24,32]) box(2.3,0.18,2.3,sidewalkMat,x,0.05,z,false);
}

// Buildings arranged around streets; keep central play area open
const palettes = [0xc5d2dc,0xb9c2d0,0xd8c6ad,0x8eabb7,0xb9c9b6,0xc7b7c9];
for (let ix=-2; ix<=2; ix++) for (let iz=-2; iz<=2; iz++) {
  if (ix===0 || iz===0) continue;
  const x=ix*28, z=iz*28;
  const w=13 + ((ix+iz+8)%3)*2, d=13 + ((ix*2-iz+12)%3)*2, h=9 + ((ix*3+iz+20)%4)*3;
  const building=box(w,h,d,mat(palettes[(ix*3+iz*5+30)%palettes.length]),x,h/2,z);
  box(w+0.2,0.5,d+0.2,mat(0x354657),x,h+0.25,z);
  for(let yy=2.2; yy<h-1; yy+=2.6) {
    for(let xx=-w/2+1.3; xx<w/2-0.5; xx+=2.8) {
      box(1.25,1.05,0.08,mat(0x5d9ab6),x+xx,yy,z+d/2+0.05,false);
      box(0.08,1.05,1.25,mat(0x5d9ab6),x+w/2+0.05,yy,z+xx,false);
    }
  }
  colliders.push({x,z,hw:w/2+0.8,hd:d/2+0.8});
}

// Street lamps
for (let x of [-7,7]) for (let z of [-42,-14,14,42]) {
  const pole=box(0.16,4,0.16,mat(0x26313a),x,2,z);
  box(1.2,0.13,0.35,mat(0x26313a),x+0.5,4,z);
}

// Cars: decorative parked vehicles
function makeCar(x,z,color,rot=0) {
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.7,1.05,1.8),mat(color)); body.position.y=.85; body.castShadow=true; g.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(2,0.75,1.55),mat(0x9ac5d5)); cabin.position.set(-.15,1.65,0); cabin.castShadow=true; g.add(cabin);
  for(let wx of [-1.15,1.15]) for(let wz of [-.95,.95]) {
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),darkMat);
    wheel.rotation.z=Math.PI/2; wheel.position.set(wx,.45,wz); g.add(wheel);
  }
}
makeCar(-15,-6,0xd34c4c,Math.PI/2); makeCar(15,7,0x3974b7,Math.PI/2);
makeCar(6,-15,0xe0b33e,0); makeCar(-6,15,0x333b47,0);

// Player model: simple low-poly humanoid
const player = new THREE.Group(); scene.add(player);
const bodyMat = mat(0x247bb4), skinMat=mat(0xe1ad86), pantsMat=mat(0x253246), hairMat=mat(0x202027);
function makeCharacter(gender) {
  while(player.children.length) player.remove(player.children[0]);
  const shirt=mat(gender==='female'?0xb84c83:0x247bb4);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,4,8),shirt); torso.position.y=1.45; torso.castShadow=true; player.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),skinMat); head.position.y=2.35; head.castShadow=true; player.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.39,12,8,0,Math.PI*2,0,Math.PI*.55),hairMat); hair.position.y=2.48; player.add(hair);
  for(let side of [-1,1]) {
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.7,3,6),pantsMat); leg.position.set(side*.23,.48,0); leg.castShadow=true; player.add(leg);
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.7,3,6),skinMat); arm.position.set(side*.57,1.45,0); arm.rotation.z=side*.12; player.add(arm);
  }
  const shoeMat=mat(0x171d26);
  for(let side of [-1,1]) { const shoe=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.55),shoeMat); shoe.position.set(side*.23,.12,.08); player.add(shoe); }
}
makeCharacter('male');
player.position.set(0,0,8);

// Mission marker and floating ring
const marker = new THREE.Group(); marker.position.set(0,0,-18); scene.add(marker);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,8,32),mat(0x22c8ff));
ring.rotation.x=Math.PI/2; ring.position.y=.15; marker.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,4,8),new THREE.MeshBasicMaterial({color:0x24c8ff,transparent:true,opacity:.35}));
beam.position.y=2; marker.add(beam);

// A few simple NPCs
const npcColors=[0xc66a45,0x6b82b8,0x7c9a55];
for(let i=0;i<3;i++) {
  const npc=new THREE.Group(); npc.position.set(i*4-4,0,-10-(i%2)*4); scene.add(npc);
  const t=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.8,3,7),mat(npcColors[i])); t.position.y=1.35; npc.add(t);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.32,10,8),skinMat); h.position.y=2.15; npc.add(h);
}

const keys={}; let moveX=0, moveY=0, sprintHeld=false, velocityY=0, grounded=true;
let cameraYaw=0, cameraPitch=.22, dragging=false, lastX=0,lastY=0;
const clock=new THREE.Clock();
const tempVec=new THREE.Vector3();

function showToast(message) {
  toastEl.textContent=message; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2200);
}
function startGame() {
  if(started) return;
  started=true;
  const playerName=(nameInput.value.trim()||'Zey').slice(0,16);
  makeCharacter(chosenGender);
  startScreen.classList.add('hidden');
  document.querySelector('#touch-ui').classList.remove('hidden');
  statusEl.textContent=`Playing as ${playerName} · ${chosenGender}`;
  showToast(`Welcome to the city, ${playerName}!`);
}
startBtn.addEventListener('click',startGame);
loadNote.textContent='3D engine ready. Tap Enter the City.';

addEventListener('keydown',e=>{ keys[e.code]=true; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false);});

const stickZone=document.querySelector('#stick-zone'), knob=document.querySelector('#stick-knob');
let stickPointer=null;
function setStick(e) {
  const r=stickZone.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=e.clientX-cx, dy=e.clientY-cy, max=38;
  const len=Math.hypot(dx,dy); if(len>max){dx=dx/len*max;dy=dy/len*max;}
  knob.style.transform=`translate(${dx}px,${dy}px)`;
  moveX=dx/max; moveY=dy/max;
}
stickZone.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickZone.setPointerCapture(e.pointerId);setStick(e);});
stickZone.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e);});
function resetStick(){stickPointer=null;moveX=0;moveY=0;knob.style.transform='';}
stickZone.addEventListener('pointerup',resetStick); stickZone.addEventListener('pointercancel',resetStick);
document.querySelector('#jump-btn').addEventListener('pointerdown',()=>{if(grounded){velocityY=7;grounded=false;}});
const sprintBtn=document.querySelector('#sprint-btn');
sprintBtn.addEventListener('pointerdown',()=>sprintHeld=true);
['pointerup','pointercancel','pointerleave'].forEach(ev=>sprintBtn.addEventListener(ev,()=>sprintHeld=false));

// Drag anywhere not on controls to rotate third-person camera
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{
  if(!dragging || !started) return;
  cameraYaw-=(e.clientX-lastX)*.006;
  cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-lastY)*.003,-.05,.65);
  lastX=e.clientX;lastY=e.clientY;
});

function blocked(x,z) {
  if(Math.abs(x)>103 || Math.abs(z)>103) return true;
  return colliders.some(c=>Math.abs(x-c.x)<c.hw && Math.abs(z-c.z)<c.hd);
}
function update(dt) {
  if(!started) {
    const t=clock.elapsedTime;
    camera.position.set(Math.sin(t*.18)*8,5,14); camera.lookAt(0,1,0);
    return;
  }
  let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+moveX;
  let iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+moveY;
  const len=Math.hypot(ix,iz); if(len>1){ix/=len;iz/=len;}
  const sprint=keys.ShiftLeft||keys.ShiftRight||sprintHeld;
  const speed=sprint?10:5.5;
  const forward=new THREE.Vector3(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
  const right=new THREE.Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
  const move=forward.multiplyScalar(-iz).add(right.multiplyScalar(ix));
  if(move.lengthSq()>.001) {
    move.normalize();
    const nx=player.position.x+move.x*speed*dt, nz=player.position.z+move.z*speed*dt;
    if(!blocked(nx,player.position.z)) player.position.x=nx;
    if(!blocked(player.position.x,nz)) player.position.z=nz;
    player.rotation.y=Math.atan2(move.x,move.z);
  }
  if((keys.Space||keys.Numpad0) && grounded){velocityY=7;grounded=false;}
  velocityY-=18*dt; player.position.y+=velocityY*dt;
  if(player.position.y<=0){player.position.y=0;velocityY=0;grounded=true;}

  const desired=new THREE.Vector3(
    player.position.x+Math.sin(cameraYaw)*9,
    player.position.y+5.0+cameraPitch*5,
    player.position.z+Math.cos(cameraYaw)*9
  );
  camera.position.lerp(desired,1-Math.pow(.001,dt)); camera.lookAt(player.position.x,player.position.y+1.3,player.position.z);

  marker.rotation.y+=dt*.8; marker.position.y=.08+Math.sin(clock.elapsedTime*2)*.12;
  if(player.position.distanceTo(marker.position)<2.7 && !window.missionDone) {
    window.missionDone=true;
    objectiveEl.textContent='Mission complete: You found the city marker!';
    showToast('MISSION COMPLETE · First steps in ZEY');
  }
}
function animate() {
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  update(dt);
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
