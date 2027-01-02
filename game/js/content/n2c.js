// NIGHT TWO, CHAPTER 9. 02:36 ONE MORE THAN YOU'VE GOT
import { countBoss } from './boss2.js';
import { at } from '../core/game.js';
import { nextTurn } from './endings.js';
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
import { ROOM } from '../core/abilities.js';
import { G, signIn, goOut, count, book, said, roam, falseIn, upHere } from './gate.js';
import { hush } from './n2a.js';
import { catTo } from './cat.js';
const P = { style: 'phone' }, HOME = { graham: 'fleet', priya: 'crew', callum: 'info' };
const PLANT = { graham: 'I\u2019ve been here the whole time.', priya: 'Where would I go? I\u2019ve been sat here.', callum: 'I\u2019m here. I\u2019m fine. I\u2019m just here.' }; // said out loud, word for word, at supper

export async function oneMore(g) {
  const s = g.s, io = g.io, f = s.flags, r = s.relief; s.chapter = 4; s.part = 9; s.t = Math.max(at('02:36'), s.t); s.timers = []; s.phantoms = []; s.atGate = null; s.todo = []; g.clearHooks(); hush(g);
  g.place('you', 'duty'); for (const id of TEAM) if (s.units[id].active) { g.place(id, HOME[id], [0, -1]); s.units[id].ready = 0; s.units[id].busy = 0; } s.units.you.ready = 0;
  s.power = 'half'; s.emOut = { stairs: true, equip: true }; s.lights = {}; s.flick = {}; s.line.trains = []; if (s.cat) catTo(g, 'under', 14); io.sync(g);
  await io.card({ time: '02:36', title: 'One more than you\u2019ve got', n: 9, night: 2 }, g); await g.goal('Get to the morning with the same people you started with'); io.fx('lightsout'); io.music('night');
  await g.say(s.units.graham.active ? 'graham' : g.team()[0]?.id || 'you', 'Half the power\u2019s gone, and the gate\u2019s on that half. If there\u2019s no [[power]], there\u2019s no lock. The [[gate]] [[fails open]]. I said so when they fitted it.', { facts: [217] });
  if (f.crowd) await g.say('dunmore', 'Is it meant to do that? Only, we\u2019ve got the eighty-one-year-old doing a sing-song.');
  if (f.robin === 'in') { await g.say('robin', 'Is this when I\u2019m needed?'); await g.say('priya', 'Needed for what? No, not yet.'); }
  const X = await shutGate(g); if (s.over) return nextTurn(g);
  s.todo = [{ id: 'gate', text: 'Get everybody back in the room' }, { id: 'light', text: 'Keep the lights on' }]; if (X === 'leave') s.todo.shift(); io.sync(g);

  g.breaker = async (u, mins) => { const dark = ['control', 'corridor', 'kitchen', 'stairs', 'equip'].filter(k => s.emOut[k] || s.power === 'emergency' && !s.lights[k]); const k = dark.length > 1 ? await io.pickRoom(dark, 'Which room gets its light back?', g) : dark[0]; if (!k) return false; await g.say(u.id, { graham: g.vary('gotit', ['I\u2019ve got it. Give me a minute.', 'I can see which one it is. Hold on.', 'It\u2019s that one again. Right.', 'That\u2019ll be the blue one. It\u2019s always the blue one.', 'Give me some light, so I can give you some light.']), you: 'It\u2019s one of these. It\u2019s this one. It\u2019s this one.' }[u.id] || 'I think it\u2019s this one. Yes, it\u2019s this one.'); g.after(mins, 'Breaker', async g => { s.emOut[k] = false; s.lights[k] = false; s.flick[k] = 0; io.fx('mainsback'); io.sync(g); io.caption(`the light comes back on in ${ROOM[k]}`, 'soft'); g.fearAll(-5); }); };
  g.falseCall = () => ring(g); g.speech = [{ s: 'Everybody we signed in, we sign out. That\u2019s all tonight is. It\u2019s a list.', u: 'It\u2019s just a list. We get to the bottom of the list, and then it\u2019s morning.', k: 'Who\u2019s on the list? Read me the list.' }, { s: 'If it\u2019s wet, it\u2019s real. If it\u2019s dry, it isn\u2019t ours.', u: 'Look for wet shoes. I mean it. Look at their shoes.', k: 'Is anyone wet? Is anyone in here wet?' }, { s: 'Two in, two out. Nobody goes anywhere on their own, and we count them back in.', u: 'Nobody goes off on their own, all right? We count everybody back in.', k: 'Is that everybody? I keep losing count of everybody.' }];

  if (X && X !== 'leave' && X !== 'you') g.when('02:49', '', g => double(g, X));
  g.when('03:01', '', async g => { io.caption('the stairwell door. opening properly, the way you\u2019d open it with your hands full', 'dark'); g.reliefStart(X === 'leave' ? 'corridor' : 'stairs'); if (g.s.flags.slice === 'left') { r.next += 8; io.caption('in the corridor, a cardboard box is opened, very slowly', 'dark'); f.fed = true; } });
  if (f.owl === 'in') g.when('03:08', '', async g => { io.fx('owlout'); io.caption('something white, at head height, out of the equipment room', 'dark'); await io.wait(900); await g.say(g.team()[0]?.id || 'you', { graham: 'Owl.', priya: 'What was that? What was that? Was that the owl?', callum: 'It\u2019s the owl! It\u2019s all right, it\u2019s the owl. It\u2019s just the owl.', you: 'It\u2019s the owl. She did say there was only the owl.' }[g.team()[0]?.id || 'you'], { mood: 'scared' }); g.fearAll(12); f.owl = 'loose'; r.next += 5; });
  g.when('03:15', '', async g => {
    await io.map('line', g, 3.6); await g.say('wendy', 'Saltry panel. The water is down at Vennor Road, at 03:15, as I said it would be. There are footprints in the mud between the rails. They come out of it. I cannot find where they go in.', P); await io.map('room', g);
    await g.decide({ id: 'mud', prompt: 'The line at Vennor Road has to be walked before anything runs on it.', options: [{ id: 'light', s: 'Wait for daylight. Nobody walks it alone.', u: 'I\u2019d rather nobody walked it till it\u2019s light.', run: g => { f.mud = 'light'; g.conf(3); g.trust('priya', 4); } }, { id: 'now', s: 'Walk it now. Two of them, with radios.', u: 'Could two of them walk it now? With radios?', run: async g => { f.mud = 'now'; await g.say('wendy', 'I have sent two of them out. I will tell you when I have two back.', P); g.after(16, '', async g => { await g.say('wendy', 'I have two back. They say thank you for sending a third.', P); g.fearAll(7); }); } }] });
  }, { sharp: true });
  g.when('03:24', '', cattAgain);
  if (f.crowd) g.when('03:38', '', busHere);
  if (f.robin === 'in') g.when('03:50', '', robinNotes);
  g.when('03:56', '', theList);
  if (f.piano) g.when('04:01', '', async g => { io.fx('piano', f.piano === 'tuned' ? 2 : 3); if (f.piano === 'tuned') { io.caption('behind the wall, somebody plays four bars of something, properly, and stops', 'soft'); g.fearAll(-9); g.conf(3); } else { io.caption('behind the wall, one note, over and over. It\u2019s flat', 'dark'); g.fearAll(9); r.next = Math.max(s.t + 1, r.next - 3); } }, { spare: true });
  const loop = g => g.after(9, '', async g => { await roam(g); loop(g); }, { hidden: true }); loop(g);
  if (falseIn(g).length) g.when('02:52', '', async g => { const u = g.team().find(u => u.id === 'priya') || g.team()[0]; if (u) await g.say(u.id, u.id === 'priya' ? 'I\u2019ve got everybody I should have. And then I\u2019ve got one more. Who\u2019s the one more?' : 'There\u2019s one too many of us.', { mood: 'scared' }); io.hint?.('dry'); });
  await g.phase({ until: at('04:08') }); if (s.over) return nextTurn(g); if (g.team().some(u => u.fading)) { r.held = 1e8; await g.phase({ last: true, done: g => !g.team().some(u => u.fading) }); r.held = 0; if (s.over) return nextTurn(g); }
  // the one who isn’t on the list
  s.visitors = s.visitors.filter(v => !v.double || v.double && f.outside); await countBoss(g); if (s.over) return nextTurn(g); await g.pass(Math.max(s.t, at('04:31')));

  // the lights come back
  s.timers = []; r.on = false; r.room = 'roof'; s.phantoms = []; s.power = 'main'; s.emOut = {}; s.lights = {}; s.todo = []; io.fx('mainsback'); io.sync(g); io.music('none'); await io.wait(1300);
  if (f.outside) await comeBack(g, f.outside, true);
  io.caption('the gate, locking itself', 'soft'); await g.say(g.team()[0]?.id || 'you', { graham: 'That\u2019s the lock back on. Whoever\u2019s in is in.', priya: 'Was that the lock? So whoever\u2019s in here is staying in here. Is that better?', callum: 'That\u2019s the gate locked. So that\u2019s everybody, then. That\u2019s all of us.', you: 'That\u2019s the lock back on. That\u2019s everybody, then.' }[g.team()[0]?.id || 'you']);
}

