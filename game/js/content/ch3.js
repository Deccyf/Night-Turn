// CHAPTER 3. 01:00 THE OLD UNIT CALLS IN
import { nobodyAgrees } from './mind.js';
import { at } from '../core/game.js';
const P = { style: 'phone' }, R = { style: 'radio' };

export async function chapter3(g) {
  const s = g.s, io = g.io, f = s.flags, z = (t, o) => g.say('z19', t, { ...R, ...o }), done = id => { const t = s.todo.find(t => t.id === id); if (t) t.done = true; io.sync(g); };
  s.chapter = 3; s.t = Math.max(at('00:55'), s.t); s.power = 'main'; s.timers = []; s.visitors = []; s.phantoms = []; s.todo = []; g.clearHooks(); f.again = false;
  g.place('you', 'duty'); g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]);
  for (const [id, u] of Object.entries(s.units)) { u.ready = 0; u.uses = { graham: 1, priya: 0, callum: -1, you: -2 }[id]; u.fear = Math.min(u.fear, 24); }
  s.line.trains = []; if (f.log === 'a11') s.line.roads[8] = '017'; g.drift(1);
  io.sync(g); await io.card({ time: '00:55', title: 'The old unit calls in', n: 3 }, g); await g.goal('Look after things until you\u2019re relieved'); io.music('calm');

  await io.map('line', g, 2);
  await g.say('dez', 'Evening, boss. That\u2019s them all in, and the doors are shut. It\u2019s [[00:55]], I\u2019m leaning on unit [[oh-oh-four]] on [[road seven]], and I\u2019m eating a pasty. It doesn\u2019t get better than this.', { ...P, facts: [17] });
  await g.say('dez', 'It\u2019s only me down here, [[Dez Morrow]], [[on me own]]. Suits me. You can hear yourself chew.', { ...P, facts: [18] });
  await io.map('room', g);
  await g.say('callum', 'Nothing\u2019s moving. I love it when nothing\u2019s moving.'); await g.say('priya', 'Why would you say that? Why would you say that out loud?'); if (g.here('callum')) await g.say('callum', 'Sorry.', { auto: 'quip' });
  if (f.log !== 'both') {
    await g.say('callum', f.log === 'a11' ? 'Um. My list of units hasn\u2019t got a twelve in it. It goes from eleven to thirteen. Did I do that? I think I did that.' : 'Um. My list of units hasn\u2019t got an eleven in it. It goes from ten to twelve. Did I do that? I think I did that.', { mood: 'unsure' });
    await g.say('graham', f.log === 'a11' ? 'There never was a unit twelve. That\u2019s seventeen you\u2019re looking at, on road eight.' : 'There never was a unit eleven. Ask anybody.');
    await g.decide({ id: 'screen', prompt: 'Callum thinks he\u2019s broken something.', options: [
      { id: 'tell', s: 'It wasn\u2019t you. It changed. Tell me if anything else does.', u: 'I don\u2019t think it was you. Can you keep an eye on it?', run: async g => { f.watch = true; g.trust('callum', 9); g.conf(2); await g.say('callum', 'Okay. I can do that. I\u2019m quite good at staring at things.'); } },
      { id: 'quiet', s: 'Don\u2019t worry about it.', run: async g => { g.fear('callum', 13); f.blames = true; await g.say('callum', 'Okay. I\u2019m going to, though.', { auto: 'quip' }); } }] });
  }
  await g.pass(at('01:04')); await g.walkTo('graham', 'kitchen'); g.unit('graham').face = [0, 1]; io.sync(g);
  await g.decide({ id: 'drawer', prompt: 'Graham\u2019s making the tea. The bottom drawer of his desk is open an inch.', options: [
    { id: 'open', s: 'Look in it.', run: async g => { f.drawer = 'open'; await g.walkTo('you', [18, 5]); await g.say('you', 'It\u2019s fleet lists, one for every year, all in his handwriting. On the 2011 one, there\u2019s a line through a unit. [[019]], [[scrapped]] [[2011]]. It says there\u2019s one fault still open.', { facts: [15] }); await g.walkTo('you', 'duty'); s.units.you.face = [0, -1]; } },
    { id: 'ask', s: 'Ask him about it when he\u2019s back.', run: g => { f.drawer = 'ask'; } }] });
  await g.walkTo('graham', 'fleet'); g.unit('graham').face = [0, -1];
  if (f.drawer === 'ask') { g.trust('graham', 11); await g.say('graham', 'They\u2019re just old fleet lists. I don\u2019t throw things away, that\u2019s all. Drink your tea.'); }

  // 01:12
  await g.pass(at('01:12')); io.music('none'); await io.wait(1300); io.fx('radio');
  await z('Five Zulu One Nine. Requesting a road at Eastmere.');
  await g.say('graham', 'No such train.');
  await g.you_('Five Zulu One Nine, what\u2019s your unit number?', 'Five Zulu One Nine. Sorry, what\u2019s your unit number?', 'Hello? Which. What unit are you?');
  await z('Three six eight, zero one nine.');
  await g.say('priya', 'That\u2019s not one of mine. I\u2019ve got nobody out there. So who\u2019s driving it?', { mood: 'scared' });
  await z('Requesting road seven.');
  await g.say('callum', 'It\u2019s just come up on my screen. [[5Z19]], at Saltry Junction, at [[01:12]], wanting [[road seven]]. It wasn\u2019t there, and then it was.', { facts: [16] });
  s.line.trains = [{ id: '5Z19', unit: '019', at: 2, to: 2, state: 'held' }]; io.sync(g); io.music('night');
  await g.decide({ id: 'ask19', prompt: 'It\u2019s waiting for an answer. So is everybody else.', options: [
    { id: 'repeat', s: 'Stand at Saltry Junction and wait for my call. Repeat that back.', u: 'Stand at Saltry Junction and wait for me to call. Could you repeat that back?', k: 'Stay there. Can you. Say that back to me?', run: async g => {
      await z('', { ms: 4000, quiet: true }); await z(s.said.some(l => l.who === 'graham' && /Same door as Tuesday/.test(l.text)) ? 'Same door as Tuesday.' : 'No such train.', { quiet: true }); await g.say('graham', 'That\u2019s what I said about the door. But I said it in here. I never said it on the radio.', { mood: 'cold' });
      await g.you_('[[5Z19]] can\u2019t [[repeat]] a message back.', 'It couldn\u2019t [[repeat]] it. [[5Z19]]. It couldn\u2019t say it back.', '[[5Z19]] didn\u2019t [[repeat]] it. Why didn\u2019t it repeat it?', { facts: [19] }); g.conf(4); } },
    { id: 'bye', s: 'Received. Stand by.', run: async g => { await z('Received. Stand by.', { quiet: true }); f.unasked = true; g.fearAll(4); } }] });

  await g.goal('Find out who\u2019s asking for a road'); s.todo = [{ id: 'what', text: 'Find out what 5Z19 is' }, { id: 'where', text: 'Decide where it goes' }]; hooks(g, done); g.openIssue = g => g.decide(seven(g, done)); io.sync(g);
  g.when('01:21', '', async g => { io.fx('ring', 'desk'); await g.say('wendy', `Saltry panel. ${f.rang19 ? 'It is me again. I have tried talking to that train.' : 'I have a train with no lights on it. It is not in my book.'}${f.unasked ? ' I gave [[Five Zulu One Nine]] a message, and it could not [[repeat]] it. I have never known that.' : ' I gave it a message. It breathed.'}`, { ...P, facts: f.unasked ? [19] : [] }); });
  g.when('01:34', '', async g => { if (!f.seven) { g.openIssue = null; await z('Requesting road seven.', { quiet: true }); await g.decide(seven(g, done)); g.conf(-3); } });
  await g.phase({ until: at('01:36'), done: () => !!f.seven });
  if (s.over) return; s.timers = []; g.openIssue = null; done('where'); done('what');

  // what it cost
  await g.pass(Math.max(s.t + 4, at('01:40')));
  if (f.seven === 'give' || !g.noted(17)) await vanished(g);
  else { await io.map('line', g, 2); await g.say('dez', 'Funny thing, boss. I\u2019ve just caught meself holding on to unit [[oh-oh-four]], like it was a dog. It\u2019s all right. It\u2019s still here, on [[road seven]].', { ...P, facts: [17], quiet: true }); await io.map('room', g); g.conf(3); }

  g.when('01:49', '', g => nobodyAgrees(g));
  g.when('02:03', '', g => denial(g));
  // One of these tonight, and the other one another night.
  g.some(1, [['01:58', async g => {
    await g.say('callum', 'Do I put unit nineteen in the log? Only, the log\u2019s official, so if I put it in there, it\u2019s real.');
    await g.decide({ id: 'logz', prompt: 'Unit 368 019. Callum\u2019s waiting, with the log open.', options: [
      { id: 'log', s: 'Put it in the log.', run: async g => { f.logz = 'log'; g.trust('callum', 3); await g.say('callum', 'Okay. It\u2019s in. So that\u2019s real now.'); } }, { id: 'book', s: 'No. I\u2019ll keep it in my notebook.', run: async g => { f.logz = 'book'; await g.say('callum', 'Good. I didn\u2019t want to be the one who typed it.'); } }] });
  }], ['02:09', async g => {
    io.fx('radio'); await g.decide({ id: 'again', prompt: 'The radio light is flashing. 5Z19 is calling again.', options: [
      { id: 'up', s: 'Answer it.', run: async g => { f.fed = true; const mine = [...s.said].reverse().find(l => l.who === 'you' && l.text.length < 60)?.text || 'Control.'; await z(mine, { quiet: true }); if (s.t < s.listen) await g.say('callum', 'Sorry, I can\u2019t hear anybody breathing on that line. It\u2019s just the words.'); g.conf(-2); g.fearAll(4); } },
      { id: 'ring', s: 'Let it flash.', run: async g => { g.fearAll(11); await g.say('priya', 'Is it going to do that all night? It is, isn\u2019t it? Oh, brilliant.'); } }] });
  }]]);
  g.when('02:13', '', async g => {
    await g.say('dez', 'Boss, can I shuffle unit [[sixteen]] over onto [[road three]], ready for the first train? It\u2019s the only one that doesn\u2019t smell.', { ...P, facts: [27] });
    await g.decide({ id: 'berth', prompt: 'Dez wants to move 368 016.', options: [
      { id: 'yes', s: 'Yes. Go on.', run: async g => { f.unchecked = true; await g.say('dez', 'Righto, boss.', { ...P, auto: 'quip' }); } },
      { id: 'repeat', s: 'Say it back to me first.', u: 'Could you say that back to me first?', run: async g => { await g.say('dez', 'Unit [[sixteen]] to [[road three]], ready for the first train. See? Not just a pretty face.', { ...P, facts: [27] }); g.conf(3); } }] });
    s.line.roads[3] = '016'; s.line.roads[11] = '021'; io.sync(g);
  });
  await g.phase({ until: at('02:18'), quiet: true }); if (s.over) return; s.timers = [];
  if (s.line.roads[3] !== '016') { s.line.roads[3] = '016'; s.line.roads[11] = '021'; }

  await g.pass(at('02:20'));
  await g.say('callum', 'Can I tell you something? I haven\u2019t been [[home]] since [[Monday]]. I go and get my coat, and then it\u2019s the start of the shift again.', { facts: [20], mood: 'scared' }); if (g.here('priya')) await g.say('priya', 'I did wonder about the shirt.');
  io.music('none'); await io.wait(900); io.fx('above'); await io.wait(1500);
  await g.say('priya', 'Is that somebody upstairs?', { mood: 'scared' }); if (g.here('graham')) await g.say('graham', 'There isn\u2019t an upstairs.'); await g.say('priya', 'I know there isn\u2019t.', { mood: 'scared', auto: 'quip' });
}

