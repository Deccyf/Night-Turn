// CHAPTER 1. 22:00 HANDOVER
import { at } from '../core/game.js';
import { aboutEarly } from './early.js';

export async function chapter1(g) {
  const s = g.s, io = g.io;
  s.chapter = 1; s.t = 0; s.power = 'main';
  s.units.you.pos = [21, 10]; g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]);
  s.visitors = [{ id: 'maureen', pos: [20, 9], face: [1, 0] }];
  s.line.trains = [{ id: '2M88', unit: '007', at: 0.1, to: 1, state: 'run' }, { id: '2P91', unit: '011', at: 4.6, to: 0, state: 'run' }];
  io.sync(g); await io.card({ time: '22:00', title: 'Handover', n: 1 }, g); await g.goal('Take over from Maureen');
  io.music('calm');

  await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm. I\u2019m Maureen, Maureen Bask, and in ten minutes I\u2019ll be on a train home with my shoes off.');
  await aboutEarly(g);
  await g.say('maureen', 'I\u2019ve got you down here as duty controller. [[{full}]], signed on at [[21:52]]. First night in charge, is it? You\u2019ll be all right. Mine was awful.', { facts: [29] });
  await g.say('maureen', 'Now, that\u2019s your notebook. You\u2019ve got thirty lines in there, and if you don\u2019t write it down, it didn\u2019t happen.');
  await g.say('maureen', 'Go on, try it. Who\u2019s taking over from you? [[Joan Pellow]], at [[06:00]]. Not Joan\u2019s mate, and not somebody who says Joan sent them. Joan.', { facts: [1], teach: 'notes' });
  await io.book('first', g);
  await g.say('maureen', s.book.length ? 'Lovely. You can do that any time somebody\u2019s talking. But once they\u2019ve stopped, it\u2019s gone, so don\u2019t hang about.' : 'Suit yourself. But once somebody\u2019s stopped talking, it\u2019s gone, and I\u2019m not saying it twice.');
  await g.say('maureen', 'What else? Your depot\u2019s [[Eastmere]]. [[Twelve roads]], and there\u2019s a train on every one of them tonight. If somebody rings up wanting a thirteenth, they\u2019ve had a drink.', { facts: [2] });
  await g.say('maureen', 'And don\u2019t touch the signals, love, nobody up here does. You want [[Wendy Strake]] on [[Saltry panel]]. She\u2019s there till six, and she likes things done properly, so ask nicely.', { facts: [4] });
  await g.decide({ id: 'maureen', prompt: 'Maureen has her coat on. She keeps looking at the rota.', options: [
    { id: 'go', s: 'Go on. You\u2019ll miss your train.', u: 'You\u2019ll miss your train, won\u2019t you?' },
    { id: 'ask', s: 'What aren\u2019t you telling me?', u: 'Is there\u2026 something else?', run: async g => {
      s.flags.blankLine = true; s.t += 5;
      await g.say('maureen', 'Oh, it\u2019s nothing. It\u2019s silly. There\u2019s a line on the rota, under your name, with nobody on it. It\u2019s been there since Monday, and I keep meaning to ask somebody.');
      io.fx('rota');
    } },
  ] });
  await g.say('maureen', 'Right, I\u2019m off. They\u2019re a good lot, these three, but watch Priya, she bites. And have a coffee before you need one, not after. Night, {you}.'); await g.say('priya', 'I heard that, Maureen.', { auto: 'quip' }); await g.say('maureen', 'You were meant to.', { auto: 'quip' });
  await io.leave('maureen', g); s.visitors = []; s.units.you.pos = [20, 9]; io.sync(g);

  // the team
  const intro = {
    graham: a => g.say('graham', (a ? 'Ta very much. ' : '') + '[[Graham Tull]], fleet. If it\u2019s got wheels on it, I get the blame for it. I [[retire in March]], so if nobody could break anything till then, I\u2019d be grateful.', { facts: [5] }),
    priya: a => g.say('priya', (a ? 'Is that for me? You can stay. I\u2019m' : 'And I\u2019m') + ' [[Priya Raman]]. I do the crews. Did you count the stairs up? There\u2019s [[fourteen]]. I do it every night. Don\u2019t ask me why.', { facts: [6] }),
    callum: a => g.say('callum', (a ? 'Oh, brilliant, thank you.' : 'Hi, sorry, hello.') + ' I\u2019m [[Callum Reeve]]. I do the screens, and the announcements, and the angry people. I\u2019ve got a cat called [[Tannoy]]. It\u2019s funnier if you work here.', { facts: [7] }).then(() => g.say('graham', 'It isn\u2019t.', { auto: 'quip' })),
  };
  const first = await g.decide({ id: 'tea', prompt: 'The kettle\u2019s just boiled. Who gets the first cup?', options: ['graham', 'priya', 'callum'].map(id => ({ id, s: { graham: 'Graham, at the fleet desk', priya: 'Priya, on crew', callum: 'Callum, on information' }[id], run: g => { g.trust(id, 9); s.flags.tea = id; } })) });
  for (const id of [first, ...['graham', 'priya', 'callum'].filter(x => x !== first)]) await intro[id](id === first);
  await g.decide({ id: 'seat', prompt: 'Your chair turns two ways.', options: [
    { id: 'door', s: 'Face the door', run: async g => { s.units.you.face = [-1, 0]; io.sync(g); await g.say('callum', 'Are we expecting somebody?', { auto: 'quip' }); } }, { id: 'wall', s: 'Face the wall screens', run: async g => { s.units.you.face = [0, -1]; io.sync(g); await g.say('graham', 'That\u2019s how Maureen has it.', { auto: 'quip' }); } }] });

  // 22:31 the door
  await g.pass(at('22:31'));
  g.place('graham', 'kitchen', [0, 1]);
  Object.assign(s.line.trains[0], { at: 1, state: 'fault' }); io.sync(g);
  io.fx('ring', 'desk'); await io.map('line', g, 1);
  await g.say('ellen', 'Hello, it\u2019s Ellen, on Two Mike Eight Eight. I\u2019m standing at [[Vennor Road]], and I\u2019ve got a door that won\u2019t shut. It\u2019s the third one back, on the platform side. There\u2019s a carrier bag stuck in it.', { style: 'phone' });
  await g.say('callum', 'What do I put on the screens? Only, if I say it\u2019s a door, they all stand there staring at the doors.');
  await io.map('room', g);
  await g.say('graham', 'Put that it\u2019s a fault. Ellen, Two Mike Eight Eight\u2019s only what the service is called. I need the number off the side of the train. Which unit have you got?', { mood: 'calm' });
  await g.say('ellen', 'Sorry, Graham. Hang on. It\u2019s [[368 007]].', { style: 'phone' }); await g.say('graham', 'Oh, not that one.', { auto: 'quip' });

  const f = s.flags;
  await g.goal('Sort out the door on Two Mike Eight Eight'); s.todo = [{ id: 'diag', text: 'Find out what\u2019s wrong with 2M88' }, { id: 'call', text: 'Decide what the driver should do' }, { id: 'tell', text: 'Tell the signaller' }];
  const done = id => { const t = s.todo.find(t => t.id === id); if (t) t.done = true; io.sync(g); };
  io.hint('turn', g);

  g.canDiagnose = () => f.diag ? 'He already has' : g.roomOf(g.unit('graham')) !== 'control' ? 'He needs to be back in the control room' : '';
  g.diagnose = async () => {
    f.diag = true; done('diag');
    if (f.door) return g.say('graham', f.door === 'off' ? 'Unit [[seven]], again. Same [[door]] as Tuesday. We could have locked that one door out and kept her going. But it\u2019s done now, and nobody\u2019s hurt.' : 'Unit [[seven]], again. Same [[door]] as Tuesday. It\u2019ll shut with the bag out, but the light\u2019ll keep saying it hasn\u2019t. So you did right to lock it out. I\u2019d have liked to be asked.', { facts: [3] });
    await g.say('graham', 'Unit [[seven]], again. Same [[door]] as Tuesday. She can pull the bag out and it\u2019ll shut, but the light\u2019ll keep saying it hasn\u2019t. So it\u2019s either lock that door out of use, or take the whole train off.', { facts: [3] });
  };
  g.canTalk = () => !f.diag ? 'He doesn\u2019t know the fault yet' : f.talked ? 'He already has' : f.door ? 'It\u2019s been decided' : '';
  g.talkThrough = async () => {
    f.talked = true; await g.say('graham', 'Ellen, pull the bag out for me. Then shut the door, open it, and shut it again, and tell me what the light does.');
    g.after(9, 'Talk it through', async g => { if (f.door) return; await g.say('ellen', 'Right, I\u2019ve got the bag out, and the door\u2019s shut, but the light\u2019s still on. It did go off for a second. I got quite excited.', { style: 'phone' }); g.trust('graham', 4); f.tried = true; }, { who: 'graham' });
  };
  g.canCover = () => 'Every train has a driver';
  g.screens1 = async () => { await g.say('callum', 'Two Mike Nine Zero\u2019s stuck behind it now, and there\u2019s another one coming up behind that. It only takes one, doesn\u2019t it, and then they all go.'); };
  g.announce1 = async () => { f.announced = true; await announce(g); };

  g.openIssue = g => g.decide(doorDecision(g, done));
  g.places = () => [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: async g => { await callWendy(g, done); } },
    { id: 'ellen', name: 'Ellen Sharrock, driver of 2M88', run: async g => { await g.say('ellen', f.door === 'off' ? 'They’re all off, and it’s locked up. There’s eleven of them under one umbrella. Nobody’s filming now.' : f.door ? 'All moving, thank you. Bit of rain. Nobody\u2019s filming me any more.' : 'Still standing here. There\u2019s eleven people on the platform, all looking at me. One of them\u2019s filming.', { style: 'phone' }); if (!f.door) g.trust('callum', 1); } },
    { id: 'dez', name: 'Eastmere depot', run: async g => { await g.say('dez', f.metDez ? 'Still full, boss. Still raining. Still on me own.' : 'Eastmere depot, Dez speaking. Twelve roads, twelve units, and no room for a sandwich. What d\u2019you need, boss?', { style: 'phone' }); f.metDez = true; } },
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
    await g.say('wendy', f.door ? 'Saltry panel. I see that Two Mike Eight Eight has moved. I should have liked to hear it from you, Control, and not from my window.' : 'Saltry panel. I have Two Mike Nine Zero standing behind your train, and his driver has asked me twice what is going on. What shall I tell him?', { style: 'phone' });
    g.setback(5, 'door');
  });
  g.when('23:02', '', async g => { if (!f.door) { await g.say('priya', 'So is anybody going to decide about this train? Please don\u2019t let it be me.'); await g.decide(doorDecision(g, done)); g.conf(-5); } g.stop(); });
  await g.phase({ done: () => f.door && f.told && !s.timers.some(t => t.label === 'Talk it through') });
  s.timers = [];

  if (!f.told) { await g.say('wendy', 'Saltry panel. Nobody has rung me, so I have rung you. I do like to be told things, Control.', { style: 'phone' }); g.setback(4, 'door'); }
  if (!f.announced) await announce(g);
  s.line.trains = [{ id: '2M88', unit: '007', at: f.door === 'run' ? 3.4 : 1, to: 5, state: f.door === 'run' ? 'run' : 'off' }]; s.todo = [];
  await io.map('room', g);

  // 23:10 the lull
  await g.goal('Look after things until you\u2019re relieved');
  await g.pass(at('23:12'));
  await g.say('priya', g.level === 'steady' ? 'Was that really your first door fault? You sounded like you\u2019d done a hundred.' : g.level === 'unsure' ? 'So that\u2019s your first door fault done. Was it awful?' : 'Are you all right? You\u2019ve gone a bit grey. Drink your tea.');
  await g.say('graham', f.diag ? 'It was a good one, as they go. Nobody hurt, nobody shouting. You wait till you get a bad one.' : 'It\u2019d have been quicker if somebody had asked fleet first. I\u2019m only saying.');
  await g.pass(at('23:26'));
  io.music('none'); await io.wait(900);
  await g.say(null, '', { style: 'empty', at: [14, 6], ms: 1700 });
  io.fx('glimpse'); await io.wait(700);
  await g.say('callum', 'Sorry, did somebody say something?');
  await g.you_('No.', 'I don\u2019t think so.', 'Did you hear it as well?');
}

