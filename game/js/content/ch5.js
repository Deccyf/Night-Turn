// CHAPTER 5. 04:00 ERASED
import { trainBoss } from './boss.js';
import { falseDirector } from './trust.js';
import { nightRepeats, itLearns, believedLater, settleCopy } from './mind.js';
import { at, clock } from '../core/game.js';
import * as N from '../core/notes.js';
import { PEOPLE, TEAM } from './people.js';
import { ROOM } from '../core/abilities.js';
import { nextTurn } from './endings.js';
const P = { style: 'phone' };

export async function chapter5(g) {
  const s = g.s, io = g.io, f = s.flags, T = id => s.todo.find(t => t.id === id), done = id => { const t = T(id); if (t) t.done = true; io.sync(g); }, on = id => s.units[id].active;
  s.chapter = 5; s.t = Math.max(at('04:00'), s.t); s.power = 'half'; s.lights = {}; s.emOut = {}; s.iso = {}; s.flick = {}; s.torch = null; s.torchOut = 0; s.phones = true; s.timers = []; s.visitors = []; s.phantoms = []; s.todo = []; g.clearHooks(); f.again = false; f.tom = false; f.roof = true; f.speech = 0; f.story = 0;
  for (const u of Object.values(s.units)) { u.ready = 0; u.fear = Math.min(u.fear, 36); u.lured = null; u.fading = 0; u.wrong = null; if (u.active && u.id !== 'you') g.place(u.id, PEOPLE[u.id].spot, [0, -1]); }
  g.place('you', 'duty'); s.units.you.face = [0, -1]; s.line.trains = [{ id: '5Z19', unit: '019', at: 2, to: 2, state: 'held' }]; s.line.hold = at('04:44'); s.relief.hits = Math.min(s.relief.hits, 1); s.relief.on = false; f.nameless = true; g.drift(1);
  io.sync(g); await io.card({ time: '04:00', title: 'Erased', n: 5 }, g); await g.goal('Prove that you\u2019re here'); io.music('night');

  // ---- 04:00 nobody is on ----
  io.fx('rota'); await io.wait(1500);
  if (on('callum')) await g.say('callum', 'So, it\u2019s four o\u2019clock, and I\u2019m copying the rota into the log. There\u2019s fleet, there\u2019s crew, and there\u2019s me. And then there\u2019s the duty controller, and there\u2019s nobody\u2019s name on it. Sorry. This is really bad. Who are you?');
  else await g.say(g.team()[0]?.id || 'you', g.team()[0] ? 'Who\u2019s down as duty controller tonight? There\u2019s a line for them, but there\u2019s no name on it.' : 'I\u2019m looking at the rota. There\u2019s a line for the controller, but there\u2019s nobody\u2019s name on it.');
  if (on('priya')) await g.say('priya', s.units.priya.trust >= 56 ? 'I know you. I do know you. Why can\u2019t I say it?' : 'Who\u2019s that at the big desk? Has somebody signed them in?', { mood: 'scared' });
  if (on('graham')) await g.say('graham', s.units.graham.trust >= 56 ? 'I\u2019ve sat next to you since ten o\u2019clock, and I couldn\u2019t tell you your name.' : 'We\u2019ve never had a controller on nights. It runs itself.');
  if (g.noted(29)) { await g.say('you', 'But it\u2019s in my notebook, and it\u2019s in my writing. [[{full}]], signed on at [[21:52]].', { facts: [29] }); g.conf(5); await g.one({ callum: 'Can I see? Oh, yeah. It does say that. I\u2019ve just read it, and it\u2019s gone again.', graham: 'Let\u2019s have a look. I\u2019ve read that twice, and I can\u2019t keep hold of it.', priya: 'Show me. I\u2019m reading it. I\u2019m reading it out loud. Why\u2019s nothing coming out?' }, { mood: 'scared' }); }
  else { await g.say('you', { s: 'I wrote it on that line myself. I signed on.', u: 'I signed on. I wrote it on that line. Didn\u2019t I?', k: 'I signed on. I\u2019m sure I signed on. What did I write?' }, { facts: [29], mood: 'scared' }); g.conf(-7); }

  // ---- the on-call manager ----
  await g.pass(at('04:04')); io.fx('ring', 'desk');
  await g.say('gordon', 'Garrod. I\u2019ve got the rota in front of me, and there\u2019s no duty controller on it. So, one. Who am I talking to?', { ...P, mood: 'cold' });
  await g.decide({ id: 'pass', prompt: 'Your pass has your photo on it. The name underneath is K. TARROW. The rota has a line with nothing on it.', options: [
    { id: 'pass', s: 'Read him the pass.', run: async g => { g.heard([25]); await g.say('gordon', '[[Tarrow]]? That\u2019s not funny. He\u2019s not been on that [[rota]] since [[2011]].', { ...P, facts: [25], mood: 'cold' }); g.conf(-5); } },
    { id: 'rota', s: 'Tell him about the line.', run: async g => { await g.say('gordon', 'I can see there\u2019s a line. What I want to know is who\u2019s sitting behind it.', P); g.conf(-1); } },
    { id: 'book', s: 'Read him my own handwriting.', if: g => g.noted(29), facts: [29], run: async g => { await g.say('gordon', 'So you signed on at 21:52, and that\u2019s your writing, is it? That\u2019s something. It\u2019s not much, but it\u2019s something.', P); f.readbook = true; } }] });
  await g.decide({ id: 'oncall', kind: 'big', prompt: 'He wants to know why he shouldn\u2019t shut the railway and send everyone home.', options: [
    { id: 'notes', s: 'I\u2019ll read you my night. Check any of it.', u: 'I\u2019ve got notes. Could you check them?', facts: [8, 9, 10, 11, 12], run: async g => {
      const have = [8, 9, 10, 11, 12, 14].filter(id => g.noted(id)), need = (f.log === 'both' ? 4 : 3) - (f.logz === 'log' || f.record ? 1 : 0) - (f.readbook ? 1 : 0) + (f.doubted ? 1 : 0);
      if (have.length) await g.say('you', have.slice(0, 3).map(id => g.F(id).text).join('. ') + '.'); else await g.say('you', 'There was a train, somewhere cold, and there were people on it.');
      if (f.log === 'both') await g.say('gordon', 'Your log\u2019s got two different units down for the same failure, and there\u2019s a red box round it.', { ...P, mood: 'cold' });
      if (have.length >= need) { f.oncall = 'ok'; await g.say('gordon', 'I\u2019ve been checking those while you were talking, and they stand up. I don\u2019t know who you are, but you were there. Carry on.', P); g.conf(7); }
      else { f.oncall = 'no'; await g.say('gordon', 'None of that\u2019s in my log. So I\u2019m going to hang up, and I\u2019m going to sit here, and I\u2019m going to have a think about you.', { ...P, mood: 'cold' }); g.setback(9, 'oncall'); } } },
    { id: 'rank', s: 'I\u2019m the duty controller. Get off my line, I\u2019ve a railway to run.', needs: 'bold', run: async g => { f.oncall = 'rank'; await g.say('gordon', 'Fine. Then I\u2019m sending somebody up there.', P); g.conf(3); } },
    { id: 'colleague', s: 'Don\u2019t ask me. Ask them.', u: 'Could you ask one of them?', if: g => g.team().length > 0, run: async g => {
      const u = [...g.team()].sort((a, b) => b.trust - a.trust)[0], ok = u.trust >= 52;
      await g.say(u.id, ok ? { graham: 'Yes, we\u2019ve got a duty controller. They\u2019re sat right here. Been here all night.', priya: 'Of course there\u2019s a duty controller. I\u2019m looking at them. I can\u2019t think of the name. Does that matter? I don\u2019t think that matters.', callum: 'Hello, sorry, yes, they\u2019re here. They\u2019re the only one of us who\u2019s been writing anything down.' }[u.id] : { graham: 'Couldn\u2019t say.', priya: 'A duty controller? I don\u2019t think we\u2019ve got one. Have we got one?', callum: 'Sorry, but I don\u2019t think we\u2019ve got one.' }[u.id]);
      if (ok) { f.oncall = 'vouch'; f.marked = u.id; await g.say('gordon', 'And who are you? Right. I\u2019ll put you down as saying so.', P); g.conf(3); } else { f.oncall = 'no'; g.setback(8, 'oncall'); } } }] });
  if (f.oncall === 'ok') await g.one({ callum: 'That was really good. I\u2019d have cried.', priya: 'I\u2019d have hung up on him.', graham: 'I\u2019d have hung up on him.' }, '~');
  else if (f.oncall === 'rank') await g.one({ callum: 'Who\u2019s he sending?', priya: 'Sending who? Who\u2019s he got to send?', graham: 'He\u2019s got nobody to send.' }, { mood: 'unsure' });
  else if (f.oncall === 'no') await g.one({ priya: 'What does he mean, have a think? What sort of a think?', callum: 'Is he allowed to do that?', graham: 'He\u2019ll not do anything. He never does anything.' }, '~');

  // ---- everything at once ----
  await g.goal('Get the railway ready for the morning'); s.todo = [{ id: 'points', text: 'Ring Wendy at 04:30 to release the points' }, { id: 'six', text: 'Ring Dez to get 016 ready' }, { id: 'drv', text: 'Find a driver for the first train' }];
  hooks(g, done); events(g, done); g.armZ();
  s.relief.on = true; s.relief.room = f.oncall === 'rank' ? 'corridor' : f.seven === 'give' ? 'stairs' : 'roof'; s.relief.next = s.t + 5; io.caption(f.oncall === 'rank' ? 'somebody is already on their way up' : 'the hatch, opening', 'dark'); io.sync(g);
  await g.phase({ until: at('04:46'), done: () => s.t >= at('04:41') && f.points && f.names && ['roof', 'stairs'].includes(s.relief.room) && !g.team().some(u => u.fading) }); s.timers = []; settleCopy(g); s.lock = null; // all done, and it's nowhere near: on to daylight
  if (!s.over && g.team().some(u => u.fading)) { s.relief.held = 1e8; await g.phase({ last: true, done: g => !g.team().some(u => u.fading) }); }
  if (s.over) return nextTurn(g);
  // ---- the train nobody's driving ----
  if (!f.ready && s.t >= at('04:12')) f.sixLate = true; await trainBoss(g); if (s.over) return nextTurn(g);

  // ---- 05:00 ----
  s.relief.on = false; s.phantoms = []; s.power = 'main'; s.emOut = {}; s.lights = {}; s.dawn = 0.12; await g.pass(Math.max(s.t, at('05:02'))); io.sync(g); io.fx('mainsback'); io.music('hum');
  await missing(g); // somebody may have noticed an empty chair by now
  if (on('priya') && s.choices.home === 'five') {
    await g.say('priya', g.noted(26) ? 'It\u2019s five o\u2019clock. You said I could go at five. Did you mean it?' : 'It\u2019s five o\u2019clock. Did you say something about me going at five? Did you?');
    await g.decide({ id: 'promise', prompt: 'You promised Priya five o\u2019clock.', options: [
      { id: 'go', s: 'I said five o\u2019clock, and I meant it. Go home.', u: 'I did say five. Go on. Go home.', facts: [26], own: true, run: async g => { await g.walkTo('priya', 'landing'); await g.say('priya', 'Twelve, thirteen, fourteen. Night, you, whoever you are.'); s.units.priya.active = false; f.priyaHome = true; io.sync(g); } },
      { id: 'stay', s: 'One more hour. I need you.', u: 'Could you stay one more hour?', contra: 26, run: async g => { g.trust('priya', -20); await g.say('priya', 'And I believed you as well. I really did.', { mood: 'cold' }); } }] });
  }
  const u = g.team()[0]; await g.say(u?.id || 'you', u ? { graham: 'It\u2019s getting light.', priya: 'That\u2019s daylight. That\u2019s actual daylight.', callum: 'Sorry, is that the sun? Is that allowed?' }[u.id] : 'It\u2019s getting light.');
}

