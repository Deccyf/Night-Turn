// TANNOY. Callum's cat. She comes to work with him on Night Two, because they've taken his boiler out and that's where she sleeps.
// On the other nights, when something's gone wrong, there's sometimes a cat in here that can't be. It looks like her.
//
// The rules:
// - On Night Two she's real. She's got a shadow, she's in the wet floor, and she walks wherever she's going.
// - If there's anything in the same room as her that isn't real, she puts her back up at it. Always, every time, and never at anybody real. Nobody ever explains it. Don't.
// - The other one has no shadow, isn't in the floor, never stays for more than a few seconds, and never matters: nothing to write down, no choices, no fear, no trust.
// - She isn't dead. She's at home asleep, and it says so.
import * as M from '../core/map.js';
import { PEOPLE } from './people.js';
import { clock } from '../core/game.js';

// She's only got the one line. It never goes in what's been said tonight, because The Relief would use it.
export const miaow = (g, t = 'Miaow.') => g.say('tannoy', t, { quiet: true, auto: 'quip', mood: 'cold' });

// Where she can be: [x, how high, z, the room, the square she gets there from]
export const AT = {
  bag: [24, 0, 5.3, 'control', [24, 5]], under: [24.3, 0, 3.95, 'control', [24, 5]],
  info: [24.3, 0.655, 4.12, 'control', [24, 5]], crew: [21.3, 0.655, 4.12, 'control', [21, 5]], fleet: [18.3, 0.655, 4.12, 'control', [18, 5]], duty: [18.8, 0.655, 8.12, 'control', [18, 9]],
  rug: [18, 0, 7, 'control', [18, 7]], door: [16, 0, 7, 'control', [16, 7]], window: [22, 0, 10.6, 'control', [22, 11]],
  kitchen: [12.6, 0, 10, 'kitchen', [13, 10]], corridor: [10, 0, 6.2, 'corridor', [10, 6]], equip: [8.6, 0, 9.6, 'equip', [9, 10]],
};
const DESK = { graham: 'fleet', priya: 'crew', callum: 'info', you: 'duty' }, ROAM = ['info', 'crew', 'fleet', 'duty', 'rug', 'window', 'door', 'crew', 'fleet'];
export const catRoom = g => AT[g.s.cat?.at]?.[3] || null;
// The nearest thing in her room that isn't real, or nothing. This is the whole of what she knows.
export function catSees(g) {
  const s = g.s, c = s.cat; if (!c || c.at === 'under') return null; const room = catRoom(g), [x, , z] = AT[c.at], l = [];
  for (const v of s.visitors) if ((v.false || v.noShadow) && g.roomOf(v) === room) l.push(v.pos);
  for (const p of s.phantoms) if (p.pos && M.roomAt(g.grid(), ...p.pos) === room) l.push(p.pos);
  if (s.relief.on && (s.relief.room === room || s.relief.room === 'desk' && room === 'control')) l.push(room === 'control' ? [20, 7] : M.ROOMS[room] ? [(M.ROOMS[room].x0 + M.ROOMS[room].x1) / 2, (M.ROOMS[room].z0 + M.ROOMS[room].z1) / 2] : [x, z]);
  return l.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0] || null;
}
// hold: how many minutes she stays put for
export function catTo(g, at, hold = 8, o = {}) { const c = g.s.cat; if (!c) return; c.at = at; c.sleep = !!o.sleep; c.until = g.s.t + hold; g.io.sync(g); }

