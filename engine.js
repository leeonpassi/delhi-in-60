class Ride {
  constructor(random = Math.random) {
    this.rand = random
    this.t = 0
    this.next = 0
    this.lane = 1
    this.fares = this.hits = this.streak = this.scroll = 0
    this.rows = []
    this.notice = ''
    this.until = 0
  }
  get score() { return Math.max(0, this.fares*50 - this.hits*20) }
  get speed() { return 215 + 1.35*this.t + Math.min(6,this.streak)*13 }
  move(d) { this.lane = Math.max(0,Math.min(2,this.lane+d)) }
  step(dt) {
    if (this.t >= 60) return
    dt = Math.min(dt,60-this.t)
    this.t += dt
    const distance = dt*this.speed
    this.scroll += distance
    this.next -= distance
    if (this.next <= 0) {
      const coin = Math.floor(this.rand()*3)
      const bus = (coin+1+Math.floor(this.rand()*2))%3
      this.rows.push({coin,bus,y:105, double:this.streak>=4 && this.rand()<0.45})
      this.next += 252
    }
    for (const row of this.rows) {
      row.y += distance
      if (row.y < 534 || row.done) continue
      row.done = true
      const paid = this.lane === row.coin
      if (paid) {this.streak++; this.fares++}
      else {
        this.streak = 0
        if (!row.double && row.bus !== this.lane) continue
        this.hits++
      }
      this.notice = paid ? '+₹50' : 'BUMP! −₹20'
      this.until = this.t + .58
    }
    this.rows = this.rows.filter(r=>r.y<750)
  }
}
if (typeof module !== 'undefined') module.exports = Ride
