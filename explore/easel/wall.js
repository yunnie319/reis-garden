const wall=document.querySelector('.wall');
const detail=document.querySelector('#detail');
const full=detail.querySelector('img');
const photos=[
 ['秋林池畔',23,27,-23],['林间溪流',45,23,17],['山谷风景',72,24,-14],
 ['山间飞鸟',78,50,24],['芦苇水岸',69,75,-18],['雪山湖面',45,73,13],
 ['林下牧场',22,64,-15],['草甸与树影',48,46,-29]
];
photos.forEach(([name,x,y,angle],i)=>{
 const card=document.createElement('button');
 card.style.setProperty('--x',x+'%');card.style.setProperty('--y',y+'%');card.style.setProperty('--angle',angle+'deg');
 card.setAttribute('aria-label','查看'+name+'大图');
 const image=new Image();image.src='photos/'+i+'.webp';image.alt=name;card.append(image);wall.append(card);
 card.onclick=()=>{full.src='photos/'+i+'.jpg';full.alt=name;detail.showModal()};
});
detail.querySelector('button').onclick=()=>detail.close();
detail.onclick=e=>{if(e.target===detail)detail.close()};
detail.onclose=()=>full.removeAttribute('src');
