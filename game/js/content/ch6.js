// CHAPTER 6. 05:12 FIRST TRAIN
import { at, clock } from '../core/game.js';
import { nip } from './chat.js';
import * as N from '../core/notes.js';
import { PEOPLE, TEAM } from './people.js';
import { nextTurn, endings } from './endings.js';
const P = { style: 'phone' };

export async function chapter6(g) {
  const s = g.s, io = g.io, f = s.flags, on = id => s.units[id].active, some = () => g.team()[0];
  s.chapter = 6; s.t = Math.max(at('05:12'), s.t); s.power = 'main'; s.lights = {}; s.emOut = {}; s.iso = {}; s.timers = []; s.visitors = []; s.phantoms = []; s.todo = []; s.phones = true; s.torch = null; g.clearHooks(); f.roof = true; s.dawn = 0.25;
  for (const u of Object.values(s.units)) { u.ready = 0; u.fear = Math.min(u.fear, 22); u.lured = null; if (u.active && u.id !== 'you') g.place(u.id, PEOPLE[u.id].spot, [0, -1]); }
  g.place('you', 'duty'); s.units.you.face = [0, -1]; s.relief.on = false; g.drift(1); s.line.trains = f.z19 || f.seven === 'give' && !g.noted(17) ? [] : [{ id: '5Z19', unit: '019', at: 2, to: 2, state: 'held' }];
  io.sync(g); await io.card({ time: '05:12', title: 'First train', n: 6 }, g); await g.goal('Get the first train away'); io.music('hum');

  // what's true about the first train depends on the whole night
  const real = () => !!(f.ready && f.points && f.driver && !g.isAltered(27) && !g.isAltered(31));
  await io.map('line', g, 2);
  if (f.ready) await g.say('dez', 'Unit [[sixteen]]\u2019s released, boss, at [[05:12]]. The lights are on, the heaters are on, and it smells of nothing at all. It\u2019s all yours.', { ...P, facts: [35] });
  else { await g.say('wendy', 'Saltry panel. I am expecting your first train, Control. I should like it to be on time.', P); }
  await io.map('room', g);
  s.todo = [...(f.points ? [] : [{ id: 'points', text: 'Get the points released' }]), ...(f.ready ? [] : [{ id: 'six', text: 'Get 016 ready' }]), ...(f.driver ? [] : [{ id: 'drv', text: 'Find a driver' }])];
  if (some()?.id === 'graham') await g.say('graham', 'There\u2019s three quarters of an hour to go, and then it\u2019s somebody else\u2019s railway.');
  if (await g.chat(['callum'], [['callum', 'I\u2019ve written a good morning announcement. I\u2019ve been working on it all night.']])) {
    await g.chat(['priya'], [['priya', 'Go on, then. Let\u2019s hear it.', '~']]); await g.say('callum', 'Good morning.', { style: 'tannoy' });
    await g.one({ graham: 'It\u2019s a bit long.', priya: 'Was that it? I loved it.' }, '~');
  } else if (some()?.id === 'priya') await g.say('priya', 'It\u2019s very quiet, isn\u2019t it? Nobody say it\u2019s quiet.');

  // It isn't gone. It has a turn at one minute to six, and it's waiting for it.
  s.relief.on = true; s.relief.room = 'roof'; s.relief.held = 1e8; s.relief.next = at('05:59'); hooks(g);
  if (s.todo.length) await g.phase({ until: at('05:36'), done: () => f.points && f.ready && f.driver });
  s.timers = []; if (s.over) return nextTurn(g);
  if (f.toast && s.t < at('05:30')) { await g.pass(Math.max(s.t, at('05:26'))); if (await g.chat(['graham', 'priya'], [['graham', 'Did anybody ever have that toast?'], ['priya', 'It\u2019s still in the toaster. It\u2019s been in there since half past two.'], ['graham', 'Go on, then.', '~']])) await g.chat(['callum'], [['callum', 'Don\u2019t eat that, Graham.', '~']]); else await g.chat(['graham', 'callum'], [['graham', 'Did anybody ever have that toast?'], ['callum', 'It\u2019s still in the toaster. It\u2019s been in there since half past two.'], ['graham', 'Go on, then.', '~'], ['callum', 'Don\u2019t eat that, Graham.', '~']]); }
  if (s.t < at('05:34')) { await g.pass(Math.max(s.t, at('05:31'))); if (await g.chat(['priya'], [['priya', 'I\u2019ve needed a wee since one o\u2019clock in the morning.']])) { if (await g.chat(['callum', 'priya'], [['callum', 'Why didn\u2019t you go?', '~'], ['priya', 'Down those stairs? On my own? Tonight?', '~']])) await g.chat(['graham', 'priya'], [['graham', 'I\u2019d have stood at the top, and whistled.'], ['priya', 'That\u2019s worse, Graham.', '~']]); await nip(g, 'priya', 3); } }
  await g.pass(Math.max(s.t, at('05:38'))); s.dawn = 0.45; io.sync(g);

  // ---- the first train ----
  io.fx('ringout'); const drv = f.driver || 'K. Tarrow', who = on('callum') ? 'callum' : some()?.id;
  if (who) await g.say(who, who === 'callum' ? `It says unit sixteen\u2019s ready, and it\u2019s got ${drv} down to drive it. Only, I\u2019ve rung Dez to check, and he\u2019s not picking up.` : who === 'priya' ? `The screen says unit sixteen\u2019s ready, and it\u2019s got ${drv} down to drive it. So why isn\u2019t Dez answering?` : `The screen says unit sixteen\u2019s ready, and ${drv}\u2019s down to drive it. Dez isn\u2019t answering, though.`, { facts: f.driver ? [36] : [] });
  else await g.say('you', `The screen says unit sixteen\u2019s ready, with ${drv} down to drive it, and Dez isn\u2019t answering.`, { facts: f.driver ? [36] : [] });
  await g.decide({ id: 'first', kind: 'big', prompt: 'The 05:48 is the first train of the day.', options: [
    { id: 'run', s: 'Run it. On time.', u: 'I think we run it.', k: 'Run it. Just run it.', facts: [35, 36, 27, 31], run: async g => {
      f.first = real() ? 'ok' : '019'; if (f.first === '019') { const M = 'The first train went out with nobody driving it'; if (!f.ready || !f.driver || !f.points) g.because(M, null, !f.points ? 'The points hadn\u2019t been released for it.' : !f.driver ? 'It never had a driver.' : 'Nobody had checked that it was ready.'); else g.because(M, g.isAltered(27) ? 27 : 31); } await io.map('line', g, 2); await g.pass(Math.max(s.t, at('05:49')));
      if (real()) { s.line.roads[3] = null; s.line.trains = [...s.line.trains, { id: '2M02', unit: '016', at: 1, to: 0, state: 'run' }]; io.sync(g); await g.say('wendy', 'Saltry panel. Two Mike Zero Two has passed me with its lights on and somebody waving. I waved back.', P); g.conf(6); await g.one({ priya: 'Somebody waved? Nobody ever waves at us.', graham: 'On time, and all. Somebody write that down.', callum: 'It\u2019s on time. It\u2019s really on time. I\u2019ll have to check how you spell it.' }, '~'); }
      else { s.line.trains = [{ id: '2M02', unit: '019', at: 1, to: 0, state: 'run' }]; io.sync(g); io.fx('zsignal'); await g.say('wendy', 'Saltry panel. Something has passed me with its doors open and nobody in it. I have it down as your first train.', P); g.setback(12, 'first'); g.fearAll(12); await g.one({ callum: 'Nobody in it? But I can see it on the screen. It says it\u2019s got a driver.', priya: 'Nobody in it? Then who did I ring?', graham: 'That\u2019s not sixteen. That was never sixteen.' }, { mood: 'scared' }); }
      await io.map('room', g); } },
    { id: 'hold', s: 'Hold it. Nothing moves until somebody\u2019s seen it.', u: 'Can we hold it until somebody\u2019s actually looked at it?', facts: [2, 3, 19], run: async g => {
      await io.map('line', g, 2); await g.pass(at('05:47'));
      if (real()) { f.first = 'late'; await g.say('dez', 'Sorry, boss, I was stood next to it. It\u2019s unit sixteen. It\u2019s got a number on it and everything. There\u2019s a driver in it, eating my biscuits.', P); s.line.roads[3] = null; s.line.trains = [...s.line.trains, { id: '2M02', unit: '016', at: 1, to: 0, state: 'run' }]; io.sync(g); }
      else { f.first = 'caught'; await g.say('dez', 'That\u2019s not unit sixteen, boss. I don\u2019t know what that is. I\u2019m going to put my torch down, and I\u2019m going to walk backwards.', P); s.line.trains = []; io.sync(g); await g.say('wendy', 'Saltry panel. Your first train has gone the wrong way, very slowly, with nobody in it. I have let it go.', P); }
      g.conf(3); await io.map('room', g); } },
    { id: 'cancel', s: 'Cancel it.', u: 'Nobody goes anywhere. Cancel it.', run: async g => { f.first = 'cancel'; if (on('callum')) await g.say('callum', 'We\u2019re sorry that the 05:48 has been cancelled. This is due to\u2026 it\u2019s due to\u2026 it\u2019s just been cancelled. Sorry.', { style: 'tannoy' }); else await g.say('wendy', 'Saltry panel. Cancelled. Very well. The people on the platform are looking at my signal as if it were my idea.', P); } }] });
  const o = s.todo.find(t => t.id === 'out'); if (o) o.done = true;

  // ---- 05:50 ----
  await g.goal('Hand over to the right person'); await g.pass(Math.max(s.t, at('05:50'))); s.todo = []; s.dawn = 0.7; io.sync(g);
  if (g.team().length || f.lost?.length) await g.decide({ id: 'thanks', prompt: 'Ten minutes. The desk\u2019s a mess.', options: [
    { id: 'names', s: 'Thank them. By name.', run: async g => {
      const here = g.team().map(u => PEOPLE[u.id].full), gone = (f.lost || []).filter(id => g.noted(30) || g.protectedPerson(id)).map(id => PEOPLE[id].full);
      f.thanked = true; f.rememberedLost = gone.length > 0; await g.say('you', `${here.join('. ')}${here.length ? '. Thank you.' : ''}${gone.length ? ` And ${gone.join(', and ')}, who ${gone.length > 1 ? 'aren\u2019t' : 'isn\u2019t'} here.` : ''}`.trim()); for (const u of g.team()) g.trust(u, 6); g.conf(3); await g.chat(['graham'], [['graham', 'Steady on.', '~']]); await g.one({ callum: 'You\u2019re welcome. I didn\u2019t do much. I said sorry a lot.', priya: 'Are you all right? You\u2019re being nice.' }, '~'); } },
    { id: 'desk', s: 'Clear the desk.', run: g => { f.thanked = false; return g.one({ priya: 'Leave the mugs. I\u2019ll do the mugs.', callum: 'I\u2019ll take the mugs. You\u2019ve got enough to carry.', graham: 'Leave that pen. That\u2019s my pen.' }, '~'); } }] });

  // ---- two people come to take over ----
  f.variant ??= g.rnd() < 0.5 ? 'phone' : 'door'; await two(g);
}

