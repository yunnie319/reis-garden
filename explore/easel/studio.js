import {key,readDrawing,paint} from './drawing.js';
const canvas=document.querySelector('canvas'), info=document.querySelector('.info'),dialog=document.querySelector('dialog');
const strokes=readDrawing(), colors=['#365bc3','#d54837','#edb121','#458945','#8756aa','#fffaf0'];
let ink=colors[0], erase=false,active=null;
import {isHeart} from './heart.js';
let unlocked=localStorage.getItem('pond-heart.v1')==='yes'||isHeart(strokes);
function refresh(){paint(canvas,strokes);info.disabled=!unlocked;info.textContent=unlocked?'查看手记':'画一颗爱心';info.setAttribute('aria-label',info.textContent);}
function save(){try{localStorage.setItem(key,JSON.stringify(strokes));}catch{document.querySelector('#notice').textContent='浏览器未能保存这幅画';}}
const labels=['蓝色','红色','黄色','绿色','紫色','白色','画笔','橡皮','撤销'];
const buttons=labels.map((name,i)=>{
  const b=document.createElement('button');b.className='hit tool';b.style.left=[18.9,24,29.1,34.15,39.25,44.35,51.35,56.7,62.2][i]+'%';b.setAttribute('aria-label',name);b.title=name;
  b.onclick=()=>{if(i<6){ink=colors[i];erase=false;}else if(i===8){strokes.pop();save();refresh();}else erase=i===7;selection();};
  document.querySelector('#tools').append(b);return b;
});
const widths={brush:6,eraser:28};
const slider=document.querySelector('#size');
function toolKey(){return erase?'eraser':'brush'}
function syncSize(){
 slider.value=widths[toolKey()];
 document.querySelector('#size-name').textContent=erase?'橡皮大小':'画笔大小';
 document.querySelector('#size-value').textContent=slider.value;
}
slider.oninput=()=>{widths[toolKey()]=Number(slider.value);syncSize()};
function selection(){syncSize();buttons.slice(0,8).forEach((b,i)=>b.setAttribute('aria-pressed',i<6?!erase&&colors[i]===ink:i===7?erase:!erase));}
function point(e){const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*1000/r.width),Math.round((e.clientY-r.top)*500/r.height)];}
canvas.onpointerdown=e=>{if(e.button!==0||active!==null)return;active=e.pointerId;canvas.setPointerCapture(active);strokes.push({color:erase?null:ink,width:widths[toolKey()],points:[point(e)]});refresh();};
canvas.onpointermove=e=>{if(e.pointerId!==active)return;const pts=strokes.at(-1).points,p=point(e);if(p[0]===pts.at(-1)[0]&&p[1]===pts.at(-1)[1])return;pts.push(p);refresh();};
function finish(){if(active!==null){active=null;save();
 if(!unlocked && isHeart(strokes)){unlocked=true;localStorage.setItem('pond-heart.v1','yes');canvas.animate([{filter:'brightness(1)'},{filter:'brightness(1.14)'},{filter:'brightness(1)'}],650);refresh();}}}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=finish;addEventListener('pagehide',finish);
addEventListener('easel-reset',()=>{
 active=null;
 strokes.length=0;
 unlocked=false;
 document.querySelectorAll('dialog[open]').forEach(openDialog=>openDialog.close());
 refresh();
});
info.onclick=()=>{if(unlocked)dialog.showModal()};dialog.querySelector('button').onclick=()=>dialog.close();selection();refresh();