function hooks(g, done) {
  const s = g.s, io = g.io, f = s.flags;
  g.speech = [{ s: 'You don\u2019t need my name. Just do the next thing, and then do the thing after that.', u: 'You don\u2019t have to know who I am. Just do the next thing.', k: 'I am here. Can you all see me? I\u2019m here.' }, { s: 'There\u2019s less than two hours to go, and then somebody else can have it.', u: 'There\u2019s less than two hours left. We can do less than two hours.', k: 'It\u2019s nearly over. Something\u2019s nearly over.' }, { s: 'It can have my name. It can\u2019t have the railway. Who\u2019s on the phones?', u: 'We\u2019re all still doing our jobs. That\u2019s what matters. I think that\u2019s what matters.', k: 'Somebody say my name. Please. Does anybody know it?' }];
  g.canDiagnose = () => ''; g.diagnose = async () => { const dark = ['control', 'corridor', 'kitchen', 'stairs', 'equip'].filter(r => !g.lit(r)); await g.say('graham', dark.length ? `There’s no light in ${dark.map(r => ROOM[r]).join(', or ')}. It\u2019s not the breakers, though. Something\u2019s switching them off.` : f.ready ? g.vary('d16', ['Unit sixteen\u2019s awake. No faults. First time this year.', 'Unit sixteen\u2019s still all right. I don\u2019t want to keep asking it. It\u2019ll think of something.']) : g.vary('d16no', ['Unit sixteen\u2019s still asleep. Somebody needs to ring the depot.', 'It\u2019s no good me staring at it. Unit sixteen won\u2019t wake up till somebody rings Dez.'])); };
  g.canTalk = () => 'Nobody needs talking through anything'; g.canTaxi = () => 'There\u2019s nobody left to send';
  g.breaker = async (u, mins) => {
    const dark = ['control', 'corridor', 'kitchen', 'stairs', 'equip'].filter(r => !g.lit(r)), r = dark.length > 1 ? await io.pickRoom(dark, 'Which room first?', g) : dark[0]; if (!r) return false;
    g.after(mins, 'Breaker', async g => { s.emOut[r] = false; s.lights[r] = true; s.flick[r] = 0; await io.relief('lightson', r, g); g.fearAll(-8); }, { who: u.id });
  };
  g.canCover = () => f.driver ? 'There\u2019s a driver for the morning' : s.timers.some(t => t.label === 'Find cover') ? 'She\u2019s already on it' : '';
  g.findCover = async () => { await g.say('priya', 'Right. The first train\u2019s the 05:48, and it\u2019s got nobody to drive it. Let\u2019s see who still picks up when I ring.'); g.after(9, 'Find cover', g => driver(g, done), { who: 'priya' }); };
  g.places = () => [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: g => points(g, done) },
    { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: g => depot(g, done) }];
  g.search = async (u, room) => {
    if (room === 'roof') return roof(g);
    if (room === 'equip') { if (s.seen.includes(25) && f.rota) return g.say('you', 'It\u2019s the old rota, still taped up. There\u2019s the three typed names, and then the pencil one.'); f.rota = true; await g.say('you', 'It\u2019s a rota, taped to the back of the rack. It\u2019s from 2011. There\u2019s three names, typed, and a fourth one in pencil, nearly gone. It says [[Tarrow]].', { facts: [25] }); g.conf(3); return; }
    if (room === 'stairs') return g.say('you', 'The ladder goes up to the hatch. The hatch is open. I can hear the rain through it.');
    if (room === 'kitchen') return g.say('you', { s: 'Five mugs. I know whose four of them are.', u: 'Five mugs. There ought to be four.', k: 'I can\u2019t tell which one\u2019s mine.' });
    if (room === 'corridor') return g.say('you', 'There are pegs along here. One coat on each. One coat too many.');
    return g.say('you', 'The rota. I could write on that line. The pen won\u2019t write on it.');
  };
  f.arrive = true; g.onArrive = async (u, room) => { if (room === 'roof' && !f.sheet) await roof(g); };
  g.falseCall = () => falseCall(g);
}
async function roof(g) {
  const s = g.s, io = g.io, f = s.flags;
  if (s.relief.room === 'roof' && s.relief.on) { io.fx('scare'); await io.wait(600); g.setback(8); s.relief.room = 'stairs'; s.relief.next = s.t + 7; io.caption('there was somebody in the chair', 'dark'); io.sync(g); await io.wait(1200); }
  if (f.sheet) return g.say('you', 'You can see the whole railway from this chair. He could have watched for anybody coming.');
  f.sheet = true; await g.say('you', 'A folding chair, facing the railway. A clipboard on a chain.');
  await g.say('you', 'It\u2019s a [[handover sheet]], and every box on it\u2019s filled in. It\u2019s dated [[14 March 2011]]. Then it says \u201cRelieved by\u201d, and there\u2019s nothing after that.', { facts: [34] }); g.conf(4);
}
async function driver(g) {
  const s = g.s, f = s.flags; if (f.driver) return; f.driver = f.tomBed ? 'Tom Vane' : f.last === 'hold' ? 'Owen Blythe' : 'Ruth Amey';
  await g.say('priya', f.tomBed ? `[[Tom Vane]]\u2019s driving the [[first train]]. He was asleep forty yards from it. I woke him up, and he said thank you.` : f.last === 'hold' ? `I\u2019ve got [[${f.driver}]] for the [[first train]]. He\u2019s never late. He\u2019s never early, either. He just sort of arrives.` : `I\u2019ve got [[${f.driver}]] for the [[first train]]. She asked what time it was. I told her, and there was a bit of a silence, and then she said all right.`, { facts: [36] }); const t = s.todo.find(t => t.id === 'drv'); if (t) t.done = true; g.trust('priya', 4); g.conf(2); g.io.sync(g);
}
async function points(g, done, late) {
  const s = g.s, f = s.flags;
  if (f.points) return g.say('wendy', 'Saltry panel. The points are released, and they are staying released.', P);
  if (s.t < at('04:28')) return g.say('wendy', g.isAltered(11) ? 'Saltry panel. It is not half past five. Ring me when it is.' : 'Saltry panel. It is not half past four, whoever you are. Ring me when it is.', P);
  await g.say('wendy', late ? 'Saltry panel. Nobody has rung me about these points. I have a book with a space in it where Control\u2019s name should be.' : 'Saltry panel. Who is this, please? I have a space here where your name should be.', P);
  await g.you_('It\u2019s Control. You told me how to tell.', 'It\u2019s Control. I can\u2019t give you a name.', 'It\u2019s me. It\u2019s only me.');
  await g.say('wendy', 'Then you will do what I told you to do at the start of the night, and repeat this back. Saltry Junction points, released at half past four, depot road clear to the main line.', P);
  const r = await g.decide({ id: 'back', prompt: 'It\u2019s your turn to repeat a message back.', options: [
    { id: 'a', s: 'Saltry Junction points, released 04:30, main line clear to the depot.' }, { id: 'ok', s: 'Saltry Junction points, released 04:30, depot road clear to the main line.' }, { id: 'b', s: 'Saltry Junction points, secured 04:30, depot road clear to the main line.' }] });
  if (r === 'ok') { f.points = true; done('points'); await g.say('wendy', 'That is correct. [[Wendy Strake]] has [[released]] the [[points]] at [[04:30]]. I do not need your name, Control. I know what a person sounds like.', { ...P, facts: [31] }); g.conf(5); }
  else { await g.say('wendy', 'That is not what I said. I do not know who you are. The points stay as they are.', { ...P, mood: 'cold' }); g.setback(6); f.pointsNo = (f.pointsNo || 0) + 1; }
}
async function depot(g, done) {
  const s = g.s, f = s.flags;
  if (f.ready) return g.say('dez', 'Lights on, heaters on. Your first train\u2019s ready, whoever you are. It\u2019s the nicest thing I\u2019ve looked at all night.', P);
  if (s.timers.some(t => t.label === '016 ready')) return g.say('dez', 'Give us a minute, boss. It\u2019s like trying to get a teenager up.', P);
  await g.say('dez', 'Who\u2019s that? It doesn\u2019t matter, you sound like the boss. I\u2019ll go and get unit sixteen warmed up.', P);
  const wrong = g.isAltered(27);
  g.after(wrong ? 17 : 10, '016 ready', async g => { if (wrong) await g.say('dez', 'Unit sixteen wasn\u2019t on road five, boss, and I walked all the way down there to look. There\u2019s something on road five, mind you. It hasn\u2019t got a number.', P); f.ready = true; done('six'); await g.say('dez', 'Unit sixteen\u2019s awake, boss. I\u2019ll release it just after five.', P); g.conf(2); }, { who: 'you' });
}
async function falseCall(g) {
  const s = g.s, io = g.io, f = s.flags, old = [...s.said].reverse().find(l => l.who === 'dez' && l.style === 'phone' && /boss/.test(l.text) && l.text.length < 120)?.text || 'All in and tucked up, boss.';
  io.fx('ring', 'desk'); g.stats.falseCalls = (g.stats.falseCalls || 0) + 1;
  if (s.t < s.listen && s.units.callum.active) await g.say('callum', g.vary('nobreath', ['Don\u2019t answer that one. There\u2019s nobody breathing on it.', 'Not that one. I can\u2019t hear a person on it.', 'Leave it. Please leave it. It\u2019s just somebody\u2019s voice, with nobody in it.']), { mood: 'scared' });
  const a = await g.decide({ id: 'pickup5', prompt: 'The desk phone is ringing.', options: [{ id: 'up', s: 'Pick it up' }, { id: 'leave', s: 'Let it ring', run: g => { g.fearAll(7); } }] }); if (a === 'leave') return;
  await g.say('dez', old, { ...P, quiet: true, wrong: true });
  await g.decide({ id: 'false5', prompt: '\u2026', options: [
    { id: 'trust', s: 'Thanks, Dez. Carry on.', run: async g => { io.fx('click'); const n = g.reliefPath()[0]; if (n && n !== 'desk') { s.relief.room = n; await io.relief('move', n, g); } } },
    { id: 'repeat', s: 'Repeat that back to me.', u: 'Could you repeat that back?', k: 'Can you say it back? Please?', facts: [19, 18], run: async g => { await g.say('dez', '', { ...P, ms: 3000, wrong: true, quiet: true }); await number(g); s.relief.next += 5; g.conf(4); } },
    { id: 'who', s: 'Dez is on his own down there. So who are you?', facts: [18], needs: 'bold', run: async g => { await g.say('dez', '', { ...P, ms: 2200, wrong: true, quiet: true }); await number(g); const r = s.relief; r.room = { corridor: 'stairs', control: 'corridor', kitchen: 'corridor', stairs: 'roof' }[r.room] || r.room; r.next += 4; await io.relief('back', r.room, g); g.conf(5); } }] });
}
async function number(g) {
  const s = g.s, u = g.team()[0]; if (s.seen.includes(33)) return;
  await g.say('you', 'The display says [[extension 41]].', { facts: [33] }); if (u) await g.say(u.id, { graham: 'Extension forty-one\u2019s the roof. There hasn\u2019t been a phone up there for years.', priya: 'Forty-one? Where\u2019s extension forty-one? Isn\u2019t that the roof?', callum: 'Sorry, but I\u2019ve got forty-one on my list as the roof. Who\u2019d put a phone on a roof?' }[u.id]);
}