function hooks(g, done) {
  const s = g.s, f = s.flags;
  g.canDiagnose = () => f.d19 ? 'He won\u2019t look at it again' : '';
  g.diagnose = async () => { f.d19 = true; await g.say('graham', f.gone004 ? 'There\u2019s nothing on road seven, and there\u2019s no power going to it. It says nothing\u2019s ever drawn power on road seven. Not ever.' : 'It\u2019s sending me a fault report. It\u2019s for the doors, third back, on the platform side. It was logged in 2011, and it\u2019s still open.', { mood: 'cold' }); done('what'); g.fear('graham', 8); };
  g.canTalk = () => 'Nobody he wants to talk to'; g.canTaxi = () => 'Nobody needs moving'; g.canCover = () => 'Every train has a driver. Except that one'; g.canSwap = () => 'Every road’s full';
  g.screensNow = async () => { if (s.altered.some(id => !g.noted(id)) && f.sawz) return false; f.sawz = true; await g.say('callum', 'It\u2019s on the screen, and it\u2019s not on the camera. I don\u2019t know which one I\u2019m meant to believe.'); return true; };
  g.places = () => [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: g => (f.rang19 = true) && g.say('wendy', 'Saltry panel. It is standing at my signal, Control, and I have been out to look at it. There is a gap in the rain, about the length of a train.', P) },
    { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: g => g.say('dez', f.gone004 ? 'Road seven? We never use road seven, boss. We keep the old sleepers on it.' : 'Road seven\u2019s got unit four on it, boss. If something else wants it, it can queue like the rest of us.', P) },
    ...(f.woke ? [{ id: 'gordon', name: 'Neil Garrod, on call', run: async g => { await g.say('gordon', 'Garrod. One, there\u2019s no unit nineteen. Two, if there ever was one, it\u2019d be razor blades by now. And three, goodnight.', { ...P, mood: 'cold' }); } }] : [])];
  g.search = async (u, room) => g.say('you', { kitchen: 'I washed four mugs earlier on. There are five.', stairs: 'The padlock on the roof hatch is on the floor. It isn\u2019t broken. It\u2019s just undone.', equip: 'There\u2019s something taped to the back of the rack. I can feel the edge of it. I can\u2019t see it from here.', corridor: 'The light at the end\u2019s stopped buzzing. I hadn\u2019t noticed until it did.' }[room] || (f.drawer === 'open' ? 'Graham\u2019s drawer is shut now. I left it open.' : 'Graham\u2019s drawer. It\u2019s locked. It wasn\u2019t locked before.'));
}
function seven(g, done) {
  const s = g.s, f = s.flags, io = g.io;
  return { id: 'seven', kind: 'big', prompt: '5Z19 wants road seven at Eastmere. There\u2019s a train on road seven.', options: [
    { id: 'give', s: 'Give it the road, then. I want it off my railway.', u: 'Maybe if we just give it the road?', k: 'Give it the road. Then it\u2019ll stop. Won\u2019t it?', contra: 2, run: async g => {
      f.seven = 'give'; await io.map('line', g, 2); await g.say('z19', 'Road seven.', { ...R, quiet: true }); await io.line('zmoves', null, g); s.line.trains = []; io.sync(g); io.music('none'); await io.wait(1500); await g.say('callum', 'It\u2019s stopped calling. It\u2019s gone really quiet. That\u2019s good, isn\u2019t it? It feels good.'); await io.map('room', g); io.music('calm'); } },
    { id: 'refuse', s: 'No. There\u2019s no such train, and there\u2019s no such road.', u: 'No? I don\u2019t think I can give you that.', facts: [2, 13, 15], run: async g => {
      f.seven = 'refuse'; await g.say('z19', '', { ...R, ms: 2400, quiet: true });
      for (const u of g.team()) { const own = s.said.filter(l => l.who === u.id && l.style === 'speech' && l.text.length > 12 && l.text.length < 90); io.fx('ringat', u.pos); await io.wait(500); await g.say(null, g.pick(own)?.text || 'Hello?', { at: u.pos, style: 'phone', nobody: true, quiet: true }); g.fear(u, 15); }
      await g.say('callum', 'That was me. That was my voice, on the phone, saying that.', { mood: 'scared' }); } },
    { id: 'hold', s: 'Hold it at Saltry Junction until I know what it is.', u: 'Can we just hold it there?', k: 'Hold it. Leave it there. Please.', facts: [2, 16, 19], run: async g => {
      f.seven = 'hold'; await g.say('wendy', 'It is held at Saltry Junction. I should mention that it is standing on your route for the morning, Control, so that you know.', P); } }] };
}
async function vanished(g) {
  const s = g.s, io = g.io, f = s.flags; f.gone004 = true; if (s.line.roads[7]) { s.line.roads[7] = null; s.line.taken.push('004'); }
  await io.relief('train', { road: 7, unit: '004' }, g);
  await g.say('dez', 'Road seven? There\u2019s nothing on road seven, boss. There never has been. We keep the old sleepers on it.', P);
  await g.say('callum', 'So that\u2019s twelve roads, and eleven units. That\u2019s right, isn\u2019t it? That\u2019s what it\u2019s always been.');
  await g.you_('No, it isn\u2019t. 368 004 was on that road less than an hour ago.', 'But there was a train on that road, wasn\u2019t there? It was unit four.', 'But he was leaning on it. He was eating a pasty.');
  await g.say('graham', 'There\u2019s no unit four. It goes three, five.');
  await g.decide({ id: 'vanish', kind: 'big', prompt: 'A train has gone, and you\u2019re the only one who remembers it.', options: [
    { id: 'ring', s: 'Ring the on-call manager. I want it on record.', u: 'I should ring the on-call manager.', facts: [17], run: async g => {
      f.vanish = 'ring'; await g.say('gordon', 'Garrod. One, what\u2019s missing? Two, who else saw it? And three, how does anybody lose a train?', { ...P, mood: 'cold' });
      if (g.noted(17)) { await g.you_('It\u2019s unit four, and it was on road seven at 00:55. I wrote it down.', 'It was unit four, on road seven, at 00:55. I\u2019ve got it written down here.', 'It was unit four. It was on road seven. It\u2019s here, in my writing, look. You can\u2019t look.'); f.record = true; await g.say('gordon', 'You wrote it down. Right. Then I\u2019ll write it down as well.', P); g.conf(3); }
      else { await g.you_('368 004. I\u2019m sure of it.', 'It was unit four. I think it was unit four.', 'I don\u2019t know. I don\u2019t know how.'); f.doubted = true; await g.say('gordon', 'You\u2019re sure. All right. I\u2019ll make a note that you rang, and I\u2019ll make a note of the time.', { ...P, mood: 'cold' }); g.conf(-6); } } },
    { id: 'team', s: 'Tell them. All of them. I want everybody looking.', u: 'I think there was a train. I need you all to help me look.', own: true, run: async g => {
      f.vanish = 'team'; f.watch = true; g.fear('callum', 22); for (const u of g.team()) g.trust(u, 6); await g.say('priya', 'Well, I don\u2019t remember it. Do I believe you? Give me a minute. Yes. All right. Yes, I do.'); await g.say('callum', 'So it could take anything? It could take one of us, and we\u2019d all just carry on?', { mood: 'scared' }); } },
    { id: 'nothing', s: 'Say nothing.', run: async g => { f.vanish = 'nothing'; g.conf(-4); g.fearAll(-5); await g.say('callum', 'Are you all right? You look like you\u2019ve lost something.'); } }] });
}
async function denial(g) {
  const s = g.s, io = g.io, f = s.flags, G = s.units.graham;
  await g.say('graham', 'There never was a unit nineteen. There\u2019s a gap in the numbers, that\u2019s all. There\u2019s always been a gap.', { mood: 'cold' });
  if (!s.seen.includes(15)) { f.graham = 'let'; return; }
  await g.decide({ id: 'graham', kind: 'big', prompt: 'You\u2019ve seen it in his handwriting.', options: [
    { id: 'callout', s: 'I\u2019ve read your list, Graham. Tell everybody.', u: 'Graham, I\u2019ve seen the list. It\u2019s in your writing.', facts: [15], run: async g => {
      f.graham = 'callout'; f.refuse = 2; await g.say('graham', 'All right. Unit [[nineteen]]. We [[scrapped]] it in [[2011]], with a fault still open on it. You\u2019re not allowed to do that. I did it anyway, and that\u2019s my signature.', { facts: [15], mood: 'cold' });
      await g.say('priya', 'So who was on that night?'); await g.say('graham', 'The controller. He asked me to hold on to it till his relief came, and I didn\u2019t.'); await g.say('callum', 'And did his relief come?'); await g.say('graham', 'No.', { mood: 'cold' });
      g.trust('graham', -26); g.trust('priya', 4); g.trust('callum', 4); } },
    { id: 'alone', s: 'Graham. Kitchen. Bring your tea.', u: 'Graham, could I have a word? In the kitchen?', facts: [15], run: async g => {
      f.graham = 'alone'; await g.walkTo('graham', 'kitchen'); await g.walkTo('you', [13, 10]); await g.pass(s.t + 9);
      await g.say('graham', 'We scrapped it on a night like this. The controller rang down and said, \u201cHang on to it till my relief gets here. There\u2019s a handover to do.\u201d And I didn\u2019t hang on to it.');
      await g.say('graham', 'And nobody came for him, and nobody wrote it down. [[Keith]], his name was. [[Keith]].', { facts: [21] });
      await g.say('graham', 'I\u2019ve never said that to anybody.'); await g.say('you', { s: 'Well, you have now.', u: 'Thank you for telling me.', k: 'I won\u2019t tell anybody.' }); g.trust('graham', 16); g.conf(4); await g.walkTo('you', 'duty'); await g.walkTo('graham', 'fleet'); s.units.you.face = G.face = [0, -1]; for (const u of Object.values(s.units)) u.ready = Math.max(u.ready, s.t); } },
    { id: 'let', s: 'Let it go.', run: async g => { f.graham = 'let'; g.trust('graham', 9); await g.say('graham', 'Good. Well. That\u2019s that, then.', { auto: 'quip' }); } }] });
}
