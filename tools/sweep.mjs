// Plays whole weeks, picking whatever's been tried least, and complains about anything that isn't right. node tools/sweep.mjs [weeks] [times|repeats|options]. GONE=1 makes somebody walk out late on every night
import { Bot, NIGHT2, NIGHT3, NIGHT4 } from './bot.mjs'; import { Game, clock, at } from '../game/js/core/game.js'; import { PEOPLE, TEAM } from '../game/js/content/people.js'; import { record } from '../game/js/core/record.js'; import { tileAt } from '../game/js/core/map.js'; import { ABILITIES } from '../game/js/core/abilities.js';
import { chapter1 } from '../game/js/content/ch1.js'; import { chapter2 } from '../game/js/content/ch2.js'; import { chapter3 } from '../game/js/content/ch3.js'; import { chapter4 } from '../game/js/content/ch4.js'; import { chapter5 } from '../game/js/content/ch5.js'; import { chapter6 } from '../game/js/content/ch6.js'; import { earlyTurn } from '../game/js/content/early.js'; import { dayTwo, dayThree, dayFour } from '../game/js/content/day.js';
const [, , N = '60', show = ''] = process.argv, CH = [null, [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6], [async g => { await dayTwo(g); await NIGHT2[0](g); }, ...NIGHT2.slice(1)], [async g => { await dayThree(g); await NIGHT3[0](g); }, ...NIGHT3.slice(1)], [async g => { await dayFour(g); await NIGHT4[0](g); }, ...NIGHT4.slice(1)]];
const bad = new Map(), picks = new Map(), used = new Map(), times = new Map(), again = new Map(), twice = new Set(), ends = {}, seenOpt = new Map(); let where = '';
const flag = (k, t) => { const x = k + ': ' + t; const b = bad.get(x) || { n: 0, where }; b.n++; bad.set(x, b); };
const STYLE = ['speech', 'phone', 'radio', 'tannoy', 'gate', 'help', 'empty', 'relief', 'dream'], MOOD = [undefined, null, 'calm', 'unsure', 'scared', 'cold', 'talk', 'steady', 'shaken'], WEIRD = /undefined|NaN|null|\[object|\{\w+\}|\$\{|\\u|  | ,| \.|\.\.(?!\.)|\?\?|,\./;
const text = (t, w) => { if (typeof t !== 'string') return flag('not text', w + ' ' + t); if (WEIRD.test(t)) flag('odd text', w + ' ' + t); if ((t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) flag('brackets', t); };
class Sweep extends Bot {
  constructor(kind, seed, said) { super(kind, seed, false); this.all = said; this.here = new Map(); this.trace = []; }
  sync(g) { const s = g.s; for (const u of Object.values(s.units)) if (u.active) { const t = tileAt(g.grid(), ...u.pos); if (!t) flag('stood nowhere', `${u.id} ${u.pos}`); } for (const t of s.todo) if (t.text) text(t.text, 'todo'); for (const k of ['trust', 'fear']) for (const u of Object.values(s.units)) if (!(u[k] >= 0 && u[k] <= 100)) flag('out of range', u.id + ' ' + k + ' ' + u[k]); }
  caption(t) { text(t, 'caption'); this.trace.push('[' + t + ']'); }
  async card(c, g) { this.sec += 3; text(c.title, 'card'); if (c.n && !c.sub && c.n !== 1 && !g.s.over && g.s.t < (this.tt ?? -99) - 0.5) flag('a new chapter went back in time', `${c.title}: ${clock(this.tt)} to ${clock(g.s.t)}`); this.tt = g.s.t; if (at(c.time) > ((g.s.t % 1440) + 1440) % 1440 + 0.5 && !g.s.over) flag('card is later than the clock', c.time + ' ' + clock(g.s.t)); where = `night ${g.s.night || 1} ${c.time}`; if (process.env.GONE && g.s.night > 1 && g.s.chapter === 5 && !g.s.over && g.team().length > 1) { const u = g.team()[Math.floor(this.rnd() * g.team().length)]; u.active = false; u.left = true; g.s.flags.leftId = u.id; } }
  ghost(who, t) { flag('gone but talking', `${who}: ${t.slice(0, 90)}`); }
  async clock(a, b, g) { this.tt = b; if (b < a) flag('clock went back', clock(a) + ' ' + clock(b)); }
  async walk(u, p, g) { for (const q of p) if (!tileAt(g.grid(), ...q)?.walk) flag('walked through something', `${u.id} ${q}`); }
  async day(o) { if (o.off) return; if (o.text != null) text(o.text, 'day'); if (o.options) return this.least('day' + o.time, o.options); }
  async mail(m) { if (m) { text(m.text.replace(/[\u0001\u0002]/g, ''), 'mail'); } }
  async say(o, g) {
    const t = o.text.replace(/\[\[|\]\]/g, ''), st = o.style || 'speech', s = g.s; text(t, 'say ' + o.who); this.trace.push(`${clock(s.t)} ${o.who}: ${t}`);
    if (!STYLE.includes(st)) flag('style', st); if (!MOOD.includes(o.mood)) flag('mood', o.mood); if (o.who && !PEOPLE[o.who]) flag('nobody called', o.who); if (!t && !o.ms) flag('empty bubble', where + ' ' + o.who);
    if (TEAM.includes(o.who)) { const u = s.units[o.who]; if (!u.active && !u.outside && !o.wrong && !o.quiet && st === 'speech') flag('gone but talking', `${o.who}: ${t.slice(0, 90)}`); if (u.outside && st === 'speech' && !o.wrong) flag('outside but in the room', `${o.who}: ${t.slice(0, 90)}`); }
    else if (o.who && !['you', 'relief', 'z19', ...(s.cat ? ['tannoy'] : [])].includes(o.who) && st === 'speech' && !s.visitors.some(v => v.id === o.who)) flag('not here but talking', `${o.who}: ${t.slice(0, 90)}`);
    if (o.who === 'you' && st === 'speech' && !s.units.you.active && !o.quiet && !s.over) flag('you aren\u2019t here', t.slice(0, 80));
    if (o.wrong && t && !/^pax/.test(o.who || '') && !/^This is a staff ann|reason for visiting|Not tonight|^(Graham Tull|Priya Raman|Callum Reeve)\.|John Pellow, at|Thirteen roads, and|^That is correct. Points released/.test(t) && t.split(/(?<=[.?!])\s+/).some(q => !this.all.has(q) && ![...this.all].some(a => a.includes(q.replace(/^You\u2019ll/, 'you\u2019ll'))))) flag('never been said', `${o.who}: ${t.slice(0, 120)}`);
    if (!o.wrong && !o.quiet && t) { const k = (o.who || '-') + ': ' + t, n = (this.here.get(k) || 0) + 1; this.here.set(k, n); if (n > 1) again.set(k, Math.max(again.get(k) || 0, n)); }
    if (/\b(nearly|gone|half past|quarter|ten to|twenty|minutes|hour|o\u2019clock|midnight|half (four|five|ten))\b/i.test(t) && !o.wrong && !o.quiet) { const k = (o.who || '-') + ': ' + t, x = times.get(k) || [1e9, -1e9, s.night || 1]; x[0] = Math.min(x[0], s.t); x[1] = Math.max(x[1], s.t); times.set(k, x); }
    if (this.just && o.who === 'you' && t) twice.add(`${this.just}  ||  ${t}`); this.just = null;
    if (t) { this.all.add(t); for (const q of t.split(/(?<=[.?!])\s+/)) this.all.add(q); }
    for (const f of o.facts || []) if (this.rnd() < 0.5 && !g.noted(f) && g.s.book.length < 30) { const n = g.write([...o.text.matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]).concat(PEOPLE[o.who]?.full || []).join(' ') || t); }
  }
  async voice(t, g) { text(t, 'said ' + t); this.trace.push(`you say: ${t}`); this.all.add(t); for (const q of t.split(/(?<=[.?!])\s+/)) this.all.add(q); this.just = t; }
  least(id, opts) { if (!seenOpt.has(id)) seenOpt.set(id, new Set()); for (const x of opts) seenOpt.get(id).add(x.id); const m = picks.get(id) || new Map(); picks.set(id, m); const l = opts.map(o => [m.get(o.id) || 0, this.rnd(), o.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const pick = this.rnd() < 0.75 ? l[0][2] : l[Math.floor(this.rnd() * l.length)][2]; m.set(pick, (m.get(pick) || 0) + 1); return pick; }
  async choose(o, g) {
    text(o.prompt, 'prompt ' + o.id); if (!o.prompt && !['out'].includes(o.id)) flag('no prompt', o.id); if (!o.options.length) flag('no options', o.id); if (new Set(o.options.map(x => x.id)).size !== o.options.length) flag('two options the same', o.id); if (new Set(o.options.map(x => x.text)).size !== o.options.length) flag('two answers read the same', o.id + ' ' + o.options.map(x => x.text).join(' | ')); if (o.options.length > 9) flag('too many options', o.id);
    for (const x of o.options) { text(x.text, 'option ' + o.id + '.' + x.id); if (!x.text) flag('blank option', o.id + '.' + x.id); }
    { const k = o.id.replace(/_\d+(\.\d+)?$/, ''), m = seenOpt.get(k) || new Set(); for (const x of o.options) m.add(x.id); seenOpt.set(k, m); }
    const K = o.id.replace(/_\d+(\.\d+)?$/, ''), id = this.good && !(this.mix && this.rnd() < 0.3) ? (await super.choose(o, g)).id : this.least(K, o.options); if (this.good) { const m = picks.get(K) || new Map(); picks.set(K, m); m.set(id, (m.get(id) || 0) + 1); } this.trace.push('   ? ' + o.prompt + ' -> ' + (o.options.find(x => x.id === id)?.text || id)); return { id, ms: this.rnd() < 0.1 ? 60000 : 3000 };
  }
  async pickPlace(l) { for (const x of l) text(x.name, 'place'); return this.rnd() < 0.08 ? null : this.least('ring', l); } async pickOne(q, l) { text(q, 'pick'); for (const x of l) text(x.name, 'pick'); return this.rnd() < 0.1 ? null : l[Math.floor(this.rnd() * l.length)].id; } boss(v) { if (!v) return; for (const t of [v.name, v.next, v.left, ...v.track.map(x => x.t)]) text(t || 'x', 'boss'); } async pickPerson(l) { return this.rnd() < 0.1 ? null : l[Math.floor(this.rnd() * l.length)]; } async pickRoom(l) { return this.rnd() < 0.1 ? null : l[Math.floor(this.rnd() * l.length)]; }
  async turn(u, o, g) {
    this.sec += 5; for (const a of o.abilities) if (!ABILITIES[a.id]) flag('no such action', a.id); else { text(a.name, 'action'); text(a.text, 'action'); text(a.why, 'why ' + a.id); }
    if (this.good) { const c = await super.turn(u, o, g); if (c.type === 'act') used.set(u.id + '.' + c.id, (used.get(u.id + '.' + c.id) || 0) + 1); return c; }
    if (u.id === 'you') { const f = g.team().find(x => x.fading); if (f && this.rnd() < 0.7) return { type: 'rota', who: f.id }; }
    if (o.canMove && o.reach.length && this.rnd() < 0.35) { const t = o.reach[Math.floor(this.rnd() * o.reach.length)]; return { type: 'move', to: [t.x, t.z] }; }
    const l = o.canAct ? o.abilities.filter(a => !a.why) : []; if (!l.length) return { type: 'end' }; const a = l.map(a => [used.get(u.id + '.' + a.id) || 0, this.rnd(), a.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[this.rnd() < 0.6 ? 0 : Math.floor(this.rnd() * l.length)] || null; if (!a) return { type: 'end' }; used.set(u.id + '.' + a[2], (used.get(u.id + '.' + a[2]) || 0) + 1); return { type: 'act', id: a[2] };
  }
  async ending(o, g) { this.ended = (this.ended || 0) + 1; this.end = o.id; text(o.title, 'end'); text(o.text, 'end'); ends[o.id] = (ends[o.id] || 0) + 1; }
}
for (let i = 1; i <= +N; i++) {
  const said = new Set(), past = [null]; let early = null; const fresh = (n, seed) => { const io = new Sweep('careful', i * 40 + n, said); io.good = i % 3 !== 1; io.mix = i % 3 === 2; return io; };
  try { if (i % 2) { const io = fresh(0), g = new Game(io, { seed: i, name: 'Sam Carter', difficulty: 'easy' }); where = 'early turn'; const r = await earlyTurn(g); early = { done: true, ...r }; } else early = i % 4 ? { left: true } : { done: false };
    for (let n = 1; n <= 4; n++) {
      const io = fresh(n); let g = new Game(io, { seed: i * 131 + n, name: 'Sam Carter', difficulty: ['easy', 'normal', 'hard'][i % 3] }); if (n > 1) { g.s.night = n; g.s.before = past[n - 1]; } g.s.early = early;
      for (const c of CH[n]) { if (g.s.over) break; if (this_(i + n)) g = Game.load(io, g.save()); io.trace.length = 0; try { await c(g); } catch (e) { flag('BROKE', e.stack.split('\n').slice(0, 4).join(' | ')); throw e; } if (g.s.timers.some(t => t.id !== 'z') && !g.s.over) flag('timers left over', where + ' ' + g.s.timers.map(t => t.label).join()); }
      if (io.ended !== 1) flag('endings shown', `${io.ended} night ${n} over=${g.s.over} ended=${g.s.flags.ended}`); past[n] = JSON.parse(JSON.stringify(record(g, io.end)));
    } } catch (e) { if (!/BROKE/.test([...bad.keys()].at(-1))) flag('BROKE', e.stack.split('\n').slice(0, 4).join(' | ')); }
}
function this_(k) { return k % 2; }
console.log(`${N} weeks. Endings: ${JSON.stringify(ends)}`); console.log(bad.size ? 'WRONG:' : 'Nothing wrong.'); for (const [k, v] of [...bad].sort((a, b) => b[1].n - a[1].n)) console.log(` ${v.n}x ${k}   (${v.where})`);
const no = Object.keys(ABILITIES).filter(a => ![...used.keys()].some(k => k.endsWith('.' + a))); console.log('Actions never used:', no.join(', ') || 'none');
// Every action there is, done by everybody who might have it, in every sort of room.
{ const { SPOTS } = await import('../game/js/core/map.js'); let n = 0; for (const a in ABILITIES) for (const who of ['you', ...TEAM]) for (const [night, ch] of [[1, 2], [1, 4], [1, 5], [1, 6], [2, 4], [3, 3], [4, 4], [4, 5]]) for (const spot of ['duty', 'panel', 'kitchen', 'corridor']) {
  const io = new Sweep('careful', ++n, new Set()), g = new Game(io, { seed: n, name: 'Sam Carter' }), s = g.s; s.night = night; s.chapter = ch; s.t = 200 + n % 200; s.part = { 2: 9, 3: 12, 4: 16 }[night] || 0; s.visit = []; s.board = []; g.clearHooks(); s.power = n % 2 ? 'half' : 'emergency'; s.emOut = { kitchen: true }; s.relief.on = n % 3 > 0; s.relief.room = ['roof', 'stairs', 'corridor', 'control'][n % 4]; g.search = async () => {}; g.breaker = async () => {}; g.places = () => []; for (const t of g.team()) { t.fear = 40; } g.place(who, spot); where = `${a} by ${who}, night ${night} chapter ${ch}`;
  try { if (ABILITIES[a].why?.(g, g.unit(who))) continue; text(ABILITIES[a].name, 'name'); if (['take', 'letgo', 'give', 'chase', 'tellall', 'diagnose', 'talk', 'cover'].includes(a)) continue; await ABILITIES[a].run(g, g.unit(who), {}); used.set(who + '.' + a, 1); for (const t of [...s.timers]) await t.fn(g); } catch (e) { flag('BROKE', where + ' ' + e.stack.split('\n').slice(0, 3).join(' | ')); }
} if (bad.size) { console.log('After trying every action:'); for (const [k, v] of bad) console.log(` ${v.n}x ${k}   (${v.where})`); } }
if (show === 'never') for (const [k, all] of seenOpt) { const m = picks.get(k) || new Map(), no = [...all].filter(x => !m.has(x)); if (no.length) console.log('never picked:', k, no.join(', ')); }
if (show === 'times') for (const [k, v] of [...times].sort((a, b) => a[1][2] - b[1][2] || a[1][0] - b[1][0])) console.log(`N${v[2]} ${clock(v[0])}-${clock(v[1])}  ${k}`);
if (show === 'repeats') for (const [k, v] of [...again].sort((a, b) => b[1] - a[1])) console.log(v + 'x', k);
if (show === 'options') for (const [k, m] of picks) console.log(k, [...m].map(([a, b]) => a + ':' + b).join(' '));
process.exitCode = bad.size ? 1 : 0;
if (process.argv.includes('twice')) { console.log('ANSWERS FOLLOWED BY SOMETHING ELSE YOU SAY:'); for (const x of twice) console.log(' ' + x); }
