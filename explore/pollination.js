const cards=[
 {title:'联系方式',lines:['电子邮箱：yalin.s@outlook.com','电话：86- 13600029268'],x:25,y:69},
 {title:'教育与学位',lines:['本科就读于星海音乐学院，艺术与技术专业，美术学士学位。'],x:52,y:53},
 {title:'其他技能',lines:['钢琴调律与维修、声乐表演。'],x:76,y:69}
];
const key='reis.pollination.v1';
const meadow=document.querySelector('#meadow'),fly=document.querySelector('#butterfly'),hint=document.querySelector('#hint'),profile=document.querySelector('#profile'),dialog=document.querySelector('dialog');
let unlocked=Number(localStorage.getItem(key));
if(!Number.isInteger(unlocked)||unlocked<0||unlocked>3)unlocked=0;
let done=document.querySelector('#models')?0:unlocked;
let mode='idle',pointer=null,x=36,y=36,destX=40,destY=34,last=0,nextTurn=0,perchSince=0;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const portrait = dialog.querySelector('.profile-portrait');
const intro = dialog.querySelector('.profile-intro');

function openNote(title, body, introduction = '') {
  const isProfile = Boolean(introduction);
  dialog.classList.toggle('full-profile', isProfile);
  portrait.hidden = !isProfile;
  intro.hidden = !isProfile;
  intro.textContent = introduction;
  dialog.querySelector('#heading').textContent = title;
  dialog.querySelector('#content').replaceChildren(body);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function showCard(card) {
  const paragraph = document.createElement('p');
  paragraph.textContent = card.lines.join('　');
  openNote(card.title, paragraph);
}
document.querySelector('#close').onclick=()=>dialog.close();
profile.onclick = () => {
  const details = document.createElement('dl');
  for (const card of cards) {
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = card.title;
    value.textContent = card.lines.join('\n');
    details.append(label, value);
  }
  openNote('宋雅琳 · 花园手记', details,
    '2023 年 3 月至 2025 年 10 月，担任大学音乐合奏团组织者，每学期组织并推广三场大型校内音乐会，统筹排练日程与团员后勤。');
};
const flowers=cards.map((c,i)=>{
 const f=document.createElement('button');f.className='flower';f.style.left=c.x+'%';f.style.top=c.y+'%';
 f.innerHTML='<i class="stem"></i><img class="head bud" src="cosmos-bud.png" alt=""><img class="head open" src="cosmos-open.png" alt=""><span class="tag"></span>';
 f.querySelector('.tag').textContent=c.title;f.setAttribute('aria-label','第'+(i+1)+'朵花');
 f.onclick=()=>{if(i===done&&mode==='selected')pollinate();else if(i<unlocked&&mode!=='busy')showCard(c)};
 document.querySelector('#flowers').append(f);return f;
});
function update(){
 flowers.forEach((f,i)=>{f.classList.toggle('bloom',i<done);f.classList.toggle('next',i===done)});
 profile.hidden=unlocked!==3;
 hint.textContent=done===3?'三朵花都开了':mode==='selected'?'点一下轻晃的花苞':'拖动蓝蝶，在轻晃的花上停一停 · '+done+'/3';
}
function position(){fly.style.left=x+'%';fly.style.top=y+'%'}
function onTarget(){if(done===3)return false;const a=flowers[done].querySelector('.bud').getBoundingClientRect();return Math.hypot((x*innerWidth/100-a.x-a.width/2)/Math.max(32,a.width*.6),(y*innerHeight/100-a.y-a.height/2)/Math.max(32,a.height*.6))<=1}
function release(){if(pointer!==null&&fly.hasPointerCapture(pointer))fly.releasePointerCapture(pointer);pointer=null;perchSince=0}
function pollinate(){
 if(done===3||mode==='busy')return;
 mode='busy';release();const i=done,c=cards[i],f=flowers[i];
 x=c.x;y=c.y-2;position();fly.classList.add('busy');hint.textContent='蓝蝶正在授粉…';
 for(let j=0;j<20;j++){
  const grain=document.createElement('i');grain.className='pollen';grain.style.left=c.x+'%';grain.style.top=c.y+'%';
  grain.style.setProperty('--dx',(Math.random()*68-34)+'px');grain.style.setProperty('--dy',(12+Math.random()*35)+'px');grain.style.animationDelay=(j*.045)+'s';meadow.append(grain);grain.onanimationend=()=>grain.remove()
 }
 setTimeout(()=>f.classList.add('bloom'),650);
 setTimeout(()=>{done=i+1;unlocked=Math.max(unlocked,done);localStorage.setItem(key,String(unlocked));mode='idle';nextTurn=0;fly.classList.remove('busy');update();showCard(c)},meadow.classList.contains('ready') && !reduce.matches?4150:2050);
}
fly.onpointerdown=e=>{if(mode==='busy'||pointer!==null||e.button!==0)return;mode='drag';pointer=e.pointerId;fly.setPointerCapture(pointer);perchSince=0};
fly.onpointermove=e=>{if(pointer!==e.pointerId)return;x=Math.max(2,Math.min(98,100*e.clientX/innerWidth));y=Math.max(6,Math.min(94,100*e.clientY/innerHeight));position();if(!onTarget())perchSince=0};
fly.onpointerup=e=>{if(pointer!==e.pointerId)return;if(onTarget())pollinate();else{release();mode='selected';update()}};
fly.onpointercancel=fly.onlostpointercapture=e=>{if(e.pointerId!==pointer)return;pointer=null;perchSince=0;mode='idle';update()};
fly.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&mode!=='busy'&&done<3){e.preventDefault();mode='selected';update();flowers[done].focus()}};
function tick(now){
 const dt=Math.min(60,now-last);last=now;
 if(mode==='idle'&&!dialog.open&&!reduce.matches&&!fly.matches(':hover,:focus-visible')){
  if(now>nextTurn){destX=18+Math.random()*64;destY=27+Math.random()*28;nextTurn=now+2400+Math.random()*2400}
  const k=1-Math.exp(-dt/2100);x+=(destX-x)*k;y+=(destY-y)*k;position();
 }else if(mode==='drag'&&onTarget()){if(!perchSince)perchSince=now;if(now-perchSince>550)pollinate()}
 requestAnimationFrame(tick)
}
position();update();requestAnimationFrame(tick);