function events(g, done) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active, any = () => g.team().find(u => !g.frozen(u) && !u.fading) || g.team()[0];
  // four ways the night turns on you. Two of them tonight, and the other two another time
  g.some(1, [['04:07', g => believedLater(g)], ['04:08', g => falseDirector(g)]]); g.some(1, [['04:21', g => nightRepeats(g)], ['04:22', g => itLearns(g)]]);
  g.when('04:10', '', async g => {
    const u = any(), t = { graham: '[[Joan Pellow]]\u2019ll be here at six. She always [[rings from the gate]] first, because the door code\u2019s never worked for her.', priya: 'It\u2019s Joan at six. Have you met [[Joan Pellow]]? She always [[rings from the gate]] first, because the code doesn\u2019t work for her. It works for everybody else.', callum: 'It\u2019s Joan at six, [[Joan Pellow]]. She always [[rings from the gate]] first, because she says the door code doesn\u2019t like her. She said that. I didn\u2019t say that.' };
    if (u) await g.say(u.id, t[u.id], { facts: [32] }); else await g.say('you', 'There\u2019s a note by the phone. \u201c[[Joan Pellow]] always [[rings from the gate]] first.\u201d', { facts: [32] });
  });
  g.when('04:15', '', async g => {
    if (f.marked && on(f.marked) && !s.units[f.marked].fading) return g.fade(f.marked);
    if (g.D.rub && g.team().every(u => u.fading || g.protectedPerson(u.id))) return g.rub(); if (g.tier() >= 3 && !g.D.rub) return; const u = g.team().filter(u => !u.fading && !g.protectedPerson(u.id)).sort((a, b) => a.trust - b.trust)[0]; if (u && g.team().length > 1) await g.fade(u.id);
  });
  g.when('04:19', '', async g => { if (g.forge('Joan Pellow won\u2019t ring first. She comes straight up.', at('21:44') - 1440)) { g.beats = (g.beats || 0) + 1; io.fx('forged'); io.caption('a pen, writing. It isn\u2019t yours', 'dark'); await io.wait(1600); } });
  g.when('04:23', '', async g => {
    if (f.graham !== 'let' || !on('graham')) return;
    await g.say(null, `This is a staff announcement. ${s.said.find(l => l.who === 'graham' && /^There never was a unit nineteen/.test(l.text))?.text || 'No such train.'} Thank you.`, { style: 'tannoy', quiet: true, nobody: true, wrong: true });
    await g.say('graham', 'His name was [[Keith]]. He asked me to hold on to that train till his relief came, and I didn\u2019t. [[Keith]].', { facts: [21], mood: 'scared' }); g.fear('graham', 42); for (const u of g.team()) if (u.id !== 'graham') g.trust(u, -3);
  });
  g.when('04:26', '', async g => { if (!f.priyaLie || !on('priya')) return; await g.say('priya', 'I\u2019ve just rung home. The road isn\u2019t flooded. It hasn\u2019t been flooded all night. Why would you tell me that?', { mood: 'cold' }); s.units.priya.trust = Math.min(s.units.priya.trust, 16); g.conf(-4);
    await g.decide({ id: 'flooded', prompt: 'Priya\u2019s got her phone in her hand. She isn\u2019t shouting.', options: [
      { id: 'own', s: 'Because I needed you here, and I didn\u2019t know how to say it.', u: 'I needed you here. I\u2019m sorry. I should\u2019ve just said.', run: async g => { g.trust('priya', 9); await g.say('priya', 'Then you say that. You just say that. I\u2019d have stayed.', { mood: 'cold' }); } },
      { id: 'again', s: 'It was flooded when I checked.', u: 'I thought that it was flooded. I\u2019m sure somebody said.', lie: true, run: async g => { g.trust('priya', -6); g.conf(-2); await g.say('priya', 'Was it? Right. So that\u2019s two.', { mood: 'cold' }); } }] }); });
  g.when('04:30', '', g => { io.caption('half past four', 'soft'); }, { sharp: true });
  g.when('04:32', '', async g => {
    if (!s.relief.on || !['corridor', 'control', 'kitchen'].includes(s.relief.room) || !s.book.some(n => n.ink && !n.struck && !n.forged)) return;
    await g.decide({ id: 'strike', prompt: `It\u2019s in ${ROOM[s.relief.room]}. It stops when it hears your pen.`, options: [
      { id: 'yes', s: 'Strike a line out of the notebook.', run: async g => { const i = await io.pickNote(g); if (i != null) g.strike(i); } }, { id: 'no', s: 'Keep every word.', run: g => { g.conf(1); } }] });
  }, { spare: true });
  // It comes for your own line last. You can write it again, if you've seen it go and you've room.
  g.when('04:31', '', async g => { if (!g.D.rub || !g.noted(29)) return; for (const n of g.linesFor(29)) { n.struck = true; n.rubbed = true; } g.beats = (g.beats || 0) + 1; await io.relief('rub', 'you', g); io.sync(g); });
  g.when('04:37', '', g => names(g));
  g.when('04:41', '', g => { if (!f.points) { io.fx('ring', 'desk'); return points(g, done, true); } });
  g.when('04:34', '', async g => { if (!f.driver && on('priya') && !g.frozen(s.units.priya) && s.units.priya.trust >= 20 && !s.timers.some(t => t.label === 'Find cover')) { await g.say('priya', 'Has anybody thought about who\u2019s driving the first train? No? Shall I do it, then?'); await driver(g); g.conf(-2); } }, { spare: true });
}

