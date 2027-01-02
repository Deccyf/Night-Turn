// NIGHT FOUR, CHAPTERS 17 AND 18. 02:31 THE MESSAGE, and 05:14 SIX O'CLOCK. And how it ends.
import { reliefBoss } from './boss4.js';
import { at, clock } from '../core/game.js';
import * as N from '../core/notes.js';
import { didHear } from '../core/record.js';
import { PEOPLE, TEAM } from './people.js';
import { ENDINGS } from './endings.js';
import { daysOff } from './doubt.js';
import { hush } from './n2a.js';
import { gate, G } from './gate.js';
import { energy } from './awake.js';
import { dreamt } from './cat.js';
import { P, R, HOME, any, whenWas, hooks4 } from './n4a.js';
const tick = (g, id) => { const t = g.s.todo.find(t => t.id === id); if (t) t.done = true; g.io.sync(g); };

export async function theMessage(g) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active && !s.units[id].fading;
  Object.assign(s, { chapter: 5, part: 17, t: Math.max(at('02:31'), s.t), power: 'half', emOut: {}, lights: {}, timers: [], phantoms: [], visitors: [], phones: true }); s.todo = [{ id: 'when', text: 'Find out what happened when she rang' }, { id: 'sheet', text: 'Find out what he was waiting to hand over' }]; g.clearHooks(); hooks4(g); f.roof = true; g.place('you', 'duty'); for (const id of TEAM) if (s.units[id].active) { g.place(id, HOME[id], [0, -1]); Object.assign(s.units[id], { ready: s.t, fading: 0 }); s.units[id].fear = Math.min(s.units[id].fear, 45); } s.units.you.ready = s.t; io.sync(g);
  await io.card({ time: '02:31', title: 'The message', n: 17, night: 4 }, g); await g.goal('Find out who Ivy was'); io.music('dark');
  if (on('priya')) await g.say('priya', 'If she ever worked here, there\u2019ll be a duty sheet with her name on it. The old ones are in the equipment room, with everything else nobody wants.');
  else await g.say('you', 'If she worked here, there\u2019ll be an old duty sheet. They\u2019re all in the equipment room.');
  if (on('callum')) await g.say('callum', 'We used to write phone messages on a pad, by the kettle. It might still be in the kitchen. I\u2019ve never looked behind the microwave. I don\u2019t think anyone has.');
  else await g.say('you', 'There used to be a message pad in the kitchen, by the kettle.');
  await g.say('you', { s: 'And the handover that he never gave anybody is up on the roof. I\u2019ll go. Keep the lights on for me.', u: 'And there\u2019s his handover, up on the roof. I think I have to go and look.', k: 'And there\u2019s the roof. It\u2019s always the roof.' });
  const found = async (u, room) => {
    if (room === 'equip' && !f.sheet11) { f.sheet11 = true; await g.say('you', 'The duty sheet for the fourteenth of March, 2011. Night turn, [[Keith]] [[Tarrow]]. And to [[relieve]] him at six o\u2019clock, [[Ivy Calder]].', { facts: [401] }); tick(g, 'who'); g.conf(4); await g.chat(['priya'], [['priya', 'So she was real, and she was meant to be here at six. What happened at six?', { mood: 'unsure' }]]); return true; }
    if (room === 'kitchen' && !f.pad) { f.pad = true; await g.say('you', 'It\u2019s behind the microwave. The top page says, \u201c[[05:20]]. [[Ivy]] C. [[rang]]. [[Road]] under [[water]] at [[Vennor]]. She\u2019ll be late. Tell K.\u201d', { facts: [402, 404] }); await g.say('you', 'I know that writing. It\u2019s on every job sheet on the fleet desk.', { mood: 'unsure' }); tick(g, 'when'); g.conf(4); return true; }
    if (room === 'roof' && !f.sheet) { f.sheet = true; await g.say('you', '\u201c[[Twelve]] [[roads]], [[eleven]] [[units]]. One fault booked, on the [[doors]]. One train [[outstanding]].\u201d All the boxes are filled in. Under \u201crelieved by\u201d, he\u2019s written \u201cI.C.\u201d, and then crossed it out, and then written it again.', { facts: [405] }); tick(g, 'sheet'); g.conf(4); if (f.card && await g.chat(['callum'], [['callum', '\u201cI.C.\u201d? That\u2019s who signed the card. I thought that was one of the cleaners.', { mood: 'unsure' }]]) && g.here('graham')) { io.caption('Graham doesn\u2019t say anything', 'dark'); await io.wait(1200); } return true; }
    return false;
  };
  g.search = async (u, room) => { if (await found(u, room)) return; await g.say('you', { control: 'Four desks, and marks on the floor where there used to be a fifth.', corridor: 'There\u2019s a coat on the end peg. It\u2019s been wet for a very long time.', stairs: 'Fourteen stairs. I counted them out loud this time.', equip: 'Just the duty sheets. Every name on them came in and went home, except for two.', kitchen: 'Five mugs. One of them says \u201cIvy\u201d on the bottom, in nail varnish.', roof: 'The chair\u2019s facing the gate. It\u2019s always been facing the gate.' }[room]); if (room === 'kitchen') f.mug = true; };
  f.arrive = true; g.onArrive = found; f.sheet = false;
  s.relief.on = true; s.relief.room = 'corridor'; s.relief.next = s.t + 14; s.relief.held = 0; io.sync(g);

  const W = (t, e) => g.when(t, '', async g => { if (e.who && !on(e.who) || !didHear(s.before, e.n, e.id)) return; if (!e.who && !e.bell) io.fx('ring', 'desk'); await whenWas(g, e); });
  W('02:52', { id: 'dez4', n: 4, say: g => g.say('dez', 'Boss, it\u2019s Dez. I\u2019ve got twelve roads, and twelve units, and every one of them\u2019s facing the right way. I\u2019ve been round twice. I\u2019m only ringing because it\u2019s never happened before.', P), now: async g => { await g.say('dez', 'I\u2019ll leave 016 on road three for the first train, then. It seems to like it there.', P); f.ready4 = true; g.conf(3); }, missed: async g => { await g.say('dez', 'It is tonight, boss. I\u2019ve only just told you. All right. I\u2019ll ring back when you\u2019re feeling better.', P); g.trustAll(-2); } });
  W('03:10', { id: 'door2', n: 2, bell: 1, key: [205], say: async g => { io.fx('buzz', 2); await g.say('joan', 'It\u2019s Joan. There\u2019s something alive on this button. Are you going to let me in, or is it a new rule?', { ...G, wrong: true, quiet: true }); }, right: async g => { await g.say('you', { s: 'She\u2019s got a code tonight. She told me so herself. That call\u2019s from the second night.', u: 'That call\u2019s from the second night. She\u2019s got a code now.', k: 'She\u2019s got a code. She doesn\u2019t ring. She\u2019s got a code.' }); } });
  g.when('03:18', '', async g => { if (f.cakeTest) await g.chat(['callum'], [['callum', 'There\u2019s still cake. I keep checking. It\u2019s still tonight.']]); });
  g.when('03:26', '', async g => cover(g));
  W('03:48', { id: 'tell3', n: 3, key: [303, 304], say: g => g.say('ellen', 'There\u2019s a light ahead. Further in. It\u2019s a platform. I can see people stood on it. They\u2019ve got their coats on, and they\u2019re all looking this way.', { ...R, wrong: true, quiet: true }), right: async g => { const out = !s.before || s.before.ellen === 'safe' && s.before.end !== 'halt'; await g.say('you', { s: out ? 'You turned round, Ellen. We got you out. That was last night.' : 'That was last night, Ellen. I’m sorry. I can’t do anything about last night.', u: out ? 'That was last night. You’re out. It’s finished.' : 'That was last night. I’m so sorry. It’s finished.', k: 'That\u2019s over. That\u2019s over. That was last night.' }); } });
  g.when('03:34', '', async g => { const n = [f.sheet11, f.pad, f.sheet].filter(Boolean).length; if (n < 1) return; io.caption('he isn\u2019t looking at you. he\u2019s standing at the window, looking at the gate', 'dark'); await io.wait(1500); if (on('callum')) await g.say('callum', 'I don\u2019t think he\u2019s after us. I think he\u2019s waiting for somebody, and we keep not being them.', { mood: 'unsure' }); s.relief.next += 8; });
  g.when('04:02', '', async g => { if (s.before?.ellen === 'safe' && (s.before.promised || s.before.coat === 'promise')) { io.fx('radiohiss'); await g.say('ellen', 'Control, this is Ellen. I’m on the first train this morning, so I’m awake. I keep thinking about that man. I told him somebody would come tonight. Somebody is coming, aren\u2019t they?', P); g.conf(2); } });
  await g.phase({ until: at('04:08'), quiet: true, roam: true, done: () => f.sheet11 && f.pad && f.sheet && s.t >= at('03:58') }); if (s.over) return lost4(g); s.timers = [];
  // it's sitting in your chair
  for (const u of g.team()) { u.lured = null; u.fear = Math.min(u.fear, 62); } await g.pass(Math.max(s.t, at('04:06'))); if (await reliefBoss(g) === 'over') return lost4(g); s.relief.on = false;
  for (const u of g.team()) { u.fading = 0; u.lured = null; }
  await g.pass(Math.max(s.t, at('04:24'))); s.power = 'main'; s.energy = Math.max(energy(g), 64); io.sync(g); io.fx('mainsback'); io.music('none'); g.place('you', 'duty'); io.sync(g); // nobody's too tired for the next bit
  await graham(g);
}
// Somebody who says they've come to cover for you.
async function cover(g) {
  const s = g.s, io = g.io, f = s.flags, asked = s.before?.cover;
  const r = await gate(g, { id: 'you', false: true, name: s.name, first: g.first, key: 'cover4', kind: 'big', rings: 1, prompt: asked ? 'You rang for some cover last night. It\u2019s at the gate, with your bag over its shoulder.' : 'There\u2019s somebody at the gate, with your bag over their shoulder.', hello: ['They\u2019re mine. I left them at home.'],
    asks: [{ id: 'who', s: 'Who sent you?', reply: ['If anybody does ring, it isn\u2019t me.'] }, { id: 'long', s: 'How long for?', reply: ['It goes all the way down to six o\u2019clock.'] }], look: { by: 'callum', lines: ['It\u2019s you. It looks really well. It looks like it\u2019s slept.'] },
    up: { s: 'All right. Come up.', u: 'Would you? All right. Come up.' }, away: { s: 'I\u2019m not finished.', u: 'No. I\u2019m not finished yet.', k: 'It\u2019s my night. It\u2019s mine. Go away.' } });
  if (r === 'up') { f.coverIn = true; s.visitors.push({ id: 'you', pos: [21, 9], face: [-1, 0], noShadow: true, false: true }); io.sync(g); await io.wait(1200); await g.say(any(g), { graham: 'That\u2019s better. You were starting to look tired.', priya: 'Oh, good, you\u2019re back. Were you away? I thought you\u2019d gone somewhere.', callum: 'Um, there\u2019s two of you. The other one\u2019s doing your typing. It\u2019s really fast.', you: 'There\u2019s somebody in my chair.' }[any(g)], { mood: 'unsure' }); g.fearAll(10); g.setback(7, 'cover4'); }
  else { io.caption('it puts your bag down by the gate, very gently, and sits on it to wait', 'dark'); g.conf(4); }
}
async function graham(g) {
  const s = g.s, io = g.io, f = s.flags, u = s.units.graham, here = u.active, know = f.pad || f.sheet11;
  if (!here) { await g.say('wendy', (f.wendyIvy ? 'Saltry panel. You asked me earlier about an Ivy.' : 'Saltry panel. I hear that you have had a call from an Ivy Calder.') + ' I was on this panel that morning, Control. I was new. I heard that she had rung, and I heard that nobody had told him. I never heard who.', P); if (f.pad) { await g.say('you', '[[Graham]]. It was [[Graham]] who [[took]] the [[call]].', { facts: [403] }); f.confessed = 'gone'; } return; }
  await g.walkTo('graham', 'kitchen'); io.caption('Graham\u2019s gone to put the kettle on. he hasn\u2019t put the kettle on', 'dark'); await io.wait(1400); await g.walkTo('graham', 'fleet');
  const r = await g.decide({ id: 'graham4', kind: 'big', prompt: 'It\u2019s Graham\u2019s last night. He\u2019s looking at the marks on the floor, where there used to be a fifth desk.', options: [
    { id: 'pad', s: 'This is your writing, Graham.', u: 'Graham? Is this your writing?', if: () => f.pad, facts: [402] }, { id: 'ask', s: 'What happened on the fourteenth of March?', if: () => know || f.keithSaid }, { id: 'last', s: 'If there\u2019s anything you want to say, tonight\u2019s the night.', u: 'Is there something you want to say? You don\u2019t have to.' }, { id: 'leave', s: 'Leave him be.' }] });
  if (r === 'leave' || r === 'last' && u.trust < 55 || r === 'ask' && u.trust < 34) { f.confessed = false; await g.say('graham', r === 'leave' ? 'Quiet, isn\u2019t it?' : 'There\u2019s nothing to say. It was a long time ago.', { mood: 'cold' }); g.conf(-2); return; }
  f.confessed = true; io.music('sorrow'); await g.say('graham', 'Ivy rang at twenty past five. She was his relief. She said the road was flooded, and to tell Keith she was coming.');
  await g.say('graham', 'I [[took]] the [[call]], and I wrote it down. Then another phone went, and another one, and I never told him.', { facts: [403] });
  if (f.advice) await g.chat(['callum'], [['callum', '\u201cAnd then go and tell somebody.\u201d That\u2019s what you said to us.'], ['graham', 'That\u2019s where I got it from.']]);
  await g.say('graham', 'He sat there till gone nine. You don\u2019t leave until you\u2019re relieved. He kept saying, \u201cShe\u2019ll have rung. She\u2019d have rung.\u201d And I sat there.');
  await g.say(g.unit('priya').active ? 'priya' : any(g) === 'graham' ? 'you' : any(g), g.unit('priya').active ? 'And what about Ivy? Did she get here? Graham, did she get here?' : 'What happened to Ivy?', { mood: 'unsure' });
  await g.say('graham', 'She got as far as the gate. It\u2019s in the gate book. \u201cWoman, no pass, soaked through, not expected. Sent away.\u201d Nobody\u2019d told them to expect her, and that was me as well.');
  await g.say('graham', 'After that, I don\u2019t know. Neither of them came in again. I\u2019ve done fifteen years of nights, in case one of them did.');
  if (f.card) await g.chat(['callum'], [['callum', 'She signed your card, Graham. \u201cI.C.\u201d It\u2019s on your card.', { mood: 'unsure' }], ['graham', 'I know, lad. I\u2019ve been looking at it all night.']]);
  await g.decide({ id: 'forgive', kind: 'big', prompt: 'Thirty-one years of being careful, and one phone call.', options: [
    { id: 'tell', s: 'Then tell him tonight. I\u2019ll sit with you.', u: 'You could tell him tonight. I\u2019ll sit with you.', run: async g => { f.grahamTells = true; g.trust('graham', 14); g.fear('graham', -20); await g.say('graham', 'It\u2019s fifteen years late. He\u2019ll say that. He was always a stickler.'); await g.chat(['priya'], [['priya', 'We\u2019ll all sit with you. Budge up.', '~']]); } },
    { id: 'me', s: 'I\u2019ll pass it on. That\u2019s what I\u2019m here for.', u: 'I could pass it on. If you want me to.', run: async g => { f.youTell = true; g.trust('graham', 8); await g.say('graham', 'Word for word, then, mind. Write it down.'); } },
    { id: 'anger', s: 'You let us sit here for four nights and never said.', run: async g => { g.trust('graham', -12); g.conf(-2); await g.say('graham', 'I did. I\u2019d have let you sit here for forty nights.', { mood: 'cold' }); await g.chat(['priya'], [['priya', 'He\u2019s saying it now, though. He didn\u2019t have to.']]); } }] });
  await g.pass(s.t + 9); if (s.choices.cake === 'cut') await g.chat(['callum'], [['callum', 'There\u2019s some cake left. I don\u2019t know if that helps.'], ['graham', 'It does, a bit.', '~']]);
}

