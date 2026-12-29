// World space uses the same forward distances as Ride.step. The scoring line projects to y=534.
function project(distance){
  const depth=(distance-105)/429
  const scale=1/(1+2.25*(1-depth))
  return {scale,y:110+424*scale}
}
function street(){
 const night=ride.t>=30
 const pavement=c.createLinearGradient(0,238,0,640)
 pavement.addColorStop(0,night?'#464569':'#afa195')
 pavement.addColorStop(1,night?'#181f34':'#353942')
 box(0,230,420,480,night?'#172638':'#67744d')
 function strip(a,b,start,end,color){
   const f=project(start),g=project(end)
   c.beginPath()
   c.moveTo(210+a*f.scale,f.y);c.lineTo(210+b*f.scale,f.y)
   c.lineTo(210+b*g.scale,g.y);c.lineTo(210+a*g.scale,g.y)
   c.closePath();c.fillStyle=color;c.fill()
 }
 strip(-186,186,90,625,pavement)
 for(const i of [-1,1]){
   strip(i*180,i*184,90,625,cream)
   for(let j=0;j<3;j++)strip(i*(100+j*22),i*(110+j*22),90,625,'#14121912')
 }
 for(let y=ride.scroll%72-72;y<610;y+=72){
   for(const i of [-1,1]){
     strip(i*60,i*64,y,y+34,'#fff6dcbb')
     strip(i*187,i*208,y,y+36,'#131d26')
     strip(i*187,i*208,y+36,y+72,'#f9cf5d')
     const p=project(y)
     c.save();c.translate(210+i*230*p.scale,p.y);c.scale(p.scale,p.scale)
     box(-5,-135,9,135,ink)
     box(i===1?-48:-5,-135,53,6,ink)
     box(-40*i-11,-130,22,6,cream)
     if(night){
       dot(-40*i,-128,21,'#ffe09e24');dot(-40*i,-128,12,'#ffe09e42')
     }
     c.restore()
   }
 }
 const names=[['कनॉट प्लेस','Connaught Pl.'],['करोल बाग','Karol Bagh'],['धौला कुआँ','Dhaula Kuan'],['हवाई अड्डा','Airport T3']]
 const [hi,en]=names[Math.min(3,Math.floor(ride.t/15))]
 box(7,256,108,48,'#f2f7df',5);box(9,258,104,44,'#12664f',4)
 label(hi,61,276,14,'white');label(en+' ↑',61,294,12,'white')
 if(ride.t>=30&&ride.t<45){
   c.strokeStyle='#d6efff66';c.lineWidth=1
   c.beginPath()
   for(let i=0;i<110;i++){
     const x=(i*73+ride.t*53)%446,y=(i*131+ride.t*490)%650
     c.moveTo(x,y);c.lineTo(x-3,y+11)
   }
   c.stroke()
 }
}
function traffic(row,lane){
 const {scale,y}=project(row.y)
 const x=210+(lane-1)*124*scale
 c.save();c.translate(x,y);c.scale(scale,scale)
 if(lane===row.coin){
   dot(0,3,24,'#b7641e');dot(0,0,23,gold);dot(0,0,18,'#de8c18');dot(0,0,15,gold)
   label('₹',0,9,25,'#754012')
 }else{
   const bus=lane===row.bus
   c.fillStyle='#14122366';c.beginPath();c.ellipse(0,34,49,14,0,0,7);c.fill()
   if(bus){
     box(-44,-80,88,115,ink,9);box(-41,-77,82,109,row.coin===0?'#168863':'#bf432e',7)
     box(-37,-71,74,19,'#0b1d20');label(['T3 EXPRESS','DTC  729','DTC  534'][row.coin],0,-57,10,gold)
     box(-37,-47,74,37,'#283847');box(-35,-45,68,12,'#496578')
     for(let j=-24;j<32;j+=16)dot(j,-20,6,ink)
     box(-40,-5,80,4,cream);label('D T C',0,13,12,cream)
   }else{
     box(-37,-27,74,60,'#d5e3e8',10);box(-30,-43,60,26,'#edf2f4',8)
     box(-26,-39,52,20,'#344b5e',6);box(-33,2,66,5,gold)
   }
   for(const i of [-1,1]){
     box(i*28-6,17,12,8,'#ff563b',3)
     if(ride.t>=30){dot(i*28,21,14,'#ff533a33');box(i*28-5,33,10,58,'#ff73532a',5)}
   }
   box(-14,19,28,9,gold);label('DL 01',0,26,7,ink)
 }
 c.restore()
}
if(typeof module!=='undefined')module.exports=project
