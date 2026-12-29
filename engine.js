class Ride {
  static daily(day) {
    let seed=Number(day.replaceAll('-', ''))>>>0
    return new Ride(()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    })
  }
  constructor(random = Math.random) {
    this.bestStreak = this.bonuses = 0
    this.shield = false
    this.rand = random
    this.t = 0
    this.next = 0
    this.lane = 1
    this.fares = this.hits = this.streak = this.scroll = 0
    this.rows = []
    this.notice = ''
    this.until = 0
  }
  get score() { return Math.max(0, this.fares*50 + this.bonuses*100 - this.hits*20) }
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
      this.rows.push({coin,bus,y:105, double:this.rand()<0.45 && this.streak>=4})
      this.next += 252
    }
    for (const row of this.rows) {
      row.y += distance
      if (row.y < 534 || row.done) continue
      row.done = true
      const paid = this.lane === row.coin
      if (paid) {
        this.streak++; this.fares++
        this.bestStreak=Math.max(this.streak,this.bestStreak)
        this.notice='+₹50'
        if(this.streak%5===0){
          this.bonuses++; this.shield=true
          this.notice='COMBO! +₹150'
        }
      }
      else {
        this.streak = 0
        if (!row.double && row.bus !== this.lane) continue
        if(this.shield){this.shield=false;this.notice='SAVED!'}
        else {this.hits++;this.notice='BUMP! −₹20'}
      }

      this.until = this.t + .58
    }
    this.rows = this.rows.filter(r=>r.y<750)
  }
}
if (typeof module !== 'undefined') module.exports = Ride