// ---------- somebody has to go down and shut it ----------
async function shutGate(g) {
  const s = g.s, f = s.flags, io = g.io, T = g.team();
  io.caption('the gate, banging in the wind', 'dark'); io.fx('gatebang');
  const X = await g.decide({ id: 'shut', kind: 'big', prompt: 'The gate\u2019s swinging open in the dark. Anybody could walk in.', options: [
    ...T.map(u => ({ id: u.id, s: { graham: 'Graham, go down and shut it.', priya: 'Priya, go down and shut it.', callum: 'Callum, go down and shut it.' }[u.id], u: { graham: 'Graham, could you go and shut it?', priya: 'Priya, could you go and shut it?', callum: 'Callum, could you go and shut it?' }[u.id] })),
    { id: 'you', s: 'I\u2019ll go. Nobody touch my chair.', u: 'I\u2019ll go. I won\u2019t be long.' }, { id: 'leave', s: 'Leave it. Nobody leaves this room.', u: 'Leave it. I don\u2019t want anybody leaving this room.' }] });
  if (X === 'leave') { await g.say(T[0]?.id || 'you', { graham: 'Then it\u2019s open house.', priya: 'So we just let them walk in? That\u2019s the plan, is it? All right. It\u2019s a plan.', callum: 'Okay. I\u2019ll keep an eye on the camera. I\u2019ll keep both eyes on it.', you: 'Nobody leaves.' }[T[0]?.id || 'you']); g.fearAll(6); g.trustAll(2); return X; }
  if (X === 'you') return iWent(g);
  const u = g.unit(X); await g.say(X, { graham: 'I\u2019ll be back in five minutes.', priya: 'I\u2019m going, I\u2019m going. I\u2019m not happy about it, and I\u2019m taking the big torch.', callum: 'Okay. I\u2019m going. If I say anything stupid on the intercom, it\u2019s me.' }[X]); g.trust(X, -2);
  await g.walkTo(X, 'landing'); u.active = false; u.outside = true; f.outside = X; io.fx('doorsteps', 'down'); io.goDown?.(X); io.sync(g); return X;
}

