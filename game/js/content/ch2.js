// CHAPTER 2. 23:30 LAST TRAINS
import { at } from '../core/game.js';
import { nip } from './chat.js';
const P = { style: 'phone' };

export async function chapter2(g) {
  const s = g.s, io = g.io, f = s.flags, T = id => s.todo.find(t => t.id === id), done = id => { const t = T(id); if (t) t.done = true; io.sync(g); };
  s.chapter = 2; s.t = Math.max(at('23:33'), s.t); s.power = 'main'; s.timers = []; s.visitors = []; s.phantoms = []; g.clearHooks();
  g.place('you', 'duty'); g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]);
  for (const u of Object.values(s.units)) { u.ready = 0; u.fear = Math.min(u.fear, 20); }
  s.line.trains = [{ id: '2P97', unit: '011', at: 4.4, to: 3, state: 'run' }, { id: '2M94', unit: '020', at: 0, to: 0, state: 'off' }]; s.todo = [];
  io.sync(g); await io.card({ time: '23:30', title: 'Last trains', n: 2 }, g); await g.goal('Get the last train away'); io.music('calm');

  await g.say('priya', 'Right, last train. It\u2019s Two Mike Nine Four, the 23:48 off Pell Street, and my driver\u2019s just rung in sick. From the car park. Who rings in sick from the car park?');
  await g.say('callum', 'There\u2019s about sixty people waiting for it. One of them\u2019s got a cake.');
  await g.say('priya', 'There\u2019s always Tom Vane. He\u2019s in the mess room with his shoes off. I don\u2019t want to ask him, though. He\u2019ll say yes.');
  await g.decide({ id: 'last', kind: 'big', prompt: 'The last train has no driver.', options: [
    { id: 'tom', s: 'Ask Tom Vane.', u: 'Could we ask Tom?', k: 'Tom. Is that all right? Ask Tom.', run: async g => {
      f.last = 'tom'; s.line.trains[1].state = 'run'; s.line.trains[1].to = 5; io.sync(g);
      await g.say('tom', 'No, no, it\u2019s no trouble. I\u2019ve only just taken them off. Which platform am I? Thank you.', P);
      await g.say('priya', 'See? He said yes. That\u2019s [[Tom Vane]]\u2019s [[thirteen]] days in a row, and tonight makes fourteen. And it\u2019s my name on the bottom of the sheet.', { facts: [14], mood: 'unsure' });
      await g.say('callum', 'Then the [[last train]]\u2019s the [[23:48]] off [[Pell Street]], same as it says on the board. It\u2019ll be bang on time. The cake\u2019s got its own seat.', { facts: [8] }); g.trust('priya', -3); g.trust('callum', 3);
    } },
    { id: 'hold', s: 'Hold it. Priya, find me somebody else.', u: 'Can we hold it while you find someone, Priya?', k: 'Hold it. Just hold it. Is there anybody else?', run: async g => {
      f.last = 'hold'; await g.say('priya', 'At this time of night? I\u2019ll see who owes me. At least it isn\u2019t [[Tom Vane]] again. He\u2019s done [[thirteen]] days in a row, and it\u2019s my name on the bottom of the sheet.', { facts: [14] }); g.trust('priya', 6);
      s.todo.push({ id: 'cover', text: 'Find a driver for the last train' });
    } },
    { id: 'cancel', s: 'Cancel it.', u: 'I think we have to cancel it.', k: 'It can\u2019t run. It can\u2019t. Cancel it.', run: async g => {
      f.last = 'cancel'; g.fear('callum', 30); await g.say('callum', 'So I\u2019ve got to tell sixty people. And the cake. Okay. The [[last train]]\u2019s [[cancelled]]. Okay, I\u2019ve said it. They\u2019re all looking up at me.', { facts: [8], mood: 'scared' });
      await g.say('priya', 'Well, at least I don\u2019t have to wake [[Tom Vane]] up. He\u2019s done [[thirteen]] days in a row, and it\u2019s my name on the bottom of the sheet.', { facts: [14] });
    } }] });

  const hide = s.todo; s.todo = hide.filter(t => t.id === 'cover'); io.sync(g);
  hooks(g, done);

  g.when('23:41', '', async g => {
    Object.assign(s.line.trains[0], { at: 3, to: 3, state: 'fault' }); io.sync(g); io.fx('ring', 'desk'); await io.map('line', g, 3);
    await g.say('ellen', 'It\u2019s Ellen again. I\u2019m on Two Papa Nine Seven now, and you\u2019re not going to like this. I\u2019ve stopped at [[Cold Ashing]], and everything\u2019s gone off, lights and all. It\u2019s unit [[368 011]].', { ...P, facts: [9] });
    await g.say('ellen', 'There\u2019s [[forty]] [[people]] on here with me. I\u2019ve been through with a torch and counted them. They\u2019re being very good about it.', { ...P, facts: [10] });
    await io.map('room', g);
    await g.say('priya', 'And before anybody asks, [[Ellen Sharrock]] has to finish by [[01:15]]. I don\u2019t make the rules. Well, I do. But not that one.', { facts: [12] });
    await g.say('callum', 'Sorry, did she say unit eleven? Only, I\u2019ve got unit twelve down there.');
    s.todo = hide; f.failed = true; await g.goal('Get everybody home from Cold Ashing'); g.openIssue = g => g.decide(ashing(g, done)); io.sync(g); g.conf(-2);
  });
  g.when('23:53', '', async g => {
    await g.say('graham', 'That\u2019s two trains down in one night. Funny how it\u2019s the same driver.');
    await g.say('priya', 'Don\u2019t you dare, Graham. Who sent her out with a bad door? And then with flat batteries? That wasn\u2019t Ellen. That was fleet.', { mood: 'cold' });
    await g.decide({ id: 'argue', prompt: 'They\u2019re both looking at you.', options: [
      { id: 'graham', s: 'Graham\u2019s got a point. Leave it.', run: async g => { g.trust('graham', 11); g.trust('priya', -8); await g.say('priya', 'Fine. I\u2019m leaving it. Look at me, leaving it.', { mood: 'cold' }); } },
      { id: 'priya', s: 'Priya\u2019s got a point. Leave it.', run: async g => { g.trust('priya', 11); g.trust('graham', -8); await g.say('graham', 'Right you are.', { mood: 'cold' }); } },
      { id: 'both', s: 'You can have this out in the car park at six. Not now.', needs: 'bold', run: async g => { g.trust('priya', 4); g.trust('graham', 4); g.conf(2); await g.say('graham', 'Fair enough.'); await g.say('priya', 'He started it.', { auto: 'quip' }); } }] });
  }, { wait: () => !f.ashingDone, by: at('00:16'), spare: true }); // only if it isn't a busy one
  g.when('23:58', '', async g => {
    f.points0 = true; io.fx('ring', 'desk');
    await g.say('wendy', 'Saltry panel. It is not good news, I am afraid. My [[points]] at [[Saltry Junction]] have failed, and I have [[secured]] them for the main line until [[04:30]]. Nothing moves in or out of Eastmere until then.', { ...P, facts: [11] });
    await g.say('graham', 'Nothing\u2019s due in or out till the morning anyway. It\u2019s the morning that worries me.');
    await g.decide({ id: 'wake', prompt: 'The on-call manager is asleep at home.', options: [
      { id: 'yes', s: 'Wake him.', u: 'I\u2019d better wake him.', run: async g => {
        f.woke = true; await g.say('gordon', 'Garrod. What time is it? No, don\u2019t tell me. One, what\u2019s broken? Two, who\u2019s hurt? And three, why am I awake?', { ...P, mood: 'cold' });
        await g.you_('The points at Saltry, nobody, and because you\u2019d want to know.', 'It\u2019s the points at Saltry. Nobody\u2019s hurt. I just thought you\u2019d want to know?', 'It\u2019s the points at Saltry. I\u2019m sorry. I\u2019m really sorry to wake you.');
        await g.say('gordon', 'I do want to know. I don\u2019t have to like it. Put it in the log, because if it\u2019s not in the log, it didn\u2019t happen.', P); } },
      { id: 'no', s: 'Let him sleep.', run: async g => { f.woke = false; await g.say('graham', 'I would. He\u2019s bad enough when he\u2019s awake.', { auto: 'quip' }); } }] });
  }, { wait: () => !f.ashingDone, by: at('00:20') });
  if (f.last === 'hold') g.when('00:06', '', async g => {
    if (!f.covering) { g.trust('priya', -6); g.conf(-4); await g.say('priya', 'Nobody\u2019s asked me to ring Ruth Amey, so I\u2019ve rung her anyway. You\u2019re welcome.', { mood: 'cold' }); }
    s.line.trains[1].state = 'run'; s.line.trains[1].to = 5; f.covered = true; done('cover');
    await g.say('priya', 'That\u2019s the [[last train]] away, at [[00:06]], with Ruth Amey driving. She called me something I can\u2019t repeat, and then she put her shoes on.', { facts: [8] });
    await g.say('wendy', 'Saltry panel. Your last train has gone by, eighteen minutes late. The driver waved. I do not think that it was a friendly wave.', P); g.fear('callum', 9);
  });
  g.when('00:02', '', async g => {
    if (f.ashingDone) return;
    await g.say('callum', 'Cold Ashing want to know how long it\u2019ll be. Do I say an hour, or do I say \u201cshortly\u201d?');
    await g.decide({ id: 'shortly', prompt: 'Forty people want to know how long they\u2019ll be stood there.', options: [
      { id: 'real', s: 'An hour. Tell them the truth.', u: 'I think tell them an hour?', run: async g => { f.honest = true; g.trust('callum', 6); g.conf(2); await g.say('callum', 'An hour. Okay. They took that quite well, actually.'); } },
      { id: 'shortly', s: '\u201cShortly.\u201d', lie: true, run: async g => { f.honest = false; await g.say('callum', '\u201cShortly.\u201d Okay. I hate saying \u201cshortly\u201d. It always turns into an hour.'); } }] });
  });
  g.when('00:09', '', async g => { if (!f.ashing) { await g.say('ellen', 'We\u2019re still here. It\u2019s getting cold. A little boy\u2019s just asked me if the train\u2019s dead. I said it was asleep.', P); g.openIssue = null; await g.decide(ashing(g, done)); g.conf(-4); } });
  g.when('00:08', '', g => logIt(g, done), { wait: () => !f.ashingDone || !f.points0, by: at('00:30') });
  await g.phase({ until: at('00:40'), quiet: () => (f.ashingDone || !f.failed) && (f.last !== 'hold' || f.covered), done: () => f.ashingDone && f.log && f.points0 && (f.last !== 'hold' || f.covered) && s.t >= at('00:12') });
  if (s.over) return; s.timers = []; if (!f.ashingDone) { f.ashingDone = true; await g.say('callum', 'That\u2019s [[everyone off]] now, all [[forty]] of them. That took a while, didn\u2019t it?', { facts: [10] }); } if (!f.log) await logIt(g, done);
  s.todo = []; const got = f.ashing === 'assist' || f.ashing === 'talk' && !f.ellenOut, by = got ? 5 : 3; s.line.trains = got ? [{ id: '2P97', unit: '011', at: 5, to: 5, state: 'off' }] : [{ id: '2P97', unit: '011', at: 3, to: 3, state: 'off' }]; io.sync(g);

  // after everyone's gone
  await g.goal('Look after things until you\u2019re relieved');
  if (s.t < at('00:28') && g.here('graham') && g.here('priya') && g.here('callum')) { await g.pass(Math.max(s.t, at('00:20'))); await g.say('graham', 'Right. I\u2019m off down the stairs for a minute.');
    if (await nip(g, 'graham', 5, g => g.chat(['callum', 'priya'], [['callum', 'Where\u2019s he gone?'], ['priya', 'He\u2019s had three coffees, Callum. Where do you think he\u2019s gone?'], ['callum', 'Oh.', '~']]))) await g.say('graham', 'There\u2019s no paper in the left-hand one. I\u2019m only telling you so that nobody gets a surprise.'); }
  await g.pass(Math.max(s.t, at('00:34')));
  if (f.ashing !== 'assist') {
    await g.say('ellen', (got ? 'I’m at Merrowby. ' : '') + 'They\u2019ve all gone home, so it\u2019s just me and the train now. Would you mind if I sat in the waiting room? There\u2019s a heater in there.', P);
    await g.decide({ id: 'ellen', prompt: 'Somebody ought to stay with the train.', options: [
      { id: 'rest', s: 'You go and get warm.', run: async g => { f.ellenRest = true; await g.say('ellen', 'Bless you, Control. I\u2019ll be in the waiting room if you want me. I\u2019ll be the warm one.', P); } }, { id: 'stay', s: 'Stay with it, please.', u: 'Would you mind staying with it?', run: async g => { f.ellenRest = false; await g.say('ellen', 'All right, I\u2019ll stop with it. I\u2019ve got a flask, and I\u2019ve got my big coat. I\u2019ve had worse nights.', P); } }] });
  }
  await g.pass(at('00:40'));
  io.music('none'); io.fx('ringfar', 'kitchen'); await io.wait(700);
  await g.say('priya', 'Is that the phone in the kitchen? Who rings a kitchen?');
  await g.decide({ id: 'kphone', prompt: 'The phone in the kitchen is ringing. There\u2019s nobody in there.', options: [
    { id: 'answer', s: 'Go and answer it.', u: 'I\u2019ll get it.', run: async g => {
      f.kphone = 'answer'; await io.map('room', g); await g.walkTo('you', [13, 11]); io.fx('click');
      await g.say(null, '', { ...P, ms: 2600, nobody: true, quiet: true }); await g.you_('Control. Who\u2019s this?', 'Hello? Control. Who\u2019s this?', 'Hello? Who\u2019s there?');
      await g.say(null, '', { ...P, ms: 1500, nobody: true, quiet: true }); await g.say(null, s.said[s.said.length - 1].text, { ...P, nobody: true, quiet: true }); io.fx('click'); g.conf(-1); await g.walkTo('you', 'duty'); s.units.you.face = [0, -1]; await g.say('priya', 'Who was it?', { auto: 'quip' }); await g.you_('Me, I think.', 'Me? I think it was me.', 'It was me. It was my voice.'); } },
    { id: 'leave', s: 'Let it ring.', run: async g => { f.kphone = 'leave'; g.fearAll(7); io.caption('fourteen rings, then nothing', 'dark'); await io.wait(1500); await g.say('priya', 'Did it just stop? Or did somebody pick it up?', { mood: 'unsure' }); } }] });
  io.music('calm'); await g.pass(at('00:45'));
  await g.say('priya', 'That\u2019s Tom finished for the night. Not that he\u2019d ever say so. Shall I get him a taxi home, or a bed at the depot?');
  await g.decide({ id: 'tom', prompt: 'It\u2019s late, and the morning isn\u2019t far off.', options: [
    { id: 'home', s: 'Get him home.', run: async g => { g.trust('priya', 6); await g.say('tom', 'A taxi? Just for me? Oh, thank you. When am I back in? No, don\u2019t tell me.', P); } },
    { id: 'bed', s: 'A bed at the depot. We might need him.', run: async g => { f.tomBed = true; g.trust('priya', -4); await g.say('tom', 'That\u2019s very kind. Is there a blanket? It\u2019s all right if there isn\u2019t. I\u2019ll keep my boots by the door.', P); } }] });
  await g.pass(at('00:50'));
  if (f.ellenRest) { await io.map('line', g, by); await g.say('ellen', 'Control? It\u2019s probably nothing. There\u2019s a train in the other platform, with no lights on. I don\u2019t think it was there when I sat down.', P); await g.say('callum', 'There isn\u2019t a train in the other platform. I\u2019m looking right at it. There\u2019s just her.', { mood: 'unsure' }); g.fearAll(3); await io.map('room', g); }
  else await g.say('callum', 'So that\u2019s everybody home. We apologise for the\u2026 no, we don\u2019t. I\u2019ve stopped. I\u2019ve finished apologising.');
  await io.map('line', g, 2); io.fx('zsignal'); io.music('none'); await io.wait(1500); await io.map('room', g);
}

