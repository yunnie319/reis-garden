const el=document.querySelector('script[data-place]'),scene=el.dataset.place,root=new URL('./',el.src);
const key='reis.clovers.v1';
const sites=['piano','easel','mowing'];
const positions={piano:[[16,51],[13,52],[18,50]],easel:[[91,73],[94,74],[90,77]],mowing:[[16,34],[19,38],[13,32]]};
const questions=[
 ['花园主人小时候最想成为什么？','植物学家|画家|宇航员|面包师',2,'虽然没上天，但现在很喜欢在网页里造小宇宙。'],
 ['如果只能带一样东西去荒岛，会带？','一包种子|笔记本电脑|一盒画笔|咖啡壶',0,'因为种子能长成花园，花园能长成家。'],
 ['花园主人最怕什么？','毛毛虫|公开演讲|忘记保存|没有 Wi-Fi',2,'曾经丢过一版设计稿，从此 Ctrl+S 成了肌肉记忆。'],
 ['哪项技能是偷偷练成的？','做咖啡|修图|养绿植|讲冷笑话',3,'冷知识：花园主人收藏了 200 条冷笑话，但只讲得出 3 条。'],
 ['花园里最像主人的植物是？','向日葵|含羞草|仙人掌|薄荷',1,'慢热、怕生，但熟了之后很能长。'],
 ['花园主人做项目时最常说的话？','差不多就行|再改一版|这个做不了|明天再说',1,'完美主义患者，已确诊，正在花园里疗养。'],
 ['最喜欢一天里的哪个时段？','清晨|午后|黄昏|深夜',3,'夜深人静时灵感最多，但第二天起床最痛苦。'],
 ['如果个人简介是一道菜，会是？','清炒时蔬|麻辣火锅|提拉米苏|番茄炒蛋',3,'看起来普通，但搭配起来意外下饭，属于耐看型。']
];
function get(){
 const saved=localStorage.getItem(key);if(saved)return JSON.parse(saved);
 const pool=questions.map((_,i)=>i);
 const state={leaves:sites.map(()=>({q:pool.splice(Math.floor(Math.random()*pool.length),1)[0],where:Math.floor(Math.random()*3),found:false,right:false}))};
 localStorage.setItem(key,JSON.stringify(state));return state;
}
function change(fn){const state=get();fn(state);localStorage.setItem(key,JSON.stringify(state));refresh()}
const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('clover.css',root).href;document.head.append(link);
function node(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el}
const counter=node('output','leaf-count');counter.setAttribute('aria-live','polite');document.body.append(counter);
const idx=sites.indexOf(scene);
const field=document.querySelector('.studio')||document.body;
const leaf=node('button','leaf-find');leaf.setAttribute('aria-label','寻找四叶草');
leaf.innerHTML='<span aria-hidden="true"><svg viewBox="0 0 36 36" width="30" height="30" fill="currentColor"><path d="M17 17 Q19 27 27 33" stroke="#38532b" stroke-width="2.2" fill="none" stroke-linecap="round"/><path transform="rotate(0 17 17)" stroke="#294c2c" stroke-width="1" stroke-linejoin="round" d="M16 15.6 C12 13.8 4.2 12.2 4.4 7.8 C4.5 4.7 8.1 3.5 10.1 6 C9.8 2.4 14 .9 15.9 3.8 C18 7 16.3 12.1 16 15.6Z"/><path transform="rotate(90 17 17)" stroke="#294c2c" stroke-width="1" stroke-linejoin="round" d="M16 15.6 C12 13.8 4.2 12.2 4.4 7.8 C4.5 4.7 8.1 3.5 10.1 6 C9.8 2.4 14 .9 15.9 3.8 C18 7 16.3 12.1 16 15.6Z"/><path transform="rotate(180 17 17)" stroke="#294c2c" stroke-width="1" stroke-linejoin="round" d="M16 15.6 C12 13.8 4.2 12.2 4.4 7.8 C4.5 4.7 8.1 3.5 10.1 6 C9.8 2.4 14 .9 15.9 3.8 C18 7 16.3 12.1 16 15.6Z"/><path transform="rotate(270 17 17)" stroke="#294c2c" stroke-width="1" stroke-linejoin="round" d="M16 15.6 C12 13.8 4.2 12.2 4.4 7.8 C4.5 4.7 8.1 3.5 10.1 6 C9.8 2.4 14 .9 15.9 3.8 C18 7 16.3 12.1 16 15.6Z"/></svg></span>';
const dialog=node('dialog','leaf-dialog');document.body.append(dialog);
function chime(){if(document.querySelector("#sound")?.getAttribute("aria-pressed")==="false")return;try{const c=new AudioContext();const g=c.createGain();const o=c.createOscillator();o.connect(g);g.connect(c.destination);o.frequency.setValueAtTime(740,c.currentTime);o.frequency.setValueAtTime(990,c.currentTime+.11);g.gain.setValueAtTime(.07,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.44);o.start();o.stop(c.currentTime+.45);o.onended=()=>c.close()}catch{}}
function button(text,action){const b=node('button','',text);b.onclick=action;return b}
function quiz(){
 const l=get().leaves[idx], [q,opts,answer,story]=questions[l.q];
 dialog.replaceChildren(node('small','','四叶草手记'),node('h2','',q));
 const message=node('p','',l.right?story:'');message.setAttribute('aria-live','polite');
 if(!l.right)opts.split('|').forEach((opt,i)=>dialog.append(button(opt,e=>{
 if(i!==answer){message.textContent='再猜一次吧。';e.currentTarget.disabled=true;return}
 change(s=>s.leaves[idx].right=true);quiz();
 })));
 dialog.append(message,button('回到场景',()=>dialog.close()));
 if(get().leaves.every(v=>v.right))dialog.append(button('去看草地中央的花',()=>{window.top.location.href=new URL('explore/',root).href}));
 if(!dialog.open)dialog.showModal();
}
if(idx>=0){field.append(leaf);leaf.onclick=()=>{
 if(!get().leaves[idx].found){chime();leaf.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],500);change(s=>s.leaves[idx].found=true)}
 quiz();
}}
const flower=node('div','leaf-bloom');flower.innerHTML='<span class="flower-tree" role="img" aria-label="粉花盛开的树"></span><p>愿你的每一份好奇，<br>都有花开的回应。</p>';
const tree=flower.querySelector('.flower-tree');
const crowns=[[34,46],[47,31],[62,28],[77,35],[90,47],[82,58],[62,53],[42,59],[58,40],[73,45]];
const blossoms=crowns.map(([x,y],i)=>Array.from({length:12},(_,j)=>{
 const angle=j*2.4+i, radius=Math.sqrt(j)*4;
 return '<circle cx="'+(x+Math.cos(angle)*radius)+'" cy="'+(y+Math.sin(angle)*radius)+'" r="'+(3+j%3)+'" fill="'+['#ed9da5','#ffcad1','#ffe3d5','#d88c99'][(i+j)%4]+'"/>';
}).join('')).join('');
tree.innerHTML='<svg viewBox="0 0 125 116" aria-hidden="true"><ellipse cx="63" cy="109" rx="29" ry="4" fill="#48552d" opacity=".25"/><path d="M53 110 Q65 90 59 69 L35 47 Q53 61 61 65 L56 36 Q67 61 66 73 L88 47 Q83 66 69 80 Q65 99 74 110Z" fill="#725043"/>'+blossoms+'</svg>';
flower.append(button('移除彩蛋',()=>change(s=>s.bloomDismissed=true)));
if(scene==='garden')document.querySelector('#vista').append(flower);
function refresh(){
 const {leaves,bloomDismissed}=get(),found=leaves.filter(l=>l.found).length,right=leaves.filter(l=>l.right).length;
 counter.hidden=!found;counter.textContent='🍀 '+found+'/3 · 答对 '+right+'/3';
 if(scene==='garden'&&document.querySelector('#vista').hidden)counter.hidden=true;
 if(idx>=0){const [x,y]=positions[scene][leaves[idx].where];leaf.style.left=x+'%';leaf.style.top=y+'%';leaf.classList.toggle('collected',leaves[idx].found)}
 flower.hidden=right!==3||Boolean(bloomDismissed);
}
refresh();addEventListener('storage',refresh);addEventListener('pageshow',refresh);
if(scene==='garden')new MutationObserver(refresh).observe(document.querySelector('#vista'),{attributes:true,attributeFilter:['hidden']});
if(scene==='piano'){
 const hint=button('找四叶草',()=>{
  leaf.focus({preventScroll:true});
  leaf.classList.remove('revealed');
  void leaf.offsetWidth;
  leaf.classList.add('revealed');
 });
 hint.className='piano-leaf-hint';
 document.body.append(hint);
 leaf.addEventListener('click',()=>leaf.classList.remove('revealed'));
}
