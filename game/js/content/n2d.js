// NIGHT TWO, CHAPTER 10. 04:58 SIGNING OUT, and how it ends
import { at, clock } from '../core/game.js';
import { PEOPLE, TEAM } from './people.js';
import { ENDINGS } from './endings.js';
import { G, gate, say, signIn, goOut, count, book, heads, falseIn } from './gate.js';
import { hush } from './n2a.js';
import { comeBack } from './n2c.js';
import { catTo, catHome } from './cat.js';
const P = { style: 'phone' }, HOME = { graham: 'fleet', priya: 'crew', callum: 'info' }, first = id => PEOPLE[id].first;
const N = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];

export async function signingOut(g) {
  const s = g.s, io = g.io, f = s.flags, any = () => [...g.team()].sort((a, b) => b.trust - a.trust)[0]?.id; s.chapter = 5; s.part = 10; s.t = Math.max(at('04:58'), s.t); s.timers = []; s.phantoms = []; s.atGate = null; s.todo = []; s.power = 'main'; s.emOut = {}; s.lights = {}; s.relief.on = false; g.clearHooks(); hush(g); s.dawn = 0.2;
  s.visitors = s.visitors.filter(v => !v.double); g.place('you', 'duty'); for (const id of TEAM) { const u = s.units[id]; if (u.outside) { u.outside = false; u.active = true; } if (u.active) { u.fading = 0; g.place(id, HOME[id], [0, -1]); } } io.sync(g);
  await io.card({ time: '04:58', title: 'Signing out', n: 10, night: 2 }, g); await g.goal('Sign everybody out of the book'); io.music('dawn');
  if (f.robin === 'in') { await g.say('robin', 'I don\u2019t think you needed me. I\u2019ll get the first bus. Will somebody sign me out?'); await goOut(g, 'robin'); f.robin = 'gone'; io.caption('the gate, opening and shutting. that\u2019s Robin away', 'soft'); await io.wait(1500); }

  // the gaps in the book
  const T = any(); await g.say(T || 'you', T ? { graham: 'Check the book. There are gaps in it.', priya: 'Have you seen the book? We didn\u2019t sign everybody out. Who did we miss?', callum: 'Um, the book\u2019s got gaps in it. There\u2019s people who came in and didn\u2019t go out. On paper, I mean.' }[T] : 'There are gaps in the book.');
  f.miss = 0; const G_ = book(g).filter(e => e.guest && !e.hide), odd = G_.filter(e => e.false || e.unseen || e.alone || !e.gone), rest = G_.filter(e => !odd.includes(e)), ask = [...odd, ...rest.sort(() => g.rnd() - .5)].slice(0, Math.max(3, Math.min(4, odd.length + 1)));
  if (s.cat) { catTo(g, 'duty', 60, { sleep: true }); await g.one({ callum: 'Tannoy\u2019s asleep on it. Just sort of slide it out from under her.', graham: 'The cat\u2019s asleep on it. You\u2019ll have to move her.', priya: 'The cat\u2019s asleep on it. I\u2019m not moving her. You move her.' }); io.caption('you slide the book out. she doesn\u2019t wake up', 'soft'); await io.wait(1200); }
  await io.ledger?.(g, {}); let k_ = 0;
  for (const e of ask.sort((a, b) => a.n - b.n)) {
    await io.ledger?.(g, { at: e.n });
    const nm = PEOPLE[e.id].first, two = G_.filter(x => x.id === e.id).length > 1, r = await g.decide({ id: 'out_' + e.n, prompt: [`${e.name}. In at ${clock(e.t)}. There\u2019s no time next to it.`, `The next gap. ${e.name}, in at ${clock(e.t)}.`, `Then there\u2019s ${e.name}. ${clock(e.t)}, and nothing after it.`, `One more. ${e.name}, in at ${clock(e.t)}, and then just paper.`][k_++ % 4], pure: true, options: [
      { id: 'gone', s: `${nm} went. I\u2019ll put the time in.`, u: `I think ${nm} went. I\u2019ll put the time in.` }, { id: 'here', s: `${nm}\u2019s still in the building.`, u: `Is ${nm} still here? I think so.` }, { id: 'never', s: `That was never ${nm}. Rule it out.`, u: `I don\u2019t think that was ever ${nm}.` }] });
    e.put = r; e.wroteAt = s.t; await io.ledger?.(g, { at: e.n, mark: r });
    const right = e.false ? 'never' : e.gone ? 'gone' : 'here'; if (r === right) { g.conf(3); io.fx('sign'); if (e.false && !e.gone) { e.gone = true; s.visitors = s.visitors.filter(v => !(v.id === e.id && v.false)); io.fx('unguest'); io.sync(g); await g.say(any() || 'you', { graham: 'Something just went past me.', priya: 'Did it just get warmer? It got warmer, didn\u2019t it?', callum: 'The door just went, all by itself. That\u2019s good, isn\u2019t it?', you: 'Something just left.' }[any() || 'you']); } e.out ??= s.t; }
    else { f.miss++; g.conf(-4); if (r === 'never' && !e.false) { g.trustAll(-3); await g.say(any() || 'you', { graham: 'But I shook their hand.', priya: 'They were never here? I was stood next to them.', callum: 'But they were here. I liked them.', you: 'They were here. Weren\u2019t they?' }[any() || 'you'], { mood: 'unsure' }); } }
    await g.pass(s.t + 2);
  }

  // the line nobody wrote
  const n = book(g).filter(e => !e.hide).length + 1, knows = (s.before?.book || []).some(x => /tarrow/i.test(x.text)) || s.before?.relieved; f.lineNo = n;
  await g.say(any() || 'you', { graham: `There\u2019s a line ${N[n]}.`, priya: `Who\u2019s line ${N[n]}? There\u2019s nothing on it. There\u2019s a time in, and there\u2019s nothing on it.`, callum: `There\u2019s a line ${N[n]}. It\u2019s in between two of the lines I ruled. There wasn\u2019t an in between.`, you: `Line ${N[n]}. There wasn\u2019t one.` }[any() || 'you'], { mood: 'scared' });
  await io.ledger?.(g, { blank: true });
  f.blank = await g.decide({ id: 'blank', kind: 'big', prompt: `Line ${N[n]}. In at 21:46. No name. No reason. No time out.`, pure: true, options: [
    { id: 'leave', s: 'Leave it. It isn\u2019t ours to fill in.', run: async g => { g.conf(1); } },
    { id: 'rule', s: 'Rule it out.', run: async g => { io.fx('strike'); await io.ledger?.(g, { blank: 'ruled' }); await io.wait(700); io.caption('the ink goes round the ruler', 'dark'); g.fearAll(6); } },
    { id: 'mine', s: 'It was quarter to ten. That\u2019s when I got here. It\u2019s mine.', u: 'It was quarter to ten. That\u2019s when I got here. Is it mine?', run: async g => { io.fx('sign'); await io.ledger?.(g, { blank: 'mine' }); g.conf(-4); await g.say(any() || 'you', { graham: 'You\u2019re line one.', priya: 'But you\u2019re line one, aren\u2019t you? How many of you are there?', callum: 'I thought you were line one.', you: 'I\u2019m line one.' }[any() || 'you']); } },
    { id: 'name', if: () => knows, s: 'I know whose line that is.', run: async g => { const t = await io.write('line', `Who is line ${N[n]}?`, g); if (/tarrow/i.test(t || '')) { f.named = true; io.fx('sign'); await io.ledger?.(g, { blank: 'named' }); await io.wait(900); io.caption('the paper dries. you hadn\u2019t noticed it was wet', 'soft'); g.conf(8); } else { io.caption('the ink won\u2019t stay on the page', 'dark'); g.conf(-3); } } }] });

  await io.wait(700); await io.ledger?.(g, null);
  await g.pass(at('05:31')); s.dawn = 0.45; io.sync(g); const self = await atTheGate(g, any); if (s.over) return; if (self === 'wrong') return ending2(g, 'wrongside');

  // one ring
  await g.pass(at('05:41')); s.dawn = 0.7; io.sync(g);
  { const w = any(); if (w) await g.say(w, g.fact(205, { graham: 'Nearly six. That\u2019ll be Joan. She rings twice.', priya: 'It\u2019s nearly six. Who was it that rings twice? Joan. It\u2019s Joan that rings twice.', callum: 'It\u2019s nearly Joan. I mean, it\u2019s nearly six. She rings twice, doesn\u2019t she?' }[w], { graham: 'Nearly six. That\u2019ll be Joan. She rings once.', priya: 'It\u2019s nearly six. Joan rings once, doesn\u2019t she? It\u2019s just once.', callum: 'It\u2019s nearly Joan. I mean, it\u2019s nearly six. One ring. She only ever does one ring.' }[w])); } await g.pass(at('05:44'));
  const j = await gate(g, { id: 'joan', false: true, name: 'Joan Pellow', key: 'joan1', kind: 'big', rings: 1, prompt: 'The bell rings, once. It\u2019s Joan.', hello: [s.said.find(l => l.who === 'maureen' && /^There you are/.test(l.text))?.text || 'There you are. Sit, sit, it\u2019s still warm.'].concat('I\u2019m expected.'),
    asks: [{ id: 'hi', s: 'You\u2019re early, Joan.', reply: ['Isn\u2019t that funny?'] }, { id: 'twice', if: g => g.noted(205), s: 'Ring again.', u: 'Could you ring again for me?', reply: ['I\u2019m expected.'] }], look: { by: 'callum', lines: ['It\u2019s Joan, and she\u2019s dry. It\u2019s only just stopped raining, though. She could be dry, couldn\u2019t she?'] },
    up: { s: 'Morning, Joan. Come up.', u: 'Morning, Joan. You can come up.' }, away: { s: 'You rang once.', u: 'No. Not yet. Sorry.', k: 'No. No, no. Go away.' } });
  if (j === 'up') { f.falseJoan = true; g.fearAll(10); await io.wait(900); io.caption('nobody on the stairs', 'dark'); s.visitors.push({ id: 'joan', pos: [16, 6], face: [1, 0], noShadow: true, false: true }); io.sync(g); await io.wait(1600); await g.say(any() || 'you', { graham: 'That\u2019s not Joan.', priya: 'Joan? Why aren\u2019t you blinking, Joan?', callum: 'Morning. Joan? She\u2019s not blinking.', you: 'Joan?' }[any() || 'you'], { mood: 'scared' }); s.visitors = s.visitors.filter(v => v.id !== 'joan'); io.fx('lightsout'); io.sync(g); await io.wait(700); io.fx('mainsback'); }

  // the number, for the last time
  await g.pass(at('05:50')); s.atGate = { id: 'catt' }; io.sync(g); io.fx('buzz', 1); await io.gate?.({ id: 'catt' }, g); await g.say('catt', 'Catt. One last count, and then I can go home. How many?', G);
  const c = await count(g, 'count4', 'How many people are in the building?'); f.lastCount = c.ok; const extra = falseIn(g).length + (f.falseJoan ? 1 : 0) + (f.bossExtra ? 1 : 0);
  await g.say('catt', extra ? 'Then I\u2019m one over. I\u2019ve been one over all night. I thought it was me.' : c.ok ? 'Then that\u2019s everybody. Do you know, that\u2019s the first night this month it\u2019s come out right?' : 'That isn\u2019t what I\u2019ve got. I\u2019ll put yours. It\u2019s your name on it.', { ...G, mood: c.ok && !extra ? 'calm' : 'cold' }); s.atGate = null; await io.gateEnd?.('away', g); io.sync(g);

  await g.pass(at('05:56')); s.dawn = 0.9; io.sync(g);
  const real = (f.refused || 0) >= 5 ? null : await gate(g, { id: 'joan', name: 'Joan Pellow', key: 'joan2', kind: 'big', rings: 2, prompt: 'The bell rings. Then it rings again.', hello: ['It\u2019s Joan. There\u2019s something alive on this button. Are you going to let me in, or is it a new rule?'],
    asks: [{ id: 'why', s: 'What\u2019s your reason for visiting?', reply: ['My reason? I\u2019ve got a mortgage. Open the gate.'] }], look: { by: 'callum', lines: ['She\u2019s soaked. She\u2019s got one foot in a puddle and she\u2019s swearing at it.'] }, up: { s: 'Come up, Joan.', u: 'Come up, Joan. Sorry.' }, away: { s: 'How do I know it\u2019s you?', u: 'I\u2019m sorry. I can\u2019t.' } });
  if (real === null || real === 'away') { if (real === 'away') await g.say('joan', 'You what? Right. I\u2019ll sit on the wall, then. You can explain it to the 05:48.', { ...G, mood: 'cold' }); return ending2(g, 'notexpected'); }
  await g.pass(at('05:59'));
  return ending2(g, extra || f.miss >= 2 || !c.ok && f.miss >= 1 || f.wrongOne && f.miss ? 'oneover' : f.named ? 'line' : 'signedout');
}