// ---------- CHAPTER 18 ----------
Object.assign(ENDINGS, {
  dry: ['Kept Dry', 'It was on the end peg the whole time. Somebody only had to ask.'],
  four: ['Last of Four', 'Relieved, 06:00. All of you.'],
  restday: ['Rest Day', 'You don\u2019t have to answer it.'],
  daysoff: ['Days Off', 'You\u2019ve had four days off. You\u2019d know if you hadn\u2019t.'],
  perm: ['Permanent Nights', 'It\u2019s the first of four. You\u2019ve always been bad at the first one.'],
  covered: ['Covered', 'They\u2019re very good. Nobody\u2019s noticed. You\u2019d have noticed.'],
  fifth: ['Night Five of Four', 'You only had to say no.'],
});
export async function sixOClock(g) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active;
  if ((f.slips || 0) >= ({ easy: 8, hard: 5 }[g.opts.difficulty] || 6)) return ending4(g, 'perm');
  Object.assign(s, { chapter: 4, part: 18, t: Math.max(at('05:14'), s.t), power: 'main', emOut: {}, lights: {}, timers: [], phantoms: [], todo: [] }); s.dawn = 0.2; s.visitors = s.visitors.filter(v => v.id === 'you'); g.clearHooks(); hush(g); s.relief.on = false; g.place('you', 'duty'); for (const id of TEAM) if (on(id)) { g.place(id, HOME[id], [0, -1]); s.units[id].fading = 0; s.units[id].fear = Math.min(s.units[id].fear, 30); } io.sync(g);
  await io.card({ time: '05:14', title: 'Six o\u2019clock', n: 18, night: 4 }, g); await g.goal('Hand over, and go home'); io.music('dawn');
  await g.say(any(g), { graham: 'There\u2019s forty-six minutes left. I\u2019ve waited fifteen years, and I\u2019m counting minutes.', priya: 'It\u2019s nearly six. Is it the right six, though? I don\u2019t know any more.', callum: 'The sky\u2019s going a bit grey. I think it\u2019s our sky, this time.', you: 'It\u2019s getting light.' }[any(g)]);
  if (any(g) === 'graham') await g.chat(['callum', 'graham'], [['callum', 'Do you want me to count them with you?', '~'], ['graham', 'No. Go on, then.', '~']]);

  await dreamt(g);

  // 05:20
  await g.pass(at('05:20')); io.music('none'); io.fx('ring', 'desk'); await io.wait(800); await g.say('ivy', 'It\u2019s Ivy. I\u2019m going to be late. The road\u2019s under water at Vennor. Will you tell Keith I\u2019m coming?', P);
  await g.decide({ id: 'ivycall', kind: 'big', prompt: 'It\u2019s twenty past five. The line\u2019s crackling.', options: [
    { id: 'yes', s: 'I\u2019ll tell him now. You come to the gate, and we\u2019ll let you in.', u: 'I\u2019ll tell him. Come to the gate. We\u2019ll let you in.', facts: [402, 401], run: async g => { f.answered = true; g.conf(5); await g.say('ivy', 'Oh, thank goodness. I\u2019ve got my wellingtons on, and no umbrella, because I left it on a train. I must look a sight. Tell him I\u2019m sorry.', P); } },
    { id: 'late', s: 'Ivy, that was fifteen years ago.', run: async g => { g.conf(-1); await g.say('ivy', 'Was it? It doesn\u2019t feel like it. I\u2019ve only been driving since five. Will you still tell him?', P); f.answered = true; } },
    { id: 'wrong', s: 'Wrong number.', run: async g => { io.caption('she says sorry, and hangs up. she\u2019s very polite about it', 'dark'); await io.wait(1400); g.trustAll(-4); g.setback(4, 'ivycall'); } }] });
  if (f.answered && f.confessed) await g.chat(['graham', 'priya'], [['graham', 'That\u2019s her. That\u2019s just how she said it.'], ['priya', 'She sounds nice.', '~'], ['graham', 'She was. She used to bring the biscuits.']]);

  // tell him
  await g.pass(at('05:28')); s.visitors.push({ id: 'keith', pos: [23, 9], face: [-1, 0], noShadow: true, quiet: true }); f.keith = true; io.fx('keith'); io.sync(g); await io.wait(1900); io.caption('he\u2019s standing at the end of your desk. he\u2019s got his coat on, ready to go', 'dark'); await io.wait(1500);
  if (on('callum')) await g.say('callum', s.choices.cake === 'cut' ? 'Um, hello. Would you like some cake? We cut five slices.' : 'Hello. Would you like some cake? We haven’t cut it yet.'); else if (on('priya')) await g.say('priya', 'Is that him? He\u2019s only small. I thought he\u2019d be bigger.');
  if (f.grahamTells && on('graham')) { await g.walkTo('graham', [22, 10]); await g.say('graham', 'Keith, it\u2019s Graham. There was a message for you. Ivy rang, at twenty past five. The road\u2019s flooded, and she\u2019s on her way. I should have told you.'); f.told = true; g.trust('graham', 10); }
  else { for (let i = 0; i < 2 && !f.told; i++) { const t = await io.write('message', i ? 'He\u2019s holding the note up to the light. Who\u2019s coming? What time did she ring?' : 'Write him the message. Who rang, and when?', g), n = N.read(t || ''); if ((N.has(n, 'ivy') || N.has(n, 'calder')) && (N.has(n, 't:05:20') || N.has(n, 'late') || /late|coming|way|flood|road|water/i.test(t))) f.told = true; else io.caption('he reads it, and puts it down, and looks at the door', 'dark'); } }
  if (f.told) { await io.wait(700); await g.say('keith', 'Thank you. I thought she\u2019d have rung.', { quiet: true, slow: true }); g.conf(8); g.fearAll(-12); } else { g.conf(-4); await g.say('keith', 'I\u2019ll wait.', { quiet: true, slow: true }); }

  await g.pass(at('05:33')); await g.chat(['callum', 'priya'], [['callum', 'He won\u2019t sit down. I did offer.'], ['priya', 'Leave him, Callum. He\u2019s waiting for somebody.']]); if (f.told && f.answered) await g.chat(['graham'], [['graham', 'Vennor\u2019s only over the bridge. She won\u2019t be long.']]);
  // the gate
  await g.pass(at('05:39')); s.dawn = 0.45; io.sync(g); let up = null;
  if (f.answered) up = await gate(g, { id: 'ivy', noShadow: true, name: 'Ivy Calder', key: 'ivy4', kind: 'big', rings: 1, prompt: 'There\u2019s a woman at the gate, soaked through. She\u2019s got no pass. She\u2019s got no shadow.', hello: ['It\u2019s Ivy Calder. I\u2019m relieving Keith. I\u2019m sorry, I know what time it is. I haven\u2019t got a pass. I\u2019ve never been sent away from my own work before.'],
    asks: [{ id: 'brolly', if: () => s.early?.peg, s: 'Is this your umbrella? It\u2019s dark blue. It\u2019s got your letters on the handle.', reply: ['Where did you get that? I\u2019ve been looking for that for\u2026 I don\u2019t know how long I\u2019ve been looking for it.', 'You kept it. Fancy that. Somebody kept it for me.'] }, { id: 'road', s: 'Which way did you come?', reply: ['I came through Vennor. There\u2019s a foot of water by the bridge, so I left the car there, and I walked.'] }, { id: 'long', s: 'How long have you been standing there?', reply: ['I don\u2019t like to say. Somebody told me I wasn\u2019t expected. So I thought, well, I\u2019ll wait until I am.'] }],
    look: { by: 'callum', lines: ['She\u2019s soaking wet, and she\u2019s blinking, but she hasn\u2019t got a shadow. I don\u2019t know what the rule is for that.'] },
    up: { s: 'You\u2019re expected, Ivy. Come up.', u: 'You\u2019re expected. Please, come up.', k: 'Come up. You\u2019re expected. You\u2019ve been expected for ages.' }, away: { s: 'I\u2019m sorry. You\u2019re not on my list.', u: 'I\u2019m sorry. I can\u2019t let you in without a pass.' } });
  if (up === 'up') {
    f.brolly = !!s.early?.peg && s.gate?.ivy4?.asks?.includes('brolly');
    io.fx('doorsteps'); await g.comeIn('ivy', [21, 10], { noShadow: true, guest: true }); await g.say('ivy', 'Fourteen stairs. They\u2019ve not changed. Oh, Keith, look at you. You\u2019ve still got your coat on.'); if (f.mug) { await g.say('ivy', 'Is that my mug? You\u2019ve kept my mug, all of you.'); g.trustAll(4); } await io.wait(500);
    f.pair = f.told ? await over2011(g) : false;
    if (!f.told) { await g.say('ivy', 'He\u2019s not looking at me. Did nobody tell him I was coming?', { mood: 'unsure' }); g.conf(-4); await io.wait(700); await g.say('ivy', 'I\u2019ll wait with him, then. I don\u2019t mind. I\u2019m used to it.'); }
  } else if (up === 'away') { await g.say('ivy', 'No. No, of course not. I\u2019ll try again tomorrow.', { ...G, mood: 'cold' }); io.caption('she walks back the way she came. there\u2019s no sound of anybody walking', 'dark'); g.trustAll(-6); g.fearAll(4); await io.wait(1500); }
  else { io.caption('nobody comes to the gate. he keeps looking at the clock', 'dark'); await io.wait(1500); }

  if (f.pair) { await g.chat(['callum', 'priya'], [['callum', 'Was that good? That was good, wasn\u2019t it?'], ['priya', 'I\u2019m not crying. Nobody\u2019s to be nice to me.', '~'], ['callum', 'I\u2019m going to be nice to you.', '~']]); await g.chat(['graham'], [['graham', 'Two minutes, that took. Fifteen years, and it took two minutes.']]); }
  // your own relief
  await g.pass(at('05:53')); s.dawn = 0.75; io.sync(g); io.music('dawn'); const n47 = g.noted(407), code = g.isAltered(407);
  if (any(g) !== 'you') await g.say(any(g), { graham: 'Nearly six. That\u2019s somebody at the gate.', priya: 'There\u2019s somebody at the gate. They\u2019re not ringing. They\u2019re typing.', callum: 'There\u2019s somebody at the gate. They\u2019re putting a code in.' }[any(g)]);
  io.fx('keypad'); await io.wait(1500); io.caption('four, four, seven, one', 'dark'); await io.wait(900);
  const c = await g.decide({ id: 'code1', kind: 'big', prompt: 'The gate wants to know if it should open. Somebody has typed 4471.', options: [
    { id: 'open', s: 'That\u2019s Joan. Let her in.', u: 'Is that Joan\u2019s? I think that\u2019s Joan\u2019s.', k: 'Let her in. Let somebody in. Please.' }, { id: 'no', s: 'That isn\u2019t her code. Leave it shut.', u: 'I don\u2019t think that\u2019s her code. Leave it shut.', facts: [407] }] });
  if (c === 'open') { f.coverIn = true; io.fx('gateopen'); await io.wait(1200); io.caption('nobody on the stairs. your chair turns round to face the door', 'dark'); await io.wait(1400); g.fearAll(10); g.setback(8, 'code1'); }
  else { g.conf(5); await io.wait(700); io.caption('it types it again, slower. then it goes away', 'dark'); await io.wait(1300); }
  await g.pass(at('05:57')); io.fx('keypad'); await io.wait(1300); io.caption('four, four, one, seven', 'soft'); await io.wait(700); io.fx('gateopen'); io.fx('doorsteps'); await io.wait(900);
  if (f.coverIn) return ending4(g, 'covered');
  s.dawn = 0.92; await g.comeIn('joan'); await g.say('joan', f.pair ? 'Morning. I\u2019ve just held the door for two people in wet coats. They were laughing. Who were they?' : 'Morning. It worked, look. I put in four little numbers, and I\u2019m in. Who\u2019s that at the end of your desk?');
  await g.decide({ id: 'joanq', kind: 'big', prompt: 'Joan\u2019s got her pen out. She wants to know which night this is.', pure: true, options: [
    { id: 'four', s: 'It\u2019s the fourth. It\u2019s the last one.', facts: [408] }, { id: 'three', s: 'The third.' }, { id: 'one', s: 'The first.' }] });
  if (s.choices.joanq !== 'four') { await g.say('joan', 'Is it? Well, then, I\u2019ll see you tomorrow night.', { mood: 'unsure' }); return ending4(g, 'fifth'); } g.conf(3);
  await g.say('joan', 'It is, and I\u2019ve got you down for four days off. Only, the office rang me on the way in. They\u2019re one short for tonight. I said I\u2019d ask you.');
  const y = await g.decide({ id: 'five', kind: 'big', prompt: f.pair ? 'Somebody has to be on. It doesn\u2019t have to be you.' : 'Somebody has to be on. He\u2019s still standing at the end of your desk. He\u2019s looking at you.', options: [
    { id: 'no', s: 'No. I\u2019ve done four nights. I\u2019m going home.', u: 'No. I don\u2019t think I can. I\u2019ve done four nights.', k: 'No. No. No more.' }, { id: 'yes', s: 'Go on, then. One more.' }] });
  if (y === 'yes') return ending4(g, 'fifth'); return ending4(g, f.pair && f.brolly ? 'dry' : (f.slips || 0) >= 3 ? 'daysoff' : f.pair ? 'four' : 'restday');
}
// The handover that should have happened. They've both waited so long that they can't remember how it goes.
async function over2011(g) {
  const s = g.s, io = g.io; let bad = 0; await g.say('ivy', 'Right, then. What have I got?'); await io.wait(700); io.caption('he opens his mouth, and there\u2019s nothing there. he looks at you', 'dark'); await io.wait(1300);
  const Q = [['roads', 'How many roads at the depot?', ['Twelve', 'Thirteen', 'Eleven'], 'Twelve roads.'], ['units', 'How many units in?', ['Eleven', 'Twelve', 'Twenty-three'], 'Eleven units in.'], ['fault', 'What\u2019s broken?', ['One fault, on the doors', 'One fault, on the brakes', 'Nothing\u2019s broken'], 'One fault booked, on the doors.'], ['out', 'What\u2019s still out there?', ['One train outstanding', 'Two trains outstanding', 'Nothing. It\u2019s all in'], 'One train outstanding.']];
  for (const [id, q, o, say] of Q) { const ord = o.map((x, i) => [g.rnd(), x, i]).sort((a, b) => a[0] - b[0]), r = await g.decide({ id: 'o_' + id, pure: true, prompt: q, options: ord.map(([, x, i]) => ({ id: i ? 'x' + i : 'ok', s: x + '.', facts: i ? [] : [405] })) }); if (r === 'ok') await g.say('keith', say, { quiet: true, slow: true }); else { bad++; io.caption('he shakes his head. he waits for you to think again', 'dark'); g.conf(-3); await io.wait(1100); } }
  if (bad >= 2) { await g.say('ivy', 'That can\u2019t be right. Can it? Keith? I can\u2019t take it if it isn\u2019t right.', { mood: 'unsure' }); await g.say('keith', 'I\u2019ll wait.', { quiet: true, slow: true }); return false; }
  io.music('sorrow'); await g.say('ivy', 'Twelve roads, eleven units, one fault on the doors, and one train still out. I\u2019ve got it, Keith. You\u2019re relieved.'); await io.wait(700); await g.say('keith', 'I\u2019m relieved.', { quiet: true, slow: true });
  await g.say('ivy', 'And I\u2019ll hand over to you, love, if that\u2019s all right. It\u2019s been a quiet turn. There\u2019s nothing outstanding.'); await g.say('you', { s: 'Nothing outstanding. You\u2019re relieved, Ivy.', u: 'Nothing outstanding. I think you\u2019re relieved.', k: 'You\u2019re relieved. You can go. You can both go.' });
  await Promise.all([io.leave?.('ivy', g), io.wait(450).then(() => io.leave?.('keith', g))]); s.visitors = s.visitors.filter(v => v.id !== 'keith' && v.id !== 'ivy'); io.fx('unguest'); io.sync(g); await io.wait(900); io.caption('two people, going down the stairs. one of them\u2019s counting', 'soft'); await io.wait(1700); g.conf(10); g.fearAll(-30); return true;
}

