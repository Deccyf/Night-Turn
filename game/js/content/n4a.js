// NIGHT FOUR, CHAPTERS 15 AND 16. 21:46 LAST OF FOUR, and 00:12 OUT OF ORDER
// The other three nights come back in the wrong order. The only thing that can tell them apart is what you wrote down at the time.
// Fairness: a call from another night is word for word what was said then. Tonight's calls always have something different in them.
import { at, clock } from '../core/game.js';
import * as N from '../core/notes.js';
import { didHear } from '../core/record.js';
import { PEOPLE, TEAM } from './people.js';
import { lost4 } from './n4b.js';
import { clockOn, metAgain } from './n3a.js';
import { hush } from './n2a.js';
import { gate, G } from './gate.js';
export const P = { style: 'phone' }, R = { style: 'radio' }, HOME = { graham: 'fleet', priya: 'crew', callum: 'info' };
export const any = g => [...g.team()].sort((a, b) => b.trust - a.trust)[0]?.id || 'you';
export const other = g => [...g.team()].filter(u => u.id !== 'graham').sort((a, b) => b.trust - a.trust)[0]?.id || 'you'; // anybody but Graham
const NIGHT = ['', 'One', 'Two', 'Three'];

// ---------- the three old notebooks ----------
export function oldNote(g, ids, only) { // only: the night it's really from, so a line from the wrong notebook can't send anybody astray
  let b = g.s.before; for (let n = 3; n >= 1 && b; n--, b = b.before) if (!only || only === n) for (const id of [].concat(ids)) { const l = g.linesFor(id, b.book || []); if (l.length) return { n, text: [...new Set(l.length > 2 || N.matches(g.factKeys(id), l[0].text) ? [l[0]] : l)].map(x => x.text.replace(/[.\s]+$/, '')).join(', ') }; }
  return null;
}
// ---------- when was that? ----------
// e: { id, n: 1-4 or 0 for none of ours, key: fact ids to look up, say: async g, now: async g (it's tonight's, and you said so), missed: async g, right, live: who's stuck }
export async function whenWas(g, e) {
  const s = g.s, io = g.io, f = s.flags; f.asked4 = (f.asked4 || 0) + 1; const was = { power: s.power, emOut: s.emOut };
  if (e.n !== 4) { io.fx('slip', e.n); if (e.n === 1 && s.power === 'main') { s.power = 'half'; s.emOut = { stairs: true, corridor: true }; } if (e.n === 3) io.fx('storm', 1); io.sync(g); await io.wait(500); }
  await e.say(g); const o = e.key ? oldNote(g, e.key, e.n >= 1 && e.n <= 3 ? e.n : 0) : null, none = s.part >= 16;
  const Q = e.who ? `${PEOPLE[e.who].first}’s in the wrong night. Which one is it?` : 'When was that?';
  io.hint?.('when');
  const r = await g.decide({ id: 'when_' + e.id, kind: 'big', pure: true, prompt: o ? `${Q} Your Night ${NIGHT[o.n]} notebook says, “${o.text}.”` : Q, options: [
    ...[1, 2, 3].map(n => ({ id: 'n' + n, s: `Night ${NIGHT[n]}.`, back: o?.n === n && e.n === n })), { id: 'n4', s: 'Tonight.', back: !!o && e.n === 4 }, ...(none ? [{ id: 'n0', s: 'None of them.' }] : [])] });
  const got = +r[1], ok = got === e.n; if (e.n === 3) io.fx('stormout'); if (e.n === 1) { s.power = was.power; s.emOut = was.emOut; } io.sync(g);
  if (ok) { f.placed = (f.placed || 0) + 1; g.conf(4); if (e.who) { g.trust(e.who, 5); g.fear(e.who, -14); } await (e.n === 4 ? e.now?.(g) : e.right?.(g)); return true; }
  f.slips = (f.slips || 0) + 1; g.setback(4, 'when_' + e.id); g.fearAll(5); io.fx('slip', got); await io.wait(400);
  if (e.n === 4) await e.missed?.(g);
  else if (got === 4) { await g.say(any(g), { graham: 'Tonight\u2019s, is it? Right. I\u2019ll get somebody on it. It\u2019s a funny thing, I feel like I\u2019ve got somebody on it already.', priya: 'Is that one tonight\u2019s? Only, I\u2019ve got it written down here already, and it\u2019s crossed out.', callum: 'Okay, that\u2019s tonight\u2019s. I\u2019ll put it on the screens. Oh. It\u2019s already on the screens.', you: 'That one\u2019s tonight\u2019s. It must be tonight\u2019s.' }[any(g)], { mood: 'unsure' }); await g.pass(s.t + 6); if (s.relief.on) s.relief.next = Math.max(s.t + 1, s.relief.next - 6); }
  else { io.caption(['', 'the lights go, the way they went on the first night', 'on the stairs, somebody who\u2019s already been signed out', 'the wind gets up, for about as long as it takes to notice'][got] || 'the clock goes back to where it was, and then it doesn\u2019t', 'dark'); if (got === 1) { io.fx('flicker1'); } if (got === 2) io.fx('doorsteps'); if (got === 3) io.fx('storm', 1); await io.wait(1300); if (got === 3) io.fx('stormout'); }
  if (e.who) { const u = g.unit(e.who); g.fear(u, 12); u.ready = Math.max(u.ready, s.t + 25); }
  if (f.slips === 3) io.caption('for a moment, there are two of every shadow in the room', 'dark'); if (f.slips === 5) io.caption('you look for the calendar. there are four of them', 'dark');
  return false;
}