// ---------- 05:31 ----------
async function atTheGate(g, any) {
  const s = g.s, io = g.io, f = s.flags; io.music('none');
  const r = await gate(g, { id: 'you', false: true, name: s.name, first: g.first, key: 'self', kind: 'big', rings: 1, prompt: 'There\u2019s somebody at the gate. You know the voice.', hello: [f.gateWho || 'It\u2019s only me.'],
    asks: [{ id: 'why', s: 'What\u2019s your reason for visiting?', reply: [f.gateWhy || 'I\u2019m here for the night turn.'] }, { id: 'who', s: 'Who is this?', reply: [f.gateWho || 'It\u2019s only me.'] }],
    look: { by: 'callum', lines: ['It\u2019s you. It\u2019s got your coat on. It\u2019s your coat from last night, though. You\u2019ve got a different one on now.', 'It\u2019s looking up at the camera as if it\u2019s waiting for me to say something.'] },
    down: { s: 'I\u2019m going down to look.', u: 'I think I need to go down and look.' }, up: { s: 'Come up.', u: 'You\u2019d better come up.' }, away: { s: 'I\u2019m already here.', u: 'I\u2019m already here. Aren\u2019t I?', k: 'No. I\u2019m here. I\u2019m the one who\u2019s here.' } });
  if (r === 'away') { io.caption('it nods. it stays there until it\u2019s light', 'dark'); g.conf(6); return 'ok'; }
  if (r === 'up') { io.fx('gateopen'); await io.wait(1200); for (let i = 1; i <= 4; i++) { io.fx('step1'); await io.wait(520); } s.visitors.push({ id: 'you', pos: [16, 6], face: [1, 0], noShadow: true, false: true }); s.units.you.face = [-1, 0]; f.twoOfYou = true; io.sync(g); await io.wait(1800); const w = any(); if (w) await g.say(w, { graham: 'Which one of you do I want?', priya: 'Which of you\u2019s been sat here all night? You\u2019d both say you, wouldn\u2019t you.', callum: 'Um, could one of you go, please? I don\u2019t mind which.' }[w], { mood: 'scared' }); return 'wrong'; }
  // You went down. Out here, you're the one with the good reason.
  const U = g.unit(any() || 'x'); await g.walkTo('you', 'landing'); s.units.you.active = false; s.atGate = { id: 'you' }; io.sync(g); await io.yard?.(true, g); io.caption('there\u2019s nobody here. the gate\u2019s shut behind you. there\u2019s one button', 'dark'); await io.wait(1700); io.fx('buzz', 1); if (!U) return 'wrong';
  await g.say(U.id, { graham: 'Control. Who\u2019s that?', priya: 'Who\u2019s that? It\u2019s half past five. This had better be good.', callum: 'Hello? Control? Who\u2019s there, please?' }[U.id], G); const last = [...s.book].reverse().find(n => n.ink && !n.struck && !n.forged);
  const a = await g.decide({ id: 'self2', kind: 'big', pure: true, prompt: 'Through the window, you can see the back of your own head.', options: [
    { id: 'same', s: f.gateWho || 'It\u2019s only me.' }, ...(last ? [{ id: 'book', s: 'Look in my notebook. I\u2019ll tell you what the last line says.' }] : []), { id: 'shoes', s: 'Look at its shoes. Then ask me about mine.' }, { id: 'let', s: 'Never mind. It\u2019s doing all right without me.' }] });
  if (a === 'let') return 'wrong'; const ok = a === 'book' ? U.trust >= 30 : a === 'shoes' ? U.trust >= 45 : false;
  if (!ok) { await g.say(U.id, { graham: 'I\u2019ve already got one of you up here.', priya: 'That\u2019s funny. You\u2019re already here. Who is this?', callum: 'I\u2019m sorry. I think you\u2019ve got the wrong building.' }[U.id], G); return 'wrong'; }
  if (a === 'book') await g.say('you', `It says, \u201c${last.text.replace(/[.\s]+$/, '')}.\u201d`, G); await g.say(U.id, { graham: 'Right. Hold on. Don\u2019t go anywhere.', priya: 'It does say that. Then who\u2019s that behind me? Stay there. I\u2019m not turning round. I\u2019m just going to press the button.', callum: 'It does. It does say that. I\u2019m going to let you in now, and I\u2019m not going to look behind me.' }[U.id], { ...G, mood: 'scared' });
  io.fx('gateopen'); s.atGate = null; await io.yard?.(false, g); s.units.you.active = true; g.place('you', 'landing'); io.sync(g); await g.walkTo('you', 'duty'); io.caption('your chair\u2019s still turning', 'dark'); g.trust(U, 10); g.conf(8); f.wentDown = true; return 'ok';
}