// ---------- how it ends ----------
export const lost4 = g => g.s.flags.ended ? null : ending4(g, 'perm');
export async function ending4(g, id) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active, T = any(g); if (f.ended) return; f.ended = id; s.over = id; s.goal = null; s.timers = []; s.phantoms = []; s.todo = []; s.relief.on = false; g.clearHooks();
  const end = () => io.ending({ id, title: ENDINGS[id][0], text: ENDINGS[id][1], time: { perm: '21:46', restday: '05:20', fifth: '22:00' }[id] || '06:00', book: s.book }, g);
  if (id === 'perm') {
    io.fx('slip', 1); await io.wait(900); io.music('none'); s.visitors = []; s.dawn = 0; s.t = -14; s.power = 'main'; s.emOut = {}; io.sync(g); await io.card({ time: '21:46', title: 'Handover', n: 1 }, g);
    s.visitors = [{ id: 'maureen', pos: [21, 9], face: [-1, 0] }]; io.sync(g); await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm.'); await g.say('you', { s: 'We\u2019ve done this. We\u2019ve done all of this.', u: 'Haven\u2019t we done this?', k: 'No. No, no. It was the last one. It was the last one.' }); await g.say('maureen', 'Have we? I don\u2019t think so. You\u2019ve got four to do, you poor thing. This is the first.'); if (T !== 'you') await g.say(T, { graham: 'Graham Tull. Fleet.', priya: 'Have we met? I don\u2019t think we\u2019ve met.', callum: 'Hello, sorry, are you new?' }[T]); return end();
  }
  if (id === 'covered') {
    s.visitors = [{ id: 'joan', pos: [16, 6], face: [1, 0] }, { id: 'you', pos: [20, 9], face: [-1, 0], noShadow: true, false: true }]; s.units.you.active = false; s.dawn = 1; await g.pass(at('06:00')); io.sync(g); io.music('morning'); await g.say('joan', 'Morning. You look well. You look like you\u2019ve slept. Is that the log?'); await g.say('you', 'It goes all the way down to six o\u2019clock. It\u2019s in my writing.', { wrong: true, quiet: true });
    if (T !== 'you') await g.say(T, { graham: 'Best controller we\u2019ve had. Never any trouble.', priya: 'Night, you. Or is it morning? You always know.', callum: 'See you in four days. Or, no, you\u2019re on tonight, aren\u2019t you? You\u2019re always on.' }[T]);
    await io.yard?.(true, g); await io.wait(900); io.caption('you\u2019re outside the gate. you don\u2019t remember the stairs. you try the button', 'dark'); await io.wait(2000); await g.say('joan', 'Sorry, love. Everybody\u2019s in.', G); await io.yard?.(false, g); return end();
  }
  if (id === 'fifth') {
    await g.pass(at('06:00')); s.dawn = 1; io.sync(g); await g.say('joan', 'You\u2019re a star. I\u2019ll put you on the sheet.'); if (T !== 'you') await g.say(T, { graham: 'I said yes once.', priya: 'Why did you say yes? You were nearly out of the door.', callum: 'Oh. So I\u2019ll see you tonight? Only, I\u2019m not on tonight. Who else is on tonight?' }[T], { mood: 'unsure' });
    io.fx('blackout'); io.music('none'); await io.wait(1600); s.dawn = 0; s.t = 0; s.visitors = []; for (const u of g.team()) u.active = false; io.sync(g); await io.card({ time: '22:00', title: 'Night five of four', n: 0 }, g); io.fx('mainsback'); io.caption('four desks, and marks on the floor where there used to be a fifth. you\u2019re standing on them', 'dark'); await io.wait(1900); io.fx('ring', 'desk'); await io.wait(900); await g.say(null, 'Control. Sorry, who\u2019s this? There\u2019s nobody on tonight.', { style: 'phone' }); return end();
  }
  // home
  await g.pass(at('06:00')); s.dawn = 1; io.sync(g); io.music('morning'); await g.say('joan', 'Then you\u2019re relieved. All of you. Go on, before the phone rings.');
  if (on('graham')) { await g.say('graham', f.pair ? 'There\u2019s my locker key. It\u2019s number nine. There\u2019s a flask in there, and it\u2019s a good flask, so somebody have it.' : 'That\u2019s my locker key. I\u2019ll hang on to it for a bit, if that\u2019s all right.'); if (f.pair) { await g.chat(['callum', 'graham'], [['callum', 'Can I have the flask?', '~'], ['graham', 'It\u2019s yours. Don\u2019t put soup in it.', '~']]); await g.chat(['priya'], [['priya', 'I\u2019m having the chair.', '~']]); } }
  if (on('callum')) await g.say('callum', 'Good morning. It\u2019s six o\u2019clock. All trains are running. I\u2019ve waited all year to say that. Good morning.', { style: 'tannoy' });
  if (id === 'daysoff') {
    await g.walkTo('you', 'landing'); await g.say('you', 'Twelve. Thirteen. Fourteen.', { quiet: true }); s.units.you.active = false; io.goDown?.('you'); io.sync(g); if (!f.pair) io.caption('he watches you go. he looks at the clock, and then at the door', 'dark'); await io.wait(1700); io.music('none');
    const r = await daysOff(g); return io.ending({ id, title: ENDINGS[id][0], text: r.time === '03:15' ? 'You\u2019ve had four days off. You\u2019ve got the bread to prove it.' : ENDINGS[id][1], time: r.time, book: s.book }, g);
  }
  if (id === 'four' || id === 'dry') {
    s.visitors = s.visitors.filter(v => v.id === 'joan'); if (on('priya')) await g.say('priya', 'Is that everybody? Is anybody counting? I\u2019ll count. Come on.'); { const door = [[3, 6], [3, 7], [4, 7], [3, 8]]; await Promise.all([...g.team(), s.units.you].map(async (u, i) => { await io.wait(i * 650); await g.walkTo(u.id, door[i]); })); for (const u of Object.values(s.units)) u.active = false; io.sync(g); } s.visitors = [['graham', 5, 17], ['priya', 6, 16], ['callum', 6, 18], ['you', 4, 18]].filter(([k]) => k === 'you' || !(f.lost || []).includes(k)).map(([id, x, z]) => ({ id, pos: [x, z], face: [1, 1] })); io.sync(g); await io.yard?.(true, g); await io.wait(700); io.caption('fourteen. and then the yard, and it\u2019s light', 'soft'); await io.wait(2200);
    if (id === 'dry') { io.fx('secret'); s.visitors.push({ id: 'keith', pos: [9, 17], face: [1, 1] }, { id: 'ivy', pos: [9, 16], face: [1, 1] }); f.shelter = true; io.sync(g); await io.wait(1600); await g.say(s.visitors.some(v => v.id === 'callum') ? 'callum' : 'you', 'Look. By the bus stop. They\u2019ve got our umbrella.', { quiet: true }); io.caption('two people, under one umbrella. they\u2019ve both got shadows', 'soft'); await io.wait(3200); await g.say('ivy', 'It isn\u2019t even raining, Keith.', { quiet: true }); await g.say('keith', 'No. It\u2019s nice, though.', { quiet: true }); await io.wait(900); }
    await io.map('line', g, 2, { full: true }); s.line.trains = [{ id: '2M02', unit: '016', at: 0.6, to: 5, state: 'run', lit: true }]; io.sync(g); await g.say('wendy', `Saltry panel. The first train is away, on time, with ${s.before?.ellen === 'below' ? 'Ruth Amey' : 'Ellen'} driving. Good morning, Control. I expect you have gone. I only wanted to say it.`, P); await io.yard?.(false, g); return end();
  }
  // Rest Day
  await g.walkTo('you', 'landing'); s.units.you.active = false; s.visitors = s.visitors.filter(v => v.id !== 'joan' || true); io.sync(g); io.caption('he watches you go. he looks at the clock, and then at the door', 'dark'); await io.wait(2000); io.fx('blackout'); io.music('none'); await io.wait(1500); s.dawn = 0; await io.card({ time: '05:20', title: 'Rest day', n: 0 }, g); io.caption('you\u2019re at home. it\u2019s your own phone that\u2019s ringing', 'dark'); io.fx('ring', 'desk'); await io.wait(2000);
  await g.say('ivy', 'It\u2019s Ivy. I\u2019m going to be late. The road\u2019s under water at Vennor. Will you tell Keith I\u2019m coming?', P); return end();
}
