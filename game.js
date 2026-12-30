'use strict'
const $=id=>document.getElementById(id)
let render
try{render=street($('world'))}catch(e){$('error').hidden=false;throw e}
const names={auto:'Slow auto',taxi:'Taxi queue',works:'Lane closed',tanker:'Water tanker',debris:'Debris',bus:'Bus stopped',water:'Standing water',hole:'Pothole'}
const day=new Date().toISOString().slice(0,10)
let d=new Drive(),state='intro',heading=0,tracking=false,pointer=null,throttle=0,last=performance.now(),daily=false
places.forEach(([a,b],i)=>$('area').add(new Option(a+' · '+b,i)))
months.forEach(([a],i)=>$('month').add(new Option(a,i)))
function update(){
 const [area,name]=places[d.stop],[month,season,weather,issue]=months[d.month]
 $('district').textContent=String(d.stop+1).padStart(2,'0')+' / 12  ·  '+area
 $('place').textContent=name
 $('weather').textContent=month+' · '+season+' · '+weather
 $('clock').textContent=d.mode==='tour'?Math.ceil(60-d.t)+'s':Math.round(d.speed*3.6)+' km/h'
 $('points').textContent=' · '+d.score+' pts'
 $('civic').textContent=issue
 const hazard=d.road.find(h=>!h.done)
 $('action').textContent=hazard?names[hazard.kind]+' · '+['Left','Centre','Right'][Math.sign(hazard.x)+1]+' · '+Math.ceil(hazard.z-d.local)+' m':'Clear road ahead'
 $('progress').style.width=(d.distance%1320)/13.2+'%'
 $('impact').style.opacity=d.flash*1.6
 $('toast').textContent=d.until>d.t?d.notice:''
}
function play(){
 state='drive';last=performance.now();throttle=0;tracking=false;heading=0
 document.body.classList.add('playing')
 $('panel').hidden=$('caption').hidden=true;$('hud').hidden=$('pause').hidden=false
 $('pedals').hidden=d.mode==='tour';$('look').hidden=false
 $('note').hidden=true;$('drive').classList.remove('vista');$('issue').hidden=false
 $('look').textContent='Landmark view'
 update()
}
function start(mode,isDaily=false){
 daily=isDaily
 d=new Drive(mode,mode==='tour'?0:+$('area').value,mode==='tour'?0:+$('month').value,isDaily?Number(day.replaceAll('-','')):Math.random()*2**32)
 play()
}
function pause(){
 if(state!=='drive')return
 state=d.done?'end':'pause';throttle=0;pointer=null
 $('pause').hidden=$('hud').hidden=$('daily').hidden=true
 $('impact').style.opacity=0
 $('panel').hidden=$('home').hidden=false
 $('share').hidden=!d.done;$('share').textContent='Copy score'
 $('options').hidden=d.mode==='tour'||d.done
 $('area').value=d.stop;$('month').value=d.month
 $('explore').hidden=d.mode==='tour'||d.done
 $('explore').textContent='Jump to stop'
 $('kicker').textContent=(daily?'Daily · '+day:'Delhi in 60')+' / '+places[d.stop][0]
 $('title').textContent=d.done?d.score+' pts':'Paused'
 $('start').textContent=d.done?'Drive again':'Resume'
 $('desc').textContent=d.clear+' clear passes · '+d.hits+' impacts · '+months[d.month][0]
 $('help').textContent=d.done?'A year in Delhi. Conditions are illustrative, not live weather or air quality.':d.mode==='tour'?'Steer away from stopped vehicles, debris and standing water.':'Choose an area and month, then jump to that stop. Resume keeps your current location.'
 if(d.done)try{
  const key='delhi3d-'+(daily?day:'tour')
  const best=Math.max(d.score,+localStorage.getItem(key)||0)
  localStorage.setItem(key,best);$('desc').textContent+=' · Best '+best
 }catch{}
 document.body.classList.remove('playing')
 $('start').focus()
}
$('start').onclick=()=>{
 if(state==='pause')return play()
 if(state==='end'){d=new Drive('tour',0,0,d.seed);return play()}
 start('tour')
}
$('daily').onclick=()=>start('tour',true)
$('explore').onclick=()=>start('explore')
$('pause').onclick=pause
$('home').onclick=()=>location.reload()
$('share').onclick=async()=>{
 const summary='Delhi in 60 · '+d.score+'/1200 points · '+d.clear+' clear passes. '+(location.protocol==='https:'?location.href:'')
 try{await navigator.clipboard.writeText(summary);$('share').textContent='Copied'}catch{$('help').textContent=summary}
}
function select(){
 if(state==='intro'){
  d.jump(+$('area').value,+$('month').value)
  $('explore').textContent='Explore here'
  $('caption').textContent=places[d.stop][1]+' · '+months[d.month][0]
 }
}
$('area').onchange=$('month').onchange=select
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('expand').textContent='Windowed'}
}
if(!document.fullscreenEnabled)$('expand').hidden=true
function look(){
 tracking=!tracking;heading=0;throttle=0;pointer=null
 $('look').textContent=tracking?'Resume drive':'Landmark view'
 $('drive').classList.toggle('vista',tracking)
 $('issue').hidden=tracking
 $('toast').textContent=''
 $('note').hidden=!tracking
 $('note').textContent='Paused · Drag to orbit · '+months[d.month][3]+' · '+civicNotes[d.month]
 $('impact').style.opacity=0
}
$('look').onclick=look
$('left').onclick=()=>d.steer(-1);$('right').onclick=()=>d.steer(1)
for(const [id,value] of [['gas',1],['brake',-1]]){
 $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);throttle=value}
 $(id).onlostpointercapture=$(id).onpointerup=$(id).onpointercancel=()=>{throttle=0}
}
$('world').onpointerdown=e=>{
 if(state!=='drive'||!e.isPrimary)return
 $('world').setPointerCapture(e.pointerId)
 pointer={x:e.clientX,y:e.clientY,id:e.pointerId,at:performance.now()}
}
$('world').onpointermove=e=>{
 if(pointer?.id===e.pointerId&&performance.now()-pointer.at>135)heading=(e.clientX-pointer.x)*.009
}
$('world').onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 const dx=e.clientX-pointer.x
 if(!tracking&&Math.abs(dx)>Math.max(16,Math.abs(e.clientY-pointer.y))&&performance.now()-pointer.at<340)d.steer(Math.sign(dx))
 pointer=null;heading=0
}
$('world').onpointercancel=()=>{pointer=null;heading=0}
document.addEventListener('keydown',e=>{
 if(state!=='drive')return
 const key=e.key.toLowerCase()
 if(key.startsWith('arrow'))e.preventDefault()
 if(e.repeat)return
 if(key==='escape'||key==='p')return pause()
 if(key==='l')return look()
 if(tracking)return
 if(key==='arrowleft'||key==='a')d.steer(-1)
 if(key==='arrowright'||key==='d')d.steer(1)
 if(key==='w'||key==='arrowup')throttle=1
 if(key==='s'||key==='arrowdown')throttle=-1
})
document.addEventListener('keyup',e=>{if(['w','s','arrowup','arrowdown'].includes(e.key.toLowerCase()))throttle=0})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
let dirty=true
window.addEventListener('resize',()=>dirty=true)
function frame(now){
 const dt=Math.max(0,(now-last)/1000);last=now
 if(state==='drive'){
  if(tracking)render(d,heading,false,dt,true)
  else if(dt>1.5)pause()
  else{
   for(let left=dt;left>0;left-=1/60)d.step(Math.min(left,1/60),throttle)
   update()
   render(d,heading,false,dt)
   if(d.done)pause()
  }
 }else if(dirty){
  render(d,heading,state==='intro'&&d.stop===0&&d.month===0,1)
  dirty=false
 }
 requestAnimationFrame(frame)
}
$('area').addEventListener('change',()=>dirty=true)
$('month').addEventListener('change',()=>dirty=true)
requestAnimationFrame(frame)