// ---------- how it ends ----------
Object.assign(ENDINGS, {
  signedout: ['All Signed Out', 'Everybody who came up went down again. You checked.'],
  oneover: ['One Over', 'Mr Catt made it one more than you did. He didn\u2019t say where.'],
  wrongside: ['Wrong Side of the Gate', 'You said who you were. They\u2019d already got one.'],
  notexpected: ['Not Expected', 'Nobody got in. Nobody\u2019s coming.'],
  line: ['Since 2011', 'It had been open a long time. You put the time in.'],
});
export async function ending2(g, id) {
  const s = g.s, io = g.io, f = s.flags, T = () => [...g.team()].sort((a, b) => b.trust - a.trust)[0]?.id; if (f.ended) return; s.timers = []; s.over = id; s.goal = null; f.ended = id; s.relief.on = false; s.phantoms = []; s.todo = []; g.clearHooks();
  const time = id === 'wrongside' ? clock(s.t) : '06:00';
  if (id === 'wrongside') {
    io.music('none'); s.visitors = []; f.twoOfYou = false; s.units.you.active = true; g.place('you', 'duty'); s.units.you.noShadow = true; s.atGate = { id: 'you' }; io.sync(g); await io.yard?.(true, g); io.caption('it\u2019s started raining again', 'dark'); await io.wait(2200); io.fx('buzz', 1); await g.say('you', f.gateWho || 'It\u2019s only me.', G); await io.wait(900);
    await g.say('you', { s: 'Control. What\u2019s your reason for visiting?' }.s, { ...G, wrong: true, quiet: true }); await g.say('you', f.gateWhy || 'I\u2019m here for the night turn.', G); await io.wait(600); await g.say('you', 'Not tonight. Sorry.', { ...G, wrong: true, quiet: true }); await io.wait(1500);
  } else if (id === 'notexpected') {
    s.visitors = []; await g.pass(at('06:00')); s.dawn = 1; io.sync(g); io.music('morning'); await io.wait(1500); if (T()) await g.say(T(), { graham: 'So who\u2019s coming?', priya: 'So who\u2019s relieving us? Did we just send Joan away? We did, didn\u2019t we? We sent her away.', callum: 'I think everyone\u2019s given up on us. The phone hasn\u2019t rung for ages.' }[T()]);
    await g.pass(at('06:20')); io.caption('nobody rings', 'soft'); await io.wait(1800); await g.say('you', { s: 'Then we stay on.', u: 'Somebody\u2019ll come. Somebody has to come.', k: 'Is it locked? Can we get out? Has anybody tried it?' });
  } else {
    s.visitors = []; io.fx('doorsteps'); await g.comeIn('joan'); await io.wait(300); await g.pass(at('06:00')); s.dawn = 1; io.sync(g); io.music('morning');
    if (id === 'oneover') { await g.say('joan', 'You look like you\u2019ve had company.'); await g.say('joan', 'Who\u2019s that signing out ahead of me, on the stairs? I said morning, and he said it back to me. He\u2019d got the same voice as mine.'); if (T()) await g.say(T(), { graham: 'There\u2019s nobody else left to sign out.', priya: 'There\u2019s nobody left to sign out. I\u2019ve counted, and I\u2019ve counted, and I\u2019ve counted.', callum: 'But there\u2019s nobody left to sign out. Is there?' }[T()], { mood: 'scared' }); }
    else if (id === 'line') { const n = f.lineNo || 10; await g.say('joan', `Who\u2019s line ${N[n]}? That\u2019s an old one. That\u2019s not even this book.`); await g.say('you', 'He was signed in, and nobody ever signed him out.'); await g.say('joan', 'Well, sign him out, then. It\u2019s six o\u2019clock.'); io.fx('sign'); await io.wait(1300); await io.wait(700); io.caption('the stairwell door. then feet on the stairs, going down. fourteen of them', 'soft'); io.fx('doorsteps'); await io.wait(2400); await g.say('joan', 'He held that door for me the day I started. I never got his name.'); }
    else { await g.say('joan', 'Everybody out?'); await g.say('you', { s: 'Everybody out.', u: 'Everybody out. I checked. I think I checked twice.', k: 'I think so. Count us. Would you count us?' }); await g.say('joan', 'Then so are you. Go on. I\u2019ll do your line.'); if (T()) await g.say(T(), { graham: 'Same again tonight, then?', priya: 'Are you on tonight? I\u2019m on tonight. Why do we do this to ourselves?', callum: 'See you tonight. Is that a nice thing to say, or a horrible one?' }[T()]); }
    await catHome(g, id);
  }
  return io.ending({ id, title: ENDINGS[id][0], text: ENDINGS[id][1], time, book: s.book }, g);
}
