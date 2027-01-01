// The early turn's teacher: one box, top right, that says one thing at a time and waits until you've done it.
const $ = id => document.getElementById(id);
export const CoachUI = {
  keys() { const p = this.pad, t = !p && matchMedia('(pointer: coarse)').matches; return p ? { ok: 'A', nav: 'The stick or the arrows work as well.', book: 'press X', turn: 'press LB and RB', map: 'Press Y', cctv: 'Click the right stick in' } : t ? { ok: 'the bubble', nav: '', book: 'tap the Notebook button', turn: 'drag with your finger', map: 'Tap The Line button', cctv: 'Tap the CCTV button' } : { ok: 'Space', nav: 'The arrow keys work as well.', book: 'press N, or click the Notebook button', turn: 'drag with the mouse, or press Q and E', map: 'Press Tab', cctv: 'Press C' }; },
  async coach(text, ok, g) {
    let c = $('coach'); if (!text) { if (c) c.hidden = true; return; }
    if (!c) { c = document.createElement('aside'); c.id = 'coach'; c.setAttribute('aria-live', 'polite'); c.innerHTML = '<div></div><button type="button">Go home early</button>'; $('hint').after(c); c.querySelector('button').onclick = () => this.goHome?.(); }
    const d = c.firstChild; if (d.dataset.t !== text) { d.dataset.t = text; d.innerHTML = text; c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); } c.hidden = false; this.turned0 = this.sc.tyaw;
    if (!ok) return; const run = this.run; this.teach = true; while (!ok()) { await new Promise(r => setTimeout(r, 120)); if (this.run !== run) return new Promise(() => { }); } this.teach = false; c.classList.add('ok'); this.snd.tone(660, 0.18, 0.05, 'sine'); this.snd.tone(880, 0.3, 0.05, 'sine', 0.12); await new Promise(r => setTimeout(r, 750)); c.classList.remove('ok'); c.hidden = true;
  },
  turned() { return Math.abs(this.sc.tyaw - this.turned0) > 0.5; }, where() { return this.sc.map; }, camera() { return !!this.sc.pip; },
  // Leaving part way: put everything on the screen away. Whatever was waiting for an answer never gets one.
  clearAll() {
    this.run++; for (const k of ['bubble', 'choose', 'panel', 'hint', 'book', 'coach', 'order', 'card', 'mail', 'todo', 'team', 'pick', 'pausecard', 'elsewhere']) { const e = $(k); if (e) e.hidden = true; } $('day')?.remove(); $('caption').textContent = ''; { const l = $('lids'); if (l) l.className = ''; } if (this.napping) this.snd.volume(this.set.volume);
    const sc = this.sc; if (this.stormy) this.nightFx('stormout'); this.night(false); sc.firstPerson(false); sc.clearReach(); sc.active(null); sc.inYard = false; sc.gateWant = 0; sc.ccHold = null; sc.ccMe = false; sc.ccStare = 0; sc.flick = null; sc.shake = 0; sc.fx.crunch = 0; sc.rotTo(0, 9); sc.ttilt = 0.74; document.body.classList.remove('yard', 'atgate', 'cc');
    this.napping = this.lagging = this.fp = false; this.falsePaused = this.gatePip = this.tileDone = null; this.oldN = 0; this.tiles = null; this.scopes = []; this.waitPress = null; this.onCancel = null; this.bookOpen = false; this.bookDone = null; this.teach = false; this.now = null; this.sc.pip = false; this.pipBox(); this.g = null;
  },
};
