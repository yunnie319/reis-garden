export function cornerTurn(T,canvas,pages,choose,enabled,prepareTurn) {
  const ray=new T.Raycaster(), mouse=new T.Vector2();
  let drag=null, camera;
  function corner(e) {
    if(!enabled() || !camera)return null;
    mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(mouse,camera);
    const hit=ray.intersectObjects(pages)[0];
    if(!hit)return null;
    const obj=hit.object, pos=obj.worldToLocal(hit.point.clone());
    const box=obj.geometry.boundingBox;
    const u=(pos.x-box.min.x)/(box.max.x-box.min.x);
    const v=(pos.y-box.min.y)/(box.max.y-box.min.y);
    const right=obj===pages[1];
    return v<.30 && (right?u>.7:u<.3)?obj:null;
  }
  function deform(d,amount){
    const {coords,src,pivot,width,sign}=d;
    for(let i=0;i<src.count;i++){
      const x=src.getX(i),y=src.getY(i),z=src.getZ(i);
      const u=Math.min(1,Math.abs(x-pivot)/width);
      const v=(y-d.box.min.y)/(d.box.max.y-d.box.min.y);
      const bend=Math.sin(Math.PI*amount);
      const angle=Math.PI*amount+bend*(.78*u-.40*v);
      const r=x-pivot;
      coords.setXYZ(i,pivot+r*Math.cos(angle),y+.04*bend*u*(1-v),z+sign*r*Math.sin(angle)+.004);
    }
    coords.needsUpdate=true;d.sheet.geometry.computeVertexNormals();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0)return;
    const page=corner(e);if(!page)return;
    const sign=page===pages[1]?1:-1;
    const sheet=page.clone();sheet.geometry=page.geometry.clone();sheet.material=page.material.clone();sheet.material.side=T.FrontSide;
    sheet.frustumCulled=false;page.parent.add(sheet);
    const box=page.geometry.boundingBox, width=box.max.x-box.min.x;
    const a=page.localToWorld(box.min.clone()).project(camera),b=page.localToWorld(box.max.clone()).project(camera);
    const restore=prepareTurn(sign,sheet,page);
    drag={restore,id:e.pointerId,sheet,src:page.geometry.attributes.position,coords:sheet.geometry.attributes.position,box,width,pivot:sign>0?box.min.x:box.max.x,sign,x:e.clientX,span:Math.max(80,Math.abs(b.x-a.x)*innerWidth*.5),amount:0,target:null};
    canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';deform(drag,0);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag){if(enabled())canvas.style.cursor=corner(e)?'grab':'';return;}
    if(e.pointerId!==drag.id||drag.target!==null)return;
    drag.amount=T.MathUtils.clamp((drag.x-e.clientX)*drag.sign/(drag.span*1.8),0,1);deform(drag,drag.amount);
  });
  function release(e,cancel){
    if(!drag||e.pointerId!==drag.id||drag.target!==null)return;
    drag.target=cancel?0:Number(drag.amount>=.85);
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  }
  canvas.addEventListener('pointerup',e=>release(e,false));
  canvas.addEventListener('pointercancel',e=>release(e,true));
  canvas.addEventListener('lostpointercapture',e=>release(e,true));
  return function update(cam,dt){
    camera=cam;if(!enabled())canvas.style.cursor='';
    if(!drag)return;
    if(!enabled())drag.target=0;
    if(drag.target===null)return;
    const d=drag;
    d.amount=T.MathUtils.damp(d.amount,d.target,18,dt);
    deform(d,d.amount);
    if(Math.abs(d.amount-d.target)<.01){
      d.restore();d.sheet.removeFromParent();d.sheet.geometry.dispose();d.sheet.material.dispose();drag=null;canvas.style.cursor='';
      if(d.target&&enabled())choose(d.sign);
    }
  };
}
