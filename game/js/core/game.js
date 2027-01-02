// NIGHT TURN: the rules. No drawing in here, so it can be played by a person or by an automatic tester.
import { quietLine } from '../content/quiet.js';
import * as M from './map.js';
import * as N from './notes.js';
import { FACTS } from '../content/facts.js';
import { PEOPLE, TEAM } from '../content/people.js';
import { oddity } from '../content/odd.js';
import { together, look, outcome } from '../content/teamwork.js';
import { catTurn, catList, strayCat } from '../content/cat.js';
import { quietList, useIt } from '../content/chat.js';
import { strange } from '../content/tired.js';
import { tire, nap, wakeUp, awakeList, breather, alsoAwake, woozy } from '../content/awake.js';
import { mail } from '../content/mail.js';
import { ABILITIES, STARTING, LEARN } from './abilities.js';
import { borrowed, habit } from '../content/mind.js';
import { ownThing, ownWants, directorDue, director } from '../content/trust.js';

export const DIFFICULTY = {
  easy:   { name: 'Gentle', relief: 1.2, dither: 0, fade: 4, ink: true, rub: false, first: 1, doubt: 0.9 },
  normal: { name: 'Normal', relief: 0.74, dither: 1, fade: 3, ink: true, rub: true, first: 2, doubt: 1.2 },
  hard:   { name: 'Harsh',  relief: 0.6, dither: 0.7, fade: 2, ink: false, rub: true, first: 3, doubt: 1.45 },
};
export const clock = t => { const m = ((22 * 60 + Math.floor(t)) % 1440 + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const at = s => { const [h, m] = s.split(':').map(Number); return ((h * 60 + m) - 22 * 60 + 1440) % 1440; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const GAP = 4; // how many minutes things leave each other
// Answers that are things you do, and not things you say.
const DOING = /^(Face the|Let it (ring|flash|go)\b|Let it bang|Let him sleep|Look (in it|away|at the calendar)|Say (nothing|who it is)|Pick it up|Answer it|Go and |Wake him|Wake up|Ask (him|Tom|for|Callum to)|Leave (it|him)( be| alone| where| until| as| on|\.?$)|Prop it|Shut (it|the)|Count them|Open the door to|Keep (the door|every|them)|Slide it|I\u2019ll take it$|Give (it|the) |Put (him|the phone|it in|it down|them)|Hang up|Wave|Hold your notebook|Step down|Go back up|Don\u2019t (say|read)|Sit (there|up)|Strike|Write |Mine\u2019s already|Thank them|Clear the|Hand over to|Read (it|him)|Tear the|Ignore|Bin it|Rule it|Sign it|Ring the on-call|Make a tea|None of them|Tonight\.|Run it\. On time|Get a|Turn (it|your)|Say something else\.?$)/;
// You've rung somebody twice, and nothing's changed. They say so, instead of saying the same thing again word for word.
const STILL = {
  wendy: ['Saltry panel. It is all exactly as it was when you last rang.', 'Saltry panel. Nothing has changed here. I should have rung you if it had.', 'Saltry panel. You are very thorough tonight. Nothing has changed.'],
  ellen: ['It\u2019s just the same here as the last time you rang. It\u2019s nice to hear a voice, though.', 'There\u2019s nothing new to tell you. I\u2019ll ring you if there is, I promise.'],
  dez: ['It\u2019s the same as last time, boss. I\u2019d have rung you.', 'Nothing\u2019s changed down here since you last rang, boss.', 'You do worry, boss. It\u2019s all the same down here.'],
  len: ['Astley. I\u2019ve got nothing new for you since last time.', 'Astley. You\u2019ve rung me about this already, you know. It hasn\u2019t changed.'],
  gordon: ['Garrod. One, it\u2019s you again. Two, nothing\u2019s changed. And three, goodnight.', 'Garrod. One, I\u2019ve already told you. Two, I was asleep.'],
  tom: ['It\u2019s just the same here. Thank you for checking, though.'],
};
const PAGE = 30; // lines in the notebook, for one night
// Somebody notices when you've used half of it, while there's still time to do something about it. Once a night.
async function halfway(g) {
  const s = g.s, f = s.flags; if (f.half || f.early || g.left() > 15 || s.relief.on && s.relief.room === 'control') return; f.half = true; const early = s.t < 240, n = s.night || 1;
  if (!await g.one({ graham: [early ? 'You\u2019re halfway through that notebook, and you\u2019re not halfway through the night. Strike a line out if you don\u2019t need it. You\u2019ll get the space back.' : 'That notebook\u2019s half gone. Strike a line out if you don\u2019t need it. You\u2019ll get the space back.', 'You\u2019re on the second half of that notebook. Go easy. Strike one out if it\u2019s finished with.', 'That\u2019s half your notebook gone. I\u2019d start crossing things off.', 'Half a notebook left. That\u2019s more than I\u2019ve got.'][n - 1] || 'That\u2019s half your notebook gone.', priya: 'You\u2019ve used half that notebook. I can see it from here. If you\u2019re done with a line, strike it out, and you get it back.', callum: 'Sorry, only you\u2019re halfway through your notebook. You can strike a line out, can\u2019t you? I think you get the space back.' })) return;
  await g.chat(['graham', 'priya'], [['priya', ['Have you been counting?', 'He counts my biscuits as well.', 'He\u2019s counting again.', 'Don\u2019t say that, Graham.'][n - 1] || 'He\u2019s counting again.', '~']]);
}
export class Game {
  constructor(io, opts = {}) {
    this.io = io; this.opts = { difficulty: 'normal', scares: true, ...opts };
    this.D = DIFFICULTY[this.opts.difficulty];
    this.seed = opts.seed ?? (Date.now() >>> 0);
    this.s = this.fresh(opts.name || 'Alex Mercer');
    this.stats = { turns: 0, words: 0, big: 0, small: 0, notes: 0, ladder: 0 };
  }
  fresh(name) {
    const unit = (id, x) => ({ id, pos: [...M.SPOTS[PEOPLE[id].spot]], ready: 0, fear: 10, trust: 50, active: true, gone: false, uses: 0, known: [], taken: [], lured: null, face: [0, 1], ...x });
    return {
      name, t: 0, chapter: 0, conf: 48, bluff: 0,
      book: [], seen: [], altered: [], said: [],
      units: { you: unit('you'), graham: unit('graham'), priya: unit('priya'), callum: unit('callum') },
      visitors: [], phantoms: [],
      power: 'main', lights: {}, emOut: {}, iso: {}, flick: {}, torch: null, phones: true, falseDoor: false,
      relief: { on: false, room: 'roof', next: 1e9, hits: 0, returns: 0 }, dawn: 0,
      timers: [], line: this.freshLine(), todo: [], choices: {}, backed: {}, flags: {}, combos: {},
      wide: 0, listen: 0, dead: 0,
    };
  }
  freshLine() {
    return { roads: { 1: '001', 2: '002', 3: '021', 4: '005', 5: '008', 6: '010', 7: '004', 8: '012', 9: '015', 10: '018', 11: '016', 12: '023' }, trains: [], hold: 1e9, taken: [], watch: 0 };
  }
  setDifficulty(d) { this.opts.difficulty = d; this.D = DIFFICULTY[d]; }
  rnd() { let t = this.seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  // Goes round the whole list before anything's said twice.
  // `first`: the first one's always the first one (the others say "again").
  // One of these, and not one you've had. It goes by the nights before this one as well, so nobody says the same thing in the same words two nights running unless they've run out.
  vary(k, a, first) { const U = (this.s.used ||= {}), old = []; for (let b = this.s.before; b; b = b.before) old.push(...(b.used?.[k] || [])); let u = U[k] || []; if (u.length >= a.length) u = u.slice(-1); let l = a.map((x, i) => i).filter(i => !u.includes(i)); const i = first && !(U[k] || []).length && !old.includes(0) ? 0 : (l = l.some(i => !old.includes(i)) ? l.filter(i => !old.includes(i)) : l)[Math.floor(this.rnd() * l.length)]; U[k] = [...u, i]; return a[i]; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  save() { return JSON.stringify({ s: { ...this.s, timers: [] }, seed: this.seed, opts: this.opts, stats: this.stats }); }
  static load(io, json) { const d = JSON.parse(json), g = new Game(io, { ...d.opts, seed: d.seed, name: d.s.name }); g.s = d.s; g.stats = d.stats; return g; }

  // ---------- people ----------
  get first() { return this.s.name.split(' ')[0]; }
  person(id) { return id === 'you' ? { ...PEOPLE.you, full: this.s.name, first: this.first } : PEOPLE[id]; }
  unit(id) { return this.s.units[id]; }
  get you() { return this.s.units.you; }
  team() { return TEAM.map(id => this.s.units[id]).filter(u => u.active); }
  grid() { return M.buildGrid(this.s.falseDoor, this.s.flags.roof); }
  roomOf(u) { return M.roomAt(this.grid(), ...u.pos); }
  inRoom(r) { return Object.values(this.s.units).filter(u => u.active && this.roomOf(u) === r); }
  fear(u, d) { if (typeof u === 'string') u = this.unit(u); if (!u || u.id === 'you') return; u.fear = clamp(u.fear + d, 0, 100); }
  // Hard to earn, easy to lose. The screen shows it as a bar, never a number.
  trust(u, d) { if (typeof u === 'string') u = this.unit(u); if (!u || u.id === 'you' || !u.active || !d) return; if (d > 0) d *= clamp((104 - u.trust) / 62, 0.12, 1); else d *= this.D.doubt; const was = u.trust; u.trust = clamp(u.trust + d, 0, 100); this.io.trust?.(u.id, u.trust - was, this); }
  trustAll(d) { for (const u of this.team()) this.trust(u, d); }
  fearAll(d) { for (const u of this.team()) this.fear(u, d); }
  frozen(u) { return u.id !== 'you' && u.fear >= 80; }
  // They walk there if you're watching. `cut` is for when nobody's supposed to see how they got there.
  place(id, spot, face, cut) { const u = this.unit(id); if (cut) this.io.cut?.(); u.pos = [...(typeof spot === 'string' ? M.SPOTS[spot] : spot)]; if (face) u.face = face; this.io.sync(this); }

  // ---------- confidence: never shown as a number ----------
  get level() { const c = this.s.conf + this.s.bluff; return c >= 64 ? 'steady' : c >= 36 ? 'unsure' : 'shaken'; }
  get bold() { return this.s.conf + this.s.bluff >= 60; }
  conf(d) { const was = this.level; if (d > 0) d *= clamp((92 - this.s.conf) / 40, 0.05, 1); else if (this.s.conf < 30) d *= 0.5; this.s.conf = clamp(this.s.conf + d, 0, 100); if (this.level !== was) this.io.sync(this); }
  range() { return this.s.t < this.s.wide ? 99 : { steady: 99, unsure: 11, shaken: 5 }[this.level]; }
  inRange(u) { return u.id === 'you' || M.dist(u.pos, this.you.pos) <= this.range(); }
  base(u) { if (this.s.night === 3) return u.id === 'you' ? { steady: 1, unsure: 2, shaken: 4 }[this.level] : 1 + Math.floor(u.fear / 30); return u.id === 'you' ? { steady: 5, unsure: 7, shaken: 11 }[this.level] + (this.s.night === 2 && this.s.chapter === 4 ? 3 : !(this.s.night > 1) && this.s.chapter === 5 ? 2 : 0) /* so that there's something in every go */ : 8 + Math.floor(u.fear / 25); }

  // ---------- notes ----------
  F(id) { const f = FACTS[id]; return f.dyn ? { ...f, ...f.dyn(this) } : f; }
  factKeys(id) { const f = this.F(id); return { ...f, keys: f.keys.map(g => g.flatMap(k => k === 'YOU' ? ['pp:' + this.s.name] : [k])) }; }
  noted(id) { return this.linesFor(id).length > 0; }
  // The lines that count as having written a fact down. Two lines written one after the other, about the same time, can do it between them.
  linesFor(id, book = this.s.book) {
    const f = this.factKeys(id), l = book.filter(n => !n.struck && !n.forged), one = l.filter(n => N.matches(f, n.text)); if (one.length) return one;
    for (let i = l.length - 1; i > 0; i--) for (const j of [i - 1, i - 2]) if (j >= 0 && l[i].t - l[j].t <= 5 && N.together(f, l[j].text, l[i].text)) return [l[j], l[i]];
    return [];
  }
  hits(text) { return this.s.seen.filter(id => N.matches(this.factKeys(id), text)); }
  useful() { return this.s.seen.filter(id => this.noted(id)).length; }
  strength() { const a = this.s.seen.length; return a ? this.useful() / a : 0; }
  // On the last night, the other three notebooks count as well.
  tier() { const r = this.strength(), t = r >= 0.65 ? 3 : r >= 0.36 ? 2 : r >= 0.13 ? 1 : 0; if (this.s.night !== 4) return t; let n = 0; for (let b = this.s.before; b; b = b.before) if ((b.book || []).length >= 4) n++; return Math.max(t, [0, 1, 2, 2][n]); }
  heard(ids) { for (const id of ids || []) if (!this.s.seen.includes(id)) this.s.seen.push(id); }
  isAltered(id) { return this.s.altered.includes(id) && !this.noted(id); }
  // Between chapters, a few things nobody wrote down quietly become something else.
  drift(n) { const out = []; for (let i = 0; i < n; i++) { const id = this.decay(true); if (id) out.push(id); } return out; }
  // One line appears in the notebook that you never wrote. Its time gives it away: you hadn't signed on yet.
  forge(text, t) { const b = this.s.book; b.splice(Math.max(0, b.length - 2), 0, { text, t, struck: false, ink: true, forged: true }); this.io.sync(this); return true; }
  clearHooks() { for (const u of Object.values(this.s.units)) { u.lured = null; u.stuck = 0; } // a new chapter, so anybody who'd been led off is back
    for (const k of ['canDiagnose', 'diagnose', 'canTalk', 'talkThrough', 'canCover', 'findCover', 'places', 'search', 'breaker', 'openIssue', 'onArrive', 'falseCall', 'canTaxi', 'sendTaxi', 'canSwap', 'swapUnits', 'screensNow', 'announceNow', 'speech']) this[k] = null; this.places = () => []; }
  fact(id, right, wrong) { return this.isAltered(id) ? (wrong ?? FACTS[id].alt) : right; }
  write(text) {
    text = String(text).trim().slice(0, 90); if (!text || !this.left()) return false;
    for (const id in FACTS) if (FACTS[id].visual && (FACTS[id].night || 1) === (this.s.night || 1) && this.s.chapter >= FACTS[id].ch && N.matches(this.factKeys(id), text)) this.heard([+id]);
    const h = this.hits(text), note = { text, t: this.s.t, struck: false, ink: h.length > 0 || TEAM.some(id => this.knows(id, text)) };
    this.s.book.push(note); this.refreshInk(); this.stats.notes++; habit(this, 'book', 1);
    if (this.phaseOn) { this.you.ready += 2; this.debt = (this.debt || 0) + 2; } else this.s.t += 1;
    this.io.sync(this);
    return note;
  }
  refreshInk() { for (const n of this.s.book) if (!n.ink && !n.forged) n.ink = this.hits(n.text).length > 0 || TEAM.some(id => this.knows(id, n.text)); if (this.s.book.some(n => !n.ink && !n.struck)) for (const id of this.s.seen) for (const n of this.linesFor(id)) n.ink = true; }
  strike(i) {
    const n = this.s.book[i]; if (!n || n.struck) return false;
    n.struck = true;
    if (n.forged) { this.s.flags.forgedStruck = true; this.conf(8); if (this.s.relief.on) this.s.relief.next += 6; this.io.fx('forgedstruck'); }
    else if (this.s.relief.on && n.ink) { this.s.relief.next += 3 * 3; this.io.fx('strike'); }
    this.io.sync(this); return true;
  }
  // What you write about somebody keeps them here once. Then it comes for the line instead.
  async rub() { this.beats = (this.beats || 0) + 1;
    const who = this.team().filter(u => !u.fading && this.protectedPerson(u.id)).sort((a, b) => a.trust - b.trust)[0]; if (!who) return false;
    const n = this.s.book.filter(n => !n.struck && this.knows(who.id, n.text)); for (const x of n) { x.struck = true; x.rubbed = true; }
    this.stats.rubbed = (this.stats.rubbed || 0) + 1; this.fear(who, 12); await this.io.relief('rub', who.id, this); this.io.sync(this); return true;
  }
  hasKey(text, k) { return N.has(N.read(text), k); }
  protectedPerson(id) { return this.s.book.some(n => !n.struck && this.knows(id, n.text)); }
  // Every word somebody's used, tonight or any other night. Anything they've told you is a true thing, whether or not it was underlined.
  toldBy(id) {
    const c = this._told ||= {}, k = this.s.said.length; if (c[id]?.k === k) return c[id].w; const w = new Set(N.wordsIn(this.s.said.filter(l => l.who === id).map(l => l.text)));
    for (let b = this.s.before; b; b = b.before) for (const x of b.told?.[id] || []) w.add(x); c[id] = { k, w }; return w;
  }
  knows(id, text) { return N.savesPerson(PEOPLE[id], text, this.toldBy(id)); }
  // Their name off the rota once it's started to go: the first name's all there, and the surname's got holes in it.
  smudged(id) { const [a, ...b] = PEOPLE[id].full.split(' '); return `${a} ${b.join(' ').replace(/[aeiou]/g, '_')}`; }

  // ---------- talking ----------
  async say(who, text, o = {}) {
    if (typeof text === 'object') text = text[{ steady: 's', unsure: 'u', shaken: 'k' }[this.level]] ?? text.s;
    text = text.replaceAll('{you}', this.first).replaceAll('{full}', this.s.name);
    this.heard(o.facts); this.refreshInk();
    if (this.looking && who === 'you' && typeof text === 'string' && !o.facts?.length && this.s.said.some(l => l.who === 'you' && l.text === text)) text = this.vary('looked', ['Nothing I haven\u2019t already seen.', 'It\u2019s the same as the last time I looked.', 'There\u2019s nothing new in here.', 'I\u2019ve already looked in here. I keep looking in here.']);
    if (this.rung) { if (who === this.rung && STILL[who] && !o.wrong && !o.quiet && !o.facts?.length && text.length > 24 && this.s.said.some(l => l.who === who && l.text === text)) text = this.vary('still' + who, STILL[who]); if (who !== 'you') this.rung = null; }
    const plain = text.replace(/\[\[|\]\]/g, '') + (o.finish || '');
    if (who === 'you' && !o.wrong && this.said_ === plain) { this.said_ = null; return; } this.said_ = null;
    this.stats.words += plain.split(/\s+/).length;
    if (TEAM.includes(who) && !this.unit(who).active && !this.unit(who).outside && !o.wrong && !o.quiet && (!o.style || o.style === 'speech')) { if (this.s.night !== 3 || !this.s.board?.length) { this.io.ghost?.(who, plain); return; } who = [...this.team()].sort((a, b) => b.trust - a.trust)[0]?.id || 'you'; } // somebody who's gone never answers
    if (who !== 'relief' && !o.quiet && !o.odd) this.s.said.push({ who, text: plain, style: o.style || 'speech', facts: o.facts || [], t: this.s.t });
    if (!o.odd) this.lastSay = this.s.t; await this.io.say({ who, text, ...o }, this);
    if (o.fear) this.fear(who, o.fear);
  }
  // What you picked, said out loud, so that whoever's next has something to answer. Not if it's a thing you do, and not if you're about to say it anyway.
  async voice(d, id, text) {
    if (d.quiet || !this.you.active || /^(when_|o_|out_|self|seat|tea$|awake)/.test(d.id) || DOING.test(text) || !/[a-z]{2}/.test(text)) return;
    this.said_ = text; if (text.split(' ').length > 4) this.s.said.push({ who: 'you', text, style: 'speech', facts: [] }); await this.io.voice?.(text, this);
  }
  here(id) { const u = this.unit(id); return !!u && u.active && !u.outside && !u.lured; } // somebody who's about, and could chip in
  you_(s, u, k, o) { return this.say('you', { s, u: u ?? s, k: k ?? u ?? s }, o); }

  // One line, from whoever's about to say it. The first one listed who's here gets it.
  async one(lines, o) { if (this.s.over) return null; const id = Object.keys(lines).find(id => this.here(id) && !this.unit(id).fading); if (id) await this.say(id, lines[id], o === '~' ? { auto: 'quip' } : o); return id; }
  // A bit of conversation: [who, what they say, how]. '~' is a short reaction that goes by itself. None of it happens unless everybody in `who` is still about to say their bit.
  async chat(who, lines) { if (this.s.over || !who.every(id => this.here(id) && !this.unit(id).fading)) return false; for (const [id, t, o] of lines) await this.say(id, t, o === '~' ? { auto: 'quip' } : o); return true; }
  // options: [{id, s, u, k, needs:'bold'|'calm', facts:[], lie, own, contra:factId, run}]
  async decide(d) {
    if (d.kind === 'big') await wakeUp(this);
    const lv = this.level, key = { steady: 's', unsure: 'u', shaken: 'k' }[lv];
    let opts = d.options.filter(o => (!o.if || o.if(this)) && !(o.needs === 'bold' && !this.bold) && !(o.needs === 'calm' && lv === 'shaken'));
    if (!opts.length) opts = d.options.slice(0, 1);
    const shown = opts.map(o => ({ id: o.id, text: (o[key] ?? o.s).replaceAll('{you}', this.first), backed: (o.facts || []).some(f => this.noted(f)) }));
    this.stats[d.kind === 'big' ? 'big' : 'small']++;
    this.stats.words += shown.reduce((n, o) => n + o.text.split(/\s+/).length, 0) + (d.prompt || '').split(/\s+/).length;
    const ask = shown => this.io.choose({ id: d.id, kind: d.kind || 'small', prompt: d.prompt, options: shown, who: d.who, style: d.style }, this);
    const extra = d.pure ? null : borrowed(this, shown), at_ = extra && 1 + Math.floor(this.rnd() * shown.length);
    let { id, ms } = await ask(extra ? [...shown.slice(0, at_), extra, ...shown.slice(at_)] : shown);
    if (id === '_borrowed') { this.stats.borrowed = (this.stats.borrowed || 0) + 1; this.io.fx('borrow'); await this.io.say({ who: 'you', text: extra.text, wrong: true }, this); this.conf(-8); this.fearAll(6); this.s.relief.next = Math.max(this.s.t + 1, this.s.relief.next - 4); ({ id, ms } = await ask(shown)); }
    const o = opts.find(x => x.id === id) || opts[0];
    const limit = (d.kind === 'big' ? 38000 : 18000) * (this.D.dither || 1), slow = this.D.dither && ms > limit;
    const backed = !!o.back || (o.facts || []).some(f => this.noted(f)), hasFacts = d.options.some(x => x.facts?.length);
    if (slow) this.trustAll(-2); if (o.lie) this.trustAll(-3); if (o.contra && this.noted(o.contra)) this.trustAll(-4); if (backed && d.kind === 'big') this.trustAll(2);
    if (slow) { this.conf(d.kind === 'big' ? -5 : -3); this.s.flags.dithered = (this.s.flags.dithered || 0) + 1; }
    else this.conf(d.kind === 'big' ? 2 : 0.7);
    if (backed) { this.conf(d.kind === 'big' ? 6 : 3); this.s.backed[d.id] = true; }
    else if (hasFacts && d.kind === 'big' && !slow) this.s.bluff = clamp(this.s.bluff + 9, 0, 34);
    if (o.lie) this.conf(-7);
    if (o.own) this.conf(6);
    if (o.contra && this.noted(o.contra)) this.conf(-9);
    await this.voice(d, o.id, (o[key] ?? o.s).replaceAll('{you}', this.first)); alsoAwake(this, d.id, o.id); this.s.choices[d.id] = o.id; if (o.id === 'up') habit(this, 'phone', 0.8);
    if (o.run) await o.run(this);
    this.io.sync(this);
    return o.id;
  }
  // WHERE IT TURNED. When something goes wrong because of something earlier, this is what the last page says about it. id is the thing you were told and didn't keep.
  // It's about what you knew, and never about what you should have picked.
  because(what, id, then) {
    const s = this.s, L = s.why ||= []; if (L.some(x => x.what === what)) return; let more = then || '';
    if (id != null && !this.noted(id)) { const q = s.said.find(x => x.facts?.includes(+id)), f = this.F(id), n = q && PEOPLE[q.who]?.first, was = s.book.find(x => x.rubbed && this.hits(x.text).includes(+id)), full = q?.t != null && s.book.filter(x => x.t <= q.t).length >= PAGE; if (!q && !f) return;
      more = `${q && q.who !== 'you' && n ? `From ${n}${q.t != null ? `, at ${clock(q.t)}` : ''}: ` : ''}\u201c${f.text}.\u201d ${was ? 'You did write it down. It didn\u2019t stay there.' : full ? 'Your notebook was full by then.' : 'It wasn\u2019t in your notebook.'}`; }
    L.push({ t: s.t, what, then: more });
  }
  // Lines left in the notebook. One that you've struck out yourself doesn't count. One that got rubbed out does.
  left() { return Math.max(0, PAGE - this.s.book.filter(n => !n.struck || n.rubbed).length); }
  setback(n, id) { if (n >= 5) strayCat(this, n >= 9); this.trustAll(-Math.min(7, n * 0.45)); this.conf(-(this.s.backed[id] ? n * 0.3 : n)); }
  collapse() {
    if (!this.s.bluff) return false;
    this.s.conf = clamp(this.s.conf - this.s.bluff * 1.1, 0, 100); this.s.bluff = 0;
    this.io.fx('collapse'); this.io.sync(this); return true;
  }

  // ---------- light and sight ----------
  lit(room) {
    const s = this.s;
    if (s.iso[room] > s.t) return false;
    if (s.power === 'main' || s.lights[room]) return true;
    if (s.power === 'half' && !s.emOut[room]) return true;
    if (s.power === 'emergency' && !s.emOut[room]) return true;
    return !!(s.torch && s.t >= (s.torchOut || 0) && s.units[s.torch]?.active && this.roomOf(s.units[s.torch]) === room);
  }
  // Rule 3: it cannot cross a lit square that someone is watching.
  guarded(from, to) {
    const room = to === 'desk' ? 'control' : to;
    if (this.s.iso[room] > this.s.t) return true;
    if (!this.lit(room)) return false;
    if (from === 'kitchen' && to === 'control') return this.inRoom('control').some(u => !this.frozen(u) && M.dist(u.pos, [14, 10]) <= 4); // nobody watches a door that shouldn't be there
    const g = this.grid(), spot = to === 'desk' ? M.SPOTS.reliefDesk : this.entry(from, to);
    return this.inRoom(room).some(u => !this.frozen(u) && M.sees(g, u.pos, spot)) || this.s.visitors.some(v => v.guest && !v.false && M.roomAt(g, ...v.pos) === room && M.sees(g, v.pos, spot));
  }
  entry(from, to) {
    const d = [...M.DOORS, M.FALSE_DOOR].find(d => (d.a === from && d.b === to) || (d.b === from && d.a === to));
    return d ? [d.x, d.z] : M.SPOTS.landing;
  }

  // ---------- the clock and the turn order ----------
  after(min, label, fn, o = {}) { const t = { t: this.s.t + min, label, fn, hidden: !label, id: ++this._tid || (this._tid = 1), ...o }; this.s.timers.push(t); return t; }
  when(hhmm, label, fn, o = {}) { const t = { t: at(hhmm), label, fn, id: ++this._tid || (this._tid = 1), hidden: true, story: true, ...o }; this.s.timers.push(t); return t; }
  // Things that are meant to happen at a set time (g.when) hang back until the last one's finished with, so that they come one after another and not all on top of each other. `sharp` ones don't wait, because somebody says what time it is. `wait` holds one back until something's been dealt with, or until `by`.
  heldBack(n, until) {
    const r = n.ref, s = this.s; if (n.kind !== 'timer' || !r.story || r.sharp) return false;
    if (r.wait?.() && n.t < (r.by ?? until - 3)) { r.t = Math.min(r.by ?? until - 3, Math.max(n.t, s.t) + 2); return true; }
    const t = (this.spoke ?? -99) + GAP; if (n.t < t && t < until - 2) { r.t = t; return true; }
    // One thing between each go and the next. Anything else that was going to happen hangs on till you've had another go, and a `spare` one doesn't bother if there's something that matters queueing behind it.
    if (s.night === 3 || !this.beats || this.lastGo) return false; const go = Math.max(this.you.ready, s.t) + 0.4; if (go >= until - 2) return !!r.spare && this.forget(r);
    if (r.spare && s.timers.some(x => x !== r && x.story && !x.spare && x.t < go + 4)) return this.forget(r); r.t = go; return true;
  }
  forget(r) { this.s.timers = this.s.timers.filter(x => x !== r); return true; }
  // Some of these tonight, and some another night: `n` of them, picked at random. So no two nights go quite the same way, and none of them has everything in it at once.
  some(n, l) { const q = [...l]; while (q.length > n) q.splice(Math.floor(this.rnd() * q.length), 1); for (const [t, fn, o] of q) this.when(t, '', fn, o); }
  // Nobody's in the middle of anything, and nothing's about to happen. The odd train, an email, or something you've dreamt up can only turn up in one of these.
  get lull() { return this.calm(2.5) && this.s.t - (this.lastSay ?? -99) >= 0.5; }
  calm(n) {
    const s = this.s, next = Math.min(...s.timers.filter(t => !t.tick && !t.due).map(t => t.t), 1e9), jobs = (s.board || []).filter(i => i.state === 'open').length;
    return !this.openIssue && !s.atGate && jobs < 2 && s.t - (this.spoke ?? -99) >= n && next - s.t >= 2;
  }
  // The clock's about to skip over some empty time. If there's anything small to fit in, it goes in the middle of that.
  async aside(next) {
    const s = this.s; if (next - s.t < 5 || next > 1e8 || s.t < (this.asideT ?? -99) || this.only || s.over || s.flags.early) return; this.asideT = s.t + 9;
    const t = s.t + Math.min(6, (next - s.t) / 2);
    await this.pass(t); if (!await mail(this) && !await strange(this)) await oddity(this); this.io.sync(this);
  }
  // What you're trying to do, in one line, under the clock.
  async goal(text) { if (this.s.goal === text) return; this.s.goal = text || null; if (text) (this.s.goals ||= []).push(text); this.io.sync(this); await this.io.goal?.(text, this); }
  cancel(label) { this.s.timers = this.s.timers.filter(t => t.label !== label); }
  nextUp() {
    const c = [];
    for (const t of this.s.timers) c.push({ kind: 'timer', t: t.t, ref: t, p: 0 });
    if (this.s.relief.on) c.push({ kind: 'relief', t: this.s.relief.next, p: 1 });
    for (const u of Object.values(this.s.units)) if (u.active) c.push({ kind: 'unit', t: u.ready, ref: u, p: u.id === 'you' ? 2 : 3 });
    c.sort((a, b) => a.t - b.t || a.p - b.p);
    return c[0];
  }
  // What's coming, in order: your team's next go, anything that's going to land, and a line with nothing on it.
  upcoming(n = 6) {
    const s = this.s, out = [{ kind: 'team', t: this.goAt ?? Math.max(this.you.ready, s.t) }];
    for (const u of Object.values(s.units)) if (u.ghost) out.push({ kind: 'ghost', id: u.id, t: (this.goAt ?? Math.max(this.you.ready, s.t)) + 1 });
    for (const t of s.timers) if (!t.hidden) out.push({ kind: 'event', t: t.t, label: t.label, who: t.who });
    if (s.relief.on) for (let i = 0, t = s.relief.next; i < 2; i++, t += this.reliefGap()) out.push({ kind: 'blank', t });
    return out.sort((a, b) => a.t - b.t).slice(0, n);
  }
  async pass(t) { if (t > this.s.t) { const from = this.s.t, s = this.s; s.t = t; if (t - from >= 11 && this.rnd() < 0.7 && s.power === 'main' && !s.relief.on && !s.phantoms.length && !s.flags.early && !s.visitors.some(v => v.false) && !this.team().some(u => u.fear > 50)) this.io.caption(this.vary('goby', quietLine(this))); await this.io.clock(from, t, this); await tire(this); } }
  get woozy() { return woozy(this); }
  stop() { this.phaseOn = false; }
  // quiet: when nothing's going on, the clock goes straight to whatever happens next, and only you get a turn first.
  async phase({ until = 1e9, done, quiet, roam, last, rest } = {}) {
    // rest: a go even if there's nothing to do, on Night Three as well
    // roam: you've somewhere to walk to, so time only jumps if you finish your turn without doing anything
    // last: it's all over bar the turns you were promised to save somebody, so nobody else gets one and the clock hardly moves
    this.phaseOn = true;
    for (const u of Object.values(this.s.units)) u.ready = Math.max(u.ready, this.s.t);
    let guard = 0;
    while (this.phaseOn && guard++ < 600) {
      if (done?.(this)) break;
      this.lastGo = !!last; if (last) this.you.ready = Math.min(this.you.ready, this.s.t + 3);
      if (directorDue(this)) { await director(this); this.io.sync(this); if (s_over(this)) break; continue; }
      const n = this.nextUp(); if (!n || n.t >= until) { await this.pass(until === 1e9 ? this.s.t : until); break; }
      if (n.kind === 'unit' && n.ref.id !== 'you' && this.s.night !== 3) { n.ref.ready = Math.max(this.you.ready, n.t + 0.1); continue; } // everybody goes together, when you do. Night Three's the exception: whoever's free can pick something up
      if (this.s.night === 3 && !rest && n.kind === 'unit' && !this.s.board.some(i => i.state === 'open') && !(n.ref.id === 'you' && breather(this))) { await this.aside(Math.min(until, ...this.s.timers.filter(t => !t.tick).map(t => t.t))); n.ref.ready = Math.min(until, ...this.s.timers.filter(t => !t.tick).map(t => t.t)) + 0.5; continue; } // nothing on the board: straight on to whatever's next
      if (this.heldBack(n, until)) continue;
      const still = (typeof quiet === 'function' ? quiet(this) : quiet) && n.kind === 'unit' && !this.s.visitors.some(v => v.false && this.s.night !== 5) && !this.team().some(u => u.fear > 62), soon = still && Math.min(until, ...this.s.timers.filter(t => !t.tick).map(t => t.t));
      if (still) await this.aside(soon); if (this.s.over) break;
      await this.pass(n.t);
      if (n.kind === 'timer') { this.s.timers = this.s.timers.filter(x => x !== n.ref); const w = n.ref.who; if (this.s.chapter >= 4 && TEAM.includes(w) && !this.unit(w).active) this.io.caption('nobody can remember who was doing that', 'dark'); else { const w = this.stats.words; await n.ref.fn(this); if (!n.ref.tick && this.stats.words > w) { this.spoke = this.s.t; this.beats = (this.beats || 0) + 1; } } }
      else if (n.kind === 'relief') { if (this.reliefGo === this.goNo && this.s.night !== 3 && !this.lastGo && this.you.ready + 0.8 < until) this.s.relief.next = Math.max(this.you.ready, this.s.t) + 0.8; else { this.reliefGo = this.goNo; await this.reliefTurn(); } } // one move each, and then it's your go
      else { this.still = !!still; await this.teamTurn(); if (still && !(roam && this.did)) this.you.ready = Math.max(this.you.ready, Math.min(until, ...this.s.timers.filter(t => !t.tick).map(t => t.t)) + 1); }
      this.io.sync(this);
    }
    this.phaseOn = false; this.io.sync(this);
  }

  abilities(u) { const l = this.abilities_(u); if (this.boss) return l; if (!this.only) l.push(...quietList(this, u)); if (u.id === 'you' && !this.only) l.push(...awakeList(this), ...catList(this)); if ((this.s.night || 1) > 1 && this.s.visitors.some(v => v.guest && M.dist(v.pos, u.pos) <= 3 && (v.false || v.id !== 'dunmore'))) l.push('showout'); return l; }
  abilities_(u) { if (this.boss) return (this.boss.acts[u.id] || []).filter(a => !u.taken.includes(a)); if (this.only) return ['move', 'carry'].includes(this.only) ? [] : [this.only]; if (this.s.night === 5) return u.id === 'you' ? ['n5_watch', 'walkround'] : []; if (this.s.night === 3) return { you: ['take', 'letgo', ...(this.s.flags.fifth ? ['give'] : []), 'steady', 'makecall'], graham: ['take', 'lend'], priya: ['take', 'chase', 'lend'], callum: ['take', 'tellall', 'lend'] }[u.id].filter(a => !u.taken.includes(a)); if (this.s.chapter === 6 && u.id === 'graham') return ['diagnose', 'swap', ...u.known].filter(a => !u.taken.includes(a)); return [...(this.s.chapter === 1 ? STARTING[u.id].slice(0, 2) : STARTING[u.id]), ...u.known].filter(a => !u.taken.includes(a)); }

  // ---------- your team goes, and then the night goes ----------
  // Everybody takes their turn together, on one panel, in any order you like, and nothing else happens while you're choosing.
  // Somebody who can't take an order says why on the panel. What they get up to instead happens after you've carried on.
  state(u) {
    const s = this.s, busy = u.ready > s.t + 3 && { why: u.note || `Busy till ${clock(u.ready)}` };
    if (this.only && this.onlyWho && u.id !== this.onlyWho) return { why: 'Not just now' }; if (u.id === 'you') return busy || { ok: true }; if (this.lastGo) return { why: 'There\u2019s no time' };
    if (u.job) return { why: u.job === 'coffee' ? 'Making a coffee' : busy?.why || 'Nearly done' };
    if (this.frozen(u)) return { why: 'Too scared to move' }; if (u.lured) return { why: 'Listening to something in the kitchen' }; if (!this.boss && !this.inRange(u)) return { why: 'Too far away to hear you' };
    if (u.mind) return { why: u.mind === 'own' ? 'Not waiting to be asked' : 'Not listening to you' }; u.note = null; return busy || { ok: true };
  }
  async teamTurn() {
    this.lastOut = null;
    const s = this.s, you = this.you, mine = this.state(you).ok, did = {}, got = id => (did[id] ||= { mins: 0, move: false, act: false, jobs: [] }); this.stats.turns++; this.goNo = (this.goNo || 0) + 1; const quiet = !this.beats; this.beats = 0;
    if (mine && !this.only && !this.boss) await halfway(this);
    if (mine && !this.only) { await this.beforeYou(); if (!this.boss) await nap(this); const cat = await catTurn(this, quiet); if (quiet && !cat && !this.boss && !await strange(this) && !await oddity(this)) await mail(this); } if (!this.phaseOn && s.over) return;
    for (const u of this.team()) { u.mind = null; if (this.only || !this.state(u).ok) continue; u.mind = u.id === 'graham' && s.flags.refuse > 0 ? 'no' : !this.boss && ownWants(this, u) ? 'own' : u.trust < 22 && this.rnd() < 0.3 ? 'no' : null; }
    const free = id => this.unit(id)?.active && this.state(this.unit(id)).ok; this.acted = id => !!did[id]?.act; this.spend = (id, job) => { const r = got(id); r.act = r.move = true; r.jobs.push(job); }; let guard = 0;
    while (this.phaseOn && !s.over && !this.boss?.over && guard++ < 80) {
      for (const u of [you, ...this.team()]) if (u.again) { u.again = false; Object.assign(got(u.id), { move: false, act: false }); }
      this.goAt = mine ? s.t + got('you').mins + this.base(you) : you.ready; this.io.sync(this);
      const list = Object.values(s.units).filter(u => u.active || u.ghost).map(u => { const r = got(u.id), st = u.active ? this.state(u) : {}, canMove = !!st.ok && !this.boss?.still && !r.move && (!this.only || this.only === 'move'), canAct = !!st.ok && !r.act && !['move', 'carry'].includes(this.only); return { id: u.id, u, ok: !!st.ok, why: st.why || '', gone: !u.active, jobs: r.jobs, canMove, canAct, abilities: st.ok ? this.abilities(u).map(id => ({ id, ...ABILITIES[id], why: this.why(id, u) })) : [], reach: canMove ? this.reach(u) : [] }; });
      if (!list.some(x => x.ok)) break; const cmd = await this.io.crew(list, this); if (!cmd || cmd.type === 'end') break; const u = this.unit(cmd.unit), r = got(cmd.unit); if (!u?.active || !this.state(u).ok) continue; this.debt = 0;
      if (cmd.type === 'move' && !r.move) { const p = M.path(this.grid(), u.pos, cmd.to, this.blocker(u)); if (!p) continue; r.move = true; r.mins += 1; await this.walk(u, p); if (u.id === 'you') await this.arrive(u); }
      else if (cmd.type === 'act' && !r.act) {
        const a = ABILITIES[cmd.id]; if (!a || this.why(cmd.id, u)) continue; const was = look(this); if (await a.run(this, u, cmd) === false) continue; await together(this, u, cmd.id); this.lastOut = { who: u.id, name: a.name, text: outcome(this, was, clock) };
        r.act = true; r.jobs.push(a.name); r.mins += a.min; u.uses++; if (cmd.id === 'ring') habit(this, 'phone', 1.8); if (['steady', 'talk', 'favour', 'rollcall', 'overrule'].includes(cmd.id)) habit(this, 'people', 2); await this.learn(u); if (!this.boss?.over) this.boss?.redraw?.();
      } else if (cmd.type === 'ahead' && u.set && r.act) { await useIt(this, u); r.move = r.act = false; } // got ready earlier: another go, straight away
      else if (cmd.type === 'rota' && u.id === 'you') await this.rota(cmd.who);
      r.mins += this.debt; this.debt = 0; if (this.only) break;
    }
    this.acted = this.spend = this.goAt = null; this.did = Object.values(did).some(r => r.mins > 0); if (s.over) return; if (this.only) { for (const u of Object.values(s.units)) u.ready = s.t; return; }
    if (!this.did && mine && Object.keys(did).some(free)) this.conf(-1); this.idle = this.did ? 0 : (this.idle || 0) + 1; if (this.idle === 2 && !s.flags.early && (s.todo.some(t => !t.done) || this.team().some(u => this.frozen(u)))) this.io.hint?.('now');
    await this.nightGoes(did);
    for (const u of [you, ...this.team()]) { const r = got(u.id); if (u.id === 'you' ? !mine : u.job && !r.mins) continue; const b = s.night === 3 ? this.base(u) : u.id === 'you' ? this.base(u) + (this.did ? 0 : 1) : 0; u.ready = Math.max(u.ready, s.t + r.mins + b); if (s.night === 3 && !u.job) u.ready = Math.max(u.ready, s.t + 4); }
  }
  // Whoever couldn't take an order does what they were going to do. Only one of them says anything about it, or it's a crowd.
  async nightGoes(did) {
    const s = this.s; let said = 0; const tell = async (u, k, l, o) => { if (said++) return; await this.say(u.id, this.vary(k + u.id, l), o); };
    for (const u of this.team()) {
      if (s.over || !this.phaseOn) return; if (u.ready > s.t + 3 || u.job || this.lastGo) { u.mind = null; continue; }
      if (this.frozen(u)) { u.stuck = (u.stuck || 0) + 1; if (u.stuck <= 2 || u.stuck % 3 === 0) await tell(u, 'frozen', LINES.frozen[u.id], { mood: 'scared' }); u.fear -= 6; }
      else if (u.lured) { const w = this.stats.words; await this.lureTurn(u); if (this.stats.words > w) said++; }
      else if (!this.boss && !this.inRange(u)) this.auto(u);
      else if (u.mind === 'no') { if (u.id === 'graham' && s.flags.refuse > 0) { s.flags.refuse--; await tell(u, 'said', ['I said no. Ask me later.', 'Still no.'], { mood: 'cold' }); } else await tell(u, 'refuse', LINES.refuse[u.id], { mood: 'cold' }); }
      else if (u.mind === 'own' && !did[u.id]?.act) { await ownThing(this, u); said++; }
      u.mind = null;
    }
  }
  why(id, u) { if (this.only && id !== this.only) return 'Not just now'; const a = ABILITIES[id]; return a.why ? a.why(this, u) : ''; }
  blocker(u) {
    const occ = new Set(Object.values(this.s.units).filter(x => x.active && x !== u).map(x => x.pos.join()).concat(this.s.visitors.map(v => v.pos.join())));
    const r = this.s.relief.on && M.SPOTS[RSPOT[this.s.relief.room]]?.join();
    return (x, z) => (x + ',' + z) === r ? 'wall' : occ.has(x + ',' + z);
  }
  reach(u) { return M.reach(this.grid(), u.pos, 6, this.blocker(u)); }
  async walk(u, p) {
    const from = u.pos; u.pos = [...p[p.length - 1]];
    if (p.length > 1) { const a = p[p.length - 2], b = p[p.length - 1]; u.face = [b[0] - a[0], b[1] - a[1]]; }
    await this.io.walk(u, p, this, from); this.io.sync(this);
  }
  // Somebody from outside comes up the stairs and walks in, so that nobody's ever just there. (The ones who aren't real are still just there.)
  async comeIn(id, to = 'door', o = {}) {
    const at = M.SPOTS.landing, end = [...(typeof to === 'string' ? M.SPOTS[to] : to)], p = M.path(this.grid(), at, end) || [at, end], a = p[p.length - 2] || at, v = { id, pos: [...at], face: [1, 0], ...o };
    this.s.visitors.push(v); this.io.sync(this); await this.io.enter?.(id, p, this); v.pos = end; v.face = o.face || [end[0] - a[0], end[1] - a[1]]; this.io.sync(this); return v;
  }
  async walkTo(id, spot) {
    const u = this.unit(id), to = typeof spot === 'string' ? M.SPOTS[spot] : spot, p = M.path(this.grid(), u.pos, to, this.blocker(u)) || [u.pos, to];
    await this.walk(u, p);
  }
  async arrive(u) { const h = this.s.flags.arrive; if (h && this.onArrive) await this.onArrive(u, this.roomOf(u)); }
  // Too far away to hear you: they look after themselves, not very well.
  auto(u) {
    const dark = !this.lit(this.roomOf(u));
    this.fear(u, dark ? 9 : -3);
  }
  async learn(u) { if (this.s.night === 5) return;
    if (this.boss || this.s.night === 3 || this.s.chapter < 3 || u.known.length || u.uses < 3) return;
    const pair = LEARN[u.id].filter(id => id !== 'overrule' && id !== 'challenge' || this.level !== 'shaken'); if (!pair.length) return;
    const id = await this.io.learn(u, pair.map(id => ({ id, ...ABILITIES[id] })), this);
    u.known.push(id); this.io.fx('learn');
  }

  async beforeYou() {
    const s = this.s;
    for (const id of TEAM) { const u = s.units[id]; if (u.active && u.fading) { if (u.fadeOn) u.fading--; u.fadeOn = true; if (u.fading <= 0) await this.lose(u); } }
    if (this.level === 'shaken' && s.chapter >= 4 && !this.boss && this.rnd() < 0.5) this.haunt();
    else if (this.level !== 'shaken') s.phantoms = [];
  }
  // Things that are not there. They never cast a shadow, so turning the map gives them away.
  haunt() {
    const g = this.grid(), t = this.pick([...g.values()].filter(t => t.walk && M.dist([t.x, t.z], this.you.pos) > 3 && M.dist([t.x, t.z], this.you.pos) < 11));
    if (!t) return; this.s.phantoms = [{ pos: [t.x, t.z], as: this.pick(['relief', ...TEAM]) }]; this.io.sync(this);
  }

  // ---------- The Relief ----------
  reliefGap() { return [3.1, 4.1, 5, 5.9][this.tier()] * this.D.relief * (this.s.night === 4 ? 2.6 : this.s.night >= 2 ? 1.45 : 1); }
  reliefStart(room = 'roof') { const r = this.s.relief; r.on = true; r.room = room; r.next = this.s.t + this.reliefGap(); this.io.sync(this); }
  neighbours(r) {
    const g = { roof: ['stairs'],  stairs: ['corridor'], corridor: ['control', 'kitchen', 'equip'], control: ['desk'], kitchen: this.s.falseDoor ? ['control'] : [], equip: [], desk: [] };
    return g[r];
  }
  reliefPath() {
    const from = this.s.relief.room, best = {};
    const go = (r, seen, blocked) => {
      if (r === 'desk') return { path: [], blocked };
      let b = null;
      for (const n of this.neighbours(r)) if (!seen.includes(n)) {
        const sub = go(n, [...seen, n], blocked + (this.guarded(r, n) ? 5 : 1));
        if (sub && (!b || sub.blocked < b.blocked)) b = { path: [n, ...sub.path], blocked: sub.blocked };
      }
      return b;
    };
    return go(from, [from], 0)?.path || ({ kitchen: ['corridor'], equip: ['corridor'] })[from] || [];
  }
  decay(quiet) {
    const order = this.s.night === 4 ? [407, 402, 401, 404, 408] : this.s.night === 3 ? [303, 301, 304, 308, 306, 307, 305, 309, 302] : this.s.night === 2 ? [205, 210, 204, 216, 206, 211, 217, 215, 201, 209, 214, 213, 207, 212] : [...(this.s.flags.unchecked ? [27] : []), 24, 6, 2, 22, 17, 27, 1, 10, 12, 9, 8, 16, 14, 11, 18, 3, 31, 4, 13, 35, 15];
    const id = order.find(f => this.s.seen.includes(f) && !this.noted(f) && !this.s.altered.includes(f));
    if (!id) return null;
    this.s.altered.push(id);
    if (id === 24) { this.s.falseDoor = true; if (!quiet) this.io.fx('door'); }
    if (id === 17 && this.s.line.roads[7] === '004') this.s.line.roads[7] = null;
    if (id === 2) this.s.line.roads[13] = '019';
    if (id === 6 && !quiet) this.io.fx('stair');
    this.io.sync(this); return id;
  }
  async reliefTurn() {
    const s = this.s, r = s.relief; this.stats.relief = (this.stats.relief || 0) + 1;
    r.next = s.t + this.reliefGap();
    if (r.held > s.t) { r.next = r.held + 2; this.io.caption('something waits', 'dark'); return; }
    this.decay();
    const step = this.reliefPath()[0];
    if (!step) return;
    if (!this.guarded(r.room, step)) return this.reliefMove(step);
    r.stuck = (r.stuck || 0) + 1;
    await this.interfere(r.room, step);
    // Keep it waiting long enough, and the moment the light goes, it's through. It still can't cross a lit floor that somebody's watching.
    if (r.stuck >= 2 && !s.over && this.phaseOn && !this.guarded(r.room, step)) await this.reliefMove(step);
  }
  async reliefMove(step) {
    const s = this.s, r = s.relief; r.stuck = 0; s.phantoms = [];
    if (step === 'desk') return this.handover();
    r.room = step;
    await this.io.relief('move', step, this);
    for (const u of this.inRoom(step)) this.fear(u, 30);
    if (step === 'control') {
      this.fearAll(12); this.conf(this.level === 'steady' ? -3 : -7);
      if (this.collapse()) await this.say('you', this.vary('collapse', ['I was sure. I was so sure.', 'I don\u2019t know. I don\u2019t know what I know.', 'That isn\u2019t right. None of this is right.']), { mood: 'scared' });
    }
    this.io.sync(this);
  }
  // Stopped by light and a pair of eyes, it works on one or the other.
  async interfere(from, to) {
    const s = this.s, r = s.relief, room = to === 'desk' ? 'control' : to, kinds = ['light', 'light'];
    if (s.phones && s.t > s.dead) kinds.push('phone');
    if (this.team().some(u => this.roomOf(u) === room && !u.lured && u.fear > 20) && s.t > s.dead) kinds.push('voice');
    if (r_last(s) === 'light' && kinds.length > 2) kinds.splice(0, 1);
    if (r.stuck >= 2) kinds.length = 2;
    const k = this.pick(kinds); s.relief.last = k; this.stats.interfere = (this.stats.interfere || 0) + 1;
    if (k === 'light') {
      if (s.torch && this.roomOf(s.units[s.torch]) === room && !s.lights[room] && (s.power !== 'emergency' || s.emOut[room])) { this.fear(s.torch, 14); s.torchHit = (s.torchHit || 0) + 1; if (s.torchHit % 2 && this.tier() > 0) await this.io.relief('torch', room, this); else { s.torchOut = s.t + 12; await this.io.relief('torchout', room, this); for (const u of this.inRoom(room)) this.fear(u, 10); } return; }
      if (s.lights[room] && !s.flick[room] && this.tier() > 0 && r.stuck < 3) { s.flick[room] = 1; await this.io.relief('flicker', room, this); this.fearAll(4); return; }
      if (s.lights[room]) { s.lights[room] = false; s.flick[room] = 0; } else s.emOut[room] = true;
      await this.io.relief('lightsout', room, this); for (const u of this.inRoom(room)) this.fear(u, 12);
    } else if (k === 'voice') {
      const u = this.pick(this.team().filter(u => this.roomOf(u) === room && !u.lured));
      u.lured = 'kitchen'; await this.say(u.id, this.vary('lure' + u.id, LINES.lure[u.id]), { mood: 'scared' });
    } else if (this.falseCall) await this.falseCall();
  }
  async lureTurn(u) {
    u.lured = null;
    if (u.trust >= 68 && this.inRange(u)) { await this.say(u.id, this.vary('stay' + u.id, LINES.stay[u.id])); return false; }
    const p = M.path(this.grid(), u.pos, M.SPOTS.kitchen, this.blocker(u)); if (!p) return false;
    await this.walk(u, p.slice(0, 7)); u.ready = this.s.t + 7; this.fear(u, 6); return true;
  }
  // Rule 7: at the desk it asks for the handover.
  question() {
    const pool = this.s.seen.filter(id => FACTS[id].q && !(this.s.asked || []).includes(id));
    const use = pool.length ? pool : this.s.seen.filter(id => FACTS[id].q);
    return this.pick(use);
  }
  async handover() {
    const s = this.s, r = s.relief, home = this.roomOf(this.you) === 'control'; this.stats.desk = (this.stats.desk || 0) + 1;
    await this.io.relief('desk', home, this);
    if (!home) { await this.io.relief('empty', null, this); await this.take(); }
    else {
      const id = this.question(), f = this.F(id); (s.asked ||= []).push(id);
      const opts = [f.a, ...f.wrong].map(v => [this.rnd(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const a = await this.io.handover({ q: f.q, options: opts, id }, this);
      if (a === f.a) { this.conf(this.noted(id) ? 8 : 4); r.room = 'roof'; r.next = s.t + this.reliefGap() * 1.6; await this.io.relief('gone', true, this); this.io.sync(this); return; }
      this.because(`It asked you ${f.q}, and you couldn\u2019t tell it`, id); this.setback(10); await this.take();
    }
    r.room = s.night === 4 ? 'roof' : 'stairs'; r.next = s.t + this.reliefGap() * 1.3;
    await this.io.relief('gone', false, this); this.io.sync(this);
  }
  async take() {
    const s = this.s, r = s.relief; r.hits++; this.stats.ladder = r.hits;
    const free = TEAM.filter(id => s.units[id].active && !s.units[id].fading && !this.protectedPerson(id));
    const last = (this.D.first === 1 ? 5 : 4) + (s.night === 4 ? 1 : 0); let step = r.hits + (this.D.first > 1 && r.hits < last ? 1 : 0); if (r.hits < last) step = Math.min(3, step);
    if (step === 3 && !free.length) { if (this.D.rub && await this.rub()) return; step = r.hits % 2 ? 1 : 2; }
    if (r.hits >= last) { s.over = 'nextturn'; this.stop(); return; }
    if (step === 1) await this.takeTrain();
    else if (step === 2) {
      const u = this.pick(this.team()); if (!u) return;
      const a = this.pick(this.abilities_(u)); if (a) { u.taken.push(a); u.wrong = 'Hand over'; await this.io.relief('ability', { who: u.id, name: ABILITIES[a].name }, this); }
    } else await this.fade(free.sort((a, b) => s.units[a].trust + s.units[a].uses * 3 - s.units[b].trust - s.units[b].uses * 3)[0]); // whoever you've bothered with least
  }
  async takeTrain() {
    const l = this.s.line, roads = Object.entries(l.roads).filter(([n, u]) => u && u !== '019' && +n <= 12);
    const can = roads.filter(([n, u]) => !(u === '004' && this.noted(17)) && !(u === '016' && this.noted(27)));
    const [n, u] = can.find(([, u]) => u === '004') || this.pick(can);
    if (u === '004' && this.s.seen.includes(17)) this.because('A train went missing off road seven, and you couldn\u2019t say which', 17); if (u === '016' && this.s.seen.includes(27)) this.because('Somebody moved the train you needed in the morning', 27);
    l.roads[n] = null; l.taken.push(u); await this.io.relief('train', { road: n, unit: u }, this);
  }
  async fade(id) {
    const u = this.unit(id); if (!u?.active) return;
    u.fading = this.D.fade + (this.s.flags.vouch ? 1 : 0); u.fadeOn = false; this.stats.faded = (this.stats.faded || 0) + 1; strayCat(this, true);
    await this.io.relief('fade', id, this); this.io.sync(this);
  }
  // Write them back onto the rota: full name and one true thing.
  async rota(who) {
    const u = this.unit(who); if (!u?.fading) return;
    const text = await this.io.rota(u, this); if (!text) return;
    this.debt += 1;
    if (this.knows(who, text)) { u.fading = 0; u.taken.length = 0; /* and anything they'd forgotten how to do comes back with them */ u.fear = 20; this.trust(u, 22); this.conf(7); if (this.left()) this.s.book.push({ text, t: this.s.t, ink: true }); await this.io.relief('saved', who, this); }
    else { this.wrongHalf = N.named(PEOPLE[who], text) ? 'truth' : 'name'; await this.io.relief('notsaved', who, this); this.wrongHalf = null; }
    this.io.sync(this);
  }
  async lose(u, silent) {
    (this.s.flags.lost ||= []).push(u.id); (this.s.flags.lostAt ||= {})[u.id] = this.s.t; u.active = false; u.gone = true; u.fading = 0; u.ghost = true; this.stats.lost = (this.stats.lost || 0) + 1;
    if (this.s.torch === u.id) this.s.torch = null;
    this.because(`${PEOPLE[u.id].first} went, and everybody else forgot them`, null, `Nobody had ${PEOPLE[u.id].full} written down in time.`); this.setback(12, 'names'); await this.io.relief('lost', u.id, this);
    const other = this.team()[0]; if (other && !silent) await this.say(other.id, LINES.forget[other.id].replaceAll('{x}', PEOPLE[u.id].first), {});
    this.io.sync(this);
  }

  // ---------- 5Z19 on The Line ----------
  holdZ(min) { this.s.line.hold = Math.max(this.s.line.hold === 1e9 ? 0 : this.s.line.hold, this.s.t) + min; this.cancel('5Z19 moves'); this.armZ(); }
  armZ() { const l = this.s.line; this.s.timers.push({ t: l.hold, label: '5Z19 moves', id: 'z', fn: g => g.zMoves() }); }
  async zMoves() {
    const s = this.s, l = s.line; if (s.t < l.hold - 0.01) return this.armZ();
    l.moves = (l.moves || 0) + 1; await this.io.line('zmoves', null, this); await this.takeTrain();
    this.fearAll(8); this.setback(6);
    const r = s.relief; if (r.on && ['roof', 'stairs'].includes(r.room)) { r.room = r.room === 'roof' ? 'stairs' : 'corridor'; await this.io.relief('move', r.room, this); }
    l.hold = s.t + 26; this.armZ(); this.io.sync(this);
  }
}
const r_last = s => s.relief.last, s_over = g => g.s.over || !g.phaseOn;
export const RSPOT = { roof: 'reliefRoof', stairs: 'reliefStairs', corridor: 'reliefCorridor', control: 'reliefControl', kitchen: 'reliefKitchen', equip: 'reliefEquip', desk: 'reliefDesk' };

export const LINES = {
  frozen: {
    graham: ['I\u2019m not moving. Not till it does.', 'I\u2019ve got the fleet list in front of me, and I can\u2019t read a word of it.', 'My legs won\u2019t have it. Give us a minute.', 'There\u2019s something behind me. Don\u2019t tell me what.'],
    priya: ['My feet won\u2019t go. I\u2019m telling them to, and they won\u2019t go.', 'Who\u2019s that? No. It\u2019s nobody. Say it\u2019s nobody.', 'I can\u2019t get up. I have tried. Don\u2019t look at me like that.', 'Is it looking at me? Don’t tell me. Is it?'],
    callum: ['We are sorry to announce. We are sorry to announce. We are sorry to announce.', 'Please stand clear. Please stand clear of the doors.', 'I’m sorry. I can’t. My hands won’t do anything.', 'This is a staff announcement. I’d like to go home. This is a staff announcement.'],
  },
  refuse: {
    graham: ['No. I\u2019ve had enough of being told.', 'Ask somebody else.', 'Not this time.', 'You do it.'],
    priya: ['You\u2019re only asking me because nobody else believes you. No.', 'You wouldn\u2019t do it, so why should I?', 'Are you asking, or telling? Either way, no.'],
    callum: ['I\u2019d rather not, if that\u2019s all right. Not after last time.', 'Sorry. I don’t think I want to.', 'Could somebody else do it? Could you?'],
  },
  lure: {
    graham: ['There\u2019s somebody in the kitchen, asking for fleet. That\u2019s me. I\u2019d better go.', 'That\u2019s Maureen. What\u2019s Maureen doing in the kitchen?'],
    priya: ['Somebody just said my name. Who\u2019s in the kitchen?', 'Did Ellen come up? I can hear Ellen in the kitchen.'],
    callum: ['Did you call me? Someone called me. From the kitchen.', 'Is that the tannoy, in the kitchen? I turned the tannoy off.'],
  },
  stay: {
    graham: ['It can shout all it likes. I\u2019m stopping here.', 'I heard it. I\u2019m not going.'],
    priya: ['I\u2019m not going to look. I\u2019m staying where you can see me.', 'Somebody\u2019s calling me, and they can carry on calling.'],
    callum: ['I’m not going. I want to, but I’m not.', 'It said my name again. I’m staying here.'],
  },
  forget: {
    graham: 'Who\u2019s {x}? There\u2019s only ever been the three of us.',
    priya: '{x}? Is that a driver? I haven\u2019t got a {x}.',
    callum: 'Sorry, who? I don\u2019t think we\u2019ve had a {x}. Not since I started.',
  },
};
