'use strict'
const places=[
 ['Kartavya Path','India Gate','इंडिया गेट','gate'],
 ['Raisina Hill','Rashtrapati Bhavan','राष्ट्रपति भवन','palace'],
 ['Connaught Place','Inner Circle','कनॉट प्लेस','colonnade'],
 ['Chandni Chowk','Jama Masjid','जामा मस्जिद','mosque'],
 ['Old Delhi','Red Fort','लाल क़िला','fort'],
 ['East Delhi','Akshardham','अक्षरधाम','temple'],
 ['Nizamuddin','Humayun’s Tomb','हुमायूँ का मक़बरा','tomb'],
 ['Kalkaji','Lotus Temple','कमल मंदिर','lotus'],
 ['Mehrauli','Qutub Minar','क़ुतुब मीनार','tower'],
 ['Jor Bagh','Safdarjung’s Tomb','सफ़दरजंग का मक़बरा','garden'],
 ['Rajouri Garden','West Delhi Metro','राजौरी गार्डन','metro'],
 ['Palam','IGI Airport · T3','हवाई अड्डा','airport']
]
// Month, season, conditions, civic challenge, street obstacle, fog range, sky, sunlight
const months=[
 ['January','Winter','Fog & smog','Low visibility','bus',76,0xc2c8c5,0xffe7c0],
 ['February','Spring','Soft sunshine','Road repairs','works',155,0x92c9e6,0xffedd5],
 ['March','Spring','Clear skies','Market congestion','taxi',180,0x7bc4ed,0xfff0cb],
 ['April','Summer','Dry heat','Construction dust','works',125,0xf2cd9b,0xffdfa0],
 ['May','Summer','Heatwave','Water supply queues','tanker',98,0xecc18b,0xffc067],
 ['June','Summer','Dust storm','Windblown debris','debris',65,0xc9a47a,0xffb871],
 ['July','Monsoon','Heavy rain','Waterlogging','water',85,0x7c98a9,0xc3d6ef],
 ['August','Monsoon','Downpour','Flooded underpass approach','water',72,0x708697,0xb9d2df],
 ['September','Monsoon','Passing showers','Potholes after rain','hole',120,0x97b9ce,0xe1edff],
 ['October','Autumn','Evening haze','Roadside waste','debris',105,0xf1b386,0xffab65],
 ['November','Post-monsoon','Dense smog','Air pollution & traffic','bus',54,0xaca698,0xe6bf86],
 ['December','Winter','Cold haze','Airport queues','taxi',69,0xb5bdcb,0xffd4a8]
]
const lengthM=110
class Drive{
 constructor(mode='tour',stop=0,month=0,seed=42){
  this.mode=mode;this.distance=stop*lengthM;this.month=month;this.seed=seed>>>0
  this.t=0;this.x=0;this.target=0;this.velocity=0;this.speed=mode==='tour'?22:0
  this.hits=0;this.clear=0;this.streak=0;this.score=0;this.flash=0;this.notice=''
  this.resetRoad()
 }
 get section(){return Math.floor(this.distance/lengthM)}
 get stop(){return this.section%12}
 get local(){return this.distance%lengthM}
 get done(){return this.mode==='tour'&&this.t>=60}
 resetRoad(){
  this.road=[0,1].map(i=>{
   const r=Math.imul(this.seed+this.section*977+i*317,2654435761)>>>0
   return {x:((r%3)-1)*3.55,z:i?88:47,kind:i?(this.stop%2?'auto':'taxi'):months[this.month][4],done:false}
  })
 }
 steer(dir){this.target=Math.min(1,Math.max(-1,this.target+dir))}
 jump(stop,month){
  this.distance=stop*lengthM;this.month=month;this.x=this.target=this.velocity=this.speed=0
  this.resetRoad()
 }
 step(dt,throttle=0){
  if(this.done)return
  const prior=this.section
  if(this.mode==='tour'){
   this.t=Math.min(60,this.t+dt)
   this.distance=Math.min(1319.9999,this.t*22)
  }else{
   this.t+=dt
   this.speed=Math.max(0,Math.min(25,this.speed+dt*(throttle>0?8:throttle<0?-16:-1.6)))
   this.distance+=this.speed*dt
  }
  if(this.section!==prior){
   this.month=(this.month+1)%12;this.resetRoad()
  }
  const wet=this.month>=6&&this.month<=8
  const k=wet?7:10
  this.velocity+=((this.target*3.55-this.x)*k*k-2*k*this.velocity)*dt
  this.x+=this.velocity*dt
  this.flash=Math.max(0,this.flash-dt)
  for(const hazard of this.road){
   if(!hazard.done&&this.local>=hazard.z-2){
    hazard.done=true
    const hit=Math.abs(this.x-hazard.x)<1.85
    if(hit){this.hits++;this.streak=0;this.flash=.45;this.notice='Impact · −20';this.score=Math.max(0,this.score-20);if(this.mode==='explore')this.speed*=.4}
    else{this.clear++;this.streak++;this.score+=50;this.notice='Clear · +50'}
    this.until=this.t+.85
   }
  }
 }
}
if(typeof module!=='undefined')module.exports={Drive,months,places,lengthM}
const civicNotes=[
 'Winter fog and pollution can overlap. Watch the lane warning as buses emerge from the haze.',
 'Street repairs narrow the carriageway. Leave the barricaded lane before the cones.',
 'Market pickups take space at the kerb. A taxi is waiting in the travel lane.',
 'Dust from roadworks hangs above the street. Look for reflective barriers.',
 'A tanker is supplying water during a heatwave. Leave the delivery lane clear.',
 'A dust storm has blown loose material across the road. Visibility drops this month.',
 'Rain has pooled around a blocked drain. Steering responds more slowly on wet roads.',
 'Standing water covers a lane. Use the cone markers to judge its width.',
 'Rain has left a pothole behind. The dark patch between the cones marks the damaged lane.',
 'Uncollected roadside waste spills into the carriageway. Give the pile space.',
 'Smog cuts the sightline. Watch for the stopped bus and use the distance indicator.',
 'Terminal drop-offs are queuing in winter haze. Pass the stopped taxi in another lane.'
]
