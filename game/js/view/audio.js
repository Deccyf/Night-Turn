// Every sound is made here in code. Nothing recorded, so nothing to license.
// ---------- the piano ----------
// Written for this game, and played by the code below: [seconds, [note, when, how hard], ...]. 60 is middle C.
const TUNES = {
  title: [[6.4, [45, 0, .8], [64, 1.6, .7], [72, 3.2, .6]], [6.4, [45, 0, .6], [65, 1.6, .7], [72, 3.2, .6]], [6.4, [41, 0, .8], [64, 1.6, .7], [71, 3.2, .6]], [7.6, [40, 0, .8], [64, 1.6, .6], [68, 3.2, .7]], [6.4, [38, 0, .8], [62, 1.6, .7], [69, 3.2, .6]], [6.4, [45, 0, .7], [60, 1.6, .6], [69, 3.2, .6]], [6.4, [40, 0, .8], [62, 1.6, .6], [68, 3.2, .6]], [9.5, [45, 0, .8], [57, .9, .4], [64, 1.8, .4]]],
  sorrow: [[4.8, [45, 0, .8], [52, 1.2, .5], [57, 2.4, .5], [72, 0, .9], [71, 2.4, .7], [69, 3.6, .7]], [4.8, [41, 0, .8], [48, 1.2, .5], [57, 2.4, .5], [69, 0, .8], [72, 2.4, .8]], [4.8, [48, 0, .8], [55, 1.2, .5], [64, 2.4, .4], [76, 0, .9], [74, 2.4, .7], [72, 3.6, .7]], [5.2, [40, 0, .8], [47, 1.2, .5], [56, 2.4, .5], [71, 0, .8]], [4.8, [45, 0, .8], [52, 1.2, .5], [60, 2.4, .4], [76, 0, .9], [72, 2.4, .7]], [4.8, [50, 0, .8], [57, 1.2, .5], [65, 2.4, .4], [74, 0, .8], [77, 2.4, .9], [76, 3.6, .7]], [4.8, [40, 0, .8], [47, 1.2, .5], [56, 2.4, .5], [74, 0, .8], [71, 2.4, .7]], [7.6, [45, 0, .8], [52, 1.2, .5], [60, 2.4, .4], [69, 0, .8]]],
  dawn: [[5.6, [48, 0, .7], [55, 1.4, .5], [64, 2.8, .5], [67, 3.7, .7]], [5.6, [45, 0, .7], [52, 1.4, .5], [60, 2.8, .5], [76, 3.7, .6]], [5.6, [41, 0, .7], [48, 1.4, .5], [57, 2.8, .5], [72, 3.7, .7]], [6.2, [43, 0, .7], [50, 1.4, .5], [60, 2.8, .5], [59, 4.2, .5]], [5.6, [48, 0, .7], [55, 1.4, .5], [64, 2.8, .5], [74, 3.7, .6]], [5.6, [40, 0, .7], [47, 1.4, .5], [55, 2.8, .5], [71, 3.7, .6]], [5.6, [41, 0, .7], [48, 1.4, .5], [57, 2.8, .4], [69, 2.8, .6], [67, 4.2, .6]], [12, [48, 0, .7], [55, 1.4, .4], [64, 2.8, .4]]],
};
export class Sound {
  constructor(set) { this.set = set; this.on = false; }
  start() {
    if (this.on) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.c = new A(); } catch { return; } this.on = true; const c = this.c;
    // Two desks: bg is what's always there (rain, hum), and out is everything that happens. Measured with tools/hear.mjs, so that a footstep can be heard over the rain.
    this.main = c.createGain(); this.main.gain.value = (this.set.volume ?? 70) / 100; const cp = c.createDynamicsCompressor(); cp.threshold.value = -15; cp.ratio.value = 7; cp.knee.value = 12; cp.attack.value = 0.003; cp.release.value = 0.22; this.main.connect(cp); cp.connect(c.destination);
    this.out = c.createGain(); this.out.gain.value = 2.3; this.out.connect(this.main); this.bg = c.createGain(); this.bg.gain.value = 0.55; this.bg.connect(this.main);
    const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    this.rain = this.roof(900, 0.35); this.rain2 = this.roof(4600, 0.5); this.stat = this.loop('bandpass', 2400, 0.0);
    this.hum = c.createGain(); this.hum.gain.value = 0; this.hum.connect(this.bg); for (const [f, v] of [[50, 0.5], [100, 0.3], [150, 0.12], [201, 0.05]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(this.hum); o.start(); }
    this.low = c.createGain(); this.low.gain.value = 0; this.low.connect(this.bg); for (const f of [36, 37.3, 54.2]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 230; o.connect(lp); lp.connect(this.low); /* enough of it's high enough for a phone or a laptop to play */ o.start(); }
    this.scene(this.want || 'calm');
  }
  hall() { // a big, empty room for it to be in
    if (this.hl) return this.hl; const c = this.c, n = Math.floor(c.sampleRate * 3.4), b = c.createBuffer(2, n, c.sampleRate); for (const k of [0, 1]) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    const v = c.createConvolver(), lp = c.createBiquadFilter(), g = c.createGain(); v.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 1900; g.gain.value = 0.55; v.connect(lp); lp.connect(g); g.connect(this.main); const inn = this.hl = c.createGain(), dry = c.createBiquadFilter(); dry.type = 'lowpass'; dry.frequency.value = 2600; inn.connect(v); inn.connect(dry); dry.connect(this.out); return inn;
  }
  // One note. It's a little flat, because nobody's tuned it since the club shut.
  note(m, at, v) {
    const c = this.c, t = c.currentTime + at, f = 440 * Math.pow(2, (m - 69 - 0.11 + (Math.random() - 0.5) * 0.03) / 12), long = Math.max(1.6, 5.2 - (m - 40) * 0.075), H = this.hall();
    for (const [k, a, d] of [[1, 1, 1], [2.002, 0.4, 0.62], [3.006, 0.17, 0.42], [4.013, 0.07, 0.3], [5.02, 0.03, 0.2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.007); g.gain.exponentialRampToValueAtTime(v * a * 0.32, t + long * d * 0.28); g.gain.exponentialRampToValueAtTime(0.0001, t + long * d); o.connect(g); g.connect(H); o.start(t); o.stop(t + long * d + 0.05); }
  }
  tune(n) {
    if (this.set.music === 0) n = null; if ((this.tn || null) === (n || null)) return; this.tn = n; clearTimeout(this.tt); const T = TUNES[n]; if (!T || !this.on) return; let i = 0;
    const bar = () => { if (this.tn !== n) return; if (document.hidden) { this.tt = setTimeout(bar, 1500); return; } const [len, ...l] = T[i++ % T.length], off = n === 'title' && i > 8 && Math.random() < 0.12; l.forEach(([m, at, v], k) => this.note(m - (off && k === l.length - 1 ? 1 : 0), at + Math.random() * 0.03, v * 0.022)); this.tt = setTimeout(bar, len * 1000); }; this.tt = setTimeout(bar, n === 'title' ? 1800 : 1200);
  }
  volume(v) { this.set.volume = v; if (this.on) this.main.gain.setTargetAtTime(v / 100, this.c.currentTime, 0.05); }
  loop(type, f, v) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = 0.7; g.gain.value = v; s.connect(b); b.connect(g); g.connect(this.bg); s.start(0, Math.random() * 2); return g; }
  // Rain on a roof: one lot on the left and another on the right, and it comes and goes.
  roof(f, q) {
    const c = this.c, all = c.createGain(); all.gain.value = 0; all.connect(this.bg); for (const side of [-1, 1]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), p = c.createStereoPanner?.(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = 1 + side * 0.03; b.type = 'bandpass'; b.frequency.value = f * (1 + side * 0.12); b.Q.value = q; g.gain.value = 0.72; l.frequency.value = 0.07 + Math.random() * 0.06; lg.gain.value = 0.24; l.connect(lg); lg.connect(g.gain); s.connect(b); b.connect(g); if (p) { p.pan.value = side * 0.75; g.connect(p); p.connect(all); } else g.connect(all); s.start(0, Math.random() * 2); l.start(); } return all;
  }
  // Everything else goes quiet for a moment, so that you hear something. secs: how long. to: how much is left.
  over(secs = 2, to = 0.35) { if (!this.on) return; const g = this.bg.gain, t = this.c.currentTime; if ((this._ov || 0) > t + secs) return; this._ov = t + secs; g.cancelScheduledValues(t); g.setTargetAtTime(0.55 * to, t, 0.12); g.setTargetAtTime(0.55, t + secs, 0.9); }
  to(g, v, s = 0.8) { if (this.on) g.gain.setTargetAtTime(v, this.c.currentTime, s); }
  // A slow bed of wrongness: detuned strings, a breath, metal somewhere. It thickens as things rot.
  bed() { if (this.dr) return; const c = this.c; this.dr = c.createGain(); this.dr.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; this.dr.connect(lp); lp.connect(this.bg); for (const [f, v] of [[110, 0.2], [116.4, 0.2], [164.6, 0.09], [174.9, 0.09], [220.7, 0.04]]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = v; l.frequency.value = 0.05 + Math.random() * 0.11; lg.gain.value = v * 0.8; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(this.dr); o.start(); l.start(); } this.br = this.loop('bandpass', 520, 0); }
  dread(v) { if (!this.on) return; this.bed(); this.to(this.dr, v * 0.075, 1.6); this.to(this.br, v * 0.035 * (0.6 + 0.4 * Math.sin(this.c.currentTime * 1.4)), 0.4); }
  scene(n) {
    this.want = n; if (!this.on) return; const S = { calm: [0.030, 0.012, 0.011, 0], night: [0.042, 0.018, 0.010, 0.010], none: [0, 0, 0, 0], dark: [0.034, 0.013, 0, 0.030], near: [0.016, 0.005, 0, 0.052], hum: [0.024, 0.010, 0.016, 0], morning: [0.006, 0, 0.008, 0], title: [0.030, 0.012, 0.008, 0], dawn: [0.022, 0.007, 0.011, 0], sorrow: [0.022, 0.007, 0.004, 0], boss: [0.026, 0.010, 0, 0.042] }[n] || [0, 0, 0, 0]; this.tune({ title: 'title', dawn: 'dawn', morning: 'dawn', sorrow: 'sorrow' }[n]);
    clearInterval(this._b); if (n === 'morning') this._b = setInterval(() => { if (Math.random() < 0.6) this.bird(); }, 900);
    this.to(this.rain, S[0], n === 'none' ? 0.05 : 1); this.to(this.rain2, S[1], n === 'none' ? 0.05 : 1); this.to(this.hum, S[2], n === 'none' ? 0.03 : 0.8); this.to(this.low, S[3], 1.5);
  }
  // A showdown's got a beat, and it gets quicker and louder the closer the thing gets. k: 0 is a long way off, 1 is here.
  bossBeat(id, k = 0) {
    this.bk = k; if (this.bid === id) return; this.bid = id; clearTimeout(this._bb); if (!id) return;
    const go = () => {
      if (this.bid !== id) return; const k = this.bk, v = 0.05 + k * 0.1; let gap = 1000;
      if (id === 'z19') { gap = 1150 - k * 700; for (const t of [0, 0.13]) { this.burst(150, 0.08, v * 2.2, t, 'lowpass'); this.burst(1900, 0.02, v * 0.22, t); } } // wheels over the joints in the rail
      else if (id === 'count') { gap = 1700 - k * 900; this.step(v * 1.5); if (Math.random() < 0.18) this.burst(420, 0.05, v, 0.5, 'bandpass', 5); } // somebody walking about
      else if (id === 'big') { gap = 760 - k * 380; this.tone(58, 0.2, v * 1.6, 'triangle', 0, 44); if (this.bn = ((this.bn || 0) + 1) % 4, !this.bn) for (const f of [400, 450]) this.gate(f, 0.16, 0.012 + k * 0.014, 0.05); } // phones, and something underneath them
      else { gap = 1250 - k * 480; this.tone(52, 0.16, v * 2.6, 'sine', 0, 38); this.tone(48, 0.16, v * 1.6, 'sine', 0.24, 36); this.burst(3100, 0.012, 0.03, 0.62); } // a heart, and a clock
      this._bb = setTimeout(go, gap);
    }; go();
  }
  // Everything played inside from(...) comes from that spot in the building, heard from where the camera is.
  from(pos, f) { if (!this.on || !pos || !this.ears) return f(); const c = this.c, p = c.createPanner(), v = this.ears(pos); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 14; p.rolloffFactor = 1.1; const set = q => { if (p.positionX) { p.positionX.setTargetAtTime(q.x, c.currentTime, 0.03); p.positionY.setTargetAtTime(q.y, c.currentTime, 0.03); p.positionZ.setTargetAtTime(q.z, c.currentTime, 0.03); } else p.setPosition(q.x, q.y, q.z); }; set(v); const g = c.createGain(); g.gain.value = 2.1; g.connect(p); p.connect(this.out); const o = this.out; this.out = g; f(); this.out = o; const iv = setInterval(() => set(this.ears(pos)), 60); setTimeout(() => { clearInterval(iv); }, 9000); }
  // What the building's made of. See view/building.js for when.
  pipe(n = 2, gap = 0.3) { for (let i = 0; i < n; i++) { const t = i * gap, k = 1 + (Math.random() - 0.5) * 0.03; for (const [f, v, l] of [[187, 0.07, 0.5], [463, 0.045, 0.34], [1129, 0.018, 0.2]]) this.tone(f * k, l, v, 'sine', t); this.burst(1400, 0.02, 0.16, t, 'bandpass', 2); } }
  drip(n = 4, gap = 1.15) { for (let i = 0; i < n; i++) { const t = i * gap, f = 900 + Math.random() * 260; this.tone(f, 0.09, 0.05, 'sine', t, f * 1.7); this.tone(f * 0.52, 0.13, 0.02, 'sine', t + 0.015, f * 0.7); } }
  radiator() { let t = 0; for (let i = 0; i < 6; i++) { this.burst(3400 - i * 130, 0.018, 0.2, t, 'bandpass', 4); this.tone(1720 - i * 40, 0.05, 0.012, 'sine', t); t += 0.16 + i * 0.13; } }
  relay() { this.burst(2100, 0.018, 0.34, 0, 'bandpass', 2); this.burst(900, 0.03, 0.3, 0.012, 'bandpass', 2); this.burst(1900, 0.016, 0.24, 0.34, 'bandpass', 2); }
  settle(k = 1) { this.tone(118 * k, 0.7, 0.05, 'triangle', 0, 84 * k); this.tone(251 * k, 0.5, 0.018, 'sawtooth', 0.08, 186 * k); this.burst(160, 0.2, 0.3, 0.5, 'lowpass'); }
  fridge() { for (let i = 0; i < 5; i++) this.burst(95, 0.12, 0.5 - i * 0.07, i * 0.1, 'lowpass'); this.tone(99, 1.1, 0.03, 'sawtooth', 0, 62); }
  scrape() { this.sigh(310, 1.5, 0.16, 0); this.sigh(1900, 1.4, 0.03, 0.05); }
  ting() { this.tone(1046, 0.9, 0.028, 'sine'); this.tone(1318, 0.8, 0.02, 'sine', 0.004); this.tone(2640, 0.3, 0.008, 'sine'); }
  whisper(n = 5) { for (let i = 0; i < n; i++) { const t = i * 0.19 + Math.random() * 0.06; this.burst(2600 + Math.random() * 2600, 0.09 + Math.random() * 0.08, 0.05, t, 'bandpass', 5); this.burst(900 + Math.random() * 500, 0.1, 0.03, t, 'bandpass', 6); } }
  creak() { this.tone(240 + Math.random() * 60, 0.5, 0.035, 'sawtooth', 0, 170); this.tone(410, 0.34, 0.016, 'square', 0.1, 330); }
  flip(on) { this.burst(on ? 500 : 3400, 0.06, 0.16, 0, 'bandpass', 2); this.burst(5200, 0.03, 0.1); if (on) this.tone(61, 0.5, 0.12, 'sawtooth', 0, 44); }
  far() { for (let r = 0; r < 3; r++) for (const o of [0, 0.6]) for (const f of [400, 450]) this.gate(f, 0.4, 0.008, r * 2.4 + o); }
  tone(f, len, v, type = 'sine', at = 0, slide) { if (!this.on) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + 0.05); }
  burst(f, len, v, at = 0, type = 'bandpass', q = 1) { if (!this.on) return; const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random() * 2); s.stop(t + len + 0.05); }
  tick(who) { this.burst({ graham: 900, priya: 2600, callum: 1900, maureen: 1400, wendy: 1700, dez: 1000, ellen: 1500, relief: 300 }[who] || 2100, 0.022, 0.3, 0, 'bandpass', 3); }
  ring() { for (let r = 0; r < 2; r++) for (const o of [0, 0.6]) for (const f of [400, 450]) this.gate(f, 0.4, 0.031, r * 2.2 + o); }
  gate(f, len, v, at) { if (!this.on) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at, l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.value = f * 2; l.frequency.value = 22; lg.gain.value = v * 0.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + len - 0.03); g.gain.linearRampToValueAtTime(0, t + len); l.connect(lg); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len); }
  stopRing() { }
  // A heel, the floor under it, and a bit of grit. No two are the same.
  step(v = 0.18, at = 0) { const k = 0.85 + Math.random() * 0.3; this.burst(170 * k, 0.13, v * 2.6, at, 'lowpass'); this.burst(430 * k, 0.06, v * 1.7, at + 0.004, 'bandpass', 1.4); this.burst(1900 * k, 0.045, v * 0.5, at + 0.03 + Math.random() * 0.02, 'bandpass', 0.8); }
  steps(n, v = 0.16, gap = 0.62) { for (let i = 0; i < n; i++) this.step(v * (0.8 + i / n * 0.5), i * gap); }
  click() { this.burst(2400, 0.025, 0.42); this.burst(1200, 0.035, 0.34, 0.04); }
  pen() { for (let i = 0; i < 5; i++) this.burst(3300 + i * 300, 0.07, 0.05, i * 0.09); }
  static(len = 0.6) { if (!this.on) return; const g = this.stat.gain, t = this.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0.09, t); g.setTargetAtTime(0, t + len, 0.08); }
  // A train going by outside, through a wall.
  passing(near = 1, len = 8) { if (!this.on) return; const c = this.c, t = c.currentTime; for (const [f, v] of [[90, 0.5], [240, 0.12]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.34 * near, t + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(this.out); s.start(t); s.stop(t + len); } for (let i = 0; i < len * 1.1; i++) { const at = len * 0.28 + i * 0.42, k = Math.sin(Math.min(1, at / len) * Math.PI) * near; if (at > len * 0.8) break; this.burst(160, 0.07, 0.10 * k, at, 'lowpass'); this.burst(170, 0.07, 0.08 * k, at + 0.11, 'lowpass'); } }
  wind(v) { if (!this.on) { return; } if (!this.gust) { this.gust = this.loop('bandpass', 320, 0); } clearInterval(this._w); const go = () => this.to(this.gust, v ? v * 0.05 * (0.35 + Math.random()) : 0, 1.4); go(); if (v) this._w = setInterval(go, 1700); }
  door() { this.tone(180, 0.9, 0.04, 'sawtooth', 0, 95); this.tone(545, 0.7, 0.01, 'sawtooth', 0.1, 300); this.burst(220, 0.22, 0.42, 0.85, 'lowpass'); this.burst(900, 0.05, 0.16, 0.86, 'bandpass', 1.5); }
  heart(n = 3) { for (let i = 0; i < n; i++) { this.tone(58, 0.16, 0.22, 'sine', i * 0.85, 40); this.tone(52, 0.16, 0.15, 'sine', i * 0.85 + 0.22, 38); this.burst(150, 0.08, 0.16, i * 0.85, 'lowpass'); this.burst(130, 0.08, 0.1, i * 0.85 + 0.22, 'lowpass'); } }
  powerdown() { this.tone(210, 1.6, 0.12, 'sawtooth', 0, 28); this.burst(120, 0.4, 0.4, 0, 'lowpass'); }
  powerup() { this.burst(160, 0.25, 0.35, 0, 'lowpass'); this.tone(40, 1.2, 0.1, 'sawtooth', 0, 100); }
  breath() { this.sigh(900, 1.3, 0.085, 0); this.sigh(560, 1.7, 0.10, 1.45); }
  // Air, going in or out. It swells and then it stops, which is what makes it somebody.
  sigh(f, len, v, at = 0) { if (!this.on) return; const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = 1.1; b.frequency.setValueAtTime(f * 0.8, t); b.frequency.linearRampToValueAtTime(f * 1.25, t + len * 0.45); b.frequency.linearRampToValueAtTime(f * 0.7, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + len + 0.05); }
  scare() { this.over(4, 0.04); this.burst(300, 0.9, 0.7, 0, 'lowpass'); for (const f of [233, 247, 466, 494, 988]) this.tone(f, 1.3, 0.13, 'sawtooth', 0, f * 0.93); this.tone(42, 1.4, 0.5, 'sine'); }
  bird() { const f = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) this.tone(f + Math.random() * 500, 0.07, 0.010, 'sine', i * 0.11, f * 1.25); }
  radio() { this.burst(1700, 0.5, 0.09, 0, 'bandpass', 0.8); this.burst(3200, 0.3, 0.05, 0.25); this.tone(1050, 0.12, 0.03, 'square', 0.55); }
  // A cat, made out of a buzz and three hollow places for it to go through. Her mouth opens, and then it shuts again.
  miaow(how) {
    if (!this.on) return; const c = this.c, t = c.currentTime + 0.02, len = (how === 'far' ? 0.95 : 0.62) + Math.random() * 0.14, lo = 0.94 + Math.random() * 0.12, o = c.createOscillator(), w = c.createOscillator(), wg = c.createGain(), env = c.createGain(), end = c.createBiquadFilter();
    o.type = 'sawtooth'; for (const [k, f] of [[0, 470], [0.22, 690], [0.5, 640], [0.8, 470], [1, 380]]) k ? o.frequency.linearRampToValueAtTime(f * lo, t + len * k) : o.frequency.setValueAtTime(f * lo, t); w.frequency.value = 9; wg.gain.value = 9; w.connect(wg); wg.connect(o.frequency);
    for (const [v, q, l] of [[1, 5, [330, 980, 900, 430]], [0.5, 8, [2300, 1750, 1250, 820]], [0.16, 9, [3300, 3200, 3000, 2800]]]) { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = q; g.gain.value = v; b.frequency.setValueAtTime(l[0], t); b.frequency.linearRampToValueAtTime(l[1], t + len * 0.32); b.frequency.linearRampToValueAtTime(l[2], t + len * 0.62); b.frequency.linearRampToValueAtTime(l[3], t + len); o.connect(b); b.connect(g); g.connect(env); }
    const v = how === 'far' ? 0.05 : how === 'bag' ? 0.13 : 0.11; env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(v, t + 0.07); env.gain.setValueAtTime(v, t + len * 0.55); env.gain.exponentialRampToValueAtTime(0.0001, t + len); end.type = 'lowpass'; end.frequency.value = how === 'bag' ? 900 : how === 'far' ? 1900 : 6000; env.connect(end); end.connect(how === 'far' ? this.hall() : this.out); o.start(t); w.start(t); o.stop(t + len + 0.05); w.stop(t + len + 0.05);
    if (how === 'far') { this.burst(1700, 0.16, 0.02, 0, 'bandpass', 0.8); this.burst(1700, 0.2, 0.02, len, 'bandpass', 0.8); } // the speakers, clicking on and off
  }
  purr(secs = 3.2) { if (!this.on) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), e = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = 210; l.type = 'sawtooth'; l.frequency.value = 25; lg.gain.value = 0.5; g.gain.value = 0.5; l.connect(lg); lg.connect(g.gain); e.gain.setValueAtTime(0.0001, t); for (let i = 0; i * 0.8 < secs; i++) { e.gain.linearRampToValueAtTime(0.34, t + i * 0.8 + 0.3); e.gain.linearRampToValueAtTime(0.14, t + i * 0.8 + 0.8); } e.gain.linearRampToValueAtTime(0.0001, t + secs + 0.4); s.connect(b); b.connect(g); g.connect(e); e.connect(this.out); s.start(t, Math.random() * 2); l.start(t); s.stop(t + secs + 0.5); l.stop(t + secs + 0.5); }
  hiss() { this.burst(5200, 0.55, 0.09, 0, 'bandpass', 0.7); this.burst(3100, 0.42, 0.05, 0.03, 'bandpass', 0.9); this.tone(150, 0.5, 0.03, 'sawtooth', 0.5, 118); }
  soft() { this.tone(98, 1.8, 0.08, 'sine'); this.tone(104, 1.8, 0.06, 'sine'); }
}
