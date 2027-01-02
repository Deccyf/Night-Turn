// STAYING AWAKE. A mug by the clock that empties. Coffee's slow, so it has to be thought about early. Food's quick, and there isn't much of it.
// It's never shown as a number. Low: focus drifts, hands lag, words swap round. Empty: you can't decide anything big, and then you start dropping off.
// Nothing here ever happens in the early turn, after it gets light, or in the last half hour of a night.
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
const START = { 1: 100, 2: 90, 3: 82, 4: 76, 5: 80 }, DRAIN = { 1: 0.24, 2: 0.32, 3: 0.4, 4: 0.44, 5: 0.26 }, CUP = [36, 30, 24, 18, 13], HOME = { you: 'duty', graham: 'fleet', priya: 'crew', callum: 'info' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), night = g => g.s.night || 1;
export const SPENT = 14, DOZY = 24;
export function energy(g) { const s = g.s; if (s.energy == null) s.energy = START[night(g)] - (s.tired || 0) * 6; return s.energy; }
export const band = g => { const e = energy(g); return e >= 60 ? 'awake' : e >= 42 ? 'fine' : e >= DOZY ? 'low' : e >= SPENT ? 'dozy' : 'spent'; };
// 0 to 1, for anything that shows it
export const woozy = g => g.s.flags.early || g.s.over || g.s.dawn > 0.3 ? 0 : clamp((44 - energy(g)) / 34, 0, 1);
const safe = g => g.s.flags.early || g.s.over || g.s.dawn >= 0.2 || g.s.t > 450; // too early, or too late, for any of this to bite
const top = (g, n) => { g.s.energy = clamp(energy(g) + n, 0, 100); };

// For tired.js: whether any of this can happen at all, and something that's taken it out of you.
export const unfit = g => safe(g);
export function weary(g, n) { top(g, -n); g.io.fx('weary'); g.io.sync(g); }