function hooks(g) {
  const s = g.s, f = s.flags;
  g.canDiagnose = () => ''; g.diagnose = async () => { await g.say('graham', f.ready ? 'Unit sixteen\u2019s ready, with no faults on it. I\u2019ve checked it twice.' : 'Unit sixteen\u2019s still asleep. Somebody wants to ring the depot.'); };
  g.canTalk = () => 'Nobody needs it'; g.canTaxi = () => 'Everyone who\u2019s coming is on their way'; g.canSwap = () => 'Nothing left to swap';
  g.canCover = () => f.driver ? 'There\u2019s a driver' : s.timers.some(t => t.label === 'Find cover') ? 'She\u2019s on it' : '';
  g.findCover = async () => { await g.say('priya', (s.t < at('05:24') ? 'That\u2019s half an hour\u2019s notice, that is.' : 'Twenty minutes’ notice.') + ' Who do I hate? Who do I hate that lives near the depot?'); g.after(6, 'Find cover', async g => { f.driver = f.tomBed ? 'Tom Vane' : f.last === 'hold' ? 'Owen Blythe' : 'Ruth Amey'; await g.say('priya', `I\u2019ve got [[${f.driver}]] for the [[first train]]. Don\u2019t ask me what I promised.`, { facts: [36] }); tick(g, 'drv'); }, { who: 'priya' }); };
  g.places = () => [{ id: 'wendy', name: 'Wendy Strake, Saltry panel', run: async g => {
    if (f.points) return g.say('wendy', 'Saltry panel. Your points are released, and it is a nice morning. I thought that somebody should say so.', P);
    const now = clock(s.t); await g.say('wendy', `Saltry panel. The points are still secured. Repeat this back to me and I will release them. Released, ${now}, depot road clear to the main line.`, P);
    const r = await g.decide({ id: 'back6', prompt: 'Repeat it back.', options: [{ id: 'a', s: `Secured, ${now}, depot road clear to the main line.` }, { id: 'ok', s: `Released, ${now}, depot road clear to the main line.` }, { id: 'b', s: 'Released, 04:30, main line clear to the depot.' }] });
    if (r === 'ok') { f.points = true; tick(g, 'points'); await g.say('wendy', 'That is correct. Points [[released]]. [[Wendy Strake]].', { ...P, facts: [31] }); g.conf(3); } else { await g.say('wendy', 'No.', { ...P, mood: 'cold' }); g.conf(-4); } } },
  { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: async g => { if (f.ready || s.timers.some(t => t.label === '016 ready')) return g.say('dez', 'On it, boss. On it.', P); await g.say('dez', f.zin ? 'I\u2019ve found sixteen, boss. It was round the back of the shed, in the rain, with its doors open. Give me a few minutes, and I\u2019ll bring it in.' : 'Unit sixteen? You want it now? Nobody told me, boss. I\u2019ll go and wake it up.', P); if (f.zin) s.line.roads[3] = '016'; g.after(8, '016 ready', async g => { f.ready = true; tick(g, 'six'); await g.say('dez', 'Unit [[sixteen]]\u2019s up, boss. I\u2019ve booked it out at [[05:12]], and I\u2019d like us both to stick to that.', { ...P, facts: [35] }); }, { who: 'you' }); } }];
  g.search = async (u, room) => room === 'roof' ? g.say('you', f.sheet ? 'The chair\u2019s empty. The sun\u2019s coming up on the wrong side of it.' : 'There\u2019s a clipboard on a chain, with a [[handover sheet]] on it, and every box is filled in. It\u2019s dated [[14 March 2011]]. Then it says \u201cRelieved by\u201d, and there\u2019s nothing after that.', { facts: f.sheet ? [] : [34] }).then(() => { f.sheet = true; }) : g.say('you', { control: 'It looks like an office. It looks like any office.', kitchen: 'Somebody\u2019s washed up. One mug\u2019s still warm.', stairs: 'Fourteen stairs, going down. I haven\u2019t counted them going up.', corridor: 'Daylight, under the far door.', equip: 'The rota from 2011. [[Tarrow]].' }[room], { facts: room === 'equip' ? [25] : [] });
  f.arrive = true; g.onArrive = async (u, room) => { if (room === 'roof' && !f.sheet) await g.search(u, 'roof'); };
}
const tick = (g, id) => { const t = g.s.todo.find(t => t.id === id); if (t) t.done = true; g.io.sync(g); };

