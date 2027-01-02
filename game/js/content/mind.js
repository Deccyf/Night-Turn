// THE MIND GAMES. Four ways the night turns on you. Every one of them leaves a fair clue.
import { at } from '../core/game.js';
import { PEOPLE } from './people.js';
const P = { style: 'phone' };

// ---------- 1. Nobody agrees (Chapter 3, 01:49) ----------
// Two people swear to opposite things. Neither is lying. One of them has been got at, and the number of stairs gives it away.
export async function nobodyAgrees(g) {
  const s = g.s, io = g.io, f = s.flags; if (!s.units.graham.active || !s.units.callum.active || s.units.graham.lured) return;
  const wrong = g.rnd() < 0.5 ? 'graham' : 'callum', right = wrong === 'graham' ? 'callum' : 'graham', n = id => id === wrong ? 'Fifteen' : 'Fourteen';
  await g.say('callum', 'Sorry, did somebody just come in? Only, it\u2019s in the log for the front door. 01:20. One in.');
  await g.say('graham', `One in, that\u2019s right. I heard them on the stairs. I counted ${n('graham').toLowerCase()}, and then nothing.`);
  await g.say('callum', `No, nobody came in. I had the door on my screen the whole time, and I was counting the stairs on it. ${n('callum')}. There was nobody on any of them.`);
  await g.say('graham', 'I know what I heard.', { mood: 'cold' }); await g.say('callum', 'I know what I saw.', { mood: 'scared' });
  if (s.units.priya.active) await g.say('priya', 'Neither of them\u2019s lying. Look at them. They both mean it.');
  const believe = async (id, g) => {
    const other = id === 'graham' ? 'callum' : 'graham'; f.believed = id; f.doubtedWho = other; g.trust(id, 7);
    await g.say(other, { graham: 'Right.', callum: 'Okay. No, no, that\u2019s fine. I\u2019ll stop talking, then.' }[other], { mood: 'cold' });
    if (id === right) { g.trust(other, -8); f.believedRight = true; }
    else { g.trust(other, -19); f.marked ??= other; }
    // Whoever was right about the door, somebody ought to have looked.
    if (id === 'callum' && right === 'graham') f.inside = true;
    if (id === 'graham') { const u = s.units.priya; if (u.active) { await g.walkTo('priya', 'landing'); await io.wait(700); await g.say('priya', right === 'graham' ? 'There\u2019s nobody here. But the floor\u2019s wet, and it isn\u2019t raining in here.' : 'There\u2019s nobody here, and the door\u2019s shut. Why\u2019s the handle warm, though?', { mood: 'scared' }); g.fear('priya', 10); await g.walkTo('priya', 'crew'); u.face = [0, -1]; } }
  };
  const pick = both => g.decide({ id: 'believe', kind: 'big', prompt: 'They both mean it. You can only back one of them.', options: [
    { id: 'graham', s: 'I believe Graham. Somebody\u2019s in the building.', u: 'I think Graham might be right.', k: 'What if Graham\u2019s right?', run: g => believe('graham', g) },
    { id: 'callum', s: 'I believe Callum. Nobody came in.', u: 'I think it\u2019s what Callum says.', k: 'Nobody came in. Callum said. Nobody.', run: g => believe('callum', g) },
    ...(both ? [{ id: 'write', s: 'Stop. Both of you, write down exactly what you got.', u: 'Could you both just write it down?', needs: 'calm', run: async g => { f.paper = true; for (const u of ['graham', 'callum']) g.trust(u, -3); } }] : [])] });
  if (await pick(true) === 'write') {
    if (g.phaseOn) for (const u of Object.values(s.units)) u.ready = Math.max(u.ready, s.t + 3); await g.pass(s.t + 3);
    await g.say('you', `I’ve got two bits of paper here, for the same door, at the same minute. One says ${n('graham').toLowerCase()} stairs, and the other says ${n('callum').toLowerCase()}.`); await pick(false);
  }
}
// What it cost, later on.
export async function believedLater(g) {
  const s = g.s, f = s.flags, id = f.doubtedWho; if (!id || !s.units[id].active || s.units[id].fading) return;
  if (f.believedRight) { await g.say(id, { graham: 'You were right about that door. I went and counted the stairs again. I don\u2019t know what it was that I heard.', callum: 'You were right not to believe me about the door. I went and counted the stairs again. I don\u2019t know what I was looking at.' }[id]); g.trust(id, 14); g.conf(4); }
  else await g.say(id, { graham: 'I told you about that door, and you had it wrong. It doesn\u2019t matter now.', callum: 'I did tell you about the door. It\u2019s fine, though. It\u2019s fine.' }[id], { mood: 'cold' });
}