// Two names are going. There's time to write one.
async function names(g) {
  const s = g.s, io = g.io, f = s.flags, u = [...g.team()].filter(u => !u.fading).sort((a, b) => a.trust - b.trust)[0] || g.team()[0];
  io.music('none'); await io.wait(700); f.youFade = true; if (u) { u.fading = 2; u.fadeOn = false; } io.fx('youfade'); io.sync(g); await io.wait(2300);
  const X = u && PEOPLE[u.id];
  const own = async g => { for (let i = 0; i < 2; i++) { const t = await io.write('self', 'Write yourself back onto the rota. Your full name, and when you signed on.', g); if (t && N.matches(g.factKeys(29), t)) { g.heard([29]); if (g.left() && !g.noted(29)) s.book.push({ text: t, t: s.t, ink: true }); return true; } await io.relief('notsaved', 'you', g); } return false; };
  const theirs = async g => { for (let i = 0; i < 2 && u.fading; i++) await g.rota(u.id); return !u.fading; };
  if (!u) { if (g.noted(29) || await own(g)) { f.nameless = false; f.names = 'mine'; g.conf(6); } f.youFade = false; io.sync(g); return; }
  await g.say(u.id, { graham: 'I can see the desk through my hand.', priya: 'Am I still here? Are you? Only, I think one of us isn\u2019t.', callum: 'Sorry, but I think I\u2019m going. I think you are as well.' }[u.id], { mood: 'scared' });
  await g.decide({ id: 'names', kind: 'big', prompt: `Two names are fading: yours, and ${X.first}\u2019s. There\u2019s time to write one.`, options: [
    { id: 'mine', s: 'Write my own.', run: async g => { f.names = 'mine'; if (await own(g)) { f.nameless = false; f.youFade = false; io.sync(g); g.conf(4); } else g.conf(-9); await g.lose(u); } },
    { id: 'theirs', s: `Write ${X.first}\u2019s.`, run: async g => { f.names = 'theirs'; if (await theirs(g)) { f.offRota = true; f.savedBy = u.id; g.trust(u, 12); await g.say(u.id, { graham: 'You wrote mine. Should\u2019ve written your own.', priya: 'You wrote me down? Why me? What about you?', callum: 'You could\u2019ve written your own name. Why didn\u2019t you write yours?' }[u.id]); } else { g.conf(-6); await g.lose(u); } } },
    { id: 'both', s: `Mine\u2019s already written down. Write ${X.first}\u2019s.`, if: g => g.noted(29), facts: [29], run: async g => { f.names = 'both'; f.nameless = false; io.sync(g); if (!await theirs(g)) await g.lose(u); else { g.conf(4); await g.say(u.id, { graham: 'That\u2019s me back, is it? Ta. I could see the floor through my shoes.', priya: 'I\u2019m here. I\u2019m here. And you\u2019d already written yours down. Of course you had.', callum: 'Oh, that\u2019s better. I could see the keyboard through my fingers. Did you know that you can type like that?' }[u.id]); } } }] });
  f.youFade = false; io.sync(g); io.music('night');
}
async function missing(g) {
  const s = g.s, io = g.io, f = s.flags, lost = f.lost?.[f.lost.length - 1], u = g.team().find(u => !g.frozen(u)); if (!lost || !u) return;
  const X = PEOPLE[lost], what = { graham: 'did [[fleet]]', priya: 'did [[crew]]', callum: 'did the [[announcements]]' }[lost];
  await g.decide({ id: 'missing', prompt: 'There\u2019s an empty chair. Nobody else has looked at it.', options: [
    { id: 'tell', s: `Somebody used to sit there. ${X.first}.`, u: `Do you remember anyone called ${X.first}?`, run: async g => {
      if (u.trust >= 50) { await g.say(u.id, { graham: `No. But there\u2019s a pen on my desk that isn\u2019t mine, and I\u2019ve kept hold of it. Don\u2019t know why.`, priya: `${X.first}? No. Why am I sad? Is that why I\u2019m sad?`, callum: `Sorry. I don\u2019t. But I\u2019ve been leaving gaps for somebody to talk in.` }[u.id]); f.half = true; g.conf(5); }
      else { await g.say(u.id, { graham: 'There\u2019s nobody sat there. There never was.', priya: 'Who do you mean? Are you all right?', callum: 'Sorry, but there\u2019s nobody there. Are you all right?' }[u.id], { mood: 'cold' }); g.trust(u, -7); g.conf(-2); }
      await g.you_(`[[${X.full}]]. ${X.first} ${what}. [[Gone]] since ${clock(f.lostAt?.[lost] ?? s.t)}.`, `[[${X.full}]] ${what}. And now they\u2019re [[gone]].`, `[[${X.full}]]. They were here. They\u2019re [[gone]].`, { facts: [30] }); } },
    { id: 'quiet', s: 'Don\u2019t say anything.', run: async g => { await g.say('you', `[[${X.full}]] ${what}. I\u2019m the only one who knows that.`, { facts: [30] }); } }] });
  if (g.roomOf(g.you) !== 'control') return;
  await g.decide({ id: 'chair', prompt: 'Their desk lamp is still on. Their screens haven\u2019t noticed.', options: [
    { id: 'sit', s: 'Sit there.', run: async g => { await g.walkTo('you', X.spot); s.units.you.face = [0, -1]; const c = s.altered.filter(id => !g.noted(id))[0]; await g.say('you', c ? `Their screen still has the old version. ${g.F(c).text}.` : 'Everything on this screen matches my notebook. All of it.', { facts: c ? [c] : [], quiet: true }); s.relief.next = Math.max(s.t + 1, s.relief.next - 4); g.conf(2); } },
    { id: 'no', s: 'Leave it as it is.', run: g => { g.fearAll(-4); } }] });
}
