// "Automatic" in Settings: finds the best picture this machine can keep smooth, and remembers it for next time.
// It looks at four seconds at a time. Too slow, and the picture gets a step smaller. Smooth for a good while, and it tries a step up,
// and if that was a step too far it goes back and doesn't try that one again. If going down makes no difference, the picture isn't what's slow
// (a laptop saving its battery, say), so it puts it back and leaves it alone. Test it with: node tools/pacecheck.mjs
export const STEPS = [{ k: 0.5, plain: true, low: true }, { k: 0.6, plain: true }, { k: 0.72 }, { k: 0.85 }, { k: 1 }, { k: 1.22 }, { k: 1.5 }];
export class Pace {
  constructor(sc, mem) { this.sc = sc; this.mem = mem; const m = mem?.get('pace') || {}; this.at = STEPS[m.at] ? m.at : 4; this.top = STEPS[m.top] ? Math.min(m.top + 1, STEPS.length - 1) : STEPS.length - 1; this.fps = 60; this.clear(); } // one step more than last time: it might just have been a bad night
  clear() { this.dts = []; this.sum = 0; }
  get on() { return this.sc.opts.quality === 'auto'; }
  use() { const s = STEPS[this.at]; this.sc.auto = s.k; this.sc.plain = !!s.plain; if (this.sc.lens) this.sc.lens.low = !!s.low; this.sc.resize(); this.mem?.set('pace', { at: this.at, top: this.top }); this.clear(); this.skip = this.skip == null ? 3 : 0.8; }
  tick(dt) { // dt: seconds since the last picture
    this.fps += (1 / Math.max(dt, 0.001) - this.fps) * 0.05; if (!this.on || this.done || dt > 1.2) return; if (this.skip > 0) { this.skip -= dt; return; }
    this.dts.push(dt); this.sum += dt; if (this.sum < 4) return; const l = this.dts.sort((a, b) => a - b), f = 1 / l[Math.floor(l.length * 0.6)]; this.clear(); this.judge(f);
  }
  judge(f) {
    if (this.trying) { this.trying--; if (f < 56) { this.top = --this.at; this.trying = 0; this.good = 0; return this.use(); } }
    if (f < 50) {
      this.good = 0; if (this.was && f < this.was * 1.07) this.wasted = (this.wasted || 0) + 1; else this.wasted = 0;
      if (this.wasted >= 2 || !this.at) { if (this.wasted >= 2) { [this.at, this.top] = this.home; this.use(); } this.done = true; return; }
      if (!this.was) this.home = [this.at, this.top];
      this.was = f; this.at = Math.max(0, this.at - (f < 30 ? 2 : 1)); this.top = Math.max(this.at, Math.min(this.top, this.at + 1)); return this.use();
    }
    this.was = 0; this.wasted = 0; this.good = f >= 57 ? (this.good || 0) + 1 : 0;
    if (this.good >= 4 && this.at < this.top) { this.good = 0; this.at++; this.trying = 2; this.use(); }
  }
}