async function two(g) {
  const s = g.s, io = g.io, f = s.flags, real = f.variant; // which one is really Joan
  const gate = 'It\u2019s Joan. I\u2019m at the gate. It\u2019s stuck again, and there\u2019s rain in my sandwiches. Are you letting me in or not?';
  const old = s.said.find(l => l.who === 'maureen' && /taking over/.test(l.text)) ? 'Who\u2019s taking over from you? Joan Pellow, at 06:00.' : 'There you are. Sit, sit, it\u2019s still warm.';
  io.music('none'); s.units.you.pos = [20, 9]; s.units.you.face = [-1, 0];
  if (real === 'door') {
    await g.pass(at('05:46') > s.t ? at('05:46') : s.t); io.fx('ring', 'desk'); await g.say('joan', gate, P); io.caption('the gate, buzzing open'); await io.wait(1300); await g.pass(at('05:54'));
    s.visitors = []; io.fx('doorsteps'); await g.comeIn('joan'); await io.wait(300); await g.say('joan', 'That gate wants burying. Right, then. What have you broken?');
    io.fx('ring', 'desk'); await g.say('joan', 'It\u2019s Joan. I\u2019m at the gate.', { ...P, quiet: true, wrong: true });
  } else {
    await g.pass(at('05:54')); s.visitors = [{ id: 'joan', pos: [16, 6], face: [1, 0], noShadow: true, false: true }]; io.sync(g); io.caption('somebody is standing in the doorway', 'dark'); await io.wait(1700); await g.say('joan', old, { quiet: true, wrong: true });
    io.fx('ring', 'desk'); await g.say('joan', gate, P);
  }
  const u = g.team()[0]; if (u) await g.say(u.id, { graham: 'That\u2019s two of her.', priya: 'If that\u2019s Joan, then who\u2019s that on the phone? Which one\u2019s Joan?', callum: 'Sorry, but which one of you is Joan?' }[u.id], { mood: 'scared' });
  io.fx('ending'); const right = real, wrong = real === 'door' ? 'phone' : 'door';
  const know = () => [21, 25, 34].every(id => s.seen.includes(id));
  for (let i = 0; i < 3; i++) {
    const r = await g.decide({ id: 'over', kind: 'big', prompt: 'It\u2019s nearly six. You can only hand over once.', options: [
      { id: 'door', s: 'Hand over to the one at the door.', facts: real === 'door' ? [32, 1] : [], run: () => { } },
      { id: 'phone', s: 'Hand over to the one on the phone.', facts: real === 'phone' ? [32, 1] : [], run: () => { } },
      { id: 'ask', s: 'Both of you, repeat this back to me: sixteen, road three.', u: 'Could you both say something back to me? Sixteen, road three.', needs: 'calm', if: g => g.noted(19) && !f.asked, facts: [19], run: async g => {
        f.asked = true; const a = () => g.say('joan', 'Sixteen, road three. Is this what nights does to people?', real === 'phone' ? P : {}), b = () => g.say('joan', '', { ...(real === 'phone' ? {} : P), ms: 3200, quiet: true, wrong: true }); if (real === 'door') { await a(); await b(); } else { await b(); await a(); } } },
      { id: 'name', s: 'Neither. I know who you\u2019re waiting for.', needs: 'calm', if: know, facts: [21, 25, 34], run: () => { } },
      { id: 'neither', s: 'Neither of you. Nobody\u2019s having it.', needs: 'bold', run: () => { } }] });
    if (r === 'ask') continue;
    if (r === 'name') { const t = await io.write('relief', 'Write him onto the rota. His first name, his surname, and the date of his last shift.', g), n = N.read(t || ''); if (N.has(n, 'keith') && N.has(n, 'tarrow') && N.has(n, 'n:2011') && (N.has(n, 'march') || n.nums.has(3)) && n.nums.has(14)) return endings(g, 'relieved'); await io.relief('notsaved', 'relief', g); g.conf(-8); f.triedName = true; if (i < 2) continue; return endings(g, 'nextturn'); }
    if (r === 'neither') return endings(g, 'nobody');
    if (r === wrong) return endings(g, 'nextturn');
    // the right one
    if (g.useful() <= 4) {
      s.relief.held = 0; s.relief.on = true; s.relief.room = 'control'; await io.relief('desk', true, g);
      const id = g.question(), F = g.F(id), opts = [F.a, ...F.wrong].map(v => [g.rnd(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]), a = await io.handover({ q: F.q, options: opts, id }, g); await io.relief('gone', a === F.a, g);
      return endings(g, a === F.a ? 'memory' : 'nextturn');
    }
    if (f.offRota && s.units[f.savedBy]?.active && s.units[f.savedBy].trust >= 45) return endings(g, 'vouched');
    if (f.lost?.length) return endings(g, 'short');
    if (f.copyWon || f.repeat === 'let') return endings(g, 'word'); // you let the notebook change, so it's got its own idea of the night
    return endings(g, g.useful() >= 15 && ['ok', 'late'].includes(f.first) ? 'right' : 'near');
  }
}