// ---------- 22:05 what's in the bag ----------
export async function bag(g) {
  const s = g.s, io = g.io, f = s.flags; if (s.cat || !g.here('callum')) return; const was = !!s.before?.cats;
  io.fx('miaow', 'bag'); io.caption('a miaow. it came out of a bag', 'soft'); await io.wait(1100);
  await g.one({ priya: 'Callum, your bag just miaowed.', graham: 'Your bag’s just miaowed, lad.' }); await g.say('callum', 'No, it didn’t.', { auto: 'quip' });
  io.fx('miaow', 'bag'); await io.wait(1000); await g.chat(['graham'], [['graham', 'It’s done it again.', '~']]);
  await g.say('callum', 'All right, it’s Tannoy. I’m really sorry. They’ve taken my [[boiler]] out, and that’s where she sleeps. The flat’s freezing. I couldn’t just leave her in it.');
  s.cat = { at: 'bag', until: s.t + 4 }; io.sync(g); io.caption('a cat climbs out of the bag. she’s a bit damp. the bag leaks', 'soft'); await io.wait(1900); catTo(g, 'crew', 9); await io.wait(1700); await miaow(g);
  await g.chat(['priya'], [['priya', 'Oh, look at you. Look at your little white feet.']]); await g.chat(['graham'], [['graham', 'That’s a cat.', '~']]);
  await g.decide({ id: 'cat', prompt: 'There’s a cat on the desk, and everybody who comes up gets signed in.', options: [
    { id: 'sign', s: 'Then she gets signed in, the same as everybody else.', u: 'I suppose she’d better be signed in, then.', k: 'Sign her in. Everything gets signed in.', run: async g => {
      f.catIn = true; io.fx('sign'); await g.say('callum', `Tannoy Reeve. In at ${clock(s.t)}. What do I put for her reason for visiting?`); await g.chat(['priya'], [['priya', 'Put “boiler”.', '~']]); io.caption('she walks across the page. that’ll do for a signature', 'soft'); g.trust('callum', 6); g.fearAll(-3); } },
    { id: 'stay', s: 'She can stay. Just keep her off the keyboards.', u: 'I don’t mind her. Can you keep her off the keyboards, though?', run: async g => {
      await g.say('callum', 'She won’t go anywhere near them.'); await g.chat(['priya'], [['priya', 'She’s sat on mine.', '~']]); g.trust('callum', 5); } },
    { id: 'no', s: 'You can’t bring a cat to work, Callum.', u: 'Callum, I don’t think you can bring a cat to work.', run: async g => {
      await g.say('callum', 'I know. I know I can’t. I’ll ring round. Somebody might have a shed she could go in.');
      if (!await g.chat(['graham', 'priya'], [['graham', 'It’s throwing it down out there. Leave her where she is.'], ['priya', 'Graham?', '~'], ['graham', 'I’m only saying.', '~']])) await g.one({ graham: 'It’s throwing it down out there. Leave her where she is.', priya: 'You’re not putting her out in that. Have you seen it out there?' }); g.trust('callum', -2); } },
    ...(was ? [{ id: 'seen', s: 'I’ve seen that cat before. She was in here last night.', run: async g => {
      f.sawCat = true; await g.say('callum', 'She can’t have been. She was at home last night. I shut the door on her.'); await g.chat(['priya'], [['priya', 'You were very tired.', '~']]); g.conf(-1); } }] : [])] });
  if (g.here('callum')) await g.say('callum', 'You won’t know she’s here. Mostly she just sits and looks at things.');
}

