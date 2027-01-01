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

  await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm. I\u2019m Maureen Bask, I\u2019ve been on the late turn, and in ten minutes\u2019 time I\u2019ll be on a train home.');
  await aboutEarly(g);
  await g.say('maureen', 'I\u2019ve got you down on the rota as [[{full}]], signed on at [[21:52]], duty controller. It\u2019s your first night in charge, or so I\u2019m told, and I get told everything.', { facts: [29] });
  await g.say('maureen', 'So here\u2019s the first thing, and if you only remember one, make it this. That\u2019s your notebook. It\u2019s got thirty lines in it, and if you don\u2019t write it down, it didn\u2019t happen.');
  await g.say('maureen', 'Try it now. Who\u2019s taking over from you? [[Joan Pellow]], at [[06:00]]. Not Joan\u2019s mate, and not somebody who says that Joan sent them. Joan.', { facts: [1], teach: 'notes' });
  await io.book('first', g);
  await g.say('maureen', s.book.length ? 'Lovely. You can do that whenever somebody\u2019s talking, but once they\u2019ve stopped, it\u2019s gone, so don\u2019t leave it too long.' : 'Please yourself. But once somebody\u2019s stopped talking, it\u2019s gone, and I shan\u2019t say it twice.');
  await g.say('maureen', 'Now then, the depot\u2019s [[Eastmere]]. [[Twelve roads]], and every one of them\u2019s full tonight, so if somebody rings up wanting a thirteenth, they\u2019ve had a drink.', { facts: [2] });
  await g.say('maureen', 'And you don\u2019t touch the signals, nobody up here does. You ring [[Wendy Strake]] on [[Saltry panel]], who\u2019s there till six, and you ask her nicely.', { facts: [4] });
  await g.decide({ id: 'maureen', prompt: 'Maureen has her coat on. She keeps looking at the rota.', options: [
    { id: 'go', s: 'Go on. You\u2019ll miss your train.', u: 'You\u2019ll miss your train, won\u2019t you?' },
    { id: 'ask', s: 'What aren\u2019t you telling me?', u: 'Is there\u2026 something else?', run: async g => {
      s.flags.blankLine = true; s.t += 5;
      await g.say('maureen', 'It\u2019s nothing, really. It\u2019s only that there\u2019s a line on the rota, under your name, with nobody on it. It\u2019s been there since Monday, and I keep meaning to ask.');
      io.fx('rota');
    } },
  ] });
  await g.say('maureen', 'Right, I\u2019m off. Those three won\u2019t bite, except maybe Priya. The coffee\u2019s in the tin, and my advice is to have one before you need one. Night, {you}.');
  await io.leave('maureen', g); s.visitors = []; s.units.you.pos = [20, 9]; io.sync(g);

  // the team
  const intro = {
    graham: a => g.say('graham', (a ? 'Ta very much. ' : '') + '[[Graham Tull]], fleet. If it\u2019s got wheels, it\u2019s mine. I [[retire in March]], so I\u2019d be obliged if nobody broke anything before then.', { facts: [5] }),
    priya: a => g.say('priya', (a ? 'Is that for me? You can stay. I\u2019m' : 'And I\u2019m') + ' [[Priya Raman]], and I do the crews. Did you count the stairs up? There\u2019s [[fourteen]]. I count them every single night, and I couldn\u2019t tell you why.', { facts: [6] }),
    callum: a => g.say('callum', (a ? 'Oh, brilliant, thank you.' : 'Hi, sorry, hello.') + ' I\u2019m [[Callum Reeve]], and I do information, so that\u2019s the screens, the announcements, and the angry people. I\u2019ve got a cat called [[Tannoy]], which is funnier if you work here.', { facts: [7] }),
  };
  const first = await g.decide({ id: 'tea', prompt: 'The kettle\u2019s just boiled. Who gets the first cup?', options: ['graham', 'priya', 'callum'].map(id => ({ id, s: { graham: 'Graham, at the fleet desk', priya: 'Priya, on crew', callum: 'Callum, on information' }[id], run: g => { g.trust(id, 9); s.flags.tea = id; } })) });
  for (const id of [first, ...['graham', 'priya', 'callum'].filter(x => x !== first)]) await intro[id](id === first);
  await g.decide({ id: 'seat', prompt: 'Your chair turns two ways.', options: [
    { id: 'door', s: 'Face the door', run: () => { s.units.you.face = [-1, 0]; } }, { id: 'wall', s: 'Face the wall screens', run: () => { s.units.you.face = [0, -1]; } }] });

  // 22:31 the door
  await g.pass(at('22:31'));
  g.place('graham', 'kitchen', [0, 1]);
  Object.assign(s.line.trains[0], { at: 1, state: 'fault' }); io.sync(g);
  io.fx('ring', 'desk'); await io.map('line', g, 1);
  await g.say('ellen', 'Two Mike Eight Eight here, standing at [[Vennor Road]]. It\u2019s the third door back, on the platform side. It\u2019s open about a hand\u2019s width, and there\u2019s a carrier bag caught in the runner.', { style: 'phone' });
  await g.say('callum', 'What do I tell people, that it\u2019s a train fault or a door fault? Only, if I say it\u2019s a door, they all start staring at the doors.');
  await io.map('room', g);
  await g.say('graham', 'Just say it\u2019s a fault, for now. Driver, Two Mike Eight Eight\u2019s only the name of the service. I need the number off the side of the train. Which unit have you got?', { mood: 'cold' });
  await g.say('ellen', 'Sorry, Graham. It\u2019s [[368 007]].', { style: 'phone' });

  const f = s.flags;
  s.todo = [{ id: 'diag', text: 'Find out what\u2019s wrong with 2M88' }, { id: 'call', text: 'Decide what the driver should do' }, { id: 'tell', text: 'Tell the signaller' }];
  const done = id => { const t = s.todo.find(t => t.id === id); if (t) t.done = true; io.sync(g); };
  io.hint('turn', g);

  g.canDiagnose = () => f.diag ? 'He already has' : g.roomOf(g.unit('graham')) !== 'control' ? 'He needs to be back in the control room' : '';
  g.diagnose = async () => {
    f.diag = true; done('diag');
    await g.say('graham', 'Unit [[seven]] again. Same [[door]] as Tuesday. Take the bag out and it\u2019ll shut, but the light\u2019ll say that it hasn\u2019t, so you can\u2019t trust it. Either we lock that door out of use, or we take the train off.', { facts: [3] });
  };
  g.canTalk = () => !f.diag ? 'He doesn\u2019t know the fault yet' : f.talked ? 'He already has' : f.door ? 'It\u2019s been decided' : '';
  g.talkThrough = async () => {
    f.talked = true; await g.say('graham', 'Driver, take the bag out, then shut the door, open it, and shut it again. Then tell me what the light does.');
    g.after(9, 'Talk it through', async g => { if (f.door) return; await g.say('ellen', 'Right, the bag\u2019s out and the door\u2019s shut, but the light\u2019s still on. It went off for a second, and then it came back.', { style: 'phone' }); g.trust('graham', 4); f.tried = true; }, { who: 'graham' });
  };
  g.canCover = () => 'Every train has a driver';
  g.screens1 = async () => { await g.say('callum', 'Two Mike Nine Zero\u2019s stuck behind it now, and there\u2019s another one catching that up. It only takes one of them to stop, and then they all do.'); };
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
  g.when('23:02', '', async g => { if (!f.door) { await g.say('priya', 'Is somebody deciding about this train? Is it me? Please don\u2019t let it be me.'); await g.decide(doorDecision(g, done)); g.conf(-5); } g.stop(); });
  await g.phase({ done: () => f.door && f.told && !s.timers.some(t => t.label === 'Talk it through') });
  s.timers = [];

  if (!f.told) { await g.say('wendy', 'Saltry panel. Nobody has rung me, so I have rung you. A signaller likes to be told, Control.', { style: 'phone' }); g.setback(4, 'door'); }
  if (!f.announced) await announce(g);
  s.line.trains = [{ id: '2M88', unit: '007', at: f.door === 'run' ? 3.4 : 1, to: 5, state: f.door === 'run' ? 'run' : 'off' }]; s.todo = [];
  await io.map('room', g);

  // 23:10 the lull
  await g.pass(at('23:12'));
  await g.say('priya', g.level === 'steady' ? 'Was that really your first door fault? You sounded like you\u2019d done a hundred of them.' : g.level === 'unsure' ? 'So that was your first door fault. Was it awful? I don\u2019t think it was awful.' : 'Are you all right? You don\u2019t look it. Drink your tea.');
  await g.say('graham', f.diag ? 'It was a good one, as they go. Nobody got hurt, and nobody shouted.' : 'It\u2019d have been quicker if somebody had asked fleet first.');
  await g.pass(at('23:26'));
  io.music('none'); await io.wait(900);
  await g.say(null, '', { style: 'empty', at: [14, 6], ms: 1700 });
  io.fx('glimpse'); await io.wait(700);
  await g.say('callum', 'Sorry, did somebody just say something?');
  await g.you_('No.', 'I don\u2019t think so.', 'Did you hear it as well?');
}