// ---------- 2. The night repeats (Chapter 5, 04:21) ----------
// A conversation from ten o'clock, word for word but one. Let it stand and that's how it always was.
const SWAP = {
  2: { cut: t => t.replace('Twelve roads', 'Thirteen roads').replace('a thirteenth', 'a fourteenth'), got: 'Thirteen roads.', ask: 'How many roads did she say, the first time?', yes: 'Twelve', no: 'Thirteen' },
  1: { cut: t => t.replaceAll('Joan', 'John'), got: 'John. Six o\u2019clock.', ask: 'Who did she say, the first time?', yes: 'Joan', no: 'John' },
};
export async function nightRepeats(g) {
  const s = g.s, io = g.io, f = s.flags, id = [1, 2].map(i => [g.rnd(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).find(i => s.said.some(l => l.who === 'maureen' && l.facts?.includes(i))); if (!id) return;
  const W = SWAP[id], line = s.said.find(l => l.who === 'maureen' && l.facts?.includes(id)).text, keep = { power: s.power, relief: s.relief.on, em: s.emOut, held: s.relief.held, todo: s.todo, goal: s.goal }; s.todo = []; s.goal = null;
  io.music('none'); io.fx('repeat', '22:02'); s.phantoms = []; s.relief.on = false; s.power = 'main'; s.emOut = {}; f.clock = '22:02'; s.visitors = [{ id: 'maureen', pos: [22, 9], face: [-1, 0], noShadow: true, false: true }]; io.sync(g); await io.wait(1900);
  const M = { quiet: true, wrong: true }; await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm.', M); await g.say('maureen', W.cut(line), M);
  let r = 'again', n = 0;
  while (r === 'again' && n++ < 2) {
    r = await g.decide({ id: 'repeat', kind: 'big', prompt: 'You\u2019ve had this conversation.', options: [
      { id: 'ok', s: `${W.got} Got it.`, u: `${W.got} Right?`, k: `${W.got} ${W.got}` },
      { id: 'no', s: 'That\u2019s not what you said.', u: 'Is that what you said before?', k: 'You said that already. You said it different.' },
      ...(n < 2 ? [{ id: 'again', s: 'Say that again?' }] : [])] });
    if (r === 'again') await g.say('maureen', W.cut(line), M);
  }
  let good = false;
  if (r === 'no') { const a = await g.decide({ id: 'repeatwhat', prompt: W.ask, options: [[g.rnd(), { id: 'yes', s: W.yes }], [g.rnd(), { id: 'no', s: W.no }]].sort((a, b) => a[0] - b[0]).map(x => x[1]).concat({ id: 'lost', s: 'I don\u2019t know any more.' }) }); good = a === 'yes'; }
  if (good) { await g.say('maureen', '', { ...M, ms: 2200 }); s.altered = s.altered.filter(x => x !== id); g.conf(6); f.repeat = 'caught'; }
  else { f.repeat = 'let'; for (const n of g.linesFor(id)) { n.struck = n.rubbed = true; f.rubbedBy = id; } if (!s.altered.includes(id)) s.altered.push(id); if (id === 2) s.line.roads[13] = '019'; g.conf(-5); }
  io.fx('repeatend', good); f.clock = null; s.visitors = []; s.todo = keep.todo; s.goal = keep.goal; s.power = keep.power; s.emOut = keep.em; s.relief.on = keep.relief; s.relief.next = Math.max(s.relief.next, s.t + (good ? 7 : 2)); io.sync(g); io.music('night'); await io.wait(900);
  const u = g.team().find(u => !g.frozen(u) && !u.fading); if (u) { await g.say(u.id, { graham: 'Who are you talking to?', priya: 'Who was that? Who are you talking to?', callum: 'Sorry, but who were you talking to?' }[u.id], { mood: 'scared' }); await g.say('you', { s: 'Maureen.', u: 'Maureen. She was just here.', k: 'Maureen. Didn\u2019t you see her? She was right here.' }); await g.say(u.id, { graham: 'Maureen went home at ten past ten.', priya: 'Maureen\u2019s been in bed for hours.', callum: 'Maureen\u2019s not on, though. She went home.' }[u.id]); }
  if (f.rubbedBy) { io.caption('something in your notebook is missing', 'dark'); await io.wait(1200); }
}

// ---------- 3. It learns you (Chapter 5, 04:26) ----------
// It goes for whatever you've leaned on all night. Put the right thing down and it finds nothing there.
export const habit = (g, k, n = 1) => { const h = g.s.hab ||= { book: 0, phone: 0, cctv: 0, people: 0 }; h[k] += n; };
export const leaned = g => Object.entries(g.s.hab || { book: 1 }).sort((a, b) => b[1] - a[1])[0][0];
export async function itLearns(g) {
  const s = g.s, f = s.flags, io = g.io, u = g.team().find(u => !g.frozen(u) && !u.fading), it = leaned(g); f.leaned = it;
  if (u) await g.say(u.id, { graham: 'I\u2019ve worked it out. It goes for whatever you lean on. That\u2019s how it got the last one. He was always on the phone.', priya: 'Have you noticed what it goes for? It goes for whatever you use the most. So what have you been using the most?', callum: 'Sorry, but I think it\u2019s been watching what we do. I think it goes for whatever you do the most.' }[u.id]);
  else await g.say('you', 'It goes for whatever I lean on, and it\u2019s had all night to watch me.');
  const lock = (k, until) => { (s.lock ||= {})[k] = at(until); };
  const r = await g.decide({ id: 'lean', kind: 'big', prompt: 'What have you leaned on tonight? Whatever it is, put it down till ten to five.', options: [
    { id: 'book', s: 'The notebook.', run: g => lock('book', '04:50') }, { id: 'phone', s: 'The phones.', run: g => lock('phone', '04:50') }, { id: 'cctv', s: 'The cameras.', run: g => lock('cctv', '04:50') }, { id: 'people', s: 'The three of them.', u: 'Them. I keep asking them.', if: g => g.team().length > 0, run: g => lock('people', '04:50') },
    { id: 'none', s: 'I\u2019m not putting anything down.', needs: 'bold', run: g => g.conf(2) }] });
  if (r === 'none') await g.one({ graham: 'Suit yourself.', priya: 'Of course you\u2019re not.', callum: 'Okay. Is that brave? I think that\u2019s brave.' }, '~');
  else if (r === 'people') await g.one({ graham: 'I\u2019ll try not to take it personally.', priya: 'Us? You\u2019re putting us down? Charming.', callum: 'Oh. Okay. We\u2019ll just be over here, then.' }, '~');
  else await g.one({ callum: 'I\u2019ll tell you off if I see you reach for it.', priya: 'Then sit on your hands, if you have to.', graham: 'Leave it be, then. It\u2019s only till ten to five.' }, '~');
  f.lean = r; g.when('04:34', '', g => comesFor(g, it, r === it)); io.sync(g);
}
async function comesFor(g, it, safe) {
  const s = g.s, io = g.io, f = s.flags;
  if (safe) { io.fx('missed', it); io.caption({ book: 'pages, turning. It\u2019s looking for something that isn\u2019t there', phone: 'every phone in the building rings once. Nobody\u2019s on any of them', cctv: 'the cameras all turn to the wall', people: 'it stops behind each of them, and moves on' }[it], 'dark'); await io.wait(2200); s.relief.next += 9; g.conf(7); f.leanOk = true; return; }
  if (it === 'book') {   // one of your own lines, copied out with one thing wrong, at a time before you signed on
    const id = [27, 2, 1, 9, 8, 12, 10].find(i => g.noted(i) && s.seen.includes(i)); const t = { 27: 'Unit sixteen is on road five for the morning', 2: 'Thirteen roads at Eastmere', 1: 'John Pellow takes over at 06:00', 9: 'Unit twelve failed at Cold Ashing', 8: `Last train left Pell Street at ${g.s.flags.last === 'hold' ? '00:16' : '23:58'}`, 12: 'Ellen can go on till 02:15', 10: 'Thirty nine on the train at Cold Ashing' }[id];
    io.fx('forged'); io.caption('your pen\u2019s warm. You haven\u2019t been holding it', 'dark'); if (t) { g.forge(t, at('21:47') - 1440); f.copied = id; } await io.wait(1500); g.conf(-3);
  } else if (it === 'phone') {
    const own = s.said.filter(l => l.who === 'you' && l.text.length > 14 && l.text.length < 110).at(-1)?.text || 'It\u2019s only me.'; io.fx('ring', 'desk');
    const a = await g.decide({ id: 'ownvoice', prompt: 'The desk phone\u2019s ringing. You always answer it.', options: [{ id: 'up', s: 'Pick it up' }, { id: 'leave', s: 'Let it ring', run: g => { g.fearAll(6); s.relief.next += 3; g.conf(2); } }] });
    if (a === 'up') { await g.say('you', own, { ...P, wrong: true, quiet: true }); const n = g.reliefPath()[0]; if (n && n !== 'desk') { s.relief.room = n; await io.relief('move', n, g); } g.conf(-7); }
  } else if (it === 'cctv') { io.fx('cctvyou'); await io.wait(3600); g.conf(-6); g.fearAll(8); s.relief.next = Math.max(s.t + 1, s.relief.next - 3); }
  else { const u = g.team().filter(u => !u.fading).sort((a, b) => b.uses - a.uses)[0]; if (u) { await g.say(u.id, { graham: 'I keep hearing you ask me things, and it\u2019s not you that\u2019s asking.', priya: 'Did you just ask me something? I heard you, right behind me. But you\u2019re over there.', callum: 'Sorry, but you\u2019ve already asked me that. You asked me from the corridor.' }[u.id], { mood: 'scared' }); u.lured = 'kitchen'; g.fear(u, 26); } }
}
// A copied line you never crossed out counts as yours in the morning.
export function settleCopy(g) {
  const s = g.s, f = s.flags, n = s.book.find(n => n.forged && !n.struck && /road five for|Thirteen roads|John Pellow|[Tt]welve failed|Last train left|02:15|Thirty nine/.test(n.text)); if (!n || f.copied == null) return;
  for (const x of g.linesFor(f.copied)) x.struck = x.rubbed = true; if (!s.altered.includes(f.copied)) s.altered.push(f.copied); f.copyWon = true;
}

// ---------- 4. An answer that isn't yours (Chapters 4 and 5) ----------
// When you're not steady, there can be one more thing to say than you thought of. It has no number.
export function borrowed(g, opts) {
  const s = g.s, f = s.flags; if (s.chapter < 4 || s.chapter > 5 || g.level === 'steady' || !s.relief.on || (f.borrow || 0) >= 2 || s.t < (f.borrowT || 0) || g.rnd() > 0.38) return null;
  const pool = s.said.filter(l => l.who === 'you' && l.text.length > 8 && l.text.length < 64 && !opts.some(o => o.text === l.text)); if (!pool.length) return null;
  f.borrow = (f.borrow || 0) + 1; f.borrowT = s.t + 25; return { id: '_borrowed', text: g.pick(pool).text, notyours: true };
}