// ---------- what she gets up to ----------
// Small things, and no more than two of them a night. Each one waits for a quiet moment.
const BITS = {
  keys: { at: 'crew', who: ['priya'], run: async g => { await g.say('priya', 'She’s sat on my keyboard. I’ve just sent a driver four hundred letter Js.'); await g.chat(['graham'], [['graham', 'It’s more than he usually gets out of you.', '~']]); } },
  list: { at: 'fleet', who: ['graham'], run: async g => { g.io.fx('purr'); g.io.caption('Graham’s stroking the cat. he stops when he sees you looking', 'soft'); await g.io.wait(1600); await g.say('graham', 'She was on my list. I was moving her.'); } },
  pen: { at: 'duty', who: [], run: async g => { g.io.fx('pendrop'); g.io.caption('the cat pushes your pen off the desk, and watches it go', 'soft'); await g.io.wait(1500); await g.one({ callum: 'Sorry. She does that. She likes to see where things end up.', priya: 'She did that to my phone. I think she wants to know where things go.', graham: 'She’s testing gravity. She’s thorough, I’ll give her that.' }); } },
  fridge: { at: 'kitchen', who: ['callum'], run: async g => { g.io.caption('there’s a light on in the kitchen. it’s the fridge', 'soft'); await g.io.wait(1400); await g.say('callum', 'That’ll be Tannoy. She can do fridges.'); await g.chat(['priya'], [['priya', 'Can she do coffees?', '~']]); } },
  catt: { at: null, after: 102, who: ['callum', 'priya'], run: async g => { await g.chat(['callum', 'priya'], [['callum', 'The man in the car’s called Mr Catt. I nearly told him that we’ve got one.'], ['priya', 'Please tell him next time. I want to hear what he says.']]); } },
};
// She's moved because it suits her, or because somebody's frightened. Asked at the start of every go of yours. Comes back true if she's said her bit, so that nothing else has to.
export async function catTurn(g, quiet) {
  const s = g.s, c = s.cat, w = s.stray; if (s.over || g.boss) return false;
  if (w?.say && s.t >= w.say && (quiet || s.t > w.say + 9)) { const late = s.t > w.say + 25; w.say = 0; if (!late && await NOTICED[s.night || 1]?.(g) !== false) return true; }
  if (!c || (s.night || 1) !== 2) return false;
  // Nobody else remembers who brought her.
  if (s.units.callum.gone && !c.lost) { c.lost = true; catTo(g, 'info', 40); g.io.caption('the cat’s sat on an empty desk, looking at the chair', 'dark'); await g.io.wait(1500); await miaow(g, 'Miaow?'); await g.one({ priya: 'Whose cat is that? Has she been here all night?', graham: 'There’s a cat in here. Did somebody leave a door open?' }, { mood: 'unsure' }); return true; }
  if (catSees(g)) return false; // she isn't going anywhere while that's there
  if (c.at === 'under' && s.t < c.until) return false;
  const low = g.team().filter(u => g.here(u.id) && u.fear > 58 && g.roomOf(u) === 'control').sort((a, b) => b.fear - a.fear)[0];
  if (low && s.t >= (c.kind ?? -99)) {
    c.kind = s.t + 45; catTo(g, DESK[low.id], 14); g.io.fx('purr'); g.io.caption(`the cat goes and sits with ${PEOPLE[low.id].first}`, 'soft'); await g.io.wait(1300); g.fear(low, -24);
    await g.say(low.id, { graham: 'Get off. Go on. All right, then. Just for a minute.', priya: 'I’m fine. Don’t look at me like that. Come here, then.', callum: 'Hello, you. Yeah. I know. I heard it as well.' }[low.id]); return true;
  }
  if (s.t < c.until) return false;
  if (quiet && g.lull && (c.n || 0) < 2 && s.t >= (c.next ?? 30) && s.power !== 'off') {
    const l = Object.keys(BITS).filter(k => !(c.did || []).includes(k) && BITS[k].who.every(id => g.here(id) && g.roomOf(g.unit(id)) === 'control') && s.t >= (BITS[k].after ?? -99)); if (l.length) {
      const k = g.pick(l), b = BITS[k]; c.n = (c.n || 0) + 1; (c.did ||= []).push(k); c.next = s.t + 38; if (b.at) { catTo(g, b.at, 12); await g.io.wait(1600); } await b.run(g); return true; }
  }
  const to = g.pick(ROAM.filter(k => k !== c.at)); catTo(g, to, 7 + Math.floor(g.rnd() * 9), { sleep: g.rnd() < 0.3 }); return false;
}
// You can always stroke her, if she's in the room. It helps a bit, and only once in a while, because after that she's had enough.
export const STROKE = {
  stroke: { name: 'Stroke the cat', min: 2, text: 'She doesn’t mind. It makes everybody feel a bit better.', why: (g, u) => !g.s.cat || u.id !== 'you' ? 'There isn’t a cat' : catSees(g) ? 'She’s got her back up about something' : g.s.t < (g.s.cat?.fed ?? -99) ? 'She’s had enough for now' : '',
    async run(g) {
      const c = g.s.cat; c.fed = g.s.t + 40; c.until = Math.max(c.until || 0, g.s.t + 10); c.sleep = true; g.stats.strokes = (g.stats.strokes || 0) + 1; g.io.sync(g); g.io.fx('purr'); g.io.caption(g.vary('stroke', ['she pushes her whole head into your hand', 'she’s very warm. she smells of somebody else’s house', 'she purrs like something in the equipment room']), 'soft'); await g.io.wait(1900); g.conf(3); g.fearAll(-7);
      if (g.stats.strokes === 1 && g.here('callum')) await g.say('callum', 'She likes you. She doesn’t do that with everybody.', { auto: 'quip' });
    } },
};
export const catList = g => g.s.cat && !g.boss && !g.s.over && catRoom(g) === 'control' && g.s.cat.at !== 'under' && g.roomOf(g.you) === 'control' && g.s.power !== 'off' ? ['stroke'] : [];

