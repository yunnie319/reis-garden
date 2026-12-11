const model=Array.from({length:100},(_,i)=>{
 const a=2*Math.PI*i/100;
 return [16*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];
});
function normalize(points){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 if(!w||!h)return [];
 return points.map(([a,b])=>[(a-x)/w,(b-y)/h]);
}
const outline=normalize(model);
function fits(strokes){
 if(strokes.some(s=>!s.color))return false;
 const pts=strokes.flatMap(s=>s.points.filter((_,i)=>i%Math.max(1,Math.floor(s.points.length/140))===0));
 if(pts.length<8)return false;
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
 if(w<22||h<18||w/h<.45||w/h>3)return false;
 const shape=normalize(pts);
 function coverage(a,b){return a.filter(p=>b.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.145)).length/a.length}
 return coverage(shape,outline)>.86 && coverage(outline,shape)>.89 &&
 shape.some(([x,y])=>x>.42&&x<.58&&y>.12&&y<.42);
}
export function isHeart(strokes){return strokes.length>0&&(fits(strokes.slice(-1))||fits(strokes.slice(-2)))}