function hooks(g, done) {
  const s = g.s, f = s.flags;
  g.canCover = () => f.last === 'hold' && !f.covering && !f.covered ? '' : f.last === 'cancel' ? 'There\u2019s no train to drive' : 'Every train has a driver';
  g.findCover = async () => { f.covering = true; g.trust('priya', 4); g.conf(2); await g.say('priya', 'Who\u2019s awake, and who owes me a favour? Ruth Amey does. She doesn\u2019t know it yet.'); };
  g.canDiagnose = () => !f.failed ? 'Nothing\u2019s broken yet' : f.diag2 ? 'He already has' : f.ashingDone ? 'It\u2019s been dealt with' : '';
  g.diagnose = async () => { f.diag2 = true; await g.say('graham', 'Unit [[eleven]]\u2019s got flat batteries. There\u2019s a reset switch behind the second seat. It\u2019s ten minutes\u2019 work, if somebody tells Ellen which seat.', { facts: [] }); };
  g.canTalk = () => !f.failed ? 'Nothing to fix' : f.ashing ? 'It\u2019s been decided' : !f.diag2 ? 'He doesn\u2019t know the fault yet' : '';
  g.talkThrough = async () => { g.openIssue = null; s.choices.ashing = 'talk'; g.stats.big++; g.conf(3); return talk(g, done); };
  g.canTaxi = () => f.ashing === 'taxis' && !f.hurry && !f.ashingDone ? '' : 'Nobody needs moving';
  g.sendTaxi = async () => { f.hurry = true; const t = s.timers.find(t => t.label === 'Taxis'); if (t) t.t -= 6; await g.say('priya', 'Hello, is that the taxi office? Do you want forty fares, or don\u2019t you? Then bring the big ones.'); };
  g.canSwap = () => 'Every road\u2019s full';
  g.screensNow = async () => { await g.say('callum', f.failed ? ((f.logs = (f.logs || 0) + 1), ['The log still says unit twelve. I type eleven, and it says thank you, and then it says twelve.', 'It\u2019s still unit twelve in the log. I\u2019ve stopped typing eleven. It was starting to feel rude.', 'I\u2019ve looked again, and it still says twelve.'][Math.min(f.logs, 3) - 1]) : 'Everything\u2019s where it should be. I\u2019ve checked, and I\u2019ll check again in a bit.'); return true; };
  g.announceNow = async () => { await g.say('callum', f.last === 'cancel' ? 'We\u2019re sorry that the 23:48 to Merrowby has been cancelled. We\u2019re really sorry. This is a real person.' : !f.failed ? (f.last === 'hold' && !f.covered ? 'This is for everybody waiting for the last train to Merrowby. It hasn\u2019t been cancelled. We\u2019re just finding it a driver.' : 'This is the last train to Merrowby tonight. It really is the last one. Please don\u2019t go and get a coffee.') : f.ashingDone ? 'This is for everybody who was stuck at Cold Ashing. Thank you for waiting. You were all really good about it.' : 'This is a message for customers at Cold Ashing. We know you\u2019re cold, and we\u2019re really sorry. We\u2019re getting you out.', { style: 'tannoy' }); g.fear('callum', -12); g.trust('callum', 2); return true; };
  g.places = () => [
    { id: 'ellen', name: 'Ellen Sharrock, driver of 2P97', run: g => g.say('ellen', !f.failed ? 'All fine. Rain on the glass. Two Papa Nine Seven.' : f.ashingDone ? 'Nothing to report. It\u2019s very quiet without them.' : 'We\u2019re still sat here. Somebody\u2019s started a song, and somebody else has asked them to stop.', P) },
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: g => g.say('wendy', f.points0 ? 'Saltry panel. The points are secured, and they will stay secured. It is in my book, in red.' : 'Saltry panel. All quiet, Control. I should like it to stay that way.', P) },
    { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: g => g.say('dez', f.failed ? 'Twelve? Twelve\u2019s here, boss. It\u2019s on road eight. I could go and lick it.' : 'All in and tucked up, boss. It\u2019s like a car park down here.', P) }];
  g.search = async (u, room) => g.say('you', { kitchen: 'Kettle. Mugs. A phone on the wall, with a dial. I don\u2019t think it\u2019s connected to anything.', stairs: 'The stairs go down. There\u2019s a ladder going up, and a hatch, with a padlock on it.', equip: 'Racks. Breakers. A humming noise that stops when I stop.', corridor: 'Old lino. One square of it\u2019s been put down the wrong way round.' }[room] || 'The rota. My name, and the blank line. I\u2019d swear it was ruled in pencil before. It\u2019s ink.');
}
function ashing(g, done) {
  const s = g.s, f = s.flags, io = g.io;
  return { id: 'ashing', kind: 'big', prompt: 'A train has failed at Cold Ashing. Forty people are sitting in the dark.', options: [
    { id: 'assist', s: 'Send another train down to push it in.', u: 'Could another train push it in?', facts: [9], run: async g => {
      f.ashing = 'assist'; await g.say('graham', 'I can do that. It\u2019ll block the line both ways while it\u2019s out there, mind.');
      g.after(13, 'Rescue train', async g => { f.ashingDone = true; done('home'); s.line.trains[0].state = 'run'; s.line.trains[0].to = 5; await g.say('ellen', 'We\u2019re coupled up, and we\u2019re moving. I\u2019ve still got all forty of them, and they\u2019ve started singing. I\u2019m letting them.', P); await g.say('wendy', 'Saltry panel. You have two trains where I should like one, Control. Nothing else is moving tonight.', P); g.conf(2); }, { who: 'you' }); } },
    { id: 'talk', s: 'Graham, talk her through it.', u: 'Graham, can you talk her through it?', facts: [9], run: g => talk(g, done) },
    { id: 'taxis', s: 'Get them all into taxis.', u: 'I think taxis. All of them.', facts: [10, 12], run: async g => {
      f.ashing = 'taxis'; await g.say('priya', 'Forty people, that\u2019s ten taxis. Do you know how many taxi drivers are awake in the middle of the night? Two.');
      g.after(15, 'Taxis', async g => { f.ashingDone = true; done('home'); await g.say('callum', 'That\u2019s all [[forty]] of them off at [[Cold Ashing]]. Sorry it took so long. I made them count out loud.', { facts: [10] }); g.trust('callum', 4); g.conf(2); }, { who: 'priya' }); } }] };
}
async function talk(g, done) {
  const s = g.s, f = s.flags, ok = f.diag2 || (s.units.graham.trust >= 54 && g.rnd() < 0.5); f.ashing = 'talk';
  await g.say('graham', f.diag2 ? 'Ellen, it\u2019s behind the second seat, on the left. There\u2019s a black switch. Not the red one. Whatever you do, not the red one.' : 'Ellen, there\u2019s a switch behind one of the seats. I couldn\u2019t swear which. Start at the front and work back. Sorry.');
  g.after(10, 'Talk it through', async g => {
    if (ok) { f.ashingDone = true; done('home'); s.line.trains[0].state = 'run'; s.line.trains[0].to = 5; await g.say('ellen', 'The lights are on! Somebody clapped! We\u2019re moving. Tell Graham I owe him a pint.', P); await g.say('graham', 'I\u2019ll hold her to that.', { auto: 'quip' }); g.trust('graham', 7); g.conf(4); g.fear('callum', -8); }
    else { f.ellenOut = true; g.trust('graham', -3); await g.say('ellen', 'It coughed, and everything came on for a second, and then it all went off again. I don\u2019t think it wants to, Graham.', P); await g.say('priya', 'Taxis, then. It was always going to be taxis. And she\u2019ll be over her hours by the time they get there.', { mood: 'cold' }); g.conf(-3);
      g.after(11, 'Taxis', async g => { f.ashingDone = true; done('home'); await g.say('callum', 'That\u2019s everyone off, all [[forty]] of them, at [[Cold Ashing]]. They look freezing. They\u2019re all doing that little dance.', { facts: [10] }); }, { who: 'priya' }); }
  }, { who: 'graham' });
}
async function logIt(g, done) {
  const s = g.s, f = s.flags, io = g.io; if (f.log) return;
  s.todo.push({ id: 'log', text: 'Get the log straight' }); io.sync(g); await g.say('callum', 'The log won\u2019t let me put unit eleven for that failed train. I type eleven, and it changes it to twelve. I\u2019ve done it six times.');
  await g.say('graham', 'Well, it isn\u2019t twelve. I can see twelve. It\u2019s on road eight. They\u2019re numbered one to [[twenty-four]], with [[no nineteen]].', { facts: [13] }); await g.say('callum', 'Why\u2019s there no nineteen?', { auto: 'quip' }); await g.say('graham', 'There just isn\u2019t.', { auto: 'quip' });
  await g.decide({ id: 'log', kind: 'big', prompt: 'What goes in the log?', options: [
    { id: 'a11', s: 'Unit eleven. Ellen was sat in it.', u: 'Unit eleven? Ellen was in it. She\u2019d know.', facts: [9], run: async g => { f.log = 'a11'; await g.say('callum', 'Unit eleven. Oh. It\u2019s let me. It went in really easily that time.'); } },
    { id: 'a12', s: 'Unit twelve. Go with the screen.', u: 'Unit twelve? Maybe go with the screen?', contra: 9, run: async g => { f.log = 'a12'; g.trust('callum', 2); g.trust('graham', -6); await g.say('graham', 'It\u2019s wrong, but it\u2019s your log.', { mood: 'cold' }); } },
    { id: 'both', s: 'Both, and flag it. I want somebody to see they don\u2019t match.', u: 'Can we put both, and say they don\u2019t match?', facts: [9, 13], own: true, run: async g => { f.log = 'both'; await g.say('callum', 'I\u2019ve put both, and it really doesn\u2019t like it. There\u2019s a red box round it. I\u2019ve never had a red box before.'); } }] });
  done('log');
}
