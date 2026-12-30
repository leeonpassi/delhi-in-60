'use strict'
const T=THREE,PI=Math.PI
const sand=0xe2a05c,red=0xab462f,buff=0xffdc9a,ivory=0xfff6dc,glass=0x274052,iron=0x343a40,gold=0xffb926
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),pipes=new Map()
const matte=new T.MeshStandardMaterial({roughness:.88})
// Collect solid geometry by shape. One instanced draw per shape per district.
function solid(g,shape,x,y,z,w,h,d,color,turn=0,roll=0,pitch=0){
 const o=new T.Object3D()
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,turn,roll,'YXZ');o.updateMatrix()
 if(!g.batch)g.batch=new Map()
 if(!g.batch.has(shape))g.batch.set(shape,[])
 g.batch.get(shape).push([o.matrix,color])
}
function bake(g){
 for(const [shape,items] of g.batch||[]){
  const m=new T.InstancedMesh(shape,matte,items.length)
  items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color))})
  g.add(m)
 }
 delete g.batch
 return g
}
function box(g,x,y,z,w,h,d,col,turn,roll,pitch){solid(g,cube,x,y,z,w,h,d,col,turn,roll,pitch)}
function oval(g,x,y,z,w,h,d,col,turn,roll,pitch){solid(g,ball,x,y,z,w,h,d,col,turn,roll,pitch)}
function cyl(g,x,y,z,r,h,col,ratio=1,spin=0){
 if(!pipes.has(ratio))pipes.set(ratio,new T.CylinderGeometry(ratio,1,1,20))
 solid(g,pipes.get(ratio),x,y,z,r,h,r,col,0,spin)
}
function lettering(g,a,b,x,y,z,w,h,bg='#125b53',turn=0){
 const c=document.createElement('canvas');c.width=768;c.height=224
 const p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,768,224)
 p.strokeStyle=p.fillStyle='#fff8da';p.lineWidth=6;p.strokeRect(7,7,754,210)
 p.textAlign='center';p.font='bold 78px Arial';p.fillText(a,384,b?97:142,715)
 if(b){p.font='bold 70px Arial';p.fillText(b,384,188,710)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=turn;g.add(m)
}
function dome(g,x,y,z,r,color){
 cyl(g,x,y+r*.14,z,r*.89,r*.35,color)
 oval(g,x,y+r*.29,z,r,r*.94,r,color)
 cyl(g,x,y+r*1.4,z,r*.11,r*.72,gold,.18)
}
function pavilion(g,x,y,z,r){
 for(const dx of [-1,1])for(const dz of [-1,1])cyl(g,x+dx*r*.65,y+r*.68,z+dz*r*.65,r*.11,r*1.36,buff)
 box(g,x,y+r*1.35,z,r*2.4,.35,r*2.4,red)
 dome(g,x,y+r*1.52,z,r,buff)
}
function arcade(g,x,y,z,w,h){
 box(g,x,y+h*.38,z,w,h*.76,.18,0x492f2a)
 oval(g,x,y+h*.76,z,w/2,h*.24,.12,0x492f2a)
}
function monument(kind){
 const g=new T.Group()
 if(kind==='gate'){
  const path=new T.Shape()
  path.moveTo(-8,0);path.lineTo(-8,18);path.lineTo(8,18);path.lineTo(8,0);path.lineTo(4,0)
  path.lineTo(4,9);path.absarc(0,9,4,0,PI,false);path.lineTo(-4,0);path.closePath()
  const arch=new T.Mesh(new T.ExtrudeGeometry(path,{depth:6,bevelThickness:.15,bevelSize:.12,bevelSegments:2}),new T.MeshStandardMaterial({color:sand}))
  arch.position.z=-3;g.add(arch)
  for(const x of [-6,6]){
   box(g,x,1,0,5,2,8,red);box(g,x,7,0,3.8,11,7,sand)
   for(let i=0;i<4;i++)box(g,x,2+i*.4,0,4.4,.12,7.4,buff)
   box(g,x,12.8,0,4.6,.6,7.6,buff)
   oval(g,x,15.5,3.04,.88,.88,.23,buff)
  }
  box(g,0,17.8,0,18,.7,8,buff);box(g,0,19.4,0,14,2.6,6,sand)
  box(g,0,21,0,15,.6,7,buff);box(g,0,21.7,0,11,1,5,sand)
  cyl(g,0,22.6,0,1.4,1,red,1.5)
  lettering(g,'INDIA','',0,15.6,3.18,5,1.6,'#995935')
 }else if(kind==='tower'){
  let y=0
  for(let i=0;i<5;i++){
   const h=[11,8,7,5,4][i],r=3.9-i*.6
   cyl(g,0,y+h/2,0,r,h,i>2?ivory:red,.84)
   for(let j=0;j<18;j++){
    const a=j*PI/9
    box(g,r*.91*Math.sin(a),y+h/2,r*.91*Math.cos(a),.28,h,.32,i>2?sand:0xcc6542,a,0,-.16*r/h)
   }
   y+=h;cyl(g,0,y,0,r*1.15,.8,buff);cyl(g,0,y-.8,0,r,.9,red,1.15)
  }
  for(let j=0;j<6;j++){box(g,-15+j*4,2,3,1,4,1,sand);box(g,-15+j*4,4,3,4,.65,1,red)}
 }else if(kind==='lotus'){
  cyl(g,0,.35,0,17,.7,0x66bccc)
  cyl(g,0,1,0,13,1,ivory)
  for(let layer=0;layer<3;layer++)for(let j=0;j<9;j++){
   const a=(j+layer*.5)*PI*2/9,r=[10,7,3.6][layer]
   const shape=new T.Shape()
   shape.moveTo(-3.8,0);shape.quadraticCurveTo(-4.5,6,0,12);shape.quadraticCurveTo(4.5,6,3.8,0)
   const petal=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.35,bevelSize:.14,bevelThickness:.12}),new T.MeshStandardMaterial({color:layer===1?0xd5e0ed:ivory,side:T.DoubleSide}))
   petal.position.set(r*Math.sin(a),1.4,r*Math.cos(a));petal.rotation.set([.65,-.37,-.16][layer],a,0,'YXZ')
   petal.scale.y=[.8,1.1,1.48][layer];g.add(petal)
  }
 }else if(kind==='fort'){
  box(g,0,3.4,0,43,6.8,8,red)
  for(let j=-20;j<=20;j++)box(g,j,7,3.8,.6,1,.6,red)
  for(const x of [-18,-6,6,18]){
   cyl(g,x,5,4,2.6,10,red);cyl(g,x,10,4,3,.55,sand);pavilion(g,x,10.3,4,1.8)
  }
  box(g,0,6,3,11,12,4,red);arcade(g,0,0,5.1,5,9)
  for(let j=-2;j<=2;j++)pavilion(g,j*2,12,4,.8)
  cyl(g,0,16,3,.09,8,iron)
  for(let i=0;i<3;i++)box(g,2,19.8-i*.72,3,4,.72,.09,[0xff8824,ivory,0x078849][i])
  oval(g,2,19.08,3.08,.28,.28,.1,0x16348a)
 }else if(kind==='colonnade'){
  for(let i=-5;i<=5;i++){
   const x=i*3.5,z=i*i*.22
   box(g,x,4,z,3.6,8,6,ivory);box(g,x,2,z+3,3,3,.15,glass)
   box(g,x,6,z+3,1.65,2,.2,glass);cyl(g,x,2.4,z+5,.31,4.8,ivory)
   box(g,x,4.8,z+4,3.9,.55,3.5,ivory);box(g,x,8,z+3,3.9,.55,1.5,ivory)
  }
  lettering(g,'INNER CIRCLE','कनॉट प्लेस',0,5,6,7,1.7,'#242d35')
 }else if(kind==='metro'||kind==='airport'){
  const airport=kind==='airport'
  for(let i=-3;i<=3;i++)box(g,i*6,4,0,1,8,2,0xa9a7a1)
  box(g,0,8,0,45,1,6,ivory)
  for(let i=-3;i<=3;i++){
   box(g,i*6,10,0,5.92,3,4,ivory);box(g,i*6,10,2.1,5.5,1.4,.24,glass)
   box(g,i*6,9,2.1,6,.4,.25,airport?gold:0x2378cb)
  }
  if(airport){
   box(g,0,5,-4,44,10,6,glass);box(g,0,12,0,45,.7,12,ivory)
   cyl(g,-17,11,-8,1.7,22,ivory);cyl(g,-17,22,-8,3.5,4,glass,1.3)
  }
  lettering(g,airport?'✈  TERMINAL 3':'DELHI METRO',airport?'Departures':'राजौरी गार्डन',0,8,3.3,12,3,'#123550')
 }else{
  const palace=kind==='palace',mosque=kind==='mosque',temple=kind==='temple'
  const wall=temple||palace?sand:red
  box(g,0,4,0,34,8,9,wall);box(g,0,8,0,35,.6,10,buff)
  for(let i=-5;i<=5;i++){
   if(Math.abs(i)>1)arcade(g,i*3,1,4.6,1.8,5.6)
   if(palace)cyl(g,i*3,4,6,.42,8,ivory)
  }
  box(g,0,5.4,1,10,11,10,wall)
  box(g,0,10.9,1,11,.6,11,buff);arcade(g,0,.2,6.12,5,9)
  for(const x of [-14,14]){
   if(mosque){
    for(let i=0;i<12;i++)cyl(g,x,.91+i*1.8,3,i%3===2?1.65:1.3,1.8,i%3===2?buff:red)
    pavilion(g,x,21.6,3,1.45)
   }else pavilion(g,x,8.4,1,1.6)
   if(!palace)dome(g,x*.6,8.3,0,3,temple?sand:ivory)
  }
  if(temple){
   for(let i=0;i<10;i++)cyl(g,0,11+i*.95,0,6-i*.52,1,sand,.9)
   for(let i=-7;i<=7;i++)cyl(g,i*2,4,6,.4,8,buff)
  }else dome(g,0,11,0,kind==='garden'?4:5.6,palace?0x9b5236:ivory)
  if(mosque)for(const x of [-8.4,0,8.4])for(let i=-2;i<=2;i++)box(g,x+i*.87,10,2.2,.15,3,.4,iron)
 }
 return bake(g)
}
function vehicle(type){
 const g=new T.Group(),auto=type==='auto',bus=type==='bus',truck=type==='tanker'
 const w=auto?1.65:bus||truck?2.5:1.95,l=auto?2.8:bus?7:truck?5:3.8,h=auto?1.94:bus?3.1:truck?2.3:1.55
 const paint=auto?0x078751:bus?0xc73a27:truck?0x2076a0:ivory
 oval(g,0,.035,0,w*.8,.04,l*.65,0x292c30)
 for(const x of [-1,1])for(const z of [-1,1]){
  if(auto&&z===-1&&x===1)continue
  const dx=auto&&z===-1?0:x*w*.45
  cyl(g,dx,.34,z*l*.32,.34,.24,0x15191c,1,PI/2)
  cyl(g,dx,.34,z*l*.32,.19,.26,0x9d9e93,1,PI/2)
 }
 box(g,0,.68,0,w,.72,l,paint)
 box(g,0,h*.48,0,w*1.01,.09,l*1.01,auto?0x80d64b:gold)
 if(truck){
  box(g,0,1.56,-1.73,w,1.3,1.5,paint)
  oval(g,0,1.79,.49,1.13,1.06,1.95,0xbdd3d6)
  lettering(g,'जल सेवा','WATER',0,1.8,2.46,1.42,.54,'#166299')
 }else{
  box(g,0,(h+1)/2,0,w*.96,h-1,l*.93,auto?gold:paint)
  box(g,0,h*.78,0,w*.98,h*.26,l*.95,glass)
  for(let i=-2;i<=2;i++)box(g,0,h*.77,l*i*.215,w,.29*h,.065,iron)
  box(g,0,h,0,w+.07,.13,l*.99,auto?gold:paint)
  if(auto){
   // Rounded vinyl canopy, luggage rack and rear bumper.
   for(const x of [-.71,.71])oval(g,x,1.95,0,.18,.17,1.39,gold)
   box(g,0,2.08,0,1.44,.11,2.62,gold)
   for(const z of [-1.1,1.1])box(g,0,2.18,z,1.45,.05,.07,iron)
   for(const x of [-.71,-.38,0,.38,.71])box(g,x,2.21,0,.045,.05,2.32,iron)
   box(g,0,1.51,1.34,w,.84,.12,gold)
   box(g,0,1.54,1.41,1.13,.43,.04,0x151c21)
   box(g,0,1.54,1.44,1,.32,.04,glass)
   for(const side of [-1,1]){
    box(g,side*.81,1.31,-.86,.56,.05,.05,iron)
    box(g,side*1.09,1.39,-.86,.19,.25,.08,glass)
    box(g,side*.64,.78,1.42,.21,.44,.05,iron)
    for(let k=0;k<3;k++)box(g,side*.64,.91-k*.13,1.46,.16,.09,.04,[gold,0xff3420,ivory][k])
   }
   for(let i=0;i<3;i++)box(g,0,.84-i*.069,1.42,.52,.03,.05,iron)
   lettering(g,'दिल्ली','',0,1.16,1.427,.74,.25,'#096744')
  }
  if(bus)lettering(g,'DTC  •  DELHI','',0,2.53,l*.49,2,.45,'#212322')
 }
 box(g,0,.35,l/2,w+.08,.13,.14,iron)
 for(const side of [-1,1])box(g,side*w*.38,.59,l/2,.23,.14,.1,0xff3025)
 lettering(g,auto?'DL 1R 0060':'DL 01','',0,.54,l*.51,.64,.18,'#b26900')
 return bake(g)
}
function obstacle(type){
 if(['auto','taxi','bus','tanker'].includes(type))return vehicle(type)
 const g=new T.Group()
 if(type==='works'){
  for(let i=-1;i<=1;i++){
   box(g,i,.52,0,.12,1,.12,iron)
   box(g,i,.08,0,.38,.12,.8,iron)
  }
  box(g,0,.85,0,2.6,.58,.18,0xff8522)
  for(let i=-2;i<=2;i++)box(g,i*.5,.85,.1,.19,.56,.02,ivory,0,-.44)
 }else if(type==='debris'){
  for(let i=0;i<15;i++)oval(g,Math.sin(i*3)*.92,.2+i%3*.09,Math.cos(i)*.6,.39,.31,.36,[0x866449,0x403f3c,0xd59d54][i%3])
 }else{
  oval(g,0,.04,0,1.65,.055,2.9,type==='water'?0x448aa6:0x292727)
  if(type==='water')for(let i=0;i<7;i++)oval(g,Math.sin(i)*.73,.102,i*.56-1.7,.58,.01,.09,0xbce9ec)
 }
 for(const x of [-1.31,1.31]){
  cyl(g,x,.4,.8,.22,.8,0xff5f13,.15);cyl(g,x,.4,.8,.16,.14,ivory,.8)
 }
 return bake(g)
}
function district(i){
 const g=new T.Group(),side=i%2?1:-1
 const [area,name,hindi,kind]=places[i]
 // Distant roofline and roadside planting, set behind the observation area.
 for(let j=0;j<12;j++){
  const height=6+(i*7+j*13)%19
  box(g,side*(57+(j%3)*5),height/2,-j*9,9,height,8,[0xb3a49c,0xacbaca,0xcbbca1][j%3])
  if(j%2===0)cyl(g,side*57,height+1,-j*9,.85,2,iron)
 }
 if(i===10||i===2){
   for(const z of [-13,-44,-77,-105]){
     box(g,8,4.15,z,1.25,8.3,1.25,0xa09f92)
     box(g,8,8.1,z,4.3,.8,1.25,0xa09f92)
   }
   box(g,8,8.6,-55,4.35,.65,110,0xb9b6a7)
 }
 const landmark=monument(kind)
 landmark.position.set(side*(kind==='gate'?16:23),.15,-49)
 landmark.rotation.y=-side*.68
 g.add(landmark);g.landmark=landmark
 box(g,0,-.21,-55,200,.36,110,0x738754)
 box(g,0,0,-55,12,.06,110,0x485057)
 for(const sign of [-1,1]){
  box(g,sign*7,.075,-55,2,.17,110,0xbcb6a5)
  box(g,sign*5.7,.045,-55,.095,.01,110,ivory)
  for(let n=0;n<55;n++){
   box(g,sign*6,.14,-1-2*n,.23,.23,2,n%2?gold:iron)
   if(n%3===0)box(g,sign*1.77,.044,-2-2*n,.11,.012,2.65,ivory)
  }
  for(let n=0;n<10;n++){
   const z=-6-n*11
   if(n%2===0){
    cyl(g,sign*6.6,3.65,z,.08,7.3,iron)
    box(g,sign*5.53,7.2,z,2.3,.09,.1,iron)
    box(g,sign*4.5,7.1,z,.86,.14,.36,ivory)
   }
   if(sign===side&&n<7)continue
   const x=sign*9
   cyl(g,x,1.95,z,.22,4,0x61402c)
   for(let j=0;j<3;j++)oval(g,x+Math.cos(j*4),4.2+j*.67,z+Math.sin(j*4),2.2,1.85,2,[0x33714d,0x6d953e,0x478344][(j+i+n)%3])
   const floors=2+(i+n*3)%5
   const facade=[0xd99c76,0xffd699,0xcca596,0xf6ddbb,0xb7c9d0][(i+n)%5]
   box(g,sign*18,floors*1.6,z,10,floors*3.2,10,facade)
   box(g,sign*18,floors*3.2+.12,z,10.5,.25,10.45,ivory)
   cyl(g,sign*16,floors*3.2+1,z,.9,1.6,0x373d45)
   for(let f=0;f<floors;f++){
    for(const j of [-3,0,3])box(g,sign*12.95,1.6+f*3.2,z+j,.2,1.76,1.9,glass)
    box(g,sign*12.6,3.1+f*3.2,z,1.4,.2,9,ivory)
   }
   box(g,sign*11.7,2.8,z,2.8,.2,7,n%2?0xd35b37:0x1c9997,0,sign*.18)
   if(n===2||n===6)lettering(g,n===2?'चाय • CHAI':'दिल्ली बाजार','',sign*11.25,3.51,z,6,1.5,'#a73d26',-sign*1.28)
   for(let j=0;j<2;j++){
    box(g,sign*7.6,.54,z+j*2,.38,.88,.32,iron)
    box(g,sign*7.6,1.13,z+j*2,.53,.72,.38,[red,ivory,gold,0x058690][(n+j)%4])
    oval(g,sign*7.6,1.69,z+j*2,.2,.24,.21,0x9b5a37)
   }
  }
 }
 // Landscaped verge and paths framing the forecourt.
 for(let j=0;j<28;j++){
  const z=-5-j*3.2
  if(z<-34&&z>-63)continue
  oval(g,side*10,.55,z,1.6,.68,1.6,0x54813a)
  oval(g,side*11.1,.8,z,1.45,.85,1.7,0x396932)
 }
 box(g,side*18,.06,-44,20,.06,5,0xcda983)
 for(let j=0;j<6;j++)box(g,-4.5+j*1.8,.042,-101,.86,.01,3.1,ivory)
 const sx=-side*5.8
 lettering(g,hindi,name,sx,4.2,-26,5.7,1.88)
 cyl(g,sx,1.7,-26,.1,3.4,iron)
 return bake(g)
}
