const Ride=require('./engine.js')
const assert=require('node:assert/strict')
const run=lane=>{
  const r=new Ride(()=>0)
  r.move(lane)
  for(let i=0;i<3700;i++)r.step(1/60)
  assert.equal(r.t,60)
  assert.equal(r.score,Math.max(0,r.fares*50-r.hits*20))
  return r
}
const win=run(-1),hit=run(0),miss=run(1)
assert.ok(win.fares>hit.hits&&hit.hits>40)
assert.equal(win.hits+hit.fares+miss.hits+miss.fares,0)
assert.ok(win.speed>miss.speed)
win.move(-1);assert.equal(win.lane,0)
console.log('Passed: 60s, clean run, collisions, misses, speed adaptation, lane bounds')