// You go yourself, and when you ring to come back in, you're already upstairs.
async function iWent(g) {
  const s = g.s, f = s.flags, io = g.io, T = [...g.team()].sort((a, b) => b.trust - a.trust), U = T[0]; await g.walkTo('you', 'landing'); s.units.you.active = false; s.atGate = { id: 'you' }; io.sync(g); await io.yard?.(true, g); await g.pass(s.t + 4);
  io.caption('the gate shuts. it locks behind you, which it can\u2019t do. there\u2019s no power', 'dark'); io.fx('gatebang'); await io.wait(1500); io.fx('buzz', 1); await g.say('you', { s: 'It\u2019s me. It\u2019s shut. Let me up.', u: 'It\u2019s only me. Can you let me up?', k: 'It\u2019s me. It\u2019s me. Let me in.' }, G);
  if (!U) { await g.pass(s.t + 6); return back(g, 1); }
  await g.say(U.id, { graham: 'You can\u2019t be down there. You\u2019re up here.', priya: 'Who\u2019s this? Because you\u2019re here. You\u2019re sat right there. You\u2019ve got your back to me.', callum: 'Um, sorry, but you\u2019re already here. You came back up a minute ago. You didn\u2019t say anything.' }[U.id], { ...G, mood: 'scared' });
  const rr = await g.decide({ id: 'iwent', kind: 'big', prompt: 'There\u2019s a light on in the window. Somebody\u2019s sitting at your desk.', pure: true, options: [
    { id: 'shoes', s: 'Look at its shoes. Are they wet? Mine are.', u: 'Can you look at its shoes? Are they wet? Mine are wet.' }, { id: 'same', s: 'It\u2019s me. It\u2019s {you}. Let me up.', u: 'It\u2019s me. It\u2019s {you}. Honestly.' }, { id: 'chair', s: 'Ask it something. Ask it anything I haven\u2019t been asked.', needs: 'calm' }] });
  const ok = rr !== 'same' && U.trust >= 26 || U.trust >= 62;
  if (ok) { await g.say(U.id, { graham: 'The one up here\u2019s dry as a bone. Stay where you are. I\u2019m coming down.', priya: 'The one up here isn\u2019t wet, and it hasn\u2019t got a shadow. Stay there. I\u2019m letting you in.', callum: 'The one up here\u2019s dry. Oh. Oh no, it\u2019s looking round. Come up. Come up, come up.' }[U.id], { ...G, mood: 'scared' }); io.fx('gateopen'); g.trust(U, 8); return back(g, 2); }
  await g.say(U.id, { graham: 'That\u2019s what the other one said.', priya: 'That\u2019s what you said when you came up. It\u2019s the exact same words. I\u2019m going to hang up now.', callum: 'I\u2019m really sorry. I don\u2019t know which one to be nice to.' }[U.id], { ...G, mood: 'scared' }); await g.pass(s.t + 12); g.setback(9, 'shut'); s.relief.head = true; f.shutout = true; io.caption('twelve minutes. then the gate swings open by itself', 'dark'); return back(g, 0);
}
async function back(g, good) { const s = g.s, io = g.io; s.atGate = null; await io.yard?.(false, g); s.units.you.active = true; g.place('you', 'landing'); io.sync(g); await g.walkTo('you', 'duty'); if (good === 2) { io.caption('your chair\u2019s warm. it\u2019s dry', 'dark'); g.conf(5); } else if (!good) { g.fearAll(12); await g.say('you', { s: 'It\u2019s gone. It\u2019s left my pen out.', u: 'Has it gone? It\u2019s moved my pen.', k: 'Who was that? Who was sat here?' }); if (s.book.length) g.decay(); } s.units.you.ready = s.t + 1; return 'you'; }

