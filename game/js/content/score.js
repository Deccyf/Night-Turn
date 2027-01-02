// A score for the night, out of 1000. It only ever goes in the play log, for whoever's making the game. The player never sees it:
// the game doesn't tell you whether you chose right. 400 for how it ended, and 200 each for your team, your notes and the showdown.
import { TEAM } from './people.js';
const END = { relieved: 400, right: 380, near: 300, vouched: 300, word: 260, short: 240, nobody: 160, memory: 140, nextturn: 80, senthome: 60, signedout: 400, line: 400, oneover: 240, notexpected: 160, wrongside: 100, held: 400, gave: 300, nobodyrang: 220, pair: 200, allstop: 180, halt: 160, dry: 400, four: 400, restday: 300, daysoff: 240, covered: 140, fifth: 120, perm: 100, came: 400, stayed: 120 };
const BOSS = { rest: 200, held: 140, in: 40, caught: 200, loose: 50, fixed: 200, stopped: 40, handed: 200, kept: 60, went: 200, sat: 50 };
export function score(g, id) {
  const s = g.s, f = s.flags, end = END[id] ?? 100, team = s.night === 5 ? Math.round(200 * Object.values(f.mine || {}).filter(Boolean).length / 7) : Math.round(TEAM.reduce((n, k) => { const u = s.units[k]; return n + (u.active ? 30 + u.trust * 0.37 : k === 'priya' && f.priyaHome ? 55 : 0); }, 0)), seen = s.seen.length, notes = seen ? Math.round(200 * Math.min(1, g.useful() / (seen * 0.6))) : 0, how = Object.values(f.bosses || {}).at(-1), boss = how ? BOSS[how] ?? 0 : 0;
  return { total: end + Math.min(200, team) + notes + boss, end, team: Math.min(200, team), notes, boss, how: how || null };
}
