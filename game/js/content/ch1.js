// CHAPTER 1. 22:00 HANDOVER
import { at } from '../core/game.js';
import { aboutEarly } from './early.js';

export async function chapter1(g) {
  const s = g.s, io = g.io;
  s.chapter = 1; s.t = 0; s.power = 'main';
  s.units.you.pos = [21, 10]; g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]);
  s.visitors = [{ id: 'maureen', pos: [20, 9], face: [1, 0] }];
  s.line.trains = [{ id: '2M88', unit: '007', at: 0.1, to: 1, state: 'run' }, { id: '2P91', unit: '011', at: 4.6, to: 0, state: 'run' }];
  io.sync(g); await io.card({ time: '22:00', title: 'Handover', n: 1 }, g);
  io.music('calm');

  await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm. Maureen Bask, late turn. In ten minutes I\u2019ll be on a train home.');
  await aboutEarly(g);
  await g.say('maureen', 'Rota\u2019s got you down as [[{full}]], signed on [[21:52]]. Duty controller. First night in charge, so I\u2019m told, and I get told everything.', { facts: [29] });
  await g.say('maureen', 'First thing, and it\u2019s the only thing. This notebook. Thirty lines in it and no more. Write it down or it didn\u2019t happen.');
  await g.say('maureen', 'Who\u2019s taking over from you? [[Joan Pellow]], at [[06:00]]. Not Joan\u2019s mate, not somebody who says Joan sent them. Joan.', { facts: [1], teach: 'notes' });
  await io.book('first', g);
  await g.say('maureen', s.book.length ? 'Lovely. You can do that whenever somebody\u2019s talking. Once they\u2019ve stopped, that\u2019s it, it\u2019s gone.' : 'Please yourself. But once somebody\u2019s stopped talking, that\u2019s it, it\u2019s gone. I shan\u2019t say it twice.');
  await g.say('maureen', 'Now, the depot\u2019s [[Eastmere]]. [[Twelve roads]], and every one of them\u2019s full tonight. If somebody rings up wanting a thirteenth, they\u2019ve had a drink.', { facts: [2] });
  await g.say('maureen', 'And you don\u2019t touch signals. Nobody up here does. You ring [[Wendy Strake]] on [[Saltry panel]], she\u2019s there till six, and you ask her nicely.', { facts: [4] });
  await g.decide({ id: 'maureen', prompt: 'Maureen has her coat on. She keeps looking at the rota.', options: [
    { id: 'go', s: 'Go on. You\u2019ll miss your train.', u: 'You\u2019ll miss your train, won\u2019t you?' },
    { id: 'ask', s: 'What aren\u2019t you telling me?', u: 'Is there\u2026 something else?', run: async g => {
      s.flags.blankLine = true; s.t += 5;
      await g.say('maureen', 'It\u2019s nothing. One more thing, then. The rota. There\u2019s a line under your name with nobody on it. It\u2019s been there since Monday. I keep meaning to ask.');
      io.fx('rota');
    } },
  ] });
  await g.say('maureen', 'They don\u2019t bite. Priya might. And the coffee\u2019s in the tin. Have one before you need one, that\u2019s my advice. Night, {you}.');
  await io.leave('maureen', g); s.visitors = []; s.units.you.pos = [20, 9]; io.sync(g);

  // the team
  const intro = {
    graham: () => g.say('graham', '[[Graham Tull]]. Fleet. [[Retires in March]]. So nobody break anything till then.', { facts: [5] }),
    priya: () => g.say('priya', '[[Priya Raman]], crew. Is it raining? Course it is. Did you count the stairs up? There\u2019s [[fourteen]]. Do I count them every night? I do. Don\u2019t ask.', { facts: [6] }),
    callum: () => g.say('callum', 'Hi, sorry, [[Callum Reeve]], information. So that\u2019s screens, announcements, angry people. I\u2019ve got a cat called [[Tannoy]], which is funnier if you work here.', { facts: [7] }),
  };
  const first = await g.decide({ id: 'tea', prompt: 'The kettle\u2019s just boiled. Who gets the first cup?', options: ['graham', 'priya', 'callum'].map(id => ({ id, s: { graham: 'Graham, at the fleet desk', priya: 'Priya, on crew', callum: 'Callum, on information' }[id], run: g => { g.trust(id, 9); s.flags.tea = id; } })) });
  for (const id of [first, ...['graham', 'priya', 'callum'].filter(x => x !== first)]) await intro[id]();
  await g.decide({ id: 'seat', prompt: 'Your chair turns two ways.', options: [
    { id: 'door', s: 'Face the door', run: () => { s.units.you.face = [-1, 0]; } }, { id: 'wall', s: 'Face the wall screens', run: () => { s.units.you.face = [0, -1]; } }] });

  // 22:31 the door
  await g.pass(at('22:31'));
  g.place('graham', 'kitchen', [0, 1]);
  Object.assign(s.line.trains[0], { at: 1, state: 'fault' }); io.sync(g);
  io.fx('ring', 'desk'); await io.map('line', g, 1);
  await g.say('ellen', 'Two Mike Eight Eight, standing at [[Vennor Road]]. Third door back, platform side. It\u2019s open about a hand\u2019s width. There\u2019s a carrier bag caught in the runner.', { style: 'phone' });
  await g.say('callum', 'What do I tell them? \u201cA train fault\u201d, or \u201ca door fault\u201d? Only, if I say door, they all start staring at the doors.');
  await io.map('room', g);
  await g.say('graham', 'Two Mike Eight Eight\u2019s only the headcode. That\u2019s the service. Fleet needs the unit number, off the side of the actual train. Which unit is it?', { mood: 'cold' });
  await g.say('ellen', 'Unit\u2019s [[368 007]].', { style: 'phone' });

  const f = s.flags;
  s.todo = [{ id: 'diag', text: 'Find out what\u2019s wrong with 2M88' }, { id: 'call', text: 'Decide what the driver should do' }, { id: 'tell', text: 'Tell the signaller' }];
  const done = id => { const t = s.todo.find(t => t.id === id); if (t) t.done = true; io.sync(g); };
  io.hint('turn', g);

  g.canDiagnose = () => f.diag ? 'He already has' : g.roomOf(g.unit('graham')) !== 'control' ? 'He needs to be back in the control room' : '';
  g.diagnose = async () => {
    f.diag = true; done('diag');
    await g.say('graham', 'Unit [[seven]] again. Same [[door]] as Tuesday. Take the bag out and it shuts, but the light says it hasn\u2019t. Can\u2019t trust it. Lock it out of use, or take the train off.', { facts: [3] });
  };
  g.canTalk = () => !f.diag ? 'He doesn\u2019t know the fault yet' : f.talked ? 'He already has' : f.door ? 'It\u2019s been decided' : '';
  g.talkThrough = async () => {
    f.talked = true; await g.say('graham', 'Driver. Bag out, shut it, open it, shut it. Then tell fleet what the light does.');
    g.after(9, 'Talk it through', async g => { if (f.door) return; await g.say('ellen', 'Bag\u2019s out. Door\u2019s shut. The light\u2019s still on. It went off for a second, then it came back.', { style: 'phone' }); g.trust('graham', 4); f.tried = true; }, { who: 'graham' });
  };
  g.canCover = () => 'Every train has a driver';
  g.screens1 = async () => { await g.say('callum', 'Two Mike Nine Zero\u2019s stuck behind it now, and there\u2019s another one catching that up. That\u2019s how it goes. One stops, they all stop.'); };
  g.announce1 = async () => { f.announced = true; await announce(g); };

  g.openIssue = g => g.decide(doorDecision(g, done));
  g.places = () => [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: async g => { await callWendy(g, done); } },
    { id: 'ellen', name: 'Ellen Sharrock, driver of 2M88', run: async g => { await g.say('ellen', f.door === 'off' ? 'They’re all off, and it’s locked up. There’s eleven of them under one umbrella. Nobody’s filming now.' : f.door ? 'All moving. Rain on the glass. Nothing else to report.' : 'Still standing. Eleven people on the platform looking at me. One of them\u2019s filming.', { style: 'phone' }); if (!f.door) g.trust('callum', 1); } },
    { id: 'dez', name: 'Eastmere depot', run: async g => { await g.say('dez', f.metDez ? 'Still full, boss. Still raining. Still on me own.' : 'Eastmere. Dez. Twelve roads, twelve units, no room for a sandwich. What d\u2019you want, boss?', { style: 'phone' }); f.metDez = true; } },
  ];
  g.search = async (u, room) => {
    if (room === 'kitchen') await g.say('you', 'A kettle, four mugs, a phone on the wall. One door. Nobody\u2019s wiped the counter since the nineties.');
    else if (room === 'stairs') await g.say('you', { s: 'Fourteen stairs. Priya\u2019s right.', u: 'Fourteen stairs. I think. Fourteen.', k: 'I lost count of the stairs.' });
    else if (room === 'equip') await g.say('you', 'Racks, breakers, a humming noise. Somebody\u2019s taped a sheet of paper to the back of a rack, where you\u2019d never see it from here.');
    else if (room === 'corridor') await g.say('you', 'Old lino. A fire extinguisher. The light at the far end buzzes.');
    else { await g.say('you', f.blankLine ? 'The rota. My name. And a line underneath it, ruled in, with nothing on it.' : 'The rota\u2019s on the wall. My name\u2019s on it. So is an empty line.'); f.blankLine = true; }
  };
  g.when('22:46', '', async g => {
    if (f.told && f.door) return;
    io.fx('ring', 'desk'); g.fearAll(3);
    await g.say('wendy', f.door ? 'Saltry panel. I see Two Mike Eight Eight has moved. I should prefer to hear these things from you.' : 'Saltry panel. I have Two Mike Nine Zero standing behind your train. I should like to know what I am telling him.', { style: 'phone' });
    g.setback(5, 'door');
  });
  g.when('23:02', '', async g => { if (!f.door) { await g.say('priya', 'Is anyone deciding this? Is it me? Please don\u2019t let it be me.'); await g.decide(doorDecision(g, done)); g.conf(-5); } g.stop(); });
  await g.phase({ done: () => f.door && f.told && !s.timers.some(t => t.label === 'Talk it through') });
  s.timers = [];

  if (!f.told) { await g.say('wendy', 'Saltry panel. Nobody has rung me, so I have rung you. A signaller likes to be told, Control.', { style: 'phone' }); g.setback(4, 'door'); }
  if (!f.announced) await announce(g);
  s.line.trains = [{ id: '2M88', unit: '007', at: f.door === 'run' ? 3.4 : 1, to: 5, state: f.door === 'run' ? 'run' : 'off' }]; s.todo = [];
  await io.map('room', g);

  // 23:10 the lull
  await g.pass(at('23:12'));
  await g.say('priya', g.level === 'steady' ? 'Was that your first door fault? Really? You sounded like you\u2019d done a hundred of them.' : g.level === 'unsure' ? 'Was that your first door fault? Was it awful? It wasn\u2019t awful.' : 'Are you all right? You don\u2019t look all right. Drink your tea.');
  await g.say('graham', f.diag ? 'Nobody hurt. Nobody shouted. That\u2019s a good one.' : 'Next time, ask fleet first.');
  await g.pass(at('23:26'));
  io.music('none'); await io.wait(900);
  await g.say(null, '', { style: 'empty', at: [14, 6], ms: 1700 });
  io.fx('glimpse'); await io.wait(700);
  await g.say('callum', 'Sorry. Did somebody say something?');
  await g.you_('No.', 'I don\u2019t think so.', 'Did you hear it as well?');
}