// ---------- two of them ----------
async function double(g, X) {
  const s = g.s, f = s.flags, io = g.io, nm = PEOPLE[X].first, spot = M.SPOTS[HOME[X]]; if (!f.outside) return;
  if (s.cat) catTo(g, X === 'callum' ? 'crew' : X === 'priya' ? 'fleet' : 'crew', 10); // she's got to be able to see it
  s.visitors.push({ id: X, pos: [...spot], face: [0, -1], noShadow: true, false: true, double: true, guest: true }); signIn(g, X, PEOPLE[X].full, { guest: true, false: true, double: true, t: s.t }); book(g).at(-1).hide = true; io.sync(g);
  const N = { graham: ['The gate\u2019s shut. I had to lean on it. I\u2019m soaked through and I\u2019ve lost my hat.', 'There\u2019s a frog on this intercom.'], priya: ['The gate\u2019s shut, and it\u2019s locked, and I\u2019m the wrong side of it. Why am I still talking? Let me up.', 'There\u2019s a snail on the button. I\u2019ve just pressed a snail.'], callum: ['Hi, it\u2019s Callum. The gate\u2019s shut. I fell over, but I\u2019m all right, I just fell over.', 'There\u2019s a puddle down here with a whole tree in it. I\u2019m stood in the tree.'] }[X];
  const eyes = g.team().find(u => u.id === 'callum') || g.team()[0]; let looked = false, asked = false; io.fx('buzz', 1); s.atGate = { id: X }; io.sync(g); await io.gate?.({ id: X }, g); await g.say(X, N[0], G);
  io.caption(`${nm} is sitting at ${nm}\u2019s desk`, 'dark'); io.focus?.(spot); await io.wait(1400); if (eyes) await g.say(eyes.id, { graham: 'There\u2019s two of them.', priya: `But that\u2019s ${nm}, at the gate. Then who\u2019s that? Who\u2019s that in ${nm}\u2019s chair?`, callum: `That\u2019s ${nm} on the camera. And that\u2019s ${nm}, sitting over there.` }[eyes.id], { mood: 'scared' });
  await g.say(X, PLANT[X], { wrong: true, quiet: true });
  for (let i = 0; i < 4; i++) {
    const a = await g.decide({ id: 'double', kind: 'big', prompt: `${nm}\u2019s at the gate. ${nm}\u2019s at the desk.`, options: [
      { id: 'gate', s: `Let ${nm} up. The one in the rain.`, u: `Let ${nm} up. I think it\u2019s the one in the rain.` }, { id: 'desk', s: `${nm}\u2019s already here. Leave the gate shut.`, u: `I think ${nm}\u2019s already here. Leave the gate.` },
      ...(asked ? [] : [{ id: 'ask', s: 'Both of you. Tell me something you haven\u2019t said tonight.', needs: 'calm' }]), ...(looked || !eyes ? [] : [{ id: 'look', s: `${PEOPLE[eyes.id].first}. What\u2019s different?`, u: `Can you see anything different, ${PEOPLE[eyes.id].first}?` }])] });
    if (a === 'ask') { asked = true; await g.say(X, N[1], G); await g.say(X, PLANT[X], { wrong: true, quiet: true }); continue; }
    if (a === 'look') { looked = true; await g.say(eyes.id, { graham: 'One\u2019s dripping. One\u2019s not.', priya: 'The one down there\u2019s wet to the skin, and the one over there hasn\u2019t got a shadow. Why hasn\u2019t it got a shadow?', callum: `The one at the gate\u2019s soaked. The one at the desk hasn\u2019t typed anything. The screen\u2019s off. ${nm}\u2019s looking at a screen that\u2019s off.` }[eyes.id], { mood: 'scared' }); continue; }
    s.atGate = null; await io.gateEnd?.(a === 'gate' ? 'up' : 'away', g);
    if (a === 'gate') { undouble(g, X); g.conf(8); await comeBack(g, X, false); }
    else { f.wrongOne = X; g.setback(9, 'double'); g.trust(X, -22); s.units[X].trust = Math.max(0, s.units[X].trust - 18); await g.say(X, { graham: 'You what?', priya: 'What do you mean, I\u2019m already there?', callum: 'Oh. Okay. Is it one of the rules? Did I say it wrong?' }[X], G); g.fearAll(6); g.after(31, '', async g => secondRing(g, X)); }
    return;
  }
}
// Half an hour later, still out there.
async function secondRing(g, X) {
  const s = g.s, io = g.io, nm = PEOPLE[X].first; if (g.s.flags.outside !== X) return; io.fx('buzz', 1); s.atGate = { id: X }; io.sync(g); await io.gate?.({ id: X }, g); await g.say(X, { graham: 'Still here. Still wet. Found my hat.', priya: 'I\u2019m still out here. Is that thing still sat in my chair? Then why\u2019s it in there, and I\u2019m out here?', callum: 'It\u2019s still me. I\u2019ve been trying to think of something that only I\u2019d say, and I can\u2019t. I\u2019m really cold.' }[X], G);
  const a = await g.decide({ id: 'ring_again', prompt: `${nm}, again, at the gate.`, options: [{ id: 'up', s: `Come up, ${nm}. I got it wrong.`, u: `Come up, ${nm}. I think I got it wrong.` }, { id: 'no', s: 'Leave it.' }] });
  s.atGate = null; await io.gateEnd?.(a === 'up' ? 'up' : 'away', g); if (a === 'up') { undouble(g, X); g.trust(X, 10); g.conf(3); await comeBack(g, X, false); }
}
export function undouble(g, X) { const s = g.s, e = book(g).find(e => e.double && !e.gone); if (e) { e.gone = true; e.out = s.t; } s.visitors = s.visitors.filter(v => !v.double); g.io.fx('unguest'); g.io.sync(g); }
export async function comeBack(g, X, late) {
  const s = g.s, f = s.flags, io = g.io, u = s.units[X]; if (!u) return; if (s.visitors.some(v => v.double)) undouble(g, X); f.outside = null; u.active = true; u.outside = false; u.gone = false; u.ready = s.t + 3; g.place(X, 'landing'); io.fx('doorsteps'); io.sync(g); await io.climb?.(X); await g.walkTo(X, HOME[X]);
  if (late) { u.fear = 55; await g.say(X, { graham: 'Two hours I was stood out in that. Don\u2019t talk to me.', priya: 'Do you know how long I was out there? Do you know what I had to sing to keep warm? Don\u2019t ask me what I sang.', callum: 'I kept pressing the button, and somebody kept answering. They sounded just like you. They kept telling me I was already here.' }[X], { mood: 'cold' }); if (!f.wrongOne) g.trust(X, -8); }
  else { g.trust(X, 9); await g.say(X, { graham: 'Who\u2019s been in my chair?', priya: 'Has somebody been sat in my chair? It isn\u2019t warm. It\u2019s the opposite of warm.', callum: 'My chair\u2019s freezing. Did somebody open a window? Why are you all looking at me like that?' }[X], { mood: 'unsure' }); }
}

