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
  const phase=Math.min(3,Math.floor(ride.t/15))
  const night=phase>=2
  const palettes=[['#ff7849','#ffd36c'],['#fd574c','#ff9d4a'],['#473082','#f27788'],['#1f2551','#6969ae']]

  const sky=c.createLinearGradient(0,60,0,220)
  sky.addColorStop(0,palettes[phase][0]);sky.addColorStop(1,palettes[phase][1])
  box(0,0,420,215,sky)
  dot(301,141,night?30:51,night?'#fff6d7':'#ffed98')
  if(night)for(let i=0;i<43;i++)dot((i*113)%420,68+((i*i*45)%98),i%2+0.4,cream)
  for(let i=0;i<22;i++){
    let x=i*21-6,y=146+Math.sin(i*9)*17
    box(x,y,24,70,night?'#323664':'#c76344')
    if(night)for(let j=0;j<4;j++)box(x+6,y+6+j*10,4,5,gold)
    if(!night&&i%3===0){dot(x+12,y,10,'#c76344');box(x+11,y-17,2,20,'#c76344')}
  }
  for(let i=0;i<30;i++)dot(i*15,205,16+8*Math.cos(i),'#375453')
  if(phase===0){
  box(164,115,92,100,'#8e412b')
  box(171,97,78,26,'#cc693a')
  box(178,92,64,6,'#db814a')
  box(156,119,108,7,'#ffb957')
  box(164,126,82,89,'#ed9243')
  box(158,142,94,5,'#ffbf65')
  label('INDIA',209,113,10,ink)
  box(181,152,48,87,'#923e29',24)
  box(188,158,41,80,'#ffbe61',21)
  } else {
    // Elevated metro, then the approach to the terminal
    for(let x=24;x<420;x+=105)box(x,174,18,44,ink)
    box(0,174,420,10,ink)
    if(phase<3){
      for(let i=-3;i<5;i++){
        let x=(ride.t*70)%112+i*112
        box(x,138,109,36,cream,7)
        box(x,165,109,5,'#2775bd')
        for(let j=0;j<5;j++)box(x+5+j*20,143,17,15,ink,3)
      }
    }else{
      box(68,139,245,35,'#ddfeef')
      label('✈   TERMINAL 3   ↗',190,163,19,ink)
      label('✈',390-((ride.t-45)*21),119,40,cream)
    }
  }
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
let ride=new Ride(),state='intro',last=0,mode='free'
const day=()=>new Date().toISOString().slice(0,10)
function best(key,score=0){
  try {
    const k='auto-rush-v2:'+key
    const record=Math.max(Number(localStorage.getItem(k))||0,score)
    if(score>0)localStorage.setItem(k,record)
    return record
  }catch{return null}
}
function badge(){
  const record=best(day())
  $('#badge').textContent='DAILY • '+day()+(record===null?' UTC':' • BEST ₹'+record)
}
badge()
function draw(){
  street()
  skyline()
  for(const row of [...ride.rows].reverse()){
    if(row.y>615)continue
    for(let lane=0;lane<3;lane++)if(row.coin===lane||row.double||row.bus===lane)traffic(row,lane)
  }
  if(ride.shield){
    dot(86+ride.lane*124,534,56,'#61ffe7')
    dot(86+ride.lane*124,534,52,'#326269')
  }
  vehicle(86+ride.lane*124,534,true)
  box(0,204,420,34,ink)
  box(0,233,7*ride.t,5,gold)
  for(let i=0;i<5;i++)dot(43+i*18,219,5,i<ride.streak%5?gold:'#5b787b')
  label(ride.shield?'SHIELD ON':'STREAK '+ride.streak,210,224,15,ride.shield?'#61ffe7':cream)
  label('T3  →',361,224,16,gold)
  if(ride.until>ride.t){
    box(96,583,228,40,ink,20)
    label(ride.notice,210,611,24,cream)
  }
  $('#time').textContent=Math.ceil(60-ride.t)+'s'
  $('#score').textContent='₹'+ride.score
  $('#place').textContent=state==='intro'?'AUTO RUSH':['INDIA GATE','CP','KAROL BAGH','DHAULA KUAN','T3'][Math.floor(ride.t/15)]
}
function run(){
  if(state!=='pause')ride=mode==='free'?new Ride():Ride.daily(mode)
  state='run';$('section').hidden=true;$('footer').hidden=false
  last=performance.now()
}
function stop(end){
  if(state!=='run')return
  gesture=null
  state=end?'end':'pause'
  $('section').hidden=false;$('footer').hidden=true
  $('h1').textContent=end?'₹'+ride.score:'BREAK'
  $('h1').style.fontSize='19cqw'
  $('h2').textContent=end?(ride.hits===0?'CLEAN RIDE!':'T3 • ARRIVED'):'METERS OFF'
  $('p').textContent=ride.fares+' coins collected · '+ride.hits+' bumps'+(end?' · ₹'+ride.bonuses*100+' combo bonus':'')
  $('#start').textContent=end?'Replay':'Resume'
  $('#daily').textContent='Menu'
  const record=best(mode,end?ride.score:0)
  $('#badge').textContent=(mode==='free'?'FREE RIDE':mode)+' • STREAK '+ride.bestStreak+(record===null?'':' • BEST ₹'+record)
  $('#share').hidden=!end;$('#share').textContent='Share'
  $('#start').focus()
}
$('#share').onclick=async()=>{
  const text='I earned ₹'+ride.score+' in Delhi in 60 Seconds with '+ride.hits+' bumps ('+mode+'). Can you beat me?'+(location.protocol==='https:'?' '+location.origin+location.pathname:'')
  try{await navigator.clipboard.writeText(text);$('#share').textContent='Copied'}
  catch{$('p').textContent=text}
}
function home(){
  state='intro';mode='free';ride=new Ride()
  $('#daily').textContent='Daily run'
  $('#start').textContent='Free ride'
  $('#share').hidden=true
  $('h1').textContent='DELHI';$('h1').style.fontSize=''
  $('h2').textContent='IN 60 SECONDS'
  $('p').innerHTML='Drive the green auto. Collect ₹50 coins.<br>Hit traffic and lose ₹20.<br>5 in a row = ₹100 bonus + shield.'
  badge();draw()
}
$('#daily').onclick=()=>{if(state==='intro'){mode=day();run()}else home()}
let gesture=null
const road=$('canvas')
road.onpointerdown=e=>{
  if(state!=='run'||!e.isPrimary||e.button!==0)return
  road.setPointerCapture(e.pointerId)
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
}
road.onpointercancel=road.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)gesture=null}
road.onpointerup=e=>{
  if(gesture?.id!==e.pointerId)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  gesture=null
  if(state==='run'&&Math.abs(dx)>Math.max(16,Math.abs(dy)))ride.move(Math.sign(dx))
}
$('#start').onclick=run
$('#pause').onclick=()=>stop(false)
$('#left').onclick=()=>state==='run'&&ride.move(-1)
$('#right').onclick=()=>state==='run'&&ride.move(1)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)})
document.addEventListener('keydown',e=>{
  if(state!=='run'||e.repeat)return
  if(['ArrowLeft','ArrowRight','Escape'].includes(e.key))e.preventDefault()
  if(e.key==='Escape')stop(false)
  if(e.key==='ArrowLeft')ride.move(-1)
  if(e.key==='ArrowRight')ride.move(1)
})
function tick(now){
  if(state==='run'){
    let dt=(now-last)/1000;last=now
    if(dt>.75){stop(false);requestAnimationFrame(tick);return}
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
