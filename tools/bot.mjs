import { runFor } from '../game/js/view/pass.js'; import { Game, clock } from '../game/js/core/game.js';
import { FACTS } from '../game/js/content/facts.js';
import { PEOPLE } from '../game/js/content/people.js';
import { SPOTS, dist, path } from '../game/js/core/map.js';
import { chapter1 } from '../game/js/content/ch1.js';
import { chapter2 } from '../game/js/content/ch2.js';
import { chapter3 } from '../game/js/content/ch3.js';
import { chapter4 } from '../game/js/content/ch4.js';
import { chapter5 } from '../game/js/content/ch5.js';
import { chapter6 } from '../game/js/content/ch6.js';
import { has, read } from '../game/js/core/notes.js';
import { held, inIt } from '../game/js/content/boss2.js';
import { heads, book } from '../game/js/content/gate.js';
import { theGate } from '../game/js/content/n2a.js';
import { goodReasons } from '../game/js/content/n2b.js';
import { oneMore } from '../game/js/content/n2c.js';
import { signingOut } from '../game/js/content/n2d.js';
import { energy } from '../game/js/content/awake.js';
import { weatherWarning, allAtOnce } from '../game/js/content/n3a.js';
import { theLongOne, pickUp } from '../game/js/content/n3b.js';
import { open as openJobs } from '../game/js/content/board.js';
import { lastOfFour, outOfOrder } from '../game/js/content/n4a.js';
import { theMessage, sixOClock } from '../game/js/content/n4b.js';
import { forcedOvertime, whichOne, oneOfYou } from '../game/js/content/n5.js';
export const NIGHT5 = [forcedOvertime, whichOne, oneOfYou];
export { chapter1, chapter2, chapter3, chapter4, chapter5, chapter6 };
export const NIGHT4 = [lastOfFour, outOfOrder, theMessage, sixOClock];
export const NIGHT3 = [weatherWarning, allAtOnce, theLongOne, pickUp];
export const NIGHT2 = [theGate, goodReasons, oneMore, signingOut];
// How they behave on Night Four. The careful one mostly knows which night is which, and more surely when there's an old note to go by.
const REAL4 = { ellen63: 3, swan4: 4, gordon1: 1, cows4: 4, callum2: 2, catt2: 2, points4: 4, priya1: 1, tree3: 3, graham0: 0, ivy0: 0, dez4: 4, door2: 2, tell3: 3 };
export function atLast(b, o) {
  const k = b.kind, p = (c, n) => k === 'careful' ? c : n, F = b.force?.[o.id]; if (F && o.options.some(x => x.id === F)) return F; if (k === 'guess') return null;
  if (o.id?.startsWith('when_')) { const n = REAL4[o.id.slice(5)], marked = !!n && /1|2|3/.test(n) && b.rnd() < .7; return b.rnd() < (marked ? p(.97, .85) : p(.8, .58)) ? 'n' + n : o.options[Math.floor(b.rnd() * o.options.length)].id; }
  if (o.id?.startsWith('o_')) return b.rnd() < (o.options.some(x => x.backed) ? .97 : p(.7, .45)) ? 'ok' : o.options.find(x => x.id !== 'ok').id;
  const up = o.options.some(x => x.id === 'up') && o.options.some(x => x.id === 'away'); if (up) return o.id === 'ivy4' ? (b.rnd() < p(.92, .7) ? 'up' : 'away') : b.rnd() < p(.96, .85) ? 'away' : 'up';
  if (b.kind !== 'guess') { const r = { gate5: b.rnd() < p(.85, .4) ? 'joan' : 'bell', last5: b.rnd() < p(.8, .5) ? 'back' : o.options[0].id, chair5: 'sit', dezroad: b.rnd() < p(.95, .8) ? 'three' : 'nine', len5: b.rnd() < p(.9, .7) ? 'off' : 'hold', cal5: b.rnd() < .5 ? 'yes' : 'no', pri5: 'ask', gra5: 'what', tea5: 'make', self55: 'tell' }[o.id] || (/^(mau|dez|wendy)5$/.test(o.id) ? b.rnd() < p(.94, .6) ? 'ok' : 'no0' : null); if (r && o.options.some(x => x.id === r)) return r; }
  return { met: 'play', joan4: 'back', why4: 'said', back4: 'read', cake: 'cut', cow14: 'stop', graham4: o.options.some(x => x.id === 'pad') ? 'pad' : 'last', forgive: b.rnd() < .5 ? 'tell' : 'me', ivycall: b.rnd() < p(.95, .85) ? 'yes' : 'wrong', code1: o.options.some(x => x.backed) ? 'no' : b.rnd() < p(.85, .55) ? 'no' : 'open', joanq: b.rnd() < p(.98, .92) ? 'four' : 'three', five: b.rnd() < p(.95, .85) ? 'no' : 'yes' }[o.id];
}
// How they behave on Night Three. The careful one spots what isn't real; the one with no notes sometimes takes the help.
export function atBoard(b, o) {
  const k = b.kind, p = (c, n) => k === 'careful' ? c : n, F = b.force?.[o.id]; if (F && o.options.some(x => x.id === F)) return F; if (k === 'guess') return null;
  const pick = { fifth: 'off', stopall: b.rnd() < p(.92, .7) ? 'on' : 'stop', n3first: 'tea', ellenwait: b.rnd() < p(.85, .5) ? 'wait' : 'now', tell: b.rnd() < p(.9, .6) ? 'plain' : 'power', walker: b.rnd() < p(.8, .45) ? 'lock' : 'look', light: b.rnd() < p(.94, .72) ? 'back' : 'on', light2: b.rnd() < p(.95, .8) ? 'stop' : 'go', order: 'last', silence: 'talk', coat: b.rnd() < .5 ? 'leave' : 'promise', tree_: 'look', motor_: 'no', lorry_: b.rnd() < p(.95, .8) ? 'no' : 'yes', crowd_: 'true', phones_: b.rnd() < p(.92, .6) ? 'who' : 'go', hours_: b.rnd() < p(.95, .75) ? 'no' : 'yes', cows_: 'all', lift_: 'read', taxi_: b.rnd() < p(.94, .75) ? 'no' : 'yes', shelter_: 'rest', count62: b.rnd() < p(.85, .3) ? 'self' : b.rnd() < .5 ? 'len' : 'go', four: 'thank', sign: b.rnd() < p(.8, .35) ? 'back' : 'mine', verity: b.rnd() < p(.9, .5) ? (o.options.some(x => x.id === 'none') ? 'none' : 'chose') : null, met: 'play' }[o.id]; return pick;
}
// How the three players behave at the gate.
export function atGate(b, o, g) {
  const s = g.s, k = b.kind, has = id => o.options.some(x => x.id === id), p = (c, n) => k === 'careful' ? c : n, F = b.force?.[o.id]; if (F && has(F)) return F; if (k === 'guess') return null;
  if (/^count/.test(o.id)) { const n = String(g._heads ?? heads(g)); return o.id === 'count_false' ? null : b.rnd() < p(.86, .55) && has(n) ? n : null; }
  if (['kit', 'hanne', 'lisle', 'joel', 'echo', 'robin', 'eleven', 'bea', 'joan1', 'joan2', 'self'].includes(o.id)) {
    const m = (b.g ||= {})[o.id + s.t] || (b.g[o.id] ||= {}), bad = ['echo', 'joan1', 'self'].includes(o.id);
    if (has('look') && b.rnd() < p(.85, .4)) { m.look = 1; return 'look'; } if (has('check') && b.rnd() < p(.55, .2)) { m.check = 1; return 'check'; }
    const a = o.options.find(x => /^ask_/.test(x.id)); if (a && b.rnd() < p(.5, .35)) return a.id; if (bad) return b.rnd() < (m.look ? p(.96, .85) : p(.8, .6)) ? 'away' : has('down') && b.rnd() < .5 ? 'down' : 'up'; return has('down') && b.rnd() < .35 ? 'down' : b.rnd() < p(.92, .8) ? 'up' : 'away';
  }
  if (o.id === 'double') return has('look') && b.rnd() < p(.8, .5) ? 'look' : b.rnd() < p(.9, .6) ? 'gate' : 'desk';
  if (/^out_/.test(o.id)) { const e = book(g).find(e => 'out_' + e.n === o.id), r = e.false ? 'never' : e.gone ? 'gone' : 'here'; return b.rnd() < p(.88, .6) ? r : null; }
  if (/^with_/.test(o.id)) { const l = o.options.filter(x => !['alone', 'you'].includes(x.id)); return l.length && b.rnd() < p(.93, .7) ? l[Math.floor(b.rnd() * l.length)].id : null; }
  return { flood: 'bus', bus: 'taxi', shut: b.rnd() < .7 ? o.options[Math.floor(b.rnd() * Math.min(3, o.options.length))].id : 'leave', catt3: b.rnd() < p(.85, .5) ? 'asked' : 'car', twelve: b.rnd() < p(.85, .5) ? 'stop' : 'let', robin2: 'read', list: b.rnd() < p(.85, .5) ? 'six' : 'hang', blank: b.rnd() < .3 ? 'name' : 'leave', self2: 'book', iwent: 'shoes', slice: 'share', mud: 'light', ring2: 'else', ring_again: 'up', met: 'play' }[o.id];
}