// ---------- a voice asking for a number ----------
async function cattAgain(g) {
  const s = g.s, f = s.flags, io = g.io; if (!s.phones) return; io.fx('ring', 'desk'); const l = s.said.find(x => x.who === 'catt' && /at this moment/.test(x.text))?.text || 'How many people are in the building at this moment? Not roughly.';
  await g.say('catt', l, { ...P, wrong: true, quiet: true });
  await g.decide({ id: 'catt3', kind: 'big', prompt: 'It\u2019s Mr Catt. On the desk phone.', options: [
    { id: 'tell', s: 'Hang on, I\u2019ll count.', u: 'Um. Hang on. I\u2019ll count.', run: async g => { f.toldCount = true; await count(g, 'count_false', 'How many?'); await g.say('catt', s.said.some(l => l.who === 'catt' && /That’s what I make it/.test(l.text)) ? 'That’s what I make it.' : 'I make it something else.', { ...P, wrong: true, quiet: true }); s.relief.next = s.t + 1; g.fearAll(8); g.conf(-5); } },
    { id: 'asked', s: 'You\u2019ve already asked me that. Word for word.', u: 'You asked me that already. You used the same words.', needs: 'calm', facts: [211], run: async g => { await g.say('catt', '', { ...P, ms: 2400, wrong: true, quiet: true }); g.conf(5); s.relief.next += 6; } },
    { id: 'car', s: 'Flash your headlights.', u: 'Could you flash your headlights for me?', run: async g => { io.caption('outside, a car flashes its headlights. twice', 'soft'); await io.wait(700); io.caption('on the phone, nobody has moved', 'dark'); await io.wait(900); await g.say('you', 'Then who\u2019s this?'); g.conf(3); s.relief.next += 3; } }] });
}
async function ring(g) {
  const s = g.s, io = g.io; io.fx('ring', 'desk'); const who = g.pick(['maureen', 'wendy', 'kit', 'hanne'].filter(w => s.said.some(l => l.who === w && l.text.length > 8 && l.text.length < 74))) || 'maureen', l = said(g, x => x.who === who);
  await g.say(who, l, { ...P, wrong: true, quiet: true });
  await g.decide({ id: 'ring2', prompt: `It sounds like ${PEOPLE[who].first}.`, options: [
    { id: 'else', s: 'Say something else.', u: 'Could you say something else?', needs: 'calm', run: async g => { await g.say(who, l, { ...P, wrong: true, quiet: true }); g.conf(3); s.relief.next += 3; } }, { id: 'hang', s: 'Put it down.', run: g => { g.conf(-1); } }, { id: 'yes', s: 'Yes. Go on.', run: async g => { g.decay(); g.conf(-4); g.fearAll(6); io.caption('it listens to you. you can hear it writing', 'dark'); s.relief.next = Math.max(s.t + 1, s.relief.next - 3); } }] });
}

