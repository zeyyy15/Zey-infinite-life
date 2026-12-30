import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9db9c8);scene.fog=new THREE.Fog(0x9db9c8,75,230);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,450);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;$('#game').prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9edff,0x52634d,2.1));const sun=new THREE.DirectionalLight(0xffe2b5,2.7);sun.position.set(-45,70,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={grass:mat(0x557b5b),road:mat(0x303943),walk:mat(0xa5a69c),white:mat(0xe8e8dc),glass:mat(0x6e9aa7,.35,.25),trunk:mat(0x65452e),leaf:mat(0x39764a),lamp:mat(0x26313a,.4,.6),gold:mat(0xe4b95d,.4,.5)};
const boxGeo=new THREE.BoxGeometry(1,1,1), cylGeo=new THREE.CylinderGeometry(.5,.5,1,10);
function cube(parent,x,y,z,w,h,d,material,shadow=true){const o=new THREE.Mesh(boxGeo,material);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,rt,rb,h,material){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,10),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
cube(scene,0,-.35,0,210,.5,210,M.grass,false);
for(let i=-5;i<=5;i++){cube(scene,0,-.05,i*22,210,.12,8,M.road,false);cube(scene,i*22,-.04,0,8,.12,210,M.road,false)}
// road lane dashes
for(let i=-5;i<=5;i++)for(let j=-9;j<=9;j++){cube(scene,j*11,.03,i*22,3,.04,.22,M.white,false);cube(scene,i*22,.03,j*11,.22,.04,3,M.white,false)}
const obstacles=[];
function addBuilding(x,z,w,h,d,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cube(g,0,h/2,0,w,h,d,mat(color));cube(g,0,h+.25,0,w+.3,.5,d+.3,mat(0x3b4d5a));const rows=Math.floor(h/3.3),cols=Math.max(2,Math.floor(w/2.8));for(let yy=0;yy<rows;yy++)for(let xx=0;xx<cols;xx++){let wx=-w/2+1.3+xx*(w-2.3)/Math.max(1,cols-1), wy=2+yy*3.1;if(wy<h-1){cube(g,wx,wy,d/2+.012,.85,1.15,.035,M.glass,false);cube(g,wx,wy,-d/2-.012,.85,1.15,.035,M.glass,false)}}obstacles.push({x,z,w:w+.8,d:d+.8});return g}
const colors=[0xb6b7b1,0x9aaeb5,0xc0a995,0x8e9b9e,0xb8aeb0,0x8d9b87];
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){if(Math.abs(x)<2&&Math.abs(z)<2)continue;if(Math.abs(x*22)<20&&Math.abs(z*22)<20)continue;let h=12+((x*x+z*z*3+17)%5)*5;addBuilding(x*22+(x%2?3:-3),z*22+(z%2?3:-3),12+(Math.abs(x+z)%3)*2,h,12,colors[Math.abs(x*3+z*7)%colors.length])}
function tree(x,z){cylinder(scene,x,1.5,z,.35,.5,3,M.trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1,9,7),M.leaf);crown.position.set(x,4,z);crown.castShadow=true;scene.add(crown);obstacles.push({x,z,w:2.3,d:2.3})}
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if((x+z)%2===0&&!(Math.abs(x)<2&&Math.abs(z)<2))tree(x*22+8,z*22+8);
function lamp(x,z){cylinder(scene,x,3,z,.12,.16,6,M.lamp);cube(scene,x,6,z,.8,.18,.8,M.gold,false)}
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if(Math.abs(x)<3||Math.abs(z)<3)lamp(x*22+5,z*22+5);
// plaza fountain
cylinder(scene,0,.3,0,5,5,.6,mat(0x748e98,.3,.4));cylinder(scene,0,.7,0,3.8,3.8,.25,mat(0x4d9db2,.2,.4));cylinder(scene,0,1.2,0,.4,.6,1, M.gold);
// player rig
let player=new THREE.Group();scene.add(player);let body=new THREE.Group();player.add(body);
let skin=mat(0xbd8668),outfit=mat(0x2675a5),dark=mat(0x202a35),hair=mat(0x28232a);
function makeCharacter(){body.clear();cube(body,0,1.25,0,.75,1.05,.4,outfit);cylinder(body,-.52,.8,0,.13,.16,.9,skin);cylinder(body,.52,.8,0,.13,.16,.9,skin);cylinder(body,-.2,.42,0,.17,.2,.8,dark);cylinder(body,.2,.42,0,.17,.2,.8,dark);const head=new THREE.Mesh(new THREE.SphereGeometry(.34,14,12),skin);head.position.y=2.05;head.castShadow=true;body.add(head);const cap=new THREE.Mesh(new THREE.SphereGeometry(.35,12,8,0,Math.PI*2,0,Math.PI/2),hair);cap.position.y=2.15;body.add(cap)}
makeCharacter();player.position.set(-8,0,10);
const car=new THREE.Group();scene.add(car);car.position.set(7,0,9);cube(car,0,.65,0,3.5,1.1,5,mat(0x2f7d86,.4,.35));cube(car,0,1.35,-.15,2.8,.8,2.5,M.glass);for(const x of [-1.55,1.55])for(const z of [-1.55,1.55]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.25,14),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);car.add(wheel)}car.userData.drive=false;
function npc(x,z,name,shirt){let n=new THREE.Group();n.position.set(x,0,z);scene.add(n);cube(n,0,1.2,0,.7,1,.4,mat(shirt));let h=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),skin);h.position.y=1.95;n.add(h);n.userData.name=name;return n}
const arin=npc(5,0,'Arin',0x4b8e68),mira=npc(-5,-7,'Mira',0x925d9e);
function marker(x,z,color=0xffd36a){let m=new THREE.Mesh(new THREE.TorusGeometry(1.4,.12,8,24),mat(color,.3,.3));m.rotation.x=-Math.PI/2;m.position.set(x,.25,z);scene.add(m);return m}
const arinMark=marker(5,0),towerMark=marker(54,-45,0x65d5e6);addBuilding(54,-45,10,19,10,0x596d78);cube(scene,54,19.5,-45,4,.4,4,M.gold);
let playerName='Zey',gender='male',started=false,driving=false,mission=0,notes=0,money=100,day=0,weather='clear',sound=true;
const keys={},joy={x:0,y:0},cam={yaw:0,pitch:.23},clock=new THREE.Clock();let jumpV=0,grounded=true,dialogueQueue=[],dialogueDone=null,toastTimer;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2300)}
function updateHud(){const tasks=['Meet Arin at the plaza','Visit the old relay tower','Return to Mira at the plaza','Chapter 1 complete — explore Novara'];$('#mission').textContent='MISSION: '+tasks[Math.min(mission,3)];$('#money').textContent='$ '+money;$('#player-label').textContent=playerName.toUpperCase()+' · NOVARA CITY';$('#inventory-list').textContent='Signal notes × '+notes;$('#bag-money').textContent='$'+money}
function save(){localStorage.setItem('zey_infinite_save',JSON.stringify({playerName,gender,mission,notes,money,weather}));toast('Game saved on this device.')}
function load(){try{let s=JSON.parse(localStorage.getItem('zey_infinite_save'));if(s){playerName=s.playerName||'Zey';gender=s.gender||'male';mission=s.mission||0;notes=s.notes||0;money=s.money??100;weather=s.weather||'clear';$('#player-name').value=playerName;$('#weather-select').value=weather;updateHud()}}catch{}}
function showDialogue(speaker,title,lines,done){dialogueQueue=lines.map(text=>({speaker,title,text}));dialogueDone=done;nextDialogue()}
function nextDialogue(){if(dialogueQueue.length){let d=dialogueQueue.shift();$('#speaker').textContent=d.speaker;$('#dialogue-title').textContent=d.title;$('#dialogue-text').textContent=d.text;$('#dialogue').classList.remove('hidden')}else{$('#dialogue').classList.add('hidden');if(dialogueDone){let f=dialogueDone;dialogueDone=null;f()}}}
$('#dialogue-next').onclick=nextDialogue;
function near(o,r=5){return player.position.distanceTo(o.position)<r}
function interact(){if(!started)return;if(driving){driving=false;car.userData.drive=false;player.position.copy(car.position).add(new THREE.Vector3(3,0,0));toast('You left the car.');return}
 if(near(arin,5)&&mission===0){showDialogue('ARIN','A strange signal',['Hey '+playerName+'! Welcome to Novara. I found something unusual near the old relay tower.','Could you check the tower and bring back any clue?'],()=>{mission=1;toast('New objective: Visit the relay tower');updateHud();save()});return}
 if(player.position.distanceTo(new THREE.Vector3(54,0,-45))<8&&mission===1){showDialogue('RELAY TERMINAL','Recovered signal',['The terminal flickers to life. A fragment of an old project file appears.','The words INFINITE PROJECT are still visible. You save the signal note.'],()=>{mission=2;notes++;money+=50;toast('Signal note collected · +$50');updateHud();save()});return}
 if(near(mira,5)&&mission===2){showDialogue('MIRA','The old project',['You found a real trace of the INFINITE PROJECT. Keep this note safe.','This is only the beginning, '+playerName+'. Novara has more secrets.'],()=>{mission=3;money+=100;toast('Chapter 1 complete · +$100');updateHud();save()});return}
 if(player.position.distanceTo(car.position)<5){driving=true;car.userData.drive=true;toast('Driving: joystick/WASD to move, INTERACT to exit.');return}
 if(player.position.distanceTo(new THREE.Vector3(-8,0,10))<5){showDialogue('HOME','Your new home',['A quiet place to return to after exploring Novara. Your progress is saved on this device.']);return}
 toast('Nothing to interact with nearby.');}