function doorDecision(g, done) {
  const f = g.s.flags;
  return { id: 'door', kind: 'big', prompt: '2M88 is standing at Vennor Road with a door that won\u2019t stay shut.', options: [
    { id: 'run', s: 'Lock that door out of use, and keep the train running.', u: 'I think we lock that door out and keep it running, if everyone\u2019s happy?', k: 'Could we\u2026 lock the door out? And carry on?', facts: [3], run: async g => {
      f.door = 'run'; done('call'); g.s.line.trains[0].state = 'run'; g.s.line.trains[0].to = 5;
      await g.say('ellen', 'Third door locked out of use, and then I carry on to Merrowby. Two Mike Eight Eight, on my way.', { style: 'phone' });
      if (!f.diag) { await g.say('graham', 'So we\u2019re deciding without asking fleet, are we? Fine. It\u2019s [[368 007]], and that [[door]] stays locked.', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
    } },
    { id: 'off', s: 'Take it out of service. Everybody off at Vennor Road.', u: 'Let\u2019s take it off. Get everyone out at Vennor Road. Yes?', k: 'Maybe everyone should just\u2026 get off?', facts: [3], run: async g => {
      f.door = 'off'; done('call'); g.s.line.trains[0].state = 'off';
      await g.say('ellen', 'Everybody off, and the train\u2019s out of service. It\u2019s raining on them, I\u2019m afraid. There\u2019s a man out there with a cello.', { style: 'phone' });
      await g.say('callum', 'I\u2019ll do the announcement, then. It\u2019s one of the sorry ones, and I\u2019m good at the sorry ones.'); g.fear('callum', 5);
      if (!f.diag) { await g.say('graham', 'So we\u2019re deciding without asking fleet, are we? Fine. [[368 007]], with one bad [[door]].', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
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
  await g.say('wendy', r === 'repeat' ? 'Good. Always ask. Anybody who has understood you can say it back, and if they cannot, then you are not talking to who you think you are.' : 'You did not ask me to repeat it, so I have done it anyway. Always ask, Control. If somebody cannot say it back, then you are not talking to who you think you are.', { style: 'phone' });
  if (r === 'repeat') g.conf(3);
  f.told = true; done('tell');
}

async function announce(g) {
  g.s.flags.announced = true;
  await g.say('callum', 'We\u2019re sorry for the delay to the 22:41 to Merrowby. This is due to a door fault.', { style: 'tannoy' });
  await g.decide({ id: 'announce', prompt: 'It\u2019s the 22:14, not the 22:41.', options: [
    { id: 'fix', s: 'It\u2019s the 22:14, Callum. Do it again.', u: 'I think it\u2019s the 22:14? Would you mind?', run: async g => { await g.say('callum', 'Oh no, was it? Sorry. I\u2019ll do it again now, and I\u2019ll check them all twice from now on.'); g.s.flags.callumCareful = true; g.trust('callum', -2); } },
    { id: 'leave', s: 'Let it go', run: async g => { await g.say('callum', 'How was that? I thought that was all right. Was that all right?'); g.trust('callum', 5); } }] });
}