// What the usual jobs do tonight.
export function hooks4(g) {
  const s = g.s, io = g.io, f = s.flags; hush(g); const dark = () => ['control', 'corridor', 'kitchen', 'stairs', 'equip'].filter(r => !g.lit(r));
  g.canDiagnose = () => ''; g.diagnose = async () => { const d = dark(); await g.say('graham', d.length ? g.vary('n4dark', ['It\u2019s not the breakers, they\u2019re all up. It\u2019s as if the lights think it\u2019s the first night.', 'The breakers are fine. I\u2019ve had my hand on every one of them.', 'There\u2019s nothing wrong with the panel. It\u2019s the night that\u2019s wrong.']) : g.vary('n4fine', ['There\u2019s nothing broken. I keep checking, and there\u2019s nothing broken.', 'Everything on that panel\u2019s sound. I almost wish it wasn\u2019t.', 'I\u2019ve checked the panel again. It\u2019s still working, and I still don\u2019t trust it.'])); };
  g.breaker = async (u, m) => { const d = dark(), r = d.length > 1 ? await io.pickRoom(d, 'Which room first?', g) : d[0]; if (!r) return false; g.after(m, 'Breaker', async g => { s.emOut[r] = false; s.lights[r] = true; if (s.flick) s.flick[r] = 0; await io.relief('lightson', r, g); g.fearAll(-8); }, { who: u.id }); };
  g.places = () => [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: async g => { if (s.part < 17) return g.say('wendy', 'Saltry panel. All is quiet here. I have counted my signals, and I have the right number.', P); f.wendyIvy = true; await g.say('wendy', 'Saltry panel. Ivy Calder? I have not heard that name for fifteen years. She rang me that morning, to ask about the road. I told her that it was flooded, and I told her to be careful.', P); } },
    { id: 'len', name: 'Len Astley, track', run: async g => { if (s.part < 17) return g.say('len', 'Astley. I\u2019m still looking for that cow. The farmer\u2019s stopped helping. He\u2019s gone in and locked his door.', P); await g.say('len', 'Vennor? The road floods by the bridge. It always has. There\u2019s an old car down there, in the trees, that\u2019s been there for years. It\u2019s locked up, neat as you like, with a pair of driving gloves on the dashboard.', P); } },
    { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: g => g.say('dez', 'They\u2019re all asleep here, boss. The trains, I mean. Not me.', P) }];
  g.speech = [{ s: 'Look at me. It\u2019s the fourth night, and there isn\u2019t a fifth.', u: 'It\u2019s the fourth night. I\u2019m nearly sure of it. We\u2019re nearly done.', k: 'It\u2019s the fourth. It is the fourth. Isn\u2019t it?' }, { s: 'Four on, four off. That\u2019s all this is.', u: 'We just have to get to six.', k: 'It\u2019s over at six o\u2019clock. Just keep saying it. Six o\u2019clock.' }, { s: 'We\u2019ve done three of these already, and we walked out of every one. We\u2019ll walk out of this one.', u: 'We got through the other three. I think we can get through this one.', k: 'Have we done this one? I\u2019m sure we\u2019ve done this one.' }, { s: 'If you don\u2019t know which night it is, ask me. If I don\u2019t know, we\u2019ll ask the calendar.', u: 'If you\u2019re not sure which night it is, just ask. I\u2019m not always sure either.', k: 'What\u2019s the date? Has anybody got the date?' }];
}
// ---------- CHAPTER 15 ----------
export async function lastOfFour(g) {
  const s = g.s, io = g.io, f = s.flags, b = clockOn(g, 4, 15, -14), on = id => s.units[id].active; s.line.trains = [{ id: '2M94', unit: '003', at: 1.2, to: 2, state: 'run' }]; io.sync(g);
  await io.card({ time: '21:46', title: 'Last of four', n: 15, night: 4, sub: 'Night four of four' }, g); await g.goal('Get to the end of Graham\u2019s last night'); io.music('night');
  io.caption('there\u2019s nobody to take over from. the chair\u2019s warm', 'dark'); await io.wait(1700); await metAgain(g);
  await g.say('you', 'Tonight\u2019s log is already filled in. It goes all the way down to six o\u2019clock. It\u2019s in my writing.', { mood: 'unsure' });
  await g.decide({ id: 'log4', kind: 'big', prompt: 'It\u2019s tonight\u2019s date. You haven\u2019t written any of it yet.', options: [
    { id: 'read', s: 'Read it.', run: async g => { f.log4 = 'read'; await g.say('you', '\u201c00:34, cows. 01:20, points. 05:20, Ivy. 06:00, handed over.\u201d It doesn\u2019t say who to.'); g.fearAll(3); g.conf(-2); } },
    { id: 'tear', s: 'Tear the page out.', run: async g => { f.log4 = 'tear'; io.fx('strike'); g.conf(3); await g.say('you', { s: 'I\u2019ll write my own, thanks.', u: 'I think I\u2019ll write my own.', k: 'I haven\u2019t done it yet. I haven\u2019t done any of it yet.' }); io.caption('the next page is the same page', 'dark'); await io.wait(1300); } },
    { id: 'shut', s: 'Shut it. Start a clean notebook.', run: g => { f.log4 = 'shut'; g.conf(2); } }] });
  if (on('callum')) await g.say('callum', 'I made a cake. Well, I bought a cake. I did the writing. It says \u201cGood Night Graham\u201d. Because it\u2019s your last night. Do you get it?');
  if (on('graham')) { await g.say('graham', 'I get it, lad. I don\u2019t retire till March, but they owe me that much leave, this is it. [[Graham Tull]]\u2019s [[last]] night, [[tonight]].', { facts: [406] }); if (on('priya')) await g.say('priya', 'Are you going to cry? Because I might. If I do, nobody\u2019s to be nice to me.'); }
  if (on('callum')) await g.say('callum', 'It is the [[fourth]] [[night]], isn\u2019t it? Only, I\u2019ve got it down as the fourth, and I\u2019ve got a horrible feeling I had it down as the fourth yesterday.', { facts: [408], mood: 'unsure' }); else await g.say('you', 'The [[fourth]] [[night]]. One more, and then it\u2019s four days off.', { facts: [408] });
  await g.pass(at('22:03')); io.fx('ring', 'desk');
  await g.say('joan', 'It\u2019s [[Joan]] Pellow. They\u2019ve finally given me a [[code]] for your [[gate]]. It\u2019s [[4417]]. So I won\u2019t be ringing in the morning. If anybody does ring, it isn\u2019t me.', { ...P, facts: [407] });
  await g.decide({ id: 'joan4', prompt: 'She\u2019s waiting for you to say something.', options: [
    { id: 'back', s: '4417, and no ringing. I\u2019ve got it.', run: async g => { g.conf(2); await g.say('joan', 'You\u2019re learning. See you at six. Try and still be there.', P); } }, { id: 'ask', s: 'Do you remember how many nights we\u2019ve done?', run: async g => { await g.say('joan', 'You\u2019ve done four nights, and I\u2019ve done four mornings, and I\u2019ve brought sandwiches to every one of them. Why?', P); g.conf(3); } }] });

  // the first one, with somebody to show you how
  await g.pass(at('22:21')); io.fx('ring', 'desk');
  await whenWas(g, { id: 'ellen63', n: 3, key: [303], say: async g => { await g.say('ellen', 'I\u2019ve got sixty-three in here, and that\u2019s including me. Nobody\u2019s hurt. Take your time. Don\u2019t take too long.', { ...R, wrong: true, quiet: true }); await g.say(any(g), { graham: 'We\u2019ve had that call. I was sat here when we had that call.', priya: 'Haven\u2019t we done that one? We have, haven\u2019t we? When did we do that one?', callum: 'That\u2019s\u2026 we\u2019ve already had that. I remember writing it down. Which night was that?', you: 'We\u2019ve had that one. We\u2019ve already had that one.' }[any(g)], { mood: 'unsure' }); },
    right: async g => { io.caption('the line clicks, and it\u2019s just a dialling tone', 'soft'); await io.wait(900); await g.say(any(g), { graham: 'Night Three. Right. So the old calls are coming round again.', priya: 'That was last night. So why\u2019s it ringing tonight?', callum: 'It was last night\u2019s, that\u2019s right. It went away when you said so. How did you do that?', you: 'It was last night\u2019s. It went away when I said so.' }[any(g)]); } });
  await g.say('you', { s: 'If something comes in, ask which night it belongs to. If it isn\u2019t tonight\u2019s, we don\u2019t touch it.', u: 'I think we have to check which night things belong to, before we do anything.', k: 'These calls aren\u2019t all from tonight. Don\u2019t pick anything up until I\u2019ve said.' });
  await g.pass(at('22:48'));
  await whenWas(g, { id: 'swan4', n: 4, say: async g => { if (on('callum')) await g.say('callum', 'There\u2019s two swans on the platform at Thornholt. They\u2019re not on the track this time. They\u2019re just sort of queuing.'); else await g.say('wendy', 'Saltry panel. I am told that there are two swans on the platform at Thornholt. They appear to be queuing.', P); },
    now: async g => { await g.say('you', { s: 'Then leave them there. If they\u2019re behind the yellow line, they\u2019re passengers.', u: 'I think they\u2019re all right, if they stay behind the line.', k: 'Leave them there. Please. Let something be all right.' }); g.fearAll(-6); g.trustAll(2); }, missed: async g => { await g.say(any(g), { graham: 'No, last night was one swan. This is two swans.', priya: 'There was one swan last night, and there\u2019s two tonight. I can count swans.', callum: 'No, last night was one swan. This is tonight\u2019s. He\u2019s brought somebody.', you: 'There was only one swan last night.' }[any(g)]); } });

  // Somebody upstairs has read all three nights' logs
  await g.pass(at('23:02')); io.fx('ring', 'desk'); await g.say('verity', 'It\u2019s Verity Marl. I\u2019ve got your last three logs in front of me. I\u2019ve been trying to read them as if they were normal.', P);
  const past = history(g); if (past.length) await g.say('verity', past.join(' '), P);
  await g.decide({ id: 'why4', kind: 'big', prompt: 'She wants to know why you\u2019re still coming in.', options: [
    { id: 'said', s: 'I said I\u2019d do four nights. This is the fourth.', run: async g => { g.conf(4); g.trustAll(2); await g.say('verity', 'That\u2019s a good reason, and it\u2019s got an end to it. Hold on to that.', P); } },
    { id: 'somebody', s: 'Somebody has to be on.', run: async g => { g.conf(-1); await g.say('verity', 'Do they? It\u2019s a railway, it isn\u2019t a lighthouse. The last one who said that to me never went home.', { ...P, mood: 'unsure' }); f.somebody = true; } },
    { id: 'stop', s: 'I don\u2019t know how you stop.', run: async g => { await g.say('verity', 'You hand it to somebody else, and you walk down the stairs. That\u2019s the whole trick. Nobody\u2019s ever told you that, have they?', P); g.conf(2); } }] });

  // The three of them, for ten minutes, while it's still only a night shift.
  await g.pass(at('23:16'));
  await g.decide({ id: 'cake', prompt: 'It\u2019s gone eleven, and the cake\u2019s still in its box.', options: [
    { id: 'cut', s: 'Go on, Graham. Cut the cake.', run: async g => { g.fearAll(-12); g.trustAll(5); if (on('graham')) await g.say('graham', 'There\u2019s five slices here. Who\u2019s cut five slices?'); await g.say(other(g), { priya: 'You did. I watched you. You counted us, and you cut five slices.', callum: 'I\u2019ll put the spare one on a saucer, in case somebody wants it later.', you: 'There\u2019s only the four of us.' }[other(g)], { mood: 'unsure' }); } },
    { id: 'ask', s: 'What was your worst night here, Graham?', if: () => on('graham'), run: async g => { f.askedFirst = true; g.trust('graham', 6); await g.say('graham', 'My worst night? It was a wet one, a long time ago. There were two of us on, and one of them was me. I don\u2019t talk about it.'); } },
    { id: 'later', s: 'We\u2019ll do the cake later. Let\u2019s get to six first.', run: g => { g.conf(2); } }] });
  await g.pass(at('23:52')); await g.say('wendy', 'Saltry panel. Your last train is in, and I have nothing else in my book. I hope that you have a very dull night, Control. I mean it kindly.', P); s.line.trains = []; io.sync(g);
}