// Every time the clock moves.
export async function tire(g) {
  const s = g.s, was = band(g); if (s.et == null || s.t < s.et) s.et = s.t; const dt = Math.min(110, s.t - s.et); s.et = s.t;
  if (!s.flags.early && !(s.dawn > 0.3)) top(g, -dt * DRAIN[night(g)] * (s.t > 270 && s.t < 420 ? 1.3 : 1) * ({ easy: 0.75, hard: 1.2 }[g.opts.difficulty] || 1));
  for (const k of (s.kicks || []).filter(k => k.t <= s.t)) top(g, k.n); s.kicks = (s.kicks || []).filter(k => k.t > s.t);
  if (s.brew && s.t >= s.brew.t) await poured(g);
  if (s.looT && s.t >= s.looT) { s.looT = 0; if (!safe(g) && !g.boss && (s.cups || 0) - (s.looAt || 0) >= 2) g.io.caption('that\u2019s two coffees now. you could do with the toilet', 'soft'); }
  const now = band(g); if (now !== was && !safe(g)) { const c = { fine: '', low: 'your eyes are stinging', dozy: 'you\u2019ve just read the same line twice', spent: 'your head drops, and comes back up' }[now]; if (c && ['awake', 'fine', 'low', 'dozy', 'spent'].indexOf(now) > ['awake', 'fine', 'low', 'dozy', 'spent'].indexOf(was)) g.io.caption(c, 'soft'); if (now === 'fine' || now === 'low') g.io.hint?.('mug'); } g.io.sync(g);
}
function cup(g) { const s = g.s, n = s.cups = (s.cups || 0) + 1, all = CUP[Math.min(n, CUP.length) - 1], now = energy(g) < SPENT + 4 ? 14 : 5; top(g, now); (s.kicks ||= []).push({ t: s.t + 14, n: all - now }); g.io.fx('sip'); if (n - (s.looAt || 0) === 2) s.looT = s.t + 5; }
// Give up on a kettle that's already on: whoever went comes back.
const spill = g => { const b = g.s.brew, u = b && g.unit(b.by); g.s.brew = null; if (!u) return; if (u.job === 'coffee') u.job = null; if (u.active && !u.fading && g.roomOf(u) === 'kitchen') g.place(b.by, HOME[b.by]); };
const away = u => !u.active || u.outside || u.fading || u.lured;
// Back from the kitchen with a tray: one for everybody who's about, and home last. Only the first time, though. After that it comes straight to you, or it drags.
async function round(g, u) {
  const s = g.s, io = g.io, to = Object.keys(HOME).map(id => g.unit(id)).filter(x => x && (x.id === 'you' || !s.cups) && x !== u && x.active && !x.fading && !x.outside && g.roomOf(x) === 'control'), grid = g.grid(); io.tray?.(u.id, [...to.map(x => x.id), u.id]);
  while (to.length) {
    const taken = new Set([...Object.values(s.units).filter(x => x.active && x !== u).map(x => x.pos.join()), ...s.visitors.map(v => v.pos.join())]), ways = [];
    for (const x of to) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]]) { const q = [x.pos[0] + dx, x.pos[1] + dz]; if (!grid.get(q.join())?.walk || taken.has(q.join())) continue; const p = M.path(grid, u.pos, q, g.blocker(u)); if (p) ways.push([p.length, x, p]); }
    if (!ways.length) break; const [, x, p] = ways.sort((a, b) => a[0] - b[0])[0]; if (p.length > 1) await g.walk(u, p); u.face = [x.pos[0] - u.pos[0], x.pos[1] - u.pos[1]]; io.sync(g); io.handMug?.(u.id, x.id); to.splice(to.indexOf(x), 1); await io.wait(420);
    if (x.id === 'you') await g.say(u.id, g.vary('cup' + u.id, HERE[u.id]));
  }
  await g.walkTo(u.id, HOME[u.id]); u.face = [0, -1]; io.handMug?.(u.id, u.id); io.tray?.(u.id); io.sync(g);
}
// Too far gone to wait for a turn: somebody goes now, and everybody can see them go.
async function fetchNow(g, u, mins) {
  const p = M.path(g.grid(), u.pos, M.SPOTS.kitchen, g.blocker(u)); if (p?.length > 1) await g.walk(u, p); g.io.fx('kettle'); await g.pass(g.s.t + mins); if (g.s.over || u.id !== 'you' && away(u)) return; if (g.roomOf(u) === 'kitchen') await round(g, u);
}
async function poured(g) {
  const s = g.s, b = s.brew, u = g.unit(b.by); s.brew = null; if (!u) return; if (u.job === 'coffee') u.job = null;
  if (b.by !== 'you' && away(u)) { g.io.caption('nobody\u2019s come back with your coffee', 'dark'); return; }
  // In the middle of something else, they just come back with it. Otherwise, everybody gets one.
  if (g.roomOf(u) === 'kitchen') { if (g.phaseOn || s.flags.early) await round(g, u); else { g.io.tray?.(b.by, ['you', ...(b.by === 'you' ? [] : [b.by])], true); g.place(b.by, HOME[b.by]); } }
  cup(g);
}
const HERE = {
  graham: ['There\u2019s your coffee. Don\u2019t ask what\u2019s in it.', 'Here\u2019s your coffee. It\u2019s black, because we\u2019re out of milk again.', 'Here\u2019s your coffee. I had to wash the mug, and I had to find it first.'],
  priya: ['Here\u2019s your coffee. It was hot when I started out. Drink it anyway.', 'Here\u2019s your coffee, with two sugars in it. I know you didn\u2019t ask for two sugars. You need them.', 'That coffee\u2019s for you, and this one\u2019s for me, and nobody\u2019s talking to me until it\u2019s gone.'],
  callum: ['I made you a coffee. I made it quite strong. Is that all right?', 'Here\u2019s your coffee. I put a biscuit with it.', 'It\u2019s instant coffee. I\u2019m sorry. It\u2019s all instant.'],
};
const GOING = { graham: ['Go on, then.', 'My turn, is it?', 'Again? Right.', 'I was getting up anyway. I wasn\u2019t, but I am now.', 'Who had the last of the milk? Never mind. I know who.'], priya: ['Oh, so I\u2019m the kettle now, am I? Fine. I\u2019m the kettle.', 'I want one as well, so yes. I\u2019ll do us all one.', 'How many is that you\u2019ve had now? Never mind. I\u2019ve stopped counting mine.', 'If that kettle\u2019s empty, I\u2019m coming back and naming names.', 'Fine. But I\u2019m having the good mug.'], callum: ['I\u2019ll go. I don\u2019t mind going.', 'I was going to ask you if you wanted one.', 'I\u2019ll be quick. I\u2019ll be really quick.', 'I know how everybody has it. I\u2019ve got a list.', 'Can I have the biscuit, if there\u2019s only one? I\u2019ll ask again when I\u2019m in there.'] };

