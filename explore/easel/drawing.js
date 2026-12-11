export const key='reis-garden.pond-drawing.v1';
export function readDrawing(){
  try {const data=JSON.parse(localStorage.getItem(key));return Array.isArray(data)?data:[];} catch{return [];}
}
export function paint(canvas,strokes,minimumWidth=0){
  const ctx=canvas.getContext('2d');
  ctx.resetTransform();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.scale(canvas.width/1000,canvas.height/500);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const {color,points,width} of strokes){
    if(!points?.length)continue;
    ctx.globalCompositeOperation=color?'source-over':'destination-out';
    ctx.fillStyle=ctx.strokeStyle=color||'#000';
    const radius=Math.max(width || (color?6:28),minimumWidth)/2;
    const [x,y]=points[0];
    ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fill();
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineWidth=2*radius;
    for(const [px,py] of points.slice(1))ctx.lineTo(px,py);
    ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
}