const l_ = (b, o, act) => { const l = o.abilities.filter(a => !a.why); return l.length ? act(l[Math.floor(b.rnd() * l.length)].id) : null; };
export class Bot {
  constructor(kind, seed, log) { this.kind = kind; this.r = seed * 7919 + 13; this.log = log; this.sec = 0; this.mem = {}; this.count = {}; }
  rnd() { this.r = (this.r * 1103515245 + 12345) & 0x7fffffff; return this.r / 0x7fffffff; }
  out(...a) { if (this.log) console.log(...a); }
  sync() {} caption(t) { this.out('   [' + t + ']'); } hint() {} fx(n) { this.out('   *' + n); } music() {}
  async wait(ms) { this.sec += ms / 1000; } async map() { this.sec += 1; } async card(c) { this.sec += c.sub || !c.n ? 4.9 : 3.9; this.out('\n=== ' + c.time + ' ' + c.title); }
  async leave() {} async clock(a, b, g) { this.sec += b - a < 6 ? 0.35 : runFor(b - a) / 1000 + 0.1; } async walk() { this.sec += 1; } async first() { this.sec += 2; } async finale() { this.sec += 6; }
  async tooFar(u) { this.sec += 0.8; this.c('tooFar'); } async line(k) { this.sec += 2; this.c(k); } async relief(k, x, g) { this.sec += 2; if (k === 'rub' && this.kind === 'careful' && g.s.book.length < 30 && this.rnd() < 0.55) { this.sec += 10; g.write(x === 'you' ? g.s.name + ' signed on 21:52' : { graham: 'Graham Tull retires in March', priya: 'Priya Raman counts stairs', callum: 'Callum Reeve cat Tannoy' }[x]); } this.c('r_' + k); this.out('   ~relief ' + k + ' ' + (typeof x === 'object' ? JSON.stringify(x) : x) + ' ' + clock(g.s.t)); }
  c(k) { this.count[k] = (this.count[k] || 0) + 1; }
  async bossCard(n, t) { this.sec += 3.5; this.out(`\n  ******** ${n}: ${t} ********`); } boss(v) { if (v) { const k = `${v.round} ${v.score} ${v.next}`; if (k !== this.bk) { this.bk = k; this.out(`   (${v.round}/${v.rounds}) at ${v.score}. ${v.next}`); } } }
  async pickOne(q, l) { this.sec += 3; if (this.bossOne) { const r = this.bossOne(l); if (r != null) return r; } return l[this.kind === 'guess' ? Math.floor(this.rnd() * l.length) : 0].id; }
  // How they do in a showdown. null means there's nothing worth doing.
  showdown(u, o, g) {
    const B = g.boss, can = id => o.canAct && o.abilities.some(a => a.id === id && !a.why), act = id => ({ type: 'act', id, unit: u.id }), p = (c, n) => this.rnd() < (this.kind === 'careful' ? c : n), first = l => { const id = l.find(can); return id ? act(id) : null; };
    const scared = g.team().filter(x => x.fear > 58).sort((a, b) => b.fear - a.fear)[0];
    if (B.id === 'self') { // the one that isn't on any list: see content/n5.js
      const unsure = B.page.filter(x => !B.told[x.id] && !this.sure5(g, x)), due = B.threat.filter(k => !B.stop[k]); this.bossOne = l => /^\d+$/.test(l[0].id) ? (l.find(x => unsure.some(u => String(u.id) === x.id)) || l[0]).id : l[0].id;
      if (can('b5_ring') && (due.includes('phone') && p(.8, .5) || unsure.length && p(.65, .5))) return act('b5_ring'); const k = ['light', 'book', 'tired'].find(k => due.includes(k)); return k && p(.92, .7) ? act({ light: 'b5_light', book: 'b5_hold', tired: 'b5_tea' }[k]) : can('b5_ring') && p(.5, .3) ? act('b5_ring') : can('b5_tea') && p(.4, .2) ? act('b5_tea') : null;
    }
    if (B.id === 'z19') { this.bossOne = l => p(.85, .5) ? l.find(x => x.id >= B.at + 3)?.id ?? l.at(-1).id : l[0].id; if (u.id === 'you') return scared && can('steady') && p(.8, .4) ? act('steady') : B.at >= 4 && can('b1_wendy') && p(.6, .5) ? act('b1_wendy') : first(p(.85, .5) ? ['b1_talk', 'b1_wendy'] : ['b1_wendy', 'b1_talk', 'b1_power', 'b1_lamp']) || first(['b1_power', 'b1_lamp', 'b1_book', 'b1_find', 'steady']); return p(.92, .7) ? first({ graham: ['b1_power', 'b1_fill'], priya: ['b1_lamp', 'favour'], callum: ['b1_find', 'b1_book'] }[u.id]) : null; }
    if (B.id === 'relief') { const T = B.threat, due = k => T.includes(k) && p(.88, .55); if (u.id === 'you') return scared && scared.fear > 74 && can('steady') && p(.6, .3) ? act('steady') : p(.95, .75) ? first([...(due('book') && p(.5, .4) ? ['b4_hold'] : []), ...(g.unit('priya').active ? [] : ['b4_count']), 'b4_wait', 'b4_hold']) : null; return p(.95, .8) ? first({ graham: [...(due('light') ? ['b4_light'] : []), ...(B.mem.graham ? [] : ['b4_mem']), 'b4_light'], priya: [...(due('name') ? ['b4_count'] : []), ...(B.mem.priya ? [] : ['b4_mem']), 'b4_count'], callum: [...(due('voice') ? ['b4_over'] : []), 'b4_hear'] }[u.id]) : null; }
    if (B.id === 'big') {
      if (this.bigGo !== g.goNo) { this.bigGo = g.goNo; const hot = B.live.filter(i => i.age >= 1 && !i.false).length; this.allIn = B.know && g.team().every(x => g.state(x).ok) && (B.layers === 1 ? p(.85, .5) : B.live.length + hot + B.due(g) < 8 && p(.9, .55)); } if (this.allIn && !B.all) return u.id === 'you' && can('b3_all') ? act('b3_all') : null; if (B.all) return null;
      const real = i => !B.live.find(x => x.id === i.id)?.false; if (u.id === 'you') { if (scared && can('steady') && scared.fear > 72 && p(.8, .4)) return act('steady'); const fk = B.live.find(i => i.false); if (fk && can('b3_drop') && p(.85, .35)) { this.bossOne = l => fk.id; return act('b3_drop'); } if (B.live.length >= 6 && can('b3_drop') && p(.7, .4)) { this.bossOne = l => l.filter(real).at(-1)?.id ?? l[0].id; return act('b3_drop'); } }
      this.bossOne = l => (p(.9, .55) ? l.find(real) : l[0])?.id ?? l[0].id; return can('b3_fix') && p(.95, .8) ? act('b3_fix') : null;
    }
    if (B.id === 'count') {
      const could = [...B.could], lit = r => g.lit(r), cor = held(g, 'corridor'), exits = B.seen ? { corridor: ['stairs', 'equip', 'kitchen', 'control'] }[B.seen] || ['corridor'] : [], open = exits.filter(r => !held(g, r)), go = r => { this.bossOne = l => l.find(x => x.id === r)?.id ?? null; return act('b2_look'); }, to = (id, r) => { this.bossOne = l => l.find(x => x.id === r)?.id ?? null; return act(id); }, room = g.roomOf(u), dark = could.filter(r => !lit(r));
      if (!p(.9, .6)) return l_(this, o, act); if (B.seen) { if (!open.length) return u.id === 'you' && scared && can('steady') ? act('steady') : null; const keep = room === B.seen && inIt(g, room).length === 1 || exits.includes(room) && inIt(g, room).length === 1 && lit(room); if (keep && !(u.id === 'graham' && open.some(r => !lit(r)))) return null; const d = open.find(r => !lit(r)); if (u.id === 'graham' && d && can('b2_light')) return to('b2_light', d); return can('b2_look') ? go(open.find(r => !inIt(g, r).length) || open[0]) : null; }
      if (u.id === 'graham' && dark.length && can('b2_light')) return to('b2_light', dark.find(r => inIt(g, r).length) || dark[0]); if (u.id === 'priya' && could.length > 1 && can('b2_ring')) return to('b2_ring', dark[0] || could.find(r => r !== 'control') || 'kitchen');
      if (room === 'corridor' && inIt(g, 'corridor').length === 1) return can('b2_hear') && could.length > 2 ? act('b2_hear') : null; if (!cor && lit('corridor') && can('b2_look')) return go('corridor'); const t = could.find(r => lit(r) && !held(g, r)); if (t && can('b2_look')) return go(t); if (u.id === 'callum' && could.length > 2 && can('b2_hear')) return act('b2_hear'); if (u.id === 'you' && could.length === 1 && can('b2_still')) return act('b2_still'); return null;
    }
    return null;
  }
  async say(o, g) {
    const t = o.text.replace(/\[\[|\]\]/g, ''), w = t.split(/\s+/).length; this.sec += (o.ms || 0) / 1000 + 0.6 + w / 210 * 60;
    this.out(`${clock(g.s.t)} ${o.who || '(nobody)'}${o.style ? '/' + o.style : ''}: ${t || '( blank )'}`);
    if (this.kind === 'careful' && !o.facts && ['graham', 'priya', 'callum'].includes(o.who) && /\[\[/.test(o.text) && this.rnd() < .5) { this.sec += 10; const n = g.write(PEOPLE[o.who].full + ' ' + [...o.text.matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]).join(' ')); if (n && !n.ink) { console.log('TRUE THING DID NOT COUNT', o.text); process.exitCode = 1; } }
    for (const f of o.facts || []) {
      if (this.rnd() < 0.62) this.mem[f] = 1;
      const want = this.kind === 'careful' && (FACTS[f].big || this.rnd() < 0.7) && !g.noted(f);
      if (want) { this.sec += 12; const txt = f === 29 ? g.s.name + ' signed on 21:52' : f === 30 ? t : f === 26 ? t : f === 25 ? 'old rota 2011 tarrow' : f === 28 ? 'Graham desk, Priya kitchen, Callum corridor' : g.F(f).text; const n = g.write(txt); if (n && !n.ink) { console.log('NOTE DID NOT COUNT', f, txt); process.exitCode = 1; } }
    }
  }
  async voice(t) { this.sec += 0.4 + t.split(/\s+/).length * 0.13; this.out('   you say: ' + t); }
  async book() { this.sec += 6; }
  async write(kind, prompt, g) { if (kind === 'message') { this.sec += 14; return this.rnd() < (this.kind === 'careful' ? .97 : this.kind === 'none' ? .8 : .4) ? 'Ivy rang 05:20, she is late, road flooded' : 'hello'; } if (kind === 'line') { this.sec += 10; return 'Keith Tarrow'; } this.sec += 14; this.out('   ## ' + prompt); const ok = this.rnd() < (this.kind === 'careful' ? 0.99 : this.kind === 'none' ? 0.6 : 0.4); return !ok ? 'me' : kind === 'back' ? { graham: 'Graham Tull retires in March', priya: 'Priya Raman counts stairs', callum: 'Callum Reeve cat Tannoy' }[g.s.flags.lost.at(-1)] : kind === 'self' ? g.s.name + ' signed on 21:52' : 'Keith Tarrow 14 March 2011'; }
  async pickNote(g) { this.sec += 5; const f = g.s.book.findIndex(n => n.forged && !n.struck); return f >= 0 ? f : g.s.book.findIndex(n => n.ink && !n.struck); }
  async ending(o) { this.sec += 8; this.end = o.id; this.out('\n=== ' + o.title + ' ==='); }
  async choose(o, g) {
    const big = o.kind === 'big', opts = o.options; let id;
    this.sec += o.options.reduce((n, x) => n + x.text.split(/\s+/).length, (o.prompt || '').split(/\s+/).length) / 210 * 60 + (this.kind === 'guess' ? 2 : big ? 11 : 4);
    // staying awake
    { const has = x => opts.some(y => y.id === x), k = this.kind, one = l => opts.find(x => l.includes(x.id)) || opts[0]; if (o.id === 'awake') { this.c('spent'); return { id: (k === 'guess' ? opts[Math.floor(this.rnd() * opts.length)] : one(['food', 'ask', 'self', 'tap'].filter(has).slice(0, 1))).id, ms: 4000 }; }
      if (o.id?.startsWith('tired_')) return { id: this.rnd() < ({ careful: .7, none: .45 }[k] || .3) ? 'leave' : opts[0].id, ms: 3000 };
      if (o.id === 'mydrawer') return { id: k === 'guess' ? opts[Math.floor(this.rnd() * opts.length)].id : opts[0].id, ms: 3000 };
      if (o.id === 'coffee') { const l = opts.filter(x => x.id !== 'you'); return { id: k === 'guess' ? opts[Math.floor(this.rnd() * opts.length)].id : g.s.relief.on && l.length ? l[Math.floor(this.rnd() * l.length)].id : this.rnd() < .5 || !l.length ? 'you' : l[0].id, ms: 3000 }; }
      if (o.id?.startsWith('mail_')) return { id: k === 'guess' ? opts[Math.floor(this.rnd() * opts.length)].id : has('wrong') && has('again') && this.rnd() < (k === 'careful' ? .8 : .35) ? 'again' : has('right') ? 'right' : 'wrong', ms: 4000 }; }
    if (g.boss) { const P = { careful: { b1who: .9, b1when: .85, b1road: .8, b1back: .95, b1said: .85 }, none: { b1who: .5, b1when: .45, b1road: .4, b1back: .85, b1said: .4 } }[this.kind]?.[o.id], good = { b1said: 'repeat', b1ring: 'up' }[o.id] || 'ok'; if (P || o.id === 'b1ring' && this.kind !== 'guess') { const hit = this.rnd() < (P ?? .8) && opts.some(x => x.id === good), r = hit ? good : opts.filter(x => x.id !== good)[Math.floor(this.rnd() * (opts.length - 1))]?.id || opts[0].id; this.out(`   ? ${o.prompt}  -> ${opts.find(x => x.id === r).text}`); return { id: r, ms: 8000 }; } }
    const prefer = { door: 'run', z: 'hold', zhold: 'hold', false: 'repeat', pickup: 'up', priyas: 'repeat', breaker: 'lights', callum: 'talk', home: 'five', tell: 'true', echo: 'ignore', repeat1: 'repeat', panel: '6', maureen: 'ask', stairs: 'count', last: 'tom', wake: 'yes', argue: 'both', shortly: 'real', ashing: 'talk', log: 'both', ellen: 'rest', kphone: 'answer', tom: 'bed', screen: 'tell', drawer: 'open', ask19: 'repeat', seven: 'hold', vanish: 'ring', logz: 'log', graham: 'alone', again: 'up', berth: 'repeat', pass: 'book', oncall: 'notes', back: 'ok', back6: 'ok', names: 'both', missing: 'tell', chair: 'no', strike: 'no', promise: 'go', false5: 'repeat', pickup5: 'up', first: 'run', thanks: 'names', director1: 'own', director2: 'vouch', director3: 'back', stair: 'name', wave: 'light', mug: 'make', cab: 'told', over: this.kind === 'careful' ? (this.rnd() < (g.noted(32) ? .9 : .75) ? g.s.flags.variant : g.s.flags.variant === 'door' ? 'phone' : 'door') : this.rnd() < .5 ? 'door' : 'phone' }[o.id]; if (o.id === 'over' && this.kind === 'careful' && opts.some(x => x.id === 'name') && this.rnd() < 0.5) { this.sec += 6; return { id: 'name', ms: 9000 }; }
    if (g.s.night >= 3) { let r = (g.s.night >= 4 ? atLast : atBoard)(this, o); if (r && !opts.some(x => x.id === r)) r = null; if (r) { this.out(`   ? ${o.prompt}  -> ${opts.find(x => x.id === r).text}`); return { id: r, ms: 7000 }; } }
    if (g.s.night === 2) { let r = atGate(this, o, g); if (r && !opts.some(x => x.id === r)) r = null; if (r) { this.out(`   ? ${o.prompt}  -> ${opts.find(x => x.id === r).text}`); return { id: r, ms: 7000 }; } }
    { const b = opts.find(x => x.notyours); if (b) { if (this.rnd() < { careful: .06, none: .22, guess: .35 }[this.kind]) return { id: b.id, ms: 3000 }; o = { ...o, options: opts.filter(x => !x.notyours) }; return this.choose(o, g); } }
    if (this.kind === 'careful' && o.id === 'believe') { this.sec += 6; const l = g.s.said.slice(-8).find(l => /ourteen/.test(l.text))?.who; if (this.rnd() < .7 && l && l !== 'priya') return { id: l, ms: 9000 }; }
    if (this.kind === 'careful' && ['repeat', 'repeatwhat'].includes(o.id)) { this.sec += 8; if (this.rnd() < .85) return { id: o.id === 'repeat' ? 'no' : 'yes', ms: 9000 }; }
    if (this.kind === 'careful' && o.id === 'lean') { this.sec += 8; const h = Object.entries(g.s.hab).sort((a, b) => b[1] - a[1])[0][0]; if (this.rnd() < .6 && opts.some(x => x.id === h)) return { id: h, ms: 9000 }; }
    const F = this.force; if (F?.[o.id]) { const v = { real: g.s.flags.variant, fake: g.s.flags.variant === 'door' ? 'phone' : 'door' }[F[o.id]] || F[o.id]; if (opts.some(x => x.id === v)) return { id: v, ms: 8000 }; }
    if (this.kind === 'guess') id = opts[Math.floor(this.rnd() * opts.length)].id;
    else if (o.id === 'panel' && g.s.lights.control && opts.some(x => x.id === '4')) id = '4';
    else if (this.kind === 'none') id = this.rnd() < 0.6 && opts.find(x => x.id === prefer) ? prefer : opts[Math.floor(this.rnd() * opts.length)].id;
    else id = opts.find(x => x.id === prefer && this.rnd() < 0.85) ? prefer : opts[Math.floor(this.rnd() * opts.length)].id;
    this.out(`   ? ${o.prompt}  -> ${opts.find(x => x.id === id).text}`);
    return { id, ms: this.kind === 'guess' ? 1500 : 6000 + this.rnd() * 9000 };
  }
  async truth(p) { this.sec += 7; const u = { callum: 'cat called tannoy', priya: 'priya raman counts the stairs', graham: 'graham tull retires in march' }[p]; return this.kind === 'careful' || this.rnd() < 0.5 ? u : 'he is nice'; }
  async rota(u, g) { this.sec += 10; this.c('rota'); const ok = this.force?.rota === 0 ? 0 : this.kind === 'careful' ? 0.98 : this.kind === 'none' ? 0.5 : 0.15; return this.rnd() < ok ? { graham: 'Graham Tull retires in March', priya: 'Priya Raman counts stairs', callum: 'Callum Reeve cat Tannoy' }[u.id] : 'someone who was nice'; }
  sure5(g, x) { const n = g.boss.n; let b = g.s.before; for (let k = 4; b && k > n; k--) b = b.before; return this.kind !== 'guess' && !(g.s.dark5 && (x.dk ??= this.rnd() < .5)) && g.linesFor(x.id, b?.book || []).length > 0; }
  async handover(o, g) { this.sec += 14;
    if (g.boss?.id === 'self') { const B = g.boss, X = B.page.find(x => x.was), slip = this.rnd() < (this.kind === 'careful' ? .04 : .2), K = x => B.told[x.id] || this.sure5(g, x); let r; if (o.id === 'self') { const un = B.page.filter(x => !K(x)); r = X && K(X) && !slip ? o.right : un.length || slip ? [...(un.length ? un : B.page).map(x => x.text), o.options.at(-1)][Math.floor(this.rnd() * ((un.length || 3) + 1))] : o.right; } else r = K(X) && !slip ? o.right : o.options[Math.floor(this.rnd() * o.options.length)]; this.out(`   ## ${o.q}? ${r}${r === o.right ? '' : '  (WRONG)'}`); return r; } if (o.id === 'you') return o.options[0]; this.c('asked'); const old = g.s.night === 4 && o.id < 400, p = old ? Math.max(1.1 / o.options.length, this.kind === 'careful' ? .78 : this.kind === 'none' ? .5 : .28) : g.noted(o.id) ? 0.95 : this.kind === 'guess' ? 0.3 : this.mem[o.id] ? 0.8 : 0.3, ok = this.rnd() < p; this.out(`   ## ${o.q}? ${ok ? 'right' : 'wrong'}`); return ok ? g.F(o.id).a : o.options.find(x => x !== g.F(o.id).a); }
  async pickIncident(l, u, g) { this.sec += 4 + l.length * 1.5; const real = l.filter(i => !i.false), fake = l.filter(i => i.false), fit = i => ({ graham: ['fleet', 'track'], priya: ['crew'], callum: ['info'], you: ['fleet', 'crew', 'info', 'track'] })[u?.id]?.includes(i.kind) ? 0 : 6; let i;
    if (this.kind === 'guess') i = l[Math.floor(this.rnd() * l.length)]; else if (!u) i = fake.length && this.rnd() < (this.kind === 'careful' ? .95 : .6) ? fake[0] : real.at(-1) || l[0]; else if (u === 'fifth') i = l[0]; else i = (real.length && this.rnd() < (this.kind === 'careful' ? .93 : .7) ? real : l).slice().sort((a, b) => a.at + fit(a) - b.at - fit(b))[0]; this.out(`   -- ${!u ? 'let go' : u === 'fifth' ? 'FIFTH' : u.id} : ${i.name}, ${i.place}`); return i.id; }
  async pickPlace(l, g) { this.sec += 2; if (g?.s.chapter >= 5) { const f = g.s.flags; if (!f.points && (g.s.chapter === 6 || g.s.t >= 389)) return 'wendy'; if (!f.ready) return 'dez'; } return (l.find(x => x.id === 'wendy') || l[0]).id; } async pickPerson(l) { this.sec += 2; return l[0]; } async pickRoom(l) { this.sec += 2; return l[0]; }
  async learn(u, l) { this.sec += 7; return l[Math.floor(this.rnd() * l.length)].id; }
  near(o, u, to, g) { const gr = g.grid(), d = p => path(gr, p, to)?.length ?? 99; const b = o.reach.map(t => [d([t.x, t.z]), t]).sort((a, c) => a[0] - c[0])[0]; return b && b[0] < d(u.pos) ? { type: 'move', to: [b[1].x, b[1].z] } : null; }
  // One go for the whole team: they look at the panel once, then hand the jobs out. When it's quiet, nobody hands out jobs for the sake of it.
  async crew(list, g) {
    if (this.goNo !== g.goNo) { this.goNo = g.goNo; this.fin = new Set(); this.sec += this.kind === 'guess' ? 2.5 : 4; this.c('goes'); this.goAt = this.sec; }
    // somebody with a go in hand: save it for when it's going badly
    if (this.kind !== 'guess') for (const o of list) if (o.ok && !o.canAct && o.jobs.length && o.u.set && g.s.night !== 3 && !(this.held_ ||= {})[g.goNo + o.id] && (g.boss ? g.boss.n >= 2 : ['control', 'corridor', 'kitchen'].includes(g.s.relief.on && g.s.relief.room) || g.team().some(u => u.fading))) { this.held_[g.goNo + o.id] = 1; if (this.rnd() < (this.kind === 'careful' ? .8 : .45)) { this.c('ahead'); this.fin.delete(o.id); return { type: 'ahead', unit: o.id }; } }
    for (const id of ['graham', 'priya', 'callum', 'you']) { const o = list.find(x => x.id === id); if (!o?.ok || this.fin.has(id) || !o.canMove && !o.canAct) continue; if (id !== 'you') { this.c('offered'); if (g.still && !o.jobs.length && this.kind !== 'guess' && !(this.idle ||= {})[g.goNo + id] && ((this.idle[g.goNo + id] = 1), this.rnd() < 0.75)) { this.fin.add(id); continue; } } const cmd = await this.turn(o.u, o, g); if (cmd.type === 'end') { this.fin.add(id); continue; } if (cmd.type === 'act') this.c(id === 'you' ? 'youacts' : 'theiracts'); return { ...cmd, unit: id }; }
    this.sec += 0.6; return { type: 'end' };
  }
  async turn(u, o, g) {
    this.sec += this.kind === 'guess' ? 1.8 : 3; if (o.canMove && o.canAct) this.c('turns');
    const can = id => { const a = o.abilities.find(a => a.id === id); return o.canAct && a && !a.why; }, act = id => ({ type: 'act', id }), s = g.s, room = g.roomOf(u);
    if (g.boss && this.kind !== 'guess') { const r = this.showdown(u, o, g); if (r) return r; const f = g.team().find(x => x.fading); if (u.id === 'you' && f && !this.tried?.[s.t + 'b']) { (this.tried ||= {})[s.t + 'b'] = 1; return { type: 'rota', who: f.id }; } return { type: 'end' }; }
    let cmd, idle;
    if (this.kind === 'guess') { const k = this.rnd(); if (o.canMove && o.reach.length && k < 0.35) { const t = o.reach[Math.floor(this.rnd() * o.reach.length)]; cmd = { type: 'move', to: [t.x, t.z] }; } else { const l = o.abilities.filter(a => !a.why); cmd = o.canAct && l.length ? act(l[Math.floor(this.rnd() * l.length)].id) : { type: 'end' }; } }
    else {
      const fade = Object.values(s.units).find(x => x.active && x.fading); if (u.id === 'you' && fade && !this.tried?.[s.t]) { (this.tried ||= {})[s.t] = 1; return { type: 'rota', who: fade.id }; }
      if (u.id === 'you' && !process.env.NOCUP && !(s.relief.on && ['control', 'corridor', 'kitchen'].includes(s.relief.room))) { const e = energy(g); if (can('coffee') && e < (this.kind === 'careful' ? 62 : 30) && !(s.kicks || []).length && !(s.night === 3 && this.kind === 'careful' && openJobs(g).length > 2)) return act('coffee'); if (can('snack') && e < (this.kind === 'careful' ? 30 : 18)) return act('snack'); }
      idle = () => { if (process.env.NOIDLE) return null; const a = ['natter', 'spares', 'ringround', 'scripts', 'loo'].find(can); return a && this.rnd() < (this.kind === 'careful' ? .75 : .4) ? act(a) : null; };
      if (s.night === 3 && !openJobs(g).length) { const c = idle(); if (c) return c; }
      if (s.night === 3 && this.kind !== 'guess') { const l = openJobs(g), fake = l.some(i => i.false), real = l.some(i => !i.false); if (u.id === 'you' && can('letgo') && fake && this.rnd() < (this.kind === 'careful' ? .8 : .35)) return act('letgo'); if (u.id === 'you' && can('give') && real && l.length > 2 && this.rnd() < (this.kind === 'careful' ? .04 : .35)) return act('give'); if (can('take') && (real || this.rnd() < .2)) return act('take'); if (can('chase') && this.rnd() < .7) return act('chase'); if (can('lend') && this.rnd() < (this.kind === 'careful' ? .6 : .3)) return act('lend'); if (can('tellall') && l.length > 1) return act('tellall'); return { type: 'end' }; }
      if (s.part === 17 && u.id === 'you') { const f = s.flags, to = !f.sheet11 ? ['equip', SPOTS.panel] : !f.pad ? ['kitchen', SPOTS.kitchen] : !f.sheet && (this.kind === 'careful' || this.rnd() < .5) ? ['roof', SPOTS.roof] : ['control', SPOTS.duty]; if (o.canMove && room !== to[0]) { const m = this.near(o, u, to[1], g); if (m) return m; } }
      if (s.night === 2 && can('showout') && s.visitors.some(v => v.false) && this.rnd() < (this.kind === 'careful' ? .8 : .4)) return act('showout');
      if (s.chapter === 1) {
        if (u.id === 'graham') cmd = can('diagnose') ? act('diagnose') : o.canMove && room !== 'control' ? this.near(o, u, SPOTS.fleet, g) : null;
        else if (u.id === 'you') cmd = s.flags.diag && can('makecall') ? act('makecall') : (s.flags.door || !s.flags.held) && can('ring') ? act('ring') : null;
        else if (u.id === 'callum') cmd = !s.flags.announced && can('announce') ? act('announce') : null;
      } else if (this.force?.nosy && s.chapter >= 4 && u.id === 'you' && (!s.seen.includes(25) || s.chapter >= 5 && !s.seen.includes(34))) {
        const to = !s.seen.includes(25) ? 'equip' : 'roof'; cmd = room === to && can('walkround') ? act('walkround') : o.canMove && room !== to ? this.near(o, u, SPOTS[to === 'equip' ? 'panel' : to], g) : null; this.trail = (this.trail || '') + ` ${s.chapter}:${s.t}:${room}>${cmd ? cmd.type || cmd.id || JSON.stringify(cmd).slice(0, 40) : 'none'}`;
      } else if (s.chapter === 2) {
        const f = s.flags;
        if (u.id === 'graham') cmd = can('talk') ? act('talk') : can('diagnose') ? act('diagnose') : null;
        else if (u.id === 'you') cmd = can('makecall') && (f.diag2 || this.rnd() < .4) ? act('makecall') : can('ring') && this.rnd() < .25 ? act('ring') : null;
        else if (u.id === 'priya') cmd = can('cover') ? act('cover') : can('taxi') ? act('taxi') : null;
        else cmd = can('screens') && this.rnd() < .3 ? act('screens') : can('announce') && this.rnd() < .4 ? act('announce') : null;
      } else if (s.chapter === 3) {
        if (u.id === 'graham') cmd = can('diagnose') && this.rnd() < .6 ? act('diagnose') : null;
        else if (u.id === 'you') cmd = can('ring') && this.rnd() < .5 ? act('ring') : can('makecall') ? act('makecall') : can('walkround') && this.rnd() < .3 ? act('walkround') : null;
        else if (u.id === 'callum') cmd = can('screens') && this.rnd() < .5 ? act('screens') : can('listen') ? act('listen') : null;
        else cmd = can('rollcall') && this.rnd() < .3 ? act('rollcall') : null;
      } else if ((s.night || 1) === 1 && s.chapter === 5 && u.id === 'you' && can('ring') && (!s.flags.ready && !s.timers.some(t => t.label === '016 ready') || !s.flags.points && s.t >= 389)) cmd = act('ring');
      else if (s.chapter === 5 && u.id === 'you' && this.kind === 'careful' && !s.flags.sheet && s.seen.includes(33) && s.t < 385 && s.relief.room === 'roof' === false && o.canMove && this.rnd() < .5) cmd = this.near(o, u, SPOTS.roof, g);
      else if (s.chapter === 5 && u.id === 'priya' && can('cover')) cmd = act('cover');
      else if (s.chapter === 5 && u.id === 'graham' && can('panels')) cmd = act('panels');
      else if (s.chapter === 5 && u.id === 'graham' && !g.lit('control') && o.canMove && room !== 'equip') cmd = this.near(o, u, SPOTS.panel, g);
      else if (s.chapter === 6) cmd = u.id === 'you' && can('ring') && (!s.flags.points || !s.flags.ready) ? act('ring') : u.id === 'priya' && can('cover') ? act('cover') : null;
      else {
        const home = o.canMove && room !== 'control' ? this.near(o, u, SPOTS[u.id === 'you' ? 'duty' : PEOPLE[u.id].spot], g) : null;
        if (u.id === 'graham') { if (!s.lights.control || !s.phones) cmd = can('panels') ? act('panels') : o.canMove && room !== 'equip' ? this.near(o, u, SPOTS.panel, g) : can('diagnose') && this.rnd() < 0.3 ? act('diagnose') : null; else cmd = home || (can('swap') && s.line.hold < s.t + 12 ? act('swap') : can('old') ? act('old') : null); }
        else if (u.id === 'you') cmd = home || (can('ring') && s.line.hold < s.t + 10 ? act('ring') : can('challenge') && ['corridor', 'control'].includes(s.relief.room) ? act('challenge') : can('steady') ? act('steady') : g.team().some(x => x.fear > 55) && can('makecall') ? act('makecall') : null);
        else if (u.id === 'priya') cmd = home || (can('taxi') && s.line.hold < s.t + 18 ? act('taxi') : can('rollcall') && this.rnd() < 0.5 ? act('rollcall') : null);
        else cmd = home || (can('announce') && g.team().some(x => x.fear > 50) ? act('announce') : can('listen') && this.rnd() < 0.5 ? act('listen') : can('screens') && this.rnd() < 0.5 ? act('screens') : null);
      }
    }
    if (!cmd && this.kind !== 'guess' && !g.only) cmd = idle();
    cmd ||= { type: 'end' }; this.out(`   > ${clock(s.t)} ${u.id} ${cmd.type} ${cmd.id || cmd.to || ''}`); return cmd;
  }
}
export const NIGHT1 = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6];
const CH = [[1, chapter1], [2, chapter2], [3, chapter3], [4, chapter4], [5, chapter5], [6, chapter6]];
export async function play(kind, seed, log, diff = 'normal', force = null) {
  const io = Object.assign(new Bot(kind, seed, log), { force }), g = new Game(io, { seed, difficulty: diff, name: 'Sam Carter' }), T = {}, W = {}, C = {};
  for (const [n, f] of CH) { if (g.s.over) break; const a = io.sec, w = g.stats.words; const json = g.save(); JSON.parse(json); await f(g); T[n] = io.sec - a; W[n] = g.stats.words - w; C[n] = [g.level, Math.round(g.s.conf)]; }
  return { kind, seed, T, W, C, total: io.sec, words: g.stats.words, st: g.stats, over: io.end, at: g.s.chapter, notes: g.useful() + '/' + g.s.seen.length, useful: g.useful(), tier: g.tier(), lv: g.level, count: io.count, lost: g.s.flags.lost || [], first: g.s.flags.first, ch: g.s.choices, g };
}
if (process.argv[1].endsWith('bot.mjs')) {
  const [, , mode, seed, kind, diff] = process.argv;
  if (mode === 'one') { const r = await play(kind || 'careful', +seed || 1, true, diff); delete r.g; console.log(JSON.stringify(r, null, 1)); }
  else {
    const N = +mode || 100, avg = (a, f) => (a.reduce((n, x) => n + f(x), 0) / a.length);
    for (const d of ['easy', 'normal', 'hard']) for (const k of ['careful', 'none', 'guess']) {
      const R = []; for (let i = 1; i <= N; i++) { try { R.push(await play(k, i, false, d)); } catch (e) { process.exitCode = 1; const m = e.stack.split('\n').slice(0, 4).join('\n'); (globalThis.seen ||= new Set()); if (!seen.has(m)) { seen.add(m); console.log('CRASH', d, k, i, m); } } }
      const m = x => x.toFixed(1), E = {}; for (const r of R) E[r.over] = (E[r.over] || 0) + 1;
      const got = n => R.filter(r => r.T[n]), t = n => { const q = got(n); return q.length ? m(avg(q, r => r.T[n]) / 60) : '-'; };
      console.log(`${d.padEnd(6)} ${k.padEnd(8)} TOTAL ${m(avg(R.filter(r => r.at === 6), r => r.total) / 60)}m  ch ${[1, 2, 3, 4, 5, 6].map(t).join(' ')}  words ${Math.round(avg(R, r => r.words))}  got to ch5 ${Math.round(100 * got(5).length / R.length)}% ch6 ${Math.round(100 * got(6).length / R.length)}%  useful ${m(avg(R, r => r.useful))} desk ${m(avg(R, r => r.st.desk || 0))} lost ${m(avg(R, r => r.lost.length))} big ${m(avg(R, r => r.st.big))} small ${m(avg(R, r => r.st.small))} turns ${m(avg(R, r => r.st.turns))}\n        ${Object.entries(E).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v * 100 / R.length) + '%').join(', ')}`);
    }
  }
}
