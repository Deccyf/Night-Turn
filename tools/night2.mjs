// Night Two by itself. node tools/night2.mjs read [kind] [seed]   or   node tools/night2.mjs odds [n] [kind] [difficulty]
import { Bot, NIGHT2 } from './bot.mjs'; import { Game, clock } from '../game/js/core/game.js';
const [, , mode = 'odds', a = '40', b = 'careful', diff = 'normal'] = process.argv;
const BEFORE = [{ end: 'right', trust: { graham: 80, priya: 76, callum: 82 }, lost: [], honest: true, book: [{ text: 'Keith Tarrow 14 March 2011' }] }, { end: 'near', trust: { graham: 60, priya: 48, callum: 66 }, lost: ['callum'], warned: true, honest: false, book: [] }, { end: 'nextturn', trust: { graham: 30, priya: 36, callum: 28 }, lost: ['graham', 'priya'], honest: true, book: [] }, null];
export async function night2(kind, seed, log, before = BEFORE[seed % 4], force) {
  const bot = new Bot(kind, seed, log); bot.force = force; const g = new Game(bot, { seed: seed * 131, name: 'Sam Carter', difficulty: diff }); g.s.before = before; const T = [];
  for (const c of NIGHT2) { const t = bot.sec; await c(g); T.push(Math.round((bot.sec - t) / 6) / 10); if (g.s.over) break; } return { g, bot, T };
}
if (mode === 'read') { const { g, bot, T } = await night2(a, +b || 1, true); console.log(g.stats, bot.end, 'minutes', Math.round(bot.sec / 60), T, bot.count); }
else if (mode === 'odds') {
  const ends = {}, tr = [], mins = [], c = {}; let warned = 0, home = 0, W = 0;
  for (let i = 1; i <= +a; i++) { try { const { g, bot, T } = await night2(b, i); ends[bot.end || 'NONE at part ' + g.s.part] = (ends[bot.end || 'NONE at part ' + g.s.part] || 0) + 1; mins.push(bot.sec / 60); W += g.stats.words; warned += !!g.s.flags.warned; home += !!g.s.flags.dismissed; tr.push(g.team().reduce((n, u) => n + u.trust, 0) / Math.max(1, g.team().length)); for (const k of ['desk', 'faded', 'lost', 'ladder', 'own', 'relief']) c[k] = (c[k] || 0) + (g.stats[k] || 0) / +a; for (const k of ['alone', 'miss', 'moved', 'shown']) c[k] = (c[k] || 0) + (g.s.flags[k] || 0) / +a; } catch (e) { console.log('BROKE on seed', i, e.stack.split('\n').slice(0, 5).join('\n')); process.exitCode = 1; } }
  const av = x => (x.reduce((a, b) => a + b, 0) / x.length).toFixed(1); console.log(b, diff, ends, '| minutes', av(mins), Math.min(...mins).toFixed(0) + '-' + Math.max(...mins).toFixed(0), '| words', Math.round(W / +a), '| trust', av(tr), '| warned', warned, 'home', home, Object.fromEntries(Object.entries(c).map(([k, v]) => [k, +v.toFixed(1)])));
}