// What the last three nights look like, from upstairs.
function history(g) {
  const E = [{ held: 'On the third, you held the whole line together with four people.', gave: 'On the third, you let some of it go, and you told people so.', pair: 'On the third, somebody did a lot of work that I can\u2019t put a name to.', halt: 'On the third, a train called at a station we haven\u2019t got.', allstop: 'On the third, you stopped every train, which you\u2019re allowed to do.', nobodyrang: 'On the third, your own log\u2019s full, and the phone log\u2019s empty.' },
    { signedout: 'On the second, everybody who came in went out again.', oneover: 'On the second, there was one more person in the building than there should have been.', line: 'On the second, somebody filled in a line that had been blank.', wrongside: 'On the second, you were signed in twice.', notexpected: 'On the second, you left poor Joan sitting on a wall.' },
    { right: 'On the first night, your first train left on time.', near: 'On the first night, you handed over most of it.', relieved: 'On the first night, somebody signed off who wasn\u2019t on the duty sheet.', short: 'On the first night, you finished with fewer people than you started with.', vouched: 'On the first night, you weren\u2019t on the duty sheet at all.', memory: 'On the first night, your log was blank.', word: 'On the first night, you wrote the best log I\u2019ve ever read. I\u2019m told that you didn\u2019t recognise it.' }], out = [];
  let b = g.s.before; for (let i = 0; i < 3 && b; i++, b = b.before) out.unshift(i === 0 && b.ellen === 'below' ? 'On the third, we lost a driver.' : E[i][b.end] || `On the ${['third', 'second', 'first'][i]}, I can\u2019t find a handover at all.`); return out;
}