export const AWAKE = {
  coffee: { name: 'Coffee', min: 1, text: 'Go yourself, or send somebody. It takes eight minutes to make and a while to work, so don\u2019t leave it too late.', why: g => g.s.brew ? 'The kettle\u2019s on' : ['off', 'emergency'].includes(g.s.power) ? 'No power for the kettle' : g.s.relief.on && g.s.relief.room === 'kitchen' ? 'Not with that in there' : energy(g) > 93 ? 'You\u2019re wide awake' : '',
    async run(g) {
      const s = g.s, team = g.team().filter(u => !u.lured && !u.fading && !u.outside && !u.job && !g.frozen(u) && u.trust >= 22 && g.roomOf(u) === 'control');
      const who = g.only || !team.length ? 'you' : (await g.io.choose({ id: 'coffee', kind: 'small', prompt: 'Who\u2019s going to the kitchen?', options: [{ id: 'you', text: 'I\u2019ll go.' }, ...team.map(u => ({ id: u.id, text: { graham: 'Graham, would you mind?', priya: 'Priya, is it your turn?', callum: 'Callum, could you get the coffees?' }[u.id] }))] }, g)).id;
      const u = g.unit(who), m = s.flags.kettle === 'bin' ? 13 : 8; if (who !== 'you') { await g.say(who, g.vary('going' + who, GOING[who])); s.flags.fetched = (s.flags.fetched || 0) + 1; if (s.flags.fetched > 3) g.trust(who, -2); }
      s.brew = { t: s.t + m, by: who }; u.job = 'coffee'; const p = M.path(g.grid(), u.pos, M.SPOTS.kitchen, g.blocker(u)); if (p && p.length > 1) { await g.walk(u, p); if (who === 'you') await g.arrive(u); } u.ready = s.t + m + 1; if (who === 'you') g.debt = (g.debt || 0) + m; g.io.fx('kettle'); return true;
    } },
  snack: { name: 'Open your drawer', min: 1, text: 'There’s something to eat in there. It works straight away, and it won’t be filled up again tonight.', why: g => !drawer(g).length ? 'Only pens left in it' : g.roomOf(g.you) !== 'control' ? 'It’s in your desk' : energy(g) > 88 ? 'You’re not hungry' : '',
    async run(g) {
      const l = drawer(g), { id } = await g.io.choose({ id: 'mydrawer', kind: 'small', prompt: 'Your drawer. Pens, a stapler, and something to eat.', options: [...l.map((x, i) => ({ id: 'eat' + i, text: `Eat the ${x}.` })), { id: 'shut', text: 'Shut it again.' }] }, g);
      if (id === 'shut') return false; bite(g, +id.slice(3)); return true;
    } },
};
// What's in there tonight. Two things, and then that's it until tomorrow.
const FOOD = { 1: ['cheese sandwich', 'flapjack'], 2: ['banana', 'packet of crisps'], 3: ['cereal bar', 'cold sausage roll'], 4: ['apple', 'last of the biscuits'] }, TASTE = { 'cheese sandwich': 'a cheese sandwich, gone hard at the corners', flapjack: 'a flapjack, from some time ago', banana: 'a banana that’s seen better days', 'packet of crisps': 'the loudest crisps in the world', 'cereal bar': 'a cereal bar. mostly dust', 'cold sausage roll': 'a cold sausage roll. it’s the best thing you’ve ever eaten', apple: 'an apple. you’d forgotten about apples', 'last of the biscuits': 'two and a half biscuits' };
const drawer = g => (g.s.drawer ||= [...FOOD[night(g)] || FOOD[1]]);
function bite(g, i = 0) { const [x] = drawer(g).splice(i, 1); if (!x) return; top(g, 17); g.io.fx('munch'); g.io.caption(TASTE[x], 'soft'); }
// On Night Three you'd never get a quiet minute to yourself otherwise.
export function breather(g) { const s = g.s; if (s.flags.early || s.brew || energy(g) >= 58 || (s.kicks || []).length || s.t < (s.breath || 0)) return false; s.breath = s.t + 18; return true; }
// Which of the two show up in the list.
export const awakeList = g => g.s.flags.early || night(g) === 1 && g.s.chapter < 2 ? [] : ['coffee', 'snack'];
// Some choices already come with a drink in them.
export function alsoAwake(g, id, pick) { if (id === 'n3first' && pick === 'tea') cup(g); if (id === 'four' && pick === 'eat' || id === 'cake' && pick === 'cut') top(g, 14); }

