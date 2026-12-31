// Runs the early turn's words with no screen. node tools/early.mjs
import { Bot } from './bot.mjs'; import { Game } from '../game/js/core/game.js'; import { earlyTurn, aboutEarly } from '../game/js/content/early.js';
const b = new Bot('careful', 3, true); b.turn = async (u, o, g) => { const a = o.abilities.find(a => !a.why); return o.canMove && o.reach.length ? { type: 'move', to: [o.reach.sort((p, q) => Math.hypot(p.x - 23, p.z - 5) - Math.hypot(q.x - 23, q.z - 5))[0].x, o.reach[0].z] } : a ? { type: 'act', id: a.id } : { type: 'end' }; };
const g = new Game(b, { seed: 4, name: 'Sam Carter', difficulty: 'easy' }); console.log(await earlyTurn(g), 'minutes', (b.sec / 60).toFixed(1), g.stats.words, 'words');
for (const e of [{ done: true, off: 'sea', peg: true }, { left: true }, { done: false }]) { g.s.early = e; console.log('--'); await aboutEarly(g); }