$('#interact').onclick=interact;$('#jump').onpointerdown=()=>{if(grounded&&!driving){jumpV=7;grounded=false}};let sprint=false;$('#sprint').onpointerdown=()=>sprint=true;$('#sprint').onpointerup=$('#sprint').onpointercancel=()=>sprint=false;
document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{gender=b.dataset.gender;document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x===b))});
$('#start').onclick=()=>{playerName=$('#player-name').value.trim()||'Zey';outfit.color.set($('#outfit-color').value);skin.color.set($('#skin-color').value);gender=document.querySelector('.choice.selected').dataset.gender;makeCharacter();started=true;$('#start-screen').classList.add('hidden');updateHud();save();toast('Welcome to Novara, '+playerName+'!')};
function panel(id){$('#'+id).classList.toggle('hidden')}$('#map-btn').onclick=()=>panel('map-panel');$('#bag-btn').onclick=()=>panel('bag-panel');$('#settings-btn').onclick=()=>panel('settings-panel');document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.add('hidden'));
$('#save-btn').onclick=save;$('#reset-btn').onclick=()=>{if(confirm('Reset saved game on this device?')){localStorage.removeItem('zey_infinite_save');location.reload()}};$('#sound-toggle').onchange=e=>sound=e.target.checked;$('#weather-select').onchange=e=>setWeather(e.target.value);$('#quality-select').onchange=e=>{renderer.setPixelRatio(Math.min(devicePixelRatio,e.target.value==='low'?1:1.5));toast('Graphics setting applied.')};
function setWeather(w){weather=w;if(w==='cloud'){scene.background.set(0x788b99);scene.fog.color.set(0x788b99);sun.intensity=1.4}else if(w==='rain'){scene.background.set(0x566b7a);scene.fog.color.set(0x566b7a);sun.intensity=.8}else{scene.background.set(0x9db9c8);scene.fog.color.set(0x9db9c8);sun.intensity=2.7}toast('Weather: '+w)}
load();setWeather(weather);
// touch joystick
const zone=$('#move-zone'),knob=$('#joy-knob');let joyId=null;zone.onpointerdown=e=>{joyId=e.pointerId;zone.setPointerCapture(joyId);moveJoy(e)};zone.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};function moveJoy(e){let r=zone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=45;if(len>max){dx*=max/len;dy*=max/len}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}function resetJoy(){joy.x=joy.y=0;knob.style.transform='translate(0,0)';joyId=null}zone.onpointerup=resetJoy;zone.onpointercancel=resetJoy;
let lookId=null,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.35||e.target.closest('button'))return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(lookId)});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;cam.yaw-=(e.clientX-lastX)*.006;cam.pitch=clamp(cam.pitch+(e.clientY-lastY)*.003,-.05,.8);lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',()=>lookId=null);renderer.domElement.addEventListener('pointercancel',()=>lookId=null);
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE')interact();if(e.code==='Space'&&grounded&&!driving){jumpV=7;grounded=false}});addEventListener('keyup',e=>keys[e.code]=false);
function blocked(x,z){for(const b of obstacles)if(Math.abs(x-b.x)<b.w/2+.65&&Math.abs(z-b.z)<b.d/2+.65)return true;return false}
function moveEntity(obj,dx,dz){let nx=obj.position.x+dx,nz=obj.position.z+dz;if(!blocked(nx,obj.position.z))obj.position.x=nx;if(!blocked(obj.position.x,nz))obj.position.z=nz;obj.position.x=clamp(obj.position.x,-98,98);obj.position.z=clamp(obj.position.z,-98,98)}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);day+=dt*.018;sun.position.set(Math.cos(day)*65,65,Math.sin(day)*50);let light=.55+.45*Math.sin(day);sun.intensity=(weather==='rain'?.8:weather==='cloud'?1.4:2.4)*light;scene.fog.density=weather==='rain'?.012:.004;
let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;let mag=Math.hypot(forward,side);if(mag>1){forward/=mag;side/=mag}
if(driving){let speed=(sprint?20:12);let a=new THREE.Vector3(side,0,forward).applyAxisAngle(new THREE.Vector3(0,1,0),cam.yaw);moveEntity(car,a.x*speed*dt,a.z*speed*dt);car.rotation.y=Math.atan2(a.x,a.z)}else{let speed=sprint||keys.ShiftLeft?10:5.5;let a=new THREE.Vector3(side,0,forward).applyAxisAngle(new THREE.Vector3(0,1,0),cam.yaw);if(mag>.05){moveEntity(player,a.x*speed*dt,a.z*speed*dt);player.rotation.y=Math.atan2(a.x,a.z)}player.position.y+=jumpV*dt;if(!grounded){jumpV-=18*dt;if(player.position.y<=0){player.position.y=0;grounded=true;jumpV=0}}}
let target=driving?car.position:player.position;let dist=driving?11:8;let desired=new THREE.Vector3(target.x+Math.sin(cam.yaw)*dist,target.y+(driving?5:3.8)+cam.pitch*3,target.z+Math.cos(cam.yaw)*dist);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+(driving?1.3:1.3),target.z);
arinMark.rotation.z+=dt; towerMark.rotation.z-=dt;arinMark.position.y=.25+Math.sin(day*3)*.1;towerMark.position.y=.25+Math.sin(day*2)*.1;
renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();