// Too tired to think. Nothing big gets decided until you've had something.
export async function wakeUp(g) {
  const s = g.s, io = g.io; for (let i = 0; i < 3 && !safe(g) && energy(g) < SPENT; i++) {
    io.fx('swim'); const dark = ['off', 'emergency'].includes(s.power), run = g.team().filter(u => !u.lured && !u.fading && !u.outside && !g.frozen(u) && u.trust >= 22).sort((a, b) => b.trust - a.trust)[0]; g.stats.spent = (g.stats.spent || 0) + 1;
    const { id } = await io.choose({ id: 'awake', kind: 'big', prompt: 'You\u2019ve read it three times, and it won\u2019t go in. You can\u2019t decide anything like this.', options: [...(drawer(g).length ? [{ id: 'food', text: 'Eat whatever\u2019s in the drawer.' }] : []), ...(!dark && run ? [{ id: 'ask', text: `${PEOPLE[run.id].first}. Coffee. Please.` }] : []), dark ? { id: 'tap', text: 'Go and put your head under the cold tap.' } : { id: 'self', text: 'Hold everything. Go and put the kettle on.' }] }, g);
    if (id === 'food') { bite(g); await g.pass(s.t + 1); } else if (id === 'ask') { spill(g); await fetchNow(g, run, 7); g.trust(run.id, -1); cup(g); } else if (id === 'tap') { await g.pass(s.t + 4); top(g, 15); io.fx('tap'); } else { spill(g); await fetchNow(g, g.you, s.flags.kettle === 'bin' ? 13 : 9); cup(g); }
  }
}
// Dropping off. You don't notice it happening. You notice the clock.
export async function nap(g) {
  const s = g.s, e = energy(g); if (safe(g) || e >= DOZY || s.t < (s.napT || 0) || night(g) === 1 && s.chapter < 3 || g.rnd() > (DOZY - e) / DOZY * 0.8) return;
  const n = 6 + Math.floor(g.rnd() * 10); s.napT = s.t + n + 16; g.stats.naps = (g.stats.naps || 0) + 1; await g.io.nap?.(true, g); await g.pass(s.t + n); top(g, 6); g.conf(-3); await g.io.nap?.(false, g);
  const l = g.team().filter(u => !u.outside && !u.fading && !g.frozen(u) && g.roomOf(u) === 'control'), u = l[Math.floor(g.rnd() * l.length)];
  if (u && !s.relief.on) { g.trust(u.id, -2); await g.say(u.id, g.vary('nap' + u.id, { graham: ['You dropped off. I answered your phone.', 'That was more than a blink.', 'Go and get a coffee, before you fall off that chair.'], priya: ['Were you asleep just then? You were, weren\u2019t you? Shall I pretend that I didn\u2019t see it?', 'Is that you awake? Good. You missed two phone calls and me.', 'Do you know you talk in your sleep? You said \u201cplatform\u201d.'], callum: ['You had your eyes shut for quite a long time. I didn\u2019t know if I should say anything.', 'Are you back? I put a cushion there, in case you went sideways.', 'I think you fell asleep. It was only for a bit, though.'] }[u.id])); } else g.io.caption('you weren\u2019t asleep. you only blinked', 'dark');
}