function doorDecision(g, done) {
  const f = g.s.flags;
  return { id: 'door', kind: 'big', prompt: '2M88 is standing at Vennor Road with a door that won\u2019t stay shut.', options: [
    { id: 'run', s: 'Lock that door out of use, and keep the train running.', u: 'I think we lock that door out and keep it running, if everyone\u2019s happy?', k: 'Could we\u2026 lock the door out? And carry on?', facts: [3], run: async g => {
      f.door = 'run'; done('call'); g.s.line.trains[0].state = 'run'; g.s.line.trains[0].to = 5;
      await g.say('ellen', 'Lock that one out of use, and carry on to Merrowby. Lovely. I\u2019ll send them all down to the next door. Two Mike Eight Eight, on my way.', { style: 'phone' });
      if (!f.diag) { await g.say('graham', 'Don\u2019t mind me, I\u2019m only fleet. It\u2019s [[368 007]], and that [[door]] stays locked. You might want to write that down.', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
    } },
    { id: 'off', s: 'Take it out of service. Everybody off at Vennor Road.', u: 'Let\u2019s take it off. Get everyone out at Vennor Road. Yes?', k: 'Maybe everyone should just\u2026 get off?', facts: [3], run: async g => {
      f.door = 'off'; done('call'); g.s.line.trains[0].state = 'off';
      await g.say('ellen', 'Everybody off here, and take it out of service. Poor things, it\u2019s throwing it down out there. There\u2019s a man with a cello.', { style: 'phone' });
      await g.say('callum', 'I\u2019ll do the announcement, then. It\u2019s one of the sorry ones. I\u2019m quite good at the sorry ones.'); g.fear('callum', 5);
      if (!f.diag) { await g.say('graham', 'Don\u2019t mind me, I\u2019m only fleet. That\u2019s [[368 007]], with one bad [[door]]. You might want to write that down.', { facts: [3], mood: 'cold' }); g.trust('graham', -6); }
    } },
  ] };
}

async function callWendy(g, done) {
  const f = g.s.flags;
  await g.say('wendy', 'Saltry panel.', { style: 'phone' });
  if (!f.door) {
    await g.you_('Two Mike Eight Eight\u2019s stuck at Vennor Road. Hold what\u2019s behind it.', 'Hello, it\u2019s me. Could you hold whatever\u2019s behind Two Mike Eight Eight?', 'Hi. It\u2019s about a train. It\u2019s stuck. Can you stop the one behind it?');
    await g.say('wendy', 'Two Mike Nine Zero, held behind Two Mike Eight Eight. Do ring me when you have decided something, Control.', { style: 'phone' }); f.held = true; g.conf(1); return;
  }
  const msg = f.door === 'run' ? 'Two Mike Eight Eight is running with one door locked out of use.' : 'Two Mike Eight Eight is out of service at Vennor Road.';
  await g.say('you', msg);
  const r = await g.decide({ id: 'repeat1', prompt: 'Wendy has gone quiet. She\u2019s waiting for something.', options: [
    { id: 'repeat', s: 'Repeat that back for me.', u: 'Could you repeat that back?' }, { id: 'bye', s: 'That\u2019s everything. Thanks.', u: 'That\u2019s all, I think. Thank you.' }] });
  await g.say('wendy', msg.replace(' is ', ', ').replace('.', '') + '. That is correct.', { style: 'phone' });
  await g.say('wendy', r === 'repeat' ? 'Good. Always ask, Control. If somebody has understood you, they can say it back. If they cannot, I should wonder who you are talking to.' : 'You did not ask me to repeat that, so I have done it anyway. Always ask, Control. If somebody cannot say it back, I should wonder who you are talking to.', { style: 'phone' });
  if (r === 'repeat') g.conf(3);
  f.told = true; done('tell');
}

async function announce(g) {
  g.s.flags.announced = true;
  await g.say('callum', 'We\u2019re sorry for the delay to the 22:41 to Merrowby. This is due to a door fault.', { style: 'tannoy' });
  await g.decide({ id: 'announce', prompt: 'It\u2019s the 22:14, not the 22:41.', options: [
    { id: 'fix', s: 'It\u2019s the 22:14, Callum. Do it again.', u: 'I think it\u2019s the 22:14? Would you mind?', run: async g => { await g.say('callum', 'Oh no, was it? Oh, that\u2019s so embarrassing. I\u2019ll do it again. I\u2019ll check every one of them twice from now on.'); g.s.flags.callumCareful = true; g.trust('callum', -2); } },
    { id: 'leave', s: 'Let it go', run: async g => { await g.say('callum', 'Was that all right? I thought that sounded all right.'); g.trust('callum', 5); } }] });
}