function doorDecision(g, done) {
  const f = g.s.flags;
  return { id: 'door', kind: 'big', prompt: '2M88 is standing at Vennor Road with a door that won\u2019t stay shut.', options: [
    { id: 'run', s: 'Lock that door out of use, and keep the train running.', u: 'I think we lock that door out and keep it running, if everyone\u2019s happy?', k: 'Could we\u2026 lock the door out? And carry on?', facts: [3], run: async g => {
      f.door = 'run'; done('call'); g.s.line.trains[0].state = 'run'; g.s.line.trains[0].to = 5;
      await g.say('ellen', 'Third door locked out of use, then carry on to Merrowby. Two Mike Eight Eight.', { style: 'phone' });
      await g.say('priya', 'And who\u2019s on it coming back? Ellen is. With a door that doesn\u2019t work. Did I say anything? I didn\u2019t say anything.');
      if (!f.diag) { await g.say('graham', 'Decided without asking fleet. Fine. It\u2019s [[368 007]], and that [[door]] stays locked.', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
    } },
    { id: 'off', s: 'Take it out of service. Everybody off at Vennor Road.', u: 'Let\u2019s take it off. Get everyone out at Vennor Road. Yes?', k: 'Maybe everyone should just\u2026 get off?', facts: [3], run: async g => {
      f.door = 'off'; done('call'); g.s.line.trains[0].state = 'off';
      await g.say('ellen', 'Everybody off, train out of service. Two Mike Eight Eight. It\u2019s raining on them. I can see a man with a cello.', { style: 'phone' });
      await g.say('callum', 'I\u2019ll do the announcement. It\u2019s one of the sorry ones. I\u2019m good at the sorry ones.'); g.fear('callum', 5);
      if (!f.diag) { await g.say('graham', 'Decided without asking fleet. Fine. [[368 007]], one bad [[door]].', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
    } },
  ] };
}

async function callWendy(g, done) {
  const f = g.s.flags;
  await g.say('wendy', 'Saltry panel.', { style: 'phone' });
  if (!f.door) {
    await g.you_('Two Mike Eight Eight\u2019s stuck at Vennor Road. Hold what\u2019s behind it.', 'Hello. Could you hold whatever\u2019s behind Two Mike Eight Eight?', 'Hi. It\u2019s about a train. It\u2019s stuck. Can you stop the one behind it?');
    await g.say('wendy', 'Two Mike Nine Zero held behind Two Mike Eight Eight. Ring me again when you have decided something, Control.', { style: 'phone' }); f.held = true; g.conf(1); return;
  }
  const msg = f.door === 'run' ? 'Two Mike Eight Eight is running with one door locked out of use.' : 'Two Mike Eight Eight is out of service at Vennor Road.';
  await g.say('you', msg);
  const r = await g.decide({ id: 'repeat1', prompt: 'Wendy has gone quiet. She\u2019s waiting for something.', options: [
    { id: 'repeat', s: 'Repeat that back for me.', u: 'Could you repeat that back?' }, { id: 'bye', s: 'That\u2019s everything. Thanks.', u: 'That\u2019s all, I think. Thank you.' }] });
  await g.say('wendy', msg.replace(' is ', ', ').replace('.', '') + '. That is correct.', { style: 'phone' });
  await g.say('wendy', r === 'repeat' ? 'Good. Always ask. Anybody who has understood you can say it back. If they cannot, you are not talking to who you think you are.' : 'You did not ask me to repeat it, so I have done it anyway. Always ask. If somebody cannot say it back, you are not talking to who you think you are.', { style: 'phone' });
  if (r === 'repeat') g.conf(3);
  f.told = true; done('tell');
}

async function announce(g) {
  g.s.flags.announced = true;
  await g.say('callum', 'We\u2019re sorry for the delay to the 22:41 to Merrowby. This is due to a door fault.', { style: 'tannoy' });
  await g.decide({ id: 'announce', prompt: 'It\u2019s the 22:14, not the 22:41.', options: [
    { id: 'fix', s: 'It\u2019s the 22:14, Callum. Do it again.', u: 'I think it\u2019s the 22:14? Would you mind?', run: async g => { await g.say('callum', 'Oh no. Sorry. Doing it now. I\u2019ll check them all twice. I\u2019ll check everything twice.'); g.s.flags.callumCareful = true; g.trust('callum', -2); } },
    { id: 'leave', s: 'Let it go', run: async g => { await g.say('callum', 'How was that? Was that all right? I thought that was all right.'); g.trust('callum', 5); } }] });
}
