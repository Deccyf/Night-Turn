// Time going by. The night doesn't cut from one hour to the next: the clock runs on over the room, and people get up, stretch their legs, and go back to their desks.
import { clock } from '../core/game.js';
import * as M from '../core/map.js';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), HOME = { graham: 'fleet', priya: 'crew', callum: 'info' }, TEAM = ['graham', 'priya', 'callum'];
// How long a stretch of empty time takes to watch, in milliseconds.
export const runFor = mins => mins < 6 ? mins * 26 : Math.min(1900, 420 + 42 * mins);

export const PassScene = {
  // Somebody wanders off across the room for a minute. It's only the picture: as far as the rules go they never left, so the next time anything happens they walk back by themselves.
  potter(g, n = 1) {
    if (this.hidden() || this.fp || this.inset) return []; const s = g.s, G = g.grid(), at = Object.values(s.units).filter(u => u.active).map(u => u.pos.join()).concat(s.visitors.map(v => v.pos.join())), out = [];
    for (const id of TEAM.sort(() => Math.random() - 0.5)) {
      if (out.length >= n) break; const u = s.units[id], f = this.people.get(id), h = M.SPOTS[HOME[id]]; if (!u?.active || u.fading || u.fear > 50 || u.lured || u.job || u.busy || !f || f.walking || f.auto || u.pos.join() !== h.join()) continue;
      for (let i = 0; i < 12; i++) { const q = [15 + Math.floor(Math.random() * 9), [3, 6, 7, 9, 10][Math.floor(Math.random() * 5)]]; if (at.includes(q.join()) || !G.get(q.join())?.walk) continue; const p = M.path(G, this.squareOf(f), q); if (!p || p.length < 4 || p.length > 9) continue;
        at.push(q.join()); out.push(id); this.walk(id, p).then(() => setTimeout(() => { if (this.g === g && !this.hidden()) this.sync(g); }, 700 + Math.random() * 900)); break; }
    }
    return out;
  },
};

export const TimeUI = {
  // The last time you saw on the clock, so that a new chapter can run on from there. Called every time the picture catches up with the rules.
  noteTime(g) { const t = g.s.t, was = this.lastT; this.lastT = { g, t }; if (was?.g === g && t >= was.t + 2 && this.fromT == null) { this.fromT = was.t; setTimeout(() => { this.fromT = null; }, 0); } },
  async runOn(a, b, ms, show) { const t0 = performance.now(), mine = this._run = (this._run || 0) + 1; for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); if (mine !== this._run) return; show(clock(Math.round(a + (b - a) * ease(k)))); if (k >= 1 || this.hurry) return show(clock(b)); await sleep(33); } },
  // The start of a night has a page to itself. After that, a new chapter's only the clock running on, with the room still there behind it.
  async card(c, g) {
    const from = this.fromT, soft = c.n && !c.sub && from != null && this.g === g && !g.s.over && !(this.sc.jumps?.length > (this.jumped || 0)), el = $('card'); this.jumped = this.sc.jumps?.length || 0; this.fromT = null; this.hideLine?.(0);
    el.innerHTML = `<div><time>${soft ? clock(from) : c.time}</time><h2>${esc(c.title)}</h2>${c.sub ? `<p>${esc(c.sub)}</p>` : ''}${c.n && g && !g.s.over ? '<small>Saved</small>' : ''}</div>`; el.classList.toggle('soft', !!soft);
    if (!soft) { this.snd.scene('none'); el.hidden = false; el.classList.remove('out'); this.sc.show('room'); this.sc.settle(); this.sc.focus([18, 7], 25); await this.wait(c.sub ? 4200 : 2600, true); el.classList.add('out'); await sleep(700); el.hidden = true; return; }
    const b = g.s.t, t = el.querySelector('time'), face = x => { t.textContent = x; if (!g.s.flags.clock) $('clock').textContent = x; }; face(clock(from)); el.classList.add('out'); el.hidden = false; this.sc.show('room'); this.sc.focus([18, 7], 27); this.hurry = false; await sleep(30); el.classList.remove('out'); this.sc.haste = 1;
    const skip = this.wait(900 + runFor(b - from) * 1.25 + 1100, true).then(() => { this.hurry = true; }); await Promise.race([sleep(500), skip]); this.runOn(from, b, runFor(b - from) * 1.25 + 300, face); await skip;
    face(clock(b)); this.sc.haste = 0; this.sc.focus([18, 7], 25); el.classList.add('out'); await sleep(450); setTimeout(() => { if (el.classList.contains('out')) el.hidden = true; }, 400); this.hurry = false;
  },
  async clock(a, b, g) {
    const d = b - a, c = $('clock'), put = x => { c.textContent = x; }; if (this.lastT) this.lastT.t = b;
    if (d < 6) { const n = Math.min(12, Math.ceil(d)); for (let i = 1; i <= n; i++) { put(clock(a + d * i / n)); await sleep(26); } }
    else { this.hurry = false; const room = this.sc.map === 'room' && !this.titleOn, G = g || this.g; c.classList.add('going'); this.sc.haste = 1; if (room && G && d >= 8 && !G.s.flags.early && !G.s.relief.on && !G.s.phantoms.length && ['main', 'half'].includes(G.s.power)) this.sc.potter(G, d >= 18 ? 2 : 1); this.waitPress ||= this._hurry ||= () => { this.hurry = true; }; await this.runOn(a, b, runFor(d), put); if (this.waitPress === this._hurry) this.waitPress = null; this.hurry = false; this.sc.haste = 0; c.classList.remove('going'); }
    const tr = this.g?.woozy; if (tr && Math.random() < tr * 0.12) { put(clock(b - 1)); await sleep(700); put(clock(b)); }
  },
};
