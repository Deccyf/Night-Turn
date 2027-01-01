// TIRED, drawn: the mug, the focus that won't hold, hands that lag behind, eyelids, and the email window.
import { band, energy, woozy } from '../content/awake.js';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const SAY = { awake: 'You\u2019re wide awake', fine: 'You\u2019re all right for now', low: 'You\u2019re getting tired', dozy: 'You can hardly keep your eyes open', spent: 'You\u2019re asleep on your feet' };
export const AwakeUI = {
  mug(g) {
    let m = $('mug'); const show = !g.s.flags.early || g.s.flags.mug; if (!m) { m = document.createElement('button'); m.id = 'mug'; m.type = 'button'; m.tabIndex = -1; m.innerHTML = '<svg viewBox="0 0 44 40" aria-hidden="true"><defs><clipPath id="mugin"><path d="M7 11h22v20a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4Z"/></clipPath></defs><g class="steam"><path d="M13 8q-3-3 0-6"/><path d="M20 8q3-3 0-6"/></g><g clip-path="url(#mugin)"><rect x="6" y="10" width="24" height="26" class="in"/><rect x="6" y="10" width="24" height="26" class="fill"/></g><path d="M5 10h26v21a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6Z" class="cup"/><path d="M31 15h3a5 5 0 0 1 0 12h-3" class="cup"/></svg>'; m.onclick = () => this.g && this.caption(SAY[band(this.g)].toLowerCase(), 'soft'); $('top').prepend(m); }
    m.hidden = !show || !g.s.t && g.s.t !== 0; if (!show) return; const e = energy(g), b = band(g); m.className = b + ((g.s.kicks || []).length || g.s.brew ? ' hot' : ''); m.title = SAY[b]; m.setAttribute('aria-label', SAY[b]); m.querySelector('.fill').style.transform = `translateY(${(26 * (1 - (0.06 + 0.94 * e / 100))).toFixed(1)}px)`;
  },
  // Focus goes out for a second or so, and comes back. More often, and further, the worse it gets.
  swimFrame() {
    const n = performance.now(), dt = Math.min(0.2, (n - (this._sw || n)) / 1000); this._sw = n; const g = this.g, w = !g || this.titleOn || !this.set.woozy ? 0 : woozy(g); this.wz = (this.wz || 0) + (w - (this.wz || 0)) * Math.min(1, dt * 1.5);
    this.nextSwim = (this.nextSwim ?? 3) - dt * (0.4 + this.wz); if (this.wz > 0.05 && this.nextSwim < 0) { this.nextSwim = 3 + Math.random() * 6; this.swimT = this.swimL = 0.9 + this.wz * 1.5 + Math.random() * 0.6; this.swimA = 0.35 + this.wz * 0.65; }
    this.swimT = Math.max(0, (this.swimT || 0) - dt); const k = this.swimT > 0 ? Math.sin(Math.PI * this.swimT / this.swimL) * this.swimA : 0; this.sc.woozy = this.wz; this.sc.swim = k; const px = k > 0.04 ? (k * 2.6).toFixed(1) : '0'; if (px !== this._px) { this._px = px; document.body.style.setProperty('--swim', px + 'px'); document.body.classList.toggle('swim', px !== '0'); }
  },
  swimNow(a = 1, s = 1.6) { if (!this.set.woozy) return; this.swimT = this.swimL = s; this.swimA = a; },
  // You've pressed it. Your hand just hasn't got there yet.
  slowly(fn, el) {
    if (this.lagging) return; const ms = !this.set.woozy ? 0 : (this.wz || 0) * (160 + Math.random() * 620); if (ms < 70) return fn(); this.lagging = true; el?.classList.add('lag'); setTimeout(() => { this.lagging = false; el?.classList.remove('lag'); fn(); }, ms);
  },
  async nap(on, g) {
    let l = $('lids'); if (!l) { l = document.createElement('div'); l.id = 'lids'; l.innerHTML = '<i></i><i></i>'; $('caption').after(l); } const S = this.snd, c = S.c, o = S.out?.gain;
    if (on) { this.napping = true; if (o && S.on !== false) { this.vol0 = o.value; o.setTargetAtTime(o.value * 0.1, c.currentTime, 0.5); } l.className = 'heavy'; await sleep(700); l.className = 'half'; await sleep(420); l.className = 'shut'; await sleep(1700); }
    else { await sleep(500); l.className = 'half'; this.swimNow(1, 2.4); if (o && this.vol0 != null) o.setTargetAtTime(this.vol0, c.currentTime, 0.25); await sleep(320); l.className = ''; $('clock').classList.add('real'); setTimeout(() => $('clock').classList.remove('real'), 1800); await sleep(600); this.napping = false; }
  },
  async mail(o, g) {
    let m = $('mail'); if (!o) { if (m) m.hidden = true; return; } if (!m) { m = document.createElement('section'); m.id = 'mail'; m.setAttribute('aria-live', 'polite'); $('bubble').after(m); }
    const t = esc(o.text).replace('\u0001', '<em>').replace('\u0002', '</em>'); m.innerHTML = `<header><b>Inbox</b><time>${esc($('clock').textContent)}</time></header><dl><dt>From</dt><dd>${esc(o.from)}</dd><dt>Subject</dt><dd>${esc(o.subj)}</dd></dl><p>${t}</p>`; m.hidden = false; await sleep(this.set.instant ? 350 : 900);
  },
  // Things that aren't happening. With the blur turned off in Settings, you only get told about them.
  // A closer look at something for a few seconds, then back to wherever you were.
  peek(p, z, ms) { const sc = this.sc; if (!this.set.woozy || sc.map !== 'room' || sc.fp) return; const was = this._peek || [sc.ttarget.clone(), sc.tzoom], g = this.g; clearTimeout(this._pk); this._peek = was; sc.focus(p, Math.min(z, sc.tzoom)); const to = sc.ttarget.clone(), tz = sc.tzoom; this._pk = setTimeout(() => { this._peek = null; if (this.g !== g) return; if (sc.map !== 'room') { if (sc.saved) sc.saved.room = was; return; } if (sc.ttarget.distanceTo(to) < 0.01) sc.ttarget.copy(was[0]); if (sc.tzoom === tz) sc.tzoom = was[1]; }, ms); },
  strangeFx(x) {
    const S = this.snd, sc = this.sc, [k, id] = [].concat(x), team = f => $('team').querySelectorAll('li b').forEach(f);
    if (k === 'breathe') { sc.odd('breathe', 9); S.burst(260, 3, 0.05, 0.2, 'lowpass'); S.burst(200, 3.4, 0.05, 3.6, 'lowpass'); }
    else if (k === 'tilt') { sc.odd('tilt', 6); S.tone(140, 2.4, 0.03, 'sine', 0, 96); }
    else if (k === 'far') sc.odd('far', 6);
    else if (k === 'tide') { sc.odd('tide', 7); for (const t of [0, 2.6, 5.2]) S.burst(700, 2.2, 0.035, t, 'lowpass'); }
    else if (k === 'plant') { this.peek([24, 9], 11, 5200); S.creak(); }
    else if (k === 'small' || k === 'big') { const f = sc.people.get(id); if (f && this.set.woozy) { this.peek({ graham: [18, 5], priya: [20, 5], callum: [22, 5] }[id] || [20, 5], k === 'big' ? 17 : 11, 6400); f.size = k === 'big' ? 1.75 : 0.34; clearTimeout(f.sz); f.sz = setTimeout(() => { f.size = 1; }, 7000); } S.tone(k === 'big' ? 300 : 120, 0.9, 0.04, 'sine', 0, k === 'big' ? 70 : 620); }
    else if (k === 'clock') { const c = $('clock'); c.classList.add('back'); setTimeout(() => c.classList.remove('back'), 5200); S.tick?.(); }
    else if (k === 'names') { const was = [], n = this.g?.first || ''; team((e, i) => { was[i] = e.textContent; e.textContent = n; }); setTimeout(() => team((e, i) => { if (e.textContent === n && was[i]) e.textContent = was[i]; }), 5200); }
    else if (k === 'typing') { for (let i = 0; i < 26; i++) S.burst(2300, 0.02, 0.05, i * 0.09); }
    else if (k === 'heron') this.peek({ graham: [18, 5], priya: [20, 5], callum: [22, 5] }[id] || [20, 5], 11, 5600);
    else if (k === 'smalltrain') { sc.odd('toy', 5.4); this.peek([20, 8], 10, 6000); S.tone(1560, 0.16, 0.03, 'triangle', 0.1); S.tone(1310, 0.3, 0.03, 'triangle', 0.3); for (let i = 0; i < 12; i++) { S.burst(3600, 0.025, 0.05, 0.7 + i * 0.2); S.burst(3900, 0.025, 0.04, 0.78 + i * 0.2); } }
    else if (k === 'tune') { const t = [69, 72, 76, 74, 72, 74, 69, 67, 69]; t.forEach((m, i) => { const f = 440 * Math.pow(2, (m - 69) / 12); S.tone(f, 0.55, 0.022, 'triangle', i * 0.42); S.tone(f / 2, 0.5, 0.018, 'sine', i * 0.42); }); }
    else if (k === 'press') { S.click(); S.tone(160, 0.5, 0.05, 'square', 0.35, 120); }
  },
  awakeFx(n, x) {
    const S = this.snd; if (n === 'tired') { this.strangeFx(x); return true; }
    if (n === 'weary') { const m = $('mug'); if (m) { m.classList.add('sink'); setTimeout(() => m.classList.remove('sink'), 1500); } S.tone(196, 0.7, 0.03, 'sine', 0, 130); this.swimNow(0.8, 1.5); return true; }
    if (n === 'sip') { S.burst(900, 0.18, 0.05); S.burst(500, 0.22, 0.05, 0.3); this.caption('coffee. it\u2019ll take a while to work', 'soft'); }
    else if (n === 'kettle') { for (let i = 0; i < 5; i++) S.burst(500 + i * 260, 0.7, 0.02 + i * 0.008, i * 0.5); this.caption('the kettle, starting up', 'soft'); }
    else if (n === 'munch') { for (let i = 0; i < 4; i++) S.burst(1500, 0.05, 0.06, i * 0.22); }
    else if (n === 'swim') { this.swimNow(1, 2); S.tone(82, 1.6, 0.05, 'sine', 0, 62); }
    else if (n === 'tap') { S.burst(3000, 1.6, 0.09); this.caption('cold water. all of it down your neck', 'soft'); }
    else if (n === 'mail') { S.tone(620, 0.12, 0.05, 'sine'); S.tone(830, 0.2, 0.05, 'sine', 0.12); this.caption('an email', 'soft'); }
    else return false; return true;
  },
};