// ---------- CHAPTER 16 ----------
export async function outOfOrder(g) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active && !s.units[id].fading, W = (t, e) => g.when(t, '', async g => { if (e.who && !on(e.who) || !didHear(s.before, e.n, e.id)) return; if (e.ring !== false && !e.who) io.fx('ring', 'desk'); await whenWas(g, e); });
  Object.assign(s, { chapter: 4, part: 16, t: Math.max(at('00:12'), s.t), power: 'half', emOut: {}, lights: {}, timers: [], phantoms: [], visitors: [], todo: [{ id: 'when', text: 'Work out what belongs to tonight' }], phones: true }); g.clearHooks(); hooks4(g); f.roof = true; g.place('you', 'duty'); for (const id of TEAM) if (s.units[id].active) { g.place(id, HOME[id], [0, -1]); Object.assign(s.units[id], { ready: s.t, fading: 0 }); s.units[id].fear = Math.min(s.units[id].fear, 40); } s.units.you.ready = s.t; io.sync(g);
  await io.card({ time: '00:12', title: 'Out of order', n: 16, night: 4 }, g); await g.goal('Work out which calls belong to tonight'); io.music('dark');
  io.caption('half the lights go, all on their own, as if they\u2019d remembered to', 'dark'); await io.wait(1300);
  await g.say(any(g), { graham: 'That\u2019s him. He\u2019s early. He wasn\u2019t about till one o\u2019clock, that first night.', priya: 'It\u2019s gone cold. I know that cold. That\u2019s the first night\u2019s cold.', callum: 'The hatch is open, I can feel it. It was like this the first time.', you: 'It\u2019s gone cold. It\u2019s the same cold as the first night.' }[any(g)], { mood: 'scared' });
  await g.say('you', 'There are three notebooks on the desk. They\u2019re mine. I left them at home.', { mood: 'unsure' }); io.hint?.('oldbooks');
  await g.decide({ id: 'back4', prompt: 'One, two and three, in a neat pile. There\u2019s something written inside the back cover of the last one.', options: [
    { id: 'read', s: 'Read it.', run: async g => { f.warning = true; await g.say('you', 'It\u2019s my writing. It says, \u201cIf they offer you a fifth, say no.\u201d'); g.conf(2); g.fearAll(2); } }, { id: 'no', s: 'Leave it. I know what I wrote.', run: g => { g.conf(1); } }] });
  s.relief.on = true; s.relief.room = 'roof'; s.relief.next = s.t + 12; s.relief.held = 0; s.relief.hits = 0; io.sync(g);

  W('00:22', { id: 'gordon1', n: 1, key: [29, 25], say: g => g.say('gordon', 'Garrod. I\u2019ve got the rota in front of me, and there\u2019s no duty controller on it. So, one. Who am I talking to?', { ...P, mood: 'cold', wrong: true, quiet: true }), right: async g => { await g.say('you', { s: 'You asked me that three nights ago. I told you then.', u: 'You\u2019ve already asked me that. Three nights ago.', k: 'You asked me. You already asked me that.' }); } });
  W('00:34', { id: 'cows4', n: 4, key: [306], say: g => g.say('len', 'Astley. It\u2019s cows again. There\u2019s thirteen of them, sat across the line at Merrowby. The farmer says he put fourteen to bed, and he\u2019d like to know what I\u2019ve done with the other one.', P),
    now: async g => { await g.decide({ id: 'cow14', prompt: 'Thirteen cows, sitting down.', options: [{ id: 'stop', s: 'Nothing moves through Merrowby until you\u2019ve found it.', u: 'Can we hold everything at Merrowby until you\u2019ve found it?', run: async g => { g.conf(3); g.trust('graham', 3); f.cow = true; await g.say('len', 'Will do. For what it\u2019s worth, the thirteen are all looking the same way.', P); } }, { id: 'thirteen', s: 'There were only ever thirteen. Tell him to count again.', run: async g => { g.fearAll(3); await g.say('len', 'He\u2019s counted again. He says there\u2019s thirteen. He says there were always thirteen. He\u2019s gone a funny colour.', P); } }] }); },
    missed: async g => { await g.say('len', 'Last night\u2019s? No. Last night there were fourteen of them, and they were stood up. I\u2019ll just stay here, then, shall I?', P); g.trustAll(-2); } });
  W('00:49', { id: 'callum2', n: 2, who: 'callum', key: [210, 209], say: g => g.say('callum', 'There\u2019s a lady at the gate about an owl. She\u2019s got a net. Shall I let her up? I\u2019ve never let anybody up before.', { mood: 'unsure' }), right: async g => { const none = s.before?.before?.gate?.hanne?.did === 'away'; await g.say('you', { s: none ? 'Callum. That was two nights ago. I sent her home. It’s all right.' : 'Callum. That was two nights ago. She found the owl. It’s all right.', u: none ? 'That was the second night, Callum. She went home.' : 'That was the second night, Callum. We found the owl.', k: 'No owl. Not tonight. Look at me, Callum. No owl.' }); await g.say('callum', 'Was it? Oh. There\u2019s nobody at the gate. I was holding the button down. I think I\u2019ve been holding it for ages.', { mood: 'scared' }); } });
  W('01:05', { id: 'catt2', n: 2, key: [211], say: g => g.say('catt', 'How many people are in the building at this moment? Not roughly.', { ...P, wrong: true, quiet: true }), right: async g => { io.caption('the line stays open. somebody, very quietly, is counting', 'dark'); await io.wait(1300); } });
  W('01:20', { id: 'points4', n: 4, key: [11], say: g => g.say('wendy', 'Saltry panel. The points at Saltry Junction are secured, and will stay secured until five o\u2019clock.', P),
    now: async g => { f.points4 = true; await g.say('you', { s: 'Secured until five o\u2019clock. Thank you, Wendy.', u: 'Secured until five. Is that right?', k: 'Five. Until five.' }); await g.say('wendy', 'That is correct. On your first night I said half past four. I am glad that somebody is listening for the difference.', P); g.conf(3); }, missed: async g => { await g.say('wendy', 'No, Control. That night it was half past four. I should like you to write down what I say, and not what I said.', { ...P, mood: 'cold' }); } });
  W('01:36', { id: 'priya1', n: 1, who: 'priya', key: [14], say: g => g.say('priya', 'Tom Vane\u2019s taking the last train out, and that\u2019s his thirteenth day in a row. Is that even allowed?', { mood: 'unsure' }), right: async g => { await g.say('you', { s: 'Priya, that was the first night. Tom\u2019s at home, in bed.', u: 'That was the first night, Priya. Tom\u2019s gone home.', k: 'That\u2019s gone, Priya. It\u2019s done. That was the first night.' }); await g.say('priya', 'Was that the first night? Then why have I been ringing him for an hour? Who\u2019s been answering?', { mood: 'scared' }); } });
  W('01:50', { id: 'tree3', n: 3, say: g => g.say('wendy', 'Saltry panel. The wind has put a tree across the line at Vennor Road. My driver has stopped short of it. He says it is a big one.', { ...P, wrong: true, quiet: true }), right: async g => { io.caption('outside, there\u2019s no wind at all', 'soft'); await io.wait(900); } });
  W('02:03', { id: 'graham0', n: 0, who: 'graham', say: g => g.say('graham', 'Where\u2019s Keith gone? He was sat there a minute ago, and he\u2019s left his tea.', { mood: 'unsure' }), right: async g => { await g.say('you', { s: 'There\u2019s been no Keith on any of our nights, Graham.', u: 'Which Keith? There\u2019s not been a Keith on any of our nights.', k: 'There isn\u2019t a Keith, Graham. There isn\u2019t anybody called Keith.' }); await g.say('graham', 'No. No, there hasn\u2019t. Forget that I said it.', { mood: 'cold' }); f.keithSaid = true; } });
  await g.phase({ until: at('02:14'), quiet: true }); if (s.over) return lost4(g); s.timers = [];

  await g.pass(Math.max(s.t, at('02:16'))); io.music('none'); io.fx('ring', 'desk'); await io.wait(700);
  const ivy = await whenWas(g, { id: 'ivy0', n: 0, say: async g => { await g.say('ivy', 'It\u2019s Ivy. I\u2019m going to be late. The road\u2019s under water at Vennor. Will you tell Keith I\u2019m coming?', P); }, right: async g => { io.caption('it isn\u2019t in any of the three notebooks', 'dark'); await io.wait(1200); } });
  f.ivyKnown = ivy; await g.say(other(g), { priya: 'Who\u2019s Ivy? Have we got an Ivy? We haven\u2019t got an Ivy.', callum: 'She sounded real, though. Her line was all crackly. The other ones aren\u2019t crackly.', you: 'Ivy. Who\u2019s Ivy?' }[other(g)], { mood: 'unsure' });
  if (on('graham')) { io.caption('Graham has stopped writing', 'dark'); await io.wait(1300); await g.say('graham', 'Wrong number.', { mood: 'cold' }); g.fear('graham', 20); f.grahamHeard = true; }
}
