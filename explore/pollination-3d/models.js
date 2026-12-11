import * as T from 'three';
import {GLTFLoader} from '../corner/loaders/GLTFLoader.js';
const loader=new GLTFLoader(), dir=new URL('./',import.meta.url).href;
const [butterfly,anemone]=await Promise.all(['swallowtail.glb','anemone.glb'].map(file=>loader.loadAsync(dir+file)));
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#models'),antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);renderer.autoClear=false;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function display(el,obj,isFly){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.01,40);
 // Expand the butterfly's projection and viewport together to keep its screen scale.
 const viewportScale=2;
 camera.zoom=1/viewportScale;
 scene.add(obj,new T.HemisphereLight(0xfff4db,0x9ba687,1.7));
 const sun=new T.DirectionalLight(0xffdf9e,2.7);sun.position.set(-3,5,3);scene.add(sun);
 const wings=[];
 obj.traverse(n=>{if(/^Wing_[LR]$/.test(n.name))wings.push(n)});
 const mixer=isFly?null:new T.AnimationMixer(obj);
 if(mixer)for(const clip of anemone.animations){
  const action=mixer.clipAction(clip);
  action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
 }
 if(isFly){camera.position.set(.25,3.9,2.25);camera.lookAt(0,0,0);obj.rotation.y=-.35}
 else{camera.position.set(.28,4.65,3.65);camera.lookAt(0,1.25,0)}
 let started=el.classList.contains('bloom')?-Infinity:null;
 return (time,dt)=>{
  const r=el.getBoundingClientRect();
  if(!r.width||!r.height)return;
  camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
  if(isFly){const t=time*(el.classList.contains('busy')?20:10);wings.forEach(w=>w.rotation.z=(w.name==='Wing_L'?-1:1)*(.33+(reduced.matches?0:.28*Math.sin(t))));}
  else{
   if(el.classList.contains('bloom') && started===null)started=time;
   mixer.setTime(started===null?0:Math.min(4,reduced.matches?4:time-started));
   obj.rotation.z=reduced.matches?0:.026*Math.sin(time*1.7+el.offsetLeft);
  }
  const padX=r.width*(viewportScale-1)/2, padY=r.height*(viewportScale-1)/2;
  renderer.setViewport(r.left-padX,innerHeight-r.bottom-padY,r.width+2*padX,r.height+2*padY);
  renderer.clearDepth();renderer.render(scene,camera);
 };
}
const draw=[...document.querySelectorAll('.flower')].map(el=>display(el,anemone.scene.clone(true),false));
draw.push(display(document.querySelector('#butterfly'),butterfly.scene,true));
function resize(){renderer.setSize(innerWidth,innerHeight,false)}resize();addEventListener('resize',resize);
const meadow=document.querySelector('#meadow');
let previous=performance.now();
renderer.setAnimationLoop(now=>{renderer.clear();for(const render of draw)render(now/1000,Math.min(.1,(now-previous)/1000));previous=now;if(!meadow.classList.contains('ready'))meadow.classList.add('ready')});
