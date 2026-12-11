import {cornerTurn} from './turn.js';
import {songs} from './songs.js';
import {pianoSample} from './sample.js';
import { GLTFLoader } from './loaders/GLTFLoader.js';
import * as T from './three.module.min.js';
const canvas=document.querySelector('canvas'),back=document.querySelector('button'),hint=document.querySelector('small'),garden=document.querySelector('.garden');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,40),instrument=new T.Group();scene.add(instrument);
const {scene:grand}=await new GLTFLoader().loadAsync('./garden-grand-curved.glb');
const sample=pianoSample(T,grand);
const score=document.querySelector('#score'),title=score.querySelector('output');
const prev=score.querySelector('.prev'),next=score.querySelector('.next');
let song=0;
function choose(step){
  document.querySelector('#open-note').hidden=false;
  song=(song+step+songs.length)%songs.length;
  title.value=songs[song].title;printSpread();
  sample.stop();
}
prev.onclick=()=>choose(-1);
next.onclick=()=>choose(1);
const pages=['ScoreLeft','ScoreRight'].map(name=>grand.getObjectByProperty('name',name) || (()=>{let found;grand.traverse(o=>{if(o.isMesh&&o.name.startsWith(name)) found=o});return found})());
// Print the heading onto the same UV surface as the staff, once per spread.
const spreads=songs.map(({title})=>pages.map((page,side)=>{
  const original=page.material.map, image=original.image;
  const paper=document.createElement('canvas');
  paper.width=image.width;paper.height=image.height;
  const ink=paper.getContext('2d');
  ink.drawImage(image,0,0);
  if(side===0){
    ink.fillStyle='#392b1c';ink.font='600 22px serif';
    ink.fillText(title,118,38,245);
  }
  const map=new T.CanvasTexture(paper);
  map.flipY=original.flipY;map.colorSpace=original.colorSpace;
  return map;
}));
function printSpread(){
  pages.forEach((page,side)=>{page.material.map=spreads[song][side]});
}
printSpread();
function prepareTurn(sign,sheet,page){
  const side=sign>0?1:0, upcoming=(song+sign+songs.length)%songs.length;
  page.material.map=spreads[upcoming][side];
  const reverse=sheet.material.clone();
  reverse.side=T.BackSide;
  reverse.map=spreads[upcoming][1-side].clone();
  reverse.map.repeat.x=-1;reverse.map.offset.x=1;reverse.map.needsUpdate=true;
  const backFace=new T.Mesh(sheet.geometry,reverse);
  backFace.frustumCulled=false;
  sheet.add(backFace);
  return ()=>{reverse.map.dispose();reverse.dispose();printSpread()};
}
const noteSlip=document.querySelector('#open-note');
const pageAnchor=new T.Vector3();
function positionNote(){
 if(!near||noteSlip.hidden||!pages[1])return;
 const page=pages[1];
 if(!page.geometry.boundingBox)page.geometry.computeBoundingBox();
 page.geometry.boundingBox.getCenter(pageAnchor);
 page.localToWorld(pageAnchor).project(camera);
 noteSlip.style.left=((pageAnchor.x+1)*50)+'%';
 noteSlip.style.top=((1-pageAnchor.y)*50)+'%';
}
const turn=cornerTurn(T,canvas,pages,choose,()=>near && progress>.96,prepareTurn);
const bench=new T.Group();
scene.add(bench);
const seats=[];
grand.traverse(o=>{if(o.isMesh && o.name.startsWith('Bench'))seats.push(o)});
instrument.add(grand);
for(const seat of seats)bench.attach(seat);
scene.add(new T.HemisphereLight(0xe9f3ff,0x697044,1.05));for(const [x,y,z,intensity,col] of [[-6,7,2,4.15,0xffdfaa],[3,4,-3,.28,0xfff3cb]]){const l=new T.DirectionalLight(col,intensity);l.position.set(x,y,z);scene.add(l)}
// Warm garden reflections give the polished finish a readable edge.
const env=new T.TextureLoader().load('piano-terrace.webp',t=>{t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;scene.environment=t;scene.environmentIntensity=.55});
const sunlight=scene.children.find(i=>i.isDirectionalLight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);Object.assign(sunlight.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20});sunlight.shadow.normalBias=.009;
scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=true}});
// A silhouette pass isolates the instrument from the stationary bench.
const halo=new T.WebGLRenderer({alpha:true,antialias:true});
halo.domElement.className='halo';
canvas.before(halo.domElement);
halo.domElement.style.opacity='0';
const silhouette=new T.MeshBasicMaterial({color:0x342c20});
instrument.traverse(obj=>{if(obj.isMesh)obj.layers.enable(1)});
const ray=new T.Raycaster(),pointer=new T.Vector2(),look=new T.Vector3();let near=false,over=false,progress=0,lift=0,horiz=0,aim=0,last=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function picked(e){
  const r=canvas.getBoundingClientRect();
  pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
  ray.setFromCamera(pointer,camera);
  return ray.intersectObject(instrument,true)[0]?.object;
}
function isKey(obj){return obj && /^(Natural|Accidental)[ _]?key/i.test(obj.name)}
function hover(v){over=v;canvas.classList.toggle('over',v)}
function keyHint(show){
  if(!near)return;
  hint.hidden=!show;
  if(show)hint.textContent=sample.state==='paused'?'点击琴键，继续演奏':sample.state==='playing'?'点击琴键，暂停演奏':'点击琴键，演奏这首曲子';
}
canvas.onpointermove=e=>{
  aim=(e.clientX/innerWidth-.5)*2;
  const obj=picked(e);
  hover(!near && !!obj);
  const key=near && progress>=.99 && isKey(obj) && !e.buttons;
  keyHint(key);
  if(key)canvas.style.cursor='pointer';
};
canvas.onpointerleave=()=>{aim=0;hover(false);keyHint(false)};
function focus(v){
  if(v===near)return;
  sample.stop();near=v;hover(false);back.hidden=!v;hint.hidden=v;
  title.value=songs[song].title;
  hint.textContent='点击钢琴，靠近看看';
  if(v)back.focus({preventScroll:true});
}
let pressedKey=null;
canvas.addEventListener('pointerdown',e=>{
  const obj=near && progress>=.99 && e.button===0 && picked(e);
  pressedKey=isKey(obj)?obj:null;
});
canvas.onpointercancel=()=>{pressedKey=null};
canvas.onclick=e=>{
  const obj=picked(e);
  if(!near && obj)focus(true);
  else if(near && pressedKey && obj===pressedKey)sample.toggle(song).then(()=>keyHint(near)).catch(console.error);
  pressedKey=null;
};
back.onclick=()=>focus(false);
canvas.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();focus(true)}};
document.addEventListener('keydown',e=>{
 if(!near||progress<.96||document.querySelector('dialog[open]')||e.repeat)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(e.key==='ArrowRight'?1:-1)}
});
function resize(){halo.setSize(innerWidth,innerHeight,false);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}onresize=resize;resize();
function frame(now){const dt=Math.max(0,(now-last)/1000);last=now;progress=T.MathUtils.clamp(progress+(near?1:-1)*dt/(reduced.matches?.01:1.35),0,1);const f=progress*progress*(3-2*progress);lift=T.MathUtils.damp(lift,over?1:0,14,dt);horiz=T.MathUtils.damp(horiz,aim,5,dt);
instrument.position.y=.047*lift;const wide=Math.max(10,10*1.45/camera.aspect);
// Approach the keyboard from the elevated left-hand side seen in the overview.
const wideX=-wide*.42, wideY=1.5+wide*.38;
camera.position.set(T.MathUtils.lerp(wideX,.78,f)+(reduced.matches?0:horiz*.10*f),T.MathUtils.lerp(wideY,2.48,f),T.MathUtils.lerp(wide,3.62,f));
look.set(1.12*(1-f),T.MathUtils.lerp(1.54,1.57,f),T.MathUtils.lerp(.03,.45,f));camera.lookAt(look);garden.style.transform='scale('+(1+.08*f)+') translateX('+(-.8*f)+'%)';turn(camera,dt);sample.update();renderer.render(scene,camera);
halo.domElement.style.opacity=String(lift);
if(lift>.01){camera.layers.set(1);scene.overrideMaterial=silhouette;halo.render(scene,camera);scene.overrideMaterial=null;camera.layers.set(0);}
positionNote();score.hidden=!near;requestAnimationFrame(frame)}requestAnimationFrame(frame);






