// TWO HEADS. Some jobs go together: if two people do their half in the same go, or near enough, you get something extra out of it.
// The panel says so before you choose. The ones marked own are worked out in core/abilities.js, and the rest happen here.
import { PEOPLE } from './people.js';
import { ROOM } from '../core/abilities.js';
const sooner = (g, label, n) => { const t = g.s.timers.find(t => t.label === label); if (t) t.t = Math.max(g.s.t + 2, t.t - n); return !!t; };
export const PAIRS = [
  { k: 'count', a: ['priya', 'rollcall'], b: ['callum', 'screens'], text: 'She counts the people, and he checks it against the screens.', own: true },
  { k: 'blackout', a: ['graham', 'isolate'], b: ['callum', 'dead'], text: 'No power and no phones. Nothing moves for a good long while.', own: true },
  { k: 'trace', a: ['callum', 'listen'], b: ['you', 'challenge'], text: 'He\u2019ll hear where it goes.', own: true },
  { k: 'talk', a: ['graham', 'talk'], b: ['you', 'ring'], text: 'He talks, and you keep Ellen on the line. It\u2019s done much sooner.', own: true },
  { k: 'calm', a: ['callum', 'announce'], b: ['you', 'steady'], text: 'You in here, and him over the speakers. Everybody settles, not just one of them.', run: g => { g.fearAll(-12); g.conf(1.5); return true; }, say: ['callum', ['Oh, that\u2019s better. It works better when we both do it.', 'I could hear you in the gaps. That helped, actually.', 'I just said what you were saying, but slower.']] },
  { k: 'ringing', a: ['priya', 'cover'], b: ['callum', 'word'], text: 'Two people ringing round instead of one. The driver\u2019s found sooner.', run: g => sooner(g, 'Find cover', 5), say: ['priya', ['Callum, you have everybody from M down. Yes, all of them.', 'You\u2019re ringing round too? Oh, I could kiss you. I won\u2019t.']] },
  { k: 'lights', a: ['graham', 'panels'], b: ['callum', 'screens'], text: 'He reads the numbers out while Graham finds the right switch. The lights are back sooner.', run: g => sooner(g, 'Breaker', 2), say: ['graham', ['Louder, Callum. Was that a seven? Right. Got it.', 'Keep reading them out. That\u2019s saving me a walk.']] },
  { k: 'excuse', a: ['priya', 'story'], b: ['callum', 'listen'], text: 'She keeps it talking, and he listens to where it\u2019s talking from. It loses its place.', run: g => { g.s.relief.next += 4; return true; }, say: ['callum', ['It\u2019s gone quiet. What did you say to it?', 'It doesn\u2019t know what to do with that. It\u2019s just breathing now.']] },
  { k: 'asked', a: ['graham', 'diagnose'], b: ['you', 'makecall'], text: 'You\u2019ll sound a good deal surer with what he\u2019s told you in front of you.', run: g => { g.conf(2.5); g.trust('graham', 3); return true; }, say: ['graham', ['You asked first. That makes a change.', 'Nice to be asked before, for once, and not after.']] },
];
const LIVE = 12, off = g => g.boss || g.only || g.s.flags.early;
const halves = g => (g.s.halves ||= {});
// Is the other half of this one done already, or could it be? list is the panel's, so that it knows who's still got a go.
export function partner(g, id, act, list) {
  if (off(g)) return null; let best = null;
  for (const p of PAIRS) for (const [me, it] of [[p.a, p.b], [p.b, p.a]]) {
    if (me[0] !== id || me[1] !== act || (g.s.paired?.[p.k] ?? -99) > g.s.t - 20) continue; const t = halves(g)[it.join()], done = t != null && g.s.t - t <= LIVE, y = list?.find(x => x.id === it[0]), can = y?.ok && y.canAct && y.abilities.some(a => a.id === it[1] && !a.why), name = y?.abilities.find(a => a.id === it[1])?.name || NAME[it[1]];
    if (done || can && !best) best = { who: it[0], name, done, text: p.text }; if (done) return best;
  }
  return best;
}
const NAME = { rollcall: 'Roll call', screens: 'Screens', isolate: 'Isolate', dead: 'Dead air', listen: 'Listen in', challenge: 'Challenge', talk: 'Talk it through', ring: 'Ring', announce: 'Announce', steady: 'Steady', cover: 'Find cover', word: 'Put the word out', panels: 'Walk the panels', story: 'Cover story', diagnose: 'Diagnose', makecall: 'Make the call' };
// Called as soon as somebody's done something.
export async function together(g, u, act) {
  if (off(g) || g.s.over) return; const s = g.s, H = halves(g); H[`${u.id},${act}`] = s.t;
  for (const p of PAIRS) {
    const mine = p.a.join() === `${u.id},${act}` ? p.b : p.b.join() === `${u.id},${act}` ? p.a : null; if (!mine) continue; const t = H[mine.join()]; if (t == null || s.t - t > LIVE || ((s.paired ||= {})[p.k] ?? -99) > s.t - 20) continue;
    if (!p.own && !p.run(g)) continue; s.paired[p.k] = s.t; g.stats.pairs = (g.stats.pairs || 0) + 1; g.pairNow = [u.id, mine[0]]; if (!p.say) return; const who = g.here(p.say[0]) ? p.say[0] : null; if (who && (s.used?.['pair' + p.k] || []).length < p.say[1].length) await g.say(who, g.vary('pair' + p.k, p.say[1]), { auto: 'quip' }); return;
  }
}
// What came of it, in a few words. Only things that anybody in the room could have seen.
const DUE = { Breaker: 'The lights are due back at', 'Find cover': 'There should be a driver by', Taxi: 'The taxi gets there at', '016 ready': '016 should be ready by', 'Talk it through': 'It should be fixed by' };
export function look(g) { const s = g.s; return { fear: Object.fromEntries(g.team().map(u => [u.id, u.fear])), trust: Object.fromEntries(g.team().map(u => [u.id, u.trust])), level: g.level, room: s.relief.on ? s.relief.room : null, next: s.relief.next, due: s.timers.map(t => t.label), done: s.todo.filter(t => t.done).map(t => t.id) }; }
const WAY = ['roof', 'stairs', 'corridor', 'control'], first = l => l.map(id => PEOPLE[id].first), list = l => l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
export function outcome(g, b, clock) {
  const s = g.s, out = [], T = g.team().filter(u => b.fear[u.id] != null), calm = T.filter(u => b.fear[u.id] - u.fear >= 10 && b.fear[u.id] > 18).map(u => u.id), worse = T.filter(u => u.fear - b.fear[u.id] >= 9).map(u => u.id), up = T.filter(u => u.trust - b.trust[u.id] >= 3.5).map(u => u.id), down = T.filter(u => b.trust[u.id] - u.trust >= 3.5).map(u => u.id);
  if (g.pairNow) { const [x, y] = g.pairNow; g.pairNow = null; out.push(x === 'you' || y === 'you' ? `You and ${PEOPLE[x === 'you' ? y : x].first} did that one between you` : `${list(first([x, y]))} did that one between them`); }
  for (const t of s.todo) if (t.done && !b.done.includes(t.id)) out.push(`That\u2019s \u201c${t.text}\u201d done`);
  for (const t of s.timers) if (DUE[t.label] && !b.due.includes(t.label)) out.push(`${DUE[t.label]} ${clock(t.t)}`);
  if (b.room && s.relief.on && WAY.indexOf(s.relief.room) >= 0 && WAY.indexOf(s.relief.room) < (b.room === 'control' ? 3 : 2) && s.relief.room !== b.room) out.push(`It\u2019s gone back to ${ROOM[s.relief.room]}`); else if (b.room && s.relief.next - b.next >= 3) out.push('It\u2019s stopped where it is, for a while');
  if (calm.length) out.push(calm.length > 1 && calm.length === T.length ? 'Everybody\u2019s calmer' : `${list(first(calm))} ${calm.length > 1 ? 'are' : 'is'} calmer`); if (worse.length) out.push(`${list(first(worse))} ${worse.length > 1 ? 'are' : 'is'} more frightened`);
  if (up.length) out.push(`${list(first(up))} ${up.length > 1 ? 'trust' : 'trusts'} you a bit more`); if (down.length) out.push(`${list(first(down))} ${down.length > 1 ? 'trust' : 'trusts'} you a bit less`);
  if (b.level !== g.level) { const L = ['shaken', 'unsure', 'steady'], d = L.indexOf(g.level) - L.indexOf(b.level); out.push(d > 0 ? 'You sound surer of yourself' : 'You sound less sure of yourself'); }
  return out.slice(0, 2).join('. ') + (out.length ? '.' : '');
}