// ---------- six o'clock ----------
export async function catHome(g, end) {
  const s = g.s, io = g.io, c = s.cat; if (!c) return; c.at = 'info'; c.sleep = false; io.sync(g);
  if (g.here('callum')) {
    if (end === 'signedout') { await g.say('joan', 'And who’s that?'); await miaow(g); await g.say('callum', 'That’s Tannoy. She’s with me.'); if (s.flags.catIn) { await g.say('joan', 'Well, she’s in the book, so she’ll have to come out of it. Tannoy Reeve, six o’clock.'); io.fx('sign'); } }
    else await g.say('callum', 'Come on, Tannoy. In you get. Let’s go home.'); io.caption('she gets into the bag by herself', 'soft'); await io.wait(1500);
  } else { io.caption('the cat hasn’t moved. she’s still looking at that chair', 'dark'); await io.wait(1600); await g.one({ graham: 'I’ll take the cat. I don’t know whose she is. I don’t even like cats.', priya: 'I’ll take the cat home with me, then. I don’t know whose she is. Somebody must be missing her.' }); }
  s.cat = null; io.sync(g);
}

// ---------- the other one ----------
// Something's gone wrong, and for a few seconds there's a cat. Then there isn't. `hard` means it was bad enough that she always comes.
const NOTICED = {
  1: g => g.chat(['callum', 'priya'], [['callum', 'Did anybody else just hear a cat?'], ['priya', 'You’ve got a cat.', '~'], ['callum', 'Not in here, I haven’t.', '~']]),
  3: async g => { if (await g.chat(['callum'], [['callum', 'I thought I saw Tannoy just then. She’s at home. They’ve put the boiler back in, and she’s not coming off it for anybody.']])) await g.chat(['callum', 'graham'], [['graham', 'It’ll have been a shadow.', '~'], ['callum', 'It had a collar on.', '~']]); },
  4: g => g.chat(['graham', 'callum'], [['graham', 'There was a cat just there.'], ['callum', 'What sort of cat?', '~'], ['graham', 'A rude one. It looked straight through me.']]),
};
export function strayCat(g, hard) {
  const s = g.s, n = s.night || 1, c = s.stray; if (s.flags.early || s.over || g.only || s.dawn >= 0.3 || n === 1 && s.chapter < 2 || n === 2 && s.chapter < 4 || s.relief.on && s.relief.room === 'desk') return;
  if (c && (c.n >= (n === 2 ? 1 : 4) || s.t - c.t < 13) || !hard && g.rnd() < 0.3) return;
  const k = s.stray = { n: (c?.n || 0) + 1, t: s.t }; g.io.stray?.(g, k.n); if (k.n === 1 && NOTICED[n]) k.say = s.t + 3; else if (c?.say) k.say = c.say;
}
// The end of Night Four. Only if there's ever been one.
export const sawStray = g => { let b = g.s.before, n = g.s.stray?.n || 0; while (b) { n += b.cats || 0; b = b.before; } return n > 0; };
export const dreamt = g => sawStray(g) && g.chat(['callum', 'priya'], [['callum', 'Next door’s just sent me a picture of Tannoy. She’s been asleep on the boiler since I left. She says her feet were going all night, like she was running.'], ['priya', 'What was she running away from?', '~'], ['callum', 'She said it looked more like she was chasing something.']]);
