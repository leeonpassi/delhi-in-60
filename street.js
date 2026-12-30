'use strict'
function street(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.15,225)
 scene.background=new T.Color();scene.fog=new T.Fog(0xbacbd4,15,130)
 const sun=new T.DirectionalLight(0xffdfab,2.1),sky=new T.HemisphereLight(0xfff8eb,0xb7b2be,1.7)
 sun.position.set(-40,54,35);scene.add(sun,sky)
 const blocks=places.map((_,i)=>district(i)),player=vehicle('auto')
 scene.add(...blocks,player)
 const props=[...new Set(months.map(m=>m[4]).concat('auto'))]
 const traffic=[0,1].map(()=>Object.fromEntries(props.map(k=>{
   const m=obstacle(k);scene.add(m);return [k,m]
 })))
 const rainGeometry=new T.BufferGeometry(),drops=new Float32Array(600*6)
 for(let i=0;i<drops.length;i+=6){
  drops[i]=Math.random()*36-18;drops[i+1]=Math.random()*23;drops[i+2]=Math.random()*38-28
  drops[i+3]=drops[i]+.09;drops[i+4]=drops[i+1]-.75;drops[i+5]=drops[i+2]
 }
 rainGeometry.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0xcde9ff,transparent:true,opacity:.58}))
 scene.add(rain)
 const haze=new T.Points(rainGeometry,new T.PointsMaterial({color:0xffdf97,size:.08,opacity:.6,transparent:true}))
 scene.add(haze)
 const wet=new T.Mesh(new T.PlaneGeometry(11.5,160),new T.MeshBasicMaterial({color:0x749ac6,opacity:.22,transparent:true}))
 wet.rotation.x=-PI/2;wet.position.set(0,.065,-40);scene.add(wet)
 function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.fov=camera.aspect<.8?78:57;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2400000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
 }
 resize();window.addEventListener('resize',resize)
 const lawn=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshStandardMaterial({color:0x789b57}))
 lawn.rotation.x=-PI/2;lawn.position.y=-.06;scene.add(lawn)
 const train=new T.Group()
 for(let i=-2;i<=2;i++){
   box(train,0,0,i*8,3,2.7,7.9,ivory)
   box(train,0,0,i*8,3.06,1.4,7.6,glass)
   box(train,0,-.82,i*8,3.1,.23,8,0x366fba)
   for(let j=-3;j<=3;j+=2)box(train,0,0,i*8+j,3.1,1.47,.15,ivory)
 }
 bake(train);scene.add(train)
 let lastMonth=-1
 return function render(d,heading,intro,dt,vista=false){
  const index=d.stop,month=intro?2:d.month,m=months[month],local=d.local
  for(let i=0;i<12;i++){
   const n=(i-index+13)%12-1
   blocks[i].visible=vista?n===0:n>=-1&&n<=2
   for(const child of blocks[i].children)child.visible=!vista||child===blocks[i].landmark
   blocks[i].position.z=local-n*lengthM
  }
  player.visible=!vista
  train.visible=!vista&&(index===10||index===2)
  train.position.set(8,10.34,local-92+local*.45)
  const mix=lastMonth===-1||intro?1:1-Math.exp(-dt*4)
  lastMonth=month
  scene.background.lerp(new T.Color(m[6]),mix)
  scene.fog.color.copy(scene.background)
  scene.fog.far+=(m[5]-scene.fog.far)*mix
  sun.color.lerp(new T.Color(m[7]),mix)
  wet.visible=rain.visible=month>=6&&month<=8
  haze.visible=month===5||month===10
  if(rain.visible||haze.visible){
   for(let i=0;i<drops.length;i+=6){
    drops[i+1]=(drops[i+1]+23-dt*(rain.visible?18:1.2))%23
    drops[i+4]=drops[i+1]-.75
   }
   rainGeometry.attributes.position.needsUpdate=true
  }
  // Distinct seasonal light: humid overcast, dry amber afternoons and low winter light.
  sun.intensity+=((rain.visible?1.02:month===10?1.35:2.25)-sun.intensity)*mix
  sky.intensity+=((month===9?1.08:1.68)-sky.intensity)*mix
  player.position.x=d.x;player.rotation.y=-d.velocity*.016
  player.rotation.z=-d.velocity*.006
  for(let i=0;i<2;i++){
   const row=d.road[i]
   for(const [k,model] of Object.entries(traffic[i])){
    model.visible=!vista&&k===row.kind&&!row.done
    if(model.visible)model.position.set(row.x,0,local-row.z)
   }
  }
  scene.fog.near=15
  rain.position.set(0,0,0);haze.position.set(0,0,0)
  const narrow=camera.aspect<.8
  if(vista){
   const landmark=blocks[index].landmark
   const center=landmark.getWorldPosition(new T.Vector3())
   const height=[22,20,9,25,20,20,19,19,35,18,12,24][index]
   const width=[19,36,41,36,45,36,36,34,11,36,45,45][index]
   const angle=landmark.rotation.y+Math.max(-.95,Math.min(.95,heading))
   const radius=Math.max(height*1.7,width/camera.aspect*1.23)/(2*Math.tan(camera.fov*PI/360))+6
   scene.fog.near=radius*.65
   scene.fog.far=radius+m[5]*.58
   rain.position.set(center.x+Math.sin(angle)*radius,6,center.z+Math.cos(angle)*radius)
   haze.position.copy(rain.position)
   wet.visible=false
   camera.position.set(center.x+Math.sin(angle)*radius,height*.56+1,center.z+Math.cos(angle)*radius)
   camera.lookAt(center.x,height*.52,center.z)
  }else if(intro){
   camera.position.set(narrow?2:4.7,narrow?3.8:2.65,narrow?6:5.8)
   camera.lookAt(narrow?-2.1:-7.7,narrow?3.3:3.55,-14)
  }else{
   const dist=narrow?6.2:7.7
   camera.position.set(d.x*.8+Math.sin(heading)*dist,narrow?3.95:3.65,Math.cos(heading)*dist)
   camera.lookAt(d.x*.8-Math.sin(heading)*7,1.52,-Math.cos(heading)*7)
  }
  renderer.render(scene,camera)
 }
}
