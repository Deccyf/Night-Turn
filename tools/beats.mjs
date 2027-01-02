// What happens between one of your team's goes and the next. node tools/beats.mjs [night] [how many nights] [chapter to read through]
import { Bot, NIGHT2, NIGHT3, NIGHT4 } from './bot.mjs'; import { Game, clock } from '../game/js/core/game.js';
const C = await Promise.all([1,2,3,4,5,6].map(n => import(`../game/js/content/ch${n}.js`))), N1 = C.map((c, i) => c['chapter' + (i + 1)]), N = { 1: N1, 2: NIGHT2, 3: NIGHT3, 4: NIGHT4 };
const night = +process.argv[2] || 1, reps = +process.argv[3] || 6, list = process.argv[4]; const per = {};
for (let i = 1; i <= reps; i++) { const b = new Bot('careful', i * 7, false), g = new Game(b, { seed: i * 31, name: 'Sam Carter' }); g.s.night = night; g.s.early = { done: true }; if (night > 1) g.s.before = { book: [], roads: {}, trust: {} };
  let cur = null, last = null; const add = k => { if (!cur) return; if (cur.ev.at(-1) !== k || k !== 'talk') cur.ev.push(k); }; const start = () => { cur = { part: g.s.part || g.s.chapter, ch: g.s.chapter, t: g.s.t, ev: [] }; };
  const W = (k, f) => { const o = b[k].bind(b); b[k] = (...a) => { f(...a); return o(...a); }; };
  W('say', o => { if (o.auto !== 'quip') add('talk'); }); W('choose', o => add('ASK ' + o.id)); W('caption', (t, k) => { if (k === 'dark') add('[' + t + ']'); }); W('relief', (k, x) => add('R:' + k)); W('pickIncident', () => {});
  let go = null; const oc = b.crew.bind(b); b.crew = (l, g) => { if (go !== g.goNo) { go = g.goNo; if (cur) { cur.end = g.s.t; (per[cur.part] ||= []).push(cur); } cur = null; } return oc(l, g); };
  const ot = g.teamTurn.bind(g); g.teamTurn = async () => { await ot(); }; const on = g.nightGoes.bind(g); g.nightGoes = async d => { start(); return on(d); };
  for (const c of N[night]) { if (g.s.over) break; cur = null; await c(g); } }
for (const [p, l] of Object.entries(per)) { const av = f => (l.reduce((n, r) => n + f(r), 0) / l.length).toFixed(1), c = k => r => r.ev.filter(e => e.startsWith(k)).length; console.log('part', p, 'goes', (l.length / reps).toFixed(1), '| mins between', av(r => r.end - r.t), '| things', av(r => r.ev.length), 'talk', av(c('talk')), 'asks', av(c('ASK')), 'captions', av(c('[')), 'relief', av(c('R:')), '| busiest', Math.max(...l.map(r => r.ev.length))); if (list === p) for (const r of l.slice(0, 40)) console.log('   ', clock(r.t), clock(r.end), r.ev.join(' > ')); }
