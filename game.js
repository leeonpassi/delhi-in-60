const $ = s=>document.querySelector(s)
const c=$('canvas').getContext('2d')
c.scale(2,2)
const ink='#162d33', gold='#ffcb36', cream='#fff3cc'
function box(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function label(txt,x,y,size,color){
  c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Arial';c.fillText(txt,x,y)
}
function skyline(){
  const sky=c.createLinearGradient(0,60,0,220)
  sky.addColorStop(0,'#ff7849');sky.addColorStop(1,'#ffd36c')
  box(0,0,420,215,sky)
  dot(301,141,51,'#ffed98')
  for(let i=0;i<22;i++){
    let x=i*21-6,y=146+Math.sin(i*9)*17
    box(x,y,24,70,'#c76344')
    if(i%3===0){dot(x+12,y,10,'#c76344');box(x+11,y-17,2,20,'#c76344')}
  }
  for(let i=0;i<30;i++)dot(i*15,205,16+8*Math.cos(i),'#375453')
  box(164,115,92,100,'#8e412b')
  box(171,97,78,26,'#cc693a')
  box(178,92,64,6,'#db814a')
  box(156,119,108,7,'#ffb957')
  box(164,126,82,89,'#ed9243')
  box(158,142,94,5,'#ffbf65')
  label('INDIA',209,113,10,ink)
  box(181,152,48,87,'#923e29',24)
  box(188,158,41,80,'#ffbe61',21)
  for(let x of [43,359]){
    box(x,108,5,106,ink)
    box(x-10,102,25,6,ink,3)
    for(let k=0;k<3;k++)box(x+8*k-8,109,5,6,cream)
  }
}
function vehicle(x,y,auto){
  c.save();c.translate(x,y)
  dot(0,20,36,'#13243277')
  for(let a of [-35,23])box(a,19,12,27,ink,4)
  box(-37,-44,74,82,ink,13)
  box(-34,-41,68,76,auto?'#138462':'#e84c31',10)
  if(auto)box(-34,-41,68,50,gold,10)
  box(-29,-33,58,32,ink,6)
  box(-26,-30,52,20,'#43889b',4)
  box(-20,-28,12,15,'#7bc6c4',3)
  if(!auto)box(-2,-33,4,33,ink)
  label(auto?'AUTO':'DTC',0,19,14,cream)
  for(let a of [-29,18])box(a,22,11,7,auto?'#ff6445':cream,3)
  box(-14,26,28,6,gold)
  c.restore()
}
let ride=new Ride(),state='intro',last=0
function draw(){
  box(0,0,420,710,'#31434b')
  for(let y=ride.scroll%56-56;y<650;y+=56){
    for(let x of [0,395]){
      box(x,y,25,29,cream);box(x,y+28,25,29,'#ed7148')
    }
    for(let x of [146,269])box(x,y,5,29,'#ffeec59a')
  }
  for(let row of ride.rows){
    for(let i=0;i<3;i++){
      let x=86+i*124,y=row.y
      if(i===row.coin){
        dot(x,y+3,24,'#b7641e');dot(x,y,23,gold);dot(x,y,18,'#de8c18');dot(x,y,15,gold)
        label('₹',x,y+9,25,'#754012')
      }else if(row.double||row.bus===i)vehicle(x,y,false)
    }
  }
  vehicle(86+ride.lane*124,534,true)
  skyline()
  if(ride.until>ride.t)label(ride.notice,210,613,24,cream)
  $('#time').textContent=Math.ceil(60-ride.t)+'s'
  $('#score').textContent='₹'+ride.score
  $('#place').textContent=state==='intro'?'AUTO RUSH':['INDIA GATE','CP','KAROL BAGH','DHAULA KUAN','T3'][Math.floor(ride.t/15)]
}
function run(){
  if(state!=='pause')ride=new Ride()
  state='run';$('section').hidden=true;$('footer').hidden=false
  last=performance.now()
}
function stop(end){
  if(state!=='run')return
  state=end?'end':'pause'
  $('section').hidden=false;$('footer').hidden=true
  $('h1').textContent=end?'₹'+ride.score:'BREAK'
  $('h1').style.fontSize='19cqw'
  $('h2').textContent=end?(ride.hits===0?'CLEAN RIDE!':'T3 • ARRIVED'):'METERS OFF'
  $('p').textContent=ride.fares+' coins collected · '+ride.hits+' bumps'
  $('#start').textContent=end?'Replay':'Resume'
  $('#share').hidden=!end;$('#share').textContent='Share'
  $('#start').focus()
}
$('#share').onclick=async()=>{
  const text='I earned ₹'+ride.score+' in Delhi in 60 Seconds with '+ride.hits+' bumps. Can you beat me?'
  try{await navigator.clipboard.writeText(text);$('#share').textContent='Copied'}
  catch{$('p').textContent=text}
}
$('#start').onclick=run
$('#pause').onclick=()=>stop(false)
$('#left').onclick=()=>ride.move(-1)
$('#right').onclick=()=>ride.move(1)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)})
document.addEventListener('keydown',e=>{
  if(state!=='run'||e.repeat)return
  if(e.key==='Escape')stop(false)
  if(e.key==='ArrowLeft')ride.move(-1)
  if(e.key==='ArrowRight')ride.move(1)
})
function tick(now){
  if(state==='run'){
    let dt=(now-last)/1000;last=now
    while(dt>0&&ride.t<60){
      const slice=Math.min(dt,1/60)
      ride.step(slice);dt-=slice
    }
    draw()
    if(ride.t>=60)stop(true)
  }
  requestAnimationFrame(tick)
}
draw();requestAnimationFrame(tick)