// ---------- the bus, at last ----------
async function busHere(g) {
  const s = g.s, f = s.flags, io = g.io; f.crowd = false; await g.say('dunmore', 'There\u2019s a bus. There\u2019s an actual bus. Right, count off, everybody. I counted us on, and I\u2019m counting us off.'); await g.say('dunmore', 'Ten. Eleven. Twelve.'); await g.say('dunmore', 'He\u2019s ever so polite, the one at the back. He\u2019s letting everybody else go first.');
  await g.decide({ id: 'twelve', kind: 'big', prompt: 'Twelve people are putting their coats on in the corridor.', options: [
    { id: 'stop', s: 'Eleven came up, so eleven go down. Who\u2019s the twelfth?', u: 'There were eleven of you. Weren\u2019t there? Who\u2019s that?', facts: [215], run: async g => { await g.say('dunmore', 'Do you know, I couldn\u2019t tell you. Who are you with, love?'); io.fx('lightsout'); await io.wait(900); io.fx('mainsback'); await g.say('dunmore', 'Oh. Well, he\u2019s made his mind up. There are eleven of us.'); s.relief.room = 'roof'; s.relief.next = s.t + 14; g.conf(6); f.twelve = 'stop'; io.sync(g); } },
    { id: 'let', s: 'Let them go. All of them. Sign them out.', u: 'Just let them all go. Please.', run: async g => { f.twelve = 'let'; s.relief.on = false; io.sync(g); g.fearAll(-12); g.after(19, '', async g => { io.fx('ring', 'desk'); await g.say('dunmore', 'It\u2019s Pat Dunmore. We\u2019re home. Only, the driver\u2019s asking. Twelve people got on his bus, and eleven got off. He never stopped on the way.', P); s.relief.on = true; s.relief.room = 'corridor'; s.relief.next = s.t + 3; io.caption('there\u2019s somebody in the corridor, taking his coat off', 'dark'); g.fearAll(14); io.sync(g); }); } }] });
  await goOut(g, 'dunmore'); g.trustAll(3);
}

// ---------- the one who writes things down ----------
async function robinNotes(g) {
  const s = g.s, f = s.flags; if (!upHere(g, 'robin')) return; await g.say('robin', 'I\u2019ve been writing it down as it happens. I\u2019m meant to. Would you like to see?');
  await g.decide({ id: 'robin2', prompt: 'It\u2019s very neat handwriting.', options: [
    { id: 'read', s: 'Show me.', run: async g => { const fixed = s.altered.splice(0, 4).length; g.io.sync(g); g.conf(4); await g.say('robin', fixed ? 'You\u2019d got one or two things turned round. I\u2019ve put them the way they were.' : 'You\u2019d got it all right already. I don\u2019t often see that.'); await g.say('you', { s: 'The last line\u2019s for half past five. It\u2019s ten to four.', u: 'This last line says half past five. It\u2019s only ten to four?', k: 'This hasn\u2019t happened yet. Why have you written this?' }); await g.say('robin', 'Oh, that\u2019s only so I don\u2019t forget. It says, \u201cThe controller goes to look.\u201d'); f.robinRead = true; g.fearAll(4); } },
    { id: 'no', s: 'No. Thank you.', run: async g => { await g.say('robin', 'I\u2019ll leave it on the side.'); g.conf(1); } }] });
}

// ---------- somebody reads the book ----------
async function theList(g) {
  const s = g.s, f = s.flags, io = g.io; if (!s.phones) return; io.fx('ring', 'desk'); const at_ = { style: 'phone', wrong: true, quiet: true, noFace: true };
  await g.say('maureen', g.team().map(u => PEOPLE[u.id].full).join('. ') + '.', at_); await g.say('maureen', 'You\u2019re line one.', at_);
  await g.decide({ id: 'list', kind: 'big', prompt: 'It\u2019s reading from the book. It\u2019s got to your name, and it\u2019s waiting for a time.', options: [
    { id: 'six', s: 'Six o\u2019clock. Not before.', u: 'Six o\u2019clock. It says six o\u2019clock.', facts: [201], run: async g => { g.conf(6); s.relief.next += 8; await g.say('maureen', 'It\u2019s underlined twice.', at_); } },
    { id: 'now', s: 'Put whatever you like.', u: 'I don\u2019t mind. Whatever it says.', run: async g => { f.signedOff = true; g.setback(8, 'list'); g.fearAll(8); s.relief.next = s.t + 1; await g.say('maureen', 'Night-night.', at_); } },
    { id: 'hang', s: 'Put the phone down.', run: g => { g.conf(-1); } }] });
}
