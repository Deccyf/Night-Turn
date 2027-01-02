// CHAPTER 4. 02:30 LIGHTS OUT
import { at } from '../core/game.js';
import * as M from '../core/map.js';
import { nextTurn } from './endings.js';
import { ROOM } from '../core/abilities.js';
import { strayCat } from './cat.js';

export async function chapter4(g) {
  const s = g.s, io = g.io, f = s.flags;
  s.chapter = 4; s.t = Math.max(at('02:33'), s.t); s.power = 'main'; s.timers = []; s.phones = true; s.visitors = []; s.phantoms = []; g.clearHooks(); f.again = false; s.line.roads[3] = '016'; s.line.roads[11] = '021';
  g.place('you', 'duty'); g.place('graham', 'fleet', [0, -1]); g.place('priya', 'kitchen', [0, 1]); g.place('callum', 'corridorEnd', [-1, 0]);
  s.line.trains = [{ id: '5Z19', unit: '019', at: 2, to: 2, state: 'held' }];
  setup(g);
  io.sync(g); await io.card({ time: '02:30', title: 'Lights out', n: 4 }, g); await g.goal('Look after things until you\u2019re relieved'); io.music('night');

  await io.map('line', g, 2);
  await g.say('dez', 'All tucked in, boss. Unit [[sixteen]]\u2019s on [[road three]] for your first train, like a sausage in a roll.', { style: 'phone', facts: [27] });
  if (f.seven === 'give') await g.say('wendy', 'Saltry panel. Five Zulu One Nine is back at my junction. I watched it go in, Control, and I did not see it come out.', { style: 'phone' });
  await g.say('wendy', 'Saltry panel. Five Zulu One Nine is asking for a road again. My points are secured, and I do not believe that it minds. Do you want it held, or do you want it let in?', { style: 'phone' });
  await g.decide({ id: 'z', prompt: '5Z19 is standing at Saltry Junction. Every road at Eastmere is full.', options: [
    { id: 'hold', s: 'Hold it there.', u: 'Can you hold it there?', k: 'Hold it. Please hold it.', facts: [2, 17], run: async g => { await g.say('wendy', 'Five Zulu One Nine, held at Saltry Junction. I can hold it there for twenty minutes or so, and then you will need to ring me again.', { style: 'phone' }); s.line.hold = at('02:57'); } },
    { id: 'in', s: 'Let it in. Get it out of my way.', u: 'Maybe just let it in?', k: 'Let it in. Whatever it wants.', contra: 2, run: async g => { await g.say('wendy', 'Five Zulu One Nine, into the depot. As you wish, Control.', { style: 'phone' }); await io.line('zmoves', null, g); await g.takeTrain(); s.line.hold = at('03:06'); } }] });
  await io.map('room', g);

  f.toast = await g.chat(['priya', 'callum', 'graham'], [['priya', 'I\u2019m doing toast. Who wants toast?'], ['callum', 'Me, please. I\u2019m only getting something off the printer.'], ['graham', 'Go on, then.', '~']]);
  await g.pass(at('02:36'));
  s.power = 'emergency'; io.fx('blackout'); io.music('none'); io.sync(g); await io.wait(1400);
  if (f.toast) await g.say('priya', 'That wasn\u2019t me! I only pushed the toast down!', { auto: 'quip' });
  await g.say('graham', (f.toast ? 'It\u2019s not the toaster. ' : '') + 'That\u2019s the mains gone. [[02:36]]. We\u2019ve got [[emergency lights]], and they\u2019re on a battery. It\u2019ll do [[forty minutes]], if anybody\u2019s looked after it. Nobody\u2019s looked after it.', { facts: [23] });
  await g.say('priya', 'I\u2019m in the [[kitchen]]! I can\u2019t see a thing! There\u2019s only [[one door]], and I\u2019m standing right next to it, and I\u2019m not moving.', { facts: [24], fear: 10 });
  await g.you_('So [[Graham]]\u2019s at his [[desk]], [[Priya]]\u2019s in the [[kitchen]], and [[Callum]] went down the [[corridor]] for the printer. That\u2019s everybody.', '[[Graham]]\u2019s at his [[desk]], and [[Priya]]\u2019s in the [[kitchen]], and [[Callum]]\u2019s\u2026 in the [[corridor]]? Is that everybody?', '[[Graham]]\u2019s at his [[desk]]. Where\u2019s [[Priya]]? She\u2019s in the [[kitchen]]. And [[Callum]]. He\u2019s in the [[corridor]].', { facts: [28] });
  await g.say('graham', 'I can get one breaker to hold till somebody\u2019s walked the panel. [[Breaker six]]\u2019s the [[control room lights]], four\u2019s the phones, and nine\u2019s the equipment room. Which one d\u2019you want?', { facts: [22] });
  await g.decide({ id: 'breaker', kind: 'big', prompt: 'One breaker will hold.', options: [
    { id: 'lights', s: 'Six. I want to see this room.', u: 'Six? The lights in here?', k: 'The lights. Please, the lights.', facts: [22], run: async g => { s.lights.control = true; s.phones = false; await g.say('graham', 'Breaker six, then. That\u2019s the phones dead, mind, so the depot\u2019s on its own.'); } },
    { id: 'phones', s: 'Four. I\u2019m not losing the railway.', u: 'Four. I think we need the phones.', facts: [23], run: async g => { s.phones = true; await g.say('graham', 'Phones it is. Keep it short, it\u2019s only a little battery.'); } },
    { id: 'equip', s: 'Nine. Light the panel and fix the lot.', u: 'Nine, then you can see to fix the rest?', facts: [22, 23], run: async g => { s.lights.equip = true; s.phones = false; f.fast = true; await g.say('graham', 'Sensible. Get somebody over there, and it\u2019ll go quicker. The phones are dead till then, though.'); } }] });
  io.sync(g); if (f.tea && s.units[f.tea].active) g.fear(f.tea, -14);
  await g.decide({ id: 'torch', prompt: 'There\u2019s one torch in the cabinet.', options: [
    { id: 'you', s: 'I\u2019ll take it', run: async g => { s.torch = 'you'; await g.say('graham', 'Don\u2019t wave it about, then. That battery\u2019s older than Callum.', { auto: 'quip' }); } }, { id: 'graham', s: 'Give it to Graham', run: async g => { s.torch = 'graham'; g.trust('graham', 6); await g.say('graham', 'Ta. Let\u2019s hope there\u2019s nothing to point it at.'); } },
    { id: 'priya', s: 'Slide it down the corridor to Priya', run: async g => { s.torch = 'priya'; g.trust('priya', 6); g.fear('priya', -10); await g.say('priya', 'Got it! Oh, that\u2019s better. That\u2019s so much better.'); } }] });
  await g.decide({ id: 'stairdoor', prompt: 'At the far end of the corridor, the stairwell door is swinging.', options: [
    { id: 'open', s: 'Prop it open', run: async g => { f.propped = true; await g.say('callum', 'Open? Okay. Only, I\u2019d have gone for shut.', { auto: 'quip' }); } }, { id: 'shut', s: 'Shut it', run: async g => { f.doorShut = true; await g.say('callum', 'It\u2019s shut. I gave it a really good lean.', { auto: 'quip' }); } }] });

  await g.goal('Keep everybody together till the lights come back'); s.todo = [{ id: 'panel', text: s.lights.control ? 'Mend the panel, before the battery goes flat' : 'Get the control room lights back from the panel' }, { id: 'z', text: 'Keep 5Z19 out of the depot' }, { id: 'all', text: 'Get everyone into the control room' }];
  g.armZ(); g.fear('callum', 74); io.hint('light', g);
  events(g);
  s.relief.on = true; s.relief.room = f.seven === 'give' || f.inside ? 'stairs' : 'roof'; s.relief.next = at('02:42') - (f.fed ? 2 : 0) + (s.choices.seat === 'door' ? 3 : 0); if (s.choices.seat === 'wall' && s.line.hold < 1e8) s.line.hold += 5; io.caption(f.seven === 'give' || f.inside ? 'footsteps, already on the stairs' : 'a door, somewhere above', 'dark'); io.sync(g);

  await g.phase({ until: at('03:36'), done: g => {
    const all = g.team().every(u => g.roomOf(u) === 'control') && g.roomOf(g.you) === 'control', T = id => s.todo.find(t => t.id === id);
    if (!f.panelDone && s.lights.control && s.flags.walked) { f.panelDone = true; T('panel').done = true; g.conf(3); }
    T('all').done = all;
    return s.t >= at('03:29') && all && !!s.lights.control && ['roof', 'stairs'].includes(s.relief.room) && !g.team().some(u => u.fading); // everybody's in, and the lights hold: nothing left to do but wait
  } });
  s.timers = [];
  // Nobody is decided by the clock: if someone is still fading, you get the turns you were promised.
  if (!s.over && g.team().some(u => u.fading)) s.relief.held = 1e8;
  if (!s.over && g.team().some(u => u.fading)) await g.phase({ last: true, done: g => !g.team().some(u => u.fading) });
  if (s.over) return nextTurn(g);
  await g.pass(Math.max(s.t, at('03:36'))); await finish(g);
}

function setup(g) {
  const s = g.s, io = g.io, f = s.flags;
  g.canDiagnose = () => s.power === 'main' ? 'Nothing to diagnose' : '';
  g.diagnose = async u => {
    const b = g.fact(22, 6, 9), left = Math.max(0, at('03:16') - Math.round(s.t)), dark = ['control', 'corridor', 'kitchen', 'stairs', 'equip'].filter(r => !g.lit(r)).map(r => ROOM[r]);
    await g.say('graham', `[[Breaker ${b === 6 ? 'six' : 'nine'}]]\u2019s the [[control room lights]].${left ? ` There\u2019s ${left} minutes left in the battery.` : ' The battery\u2019s flat.'}${dark.length ? ` There\u2019s no light in ${dark.join(', or ')}.` : ''}`, { facts: b === 6 ? [22] : [], quiet: true });
  };
  g.canTalk = u => s.power === 'main' ? 'Nothing to fix' : s.timers.some(t => t.label === 'Breaker') ? 'Somebody\u2019s already on it' : [g.you, ...g.team()].some(x => x.id !== 'graham' && g.roomOf(x) === 'equip' && !g.frozen(x)) ? '' : 'Somebody else needs to be at the panel, in the equipment room';
  g.talkThrough = async u => {
    const x = [g.you, ...g.team()].find(x => x.id !== 'graham' && g.roomOf(x) === 'equip' && !g.frozen(x));
    await g.say('graham', 'It\u2019s the top row, and you go from left to right. Don\u2019t touch the bare one.'); return g.breaker(x, 9);
  };
  // Which breaker? If nobody wrote it down, the labels may have moved.
  g.breaker = async (u, mins) => {
    const moved = g.isAltered(22);
    const id = await g.io.choose({ id: 'panel', kind: 'small', prompt: moved ? 'The panel. The labels are in pencil, and somebody has rubbed them out and started again.' : 'The panel. Numbers, and labels gone brown with age.', options: [
      { id: '6', text: moved ? 'Breaker 6. The label says \u201ckitchen\u201d.' : 'Breaker 6. The label says \u201ccontrol room\u201d.' }, { id: '9', text: moved ? 'Breaker 9. The label says \u201ccontrol room\u201d.' : 'Breaker 9. The label says \u201cequipment\u201d.' },
      { id: '2', text: 'Breaker 2. The label says \u201ccorridor\u201d.' }, ...(s.phones ? [] : [{ id: '4', text: 'Breaker 4. The label says \u201cphones\u201d.' }])] }, g).then(r => r.id);
    g.stats.small++;
    g.after(f.fast ? mins - 2 : mins, 'Breaker', async g => {
      if (id === '4') { s.phones = true; await g.say('graham', 'Phones are up.'); g.io.fx('ring', 'desk'); }
      else {
        const r = { 6: 'control', 9: moved ? 'kitchen' : 'equip', 2: 'corridor' }[id]; s.lights[r] = true; s.flick[r] = 0; if (r === 'control') f.walked = true;
        await g.io.relief('lightson', r, g);
        if (id === '9' && moved) { g.setback(5); await g.say('graham', 'That\u2019s lit the kitchen. It said control room on the label. So that\u2019s a lie.', { mood: 'cold' }); }
        else { g.fearAll(-10); g.conf(2); }
      }
    }, { who: u.id });
  };
  g.places = () => s.t < at('02:36') ? [] : [
    { id: 'wendy', name: 'Wendy Strake, Saltry panel', run: g => ringWendy(g) },
    { id: 'dez', name: 'Dez Morrow, Eastmere depot', run: g => ringDez(g) }];
  g.search = async (u, room) => {
    if (room === 'equip') {
      if (f.rota) { await g.say('you', 'There\u2019s the racks, and the breakers, and the rota, still where I found it.'); return; }
      f.rota = true;
      await g.say('you', 'It\u2019s a rota, taped to the back of the rack. It\u2019s from 2011. There\u2019s three names, typed, and a fourth one in pencil, nearly gone. It says [[Tarrow]].', { facts: [25] });
      g.conf(3);
    } else if (room === 'kitchen') await g.say('you', g.s.falseDoor ? 'Two doors. I came in by one of them.' : { s: '[[One door]]. I came in by it, and I\u2019m going out by it.', u: '[[One door]] in the [[kitchen]]. Just the one.', k: '[[One door]]. Is it? Yes. [[Kitchen]], one door.' }, { facts: g.s.falseDoor ? [] : [24] });
    else if (room === 'corridor') await g.say('you', 'The floor\u2019s wet, but only in the middle, and only about the size of a person.');
    else if (room === 'stairs') await stairs(g);
    else await g.say('you', { s: 'There are four desks and four chairs. If anybody was missing, I\u2019d know.', u: 'There are four desks and four chairs. I keep counting them.', k: 'There\u2019s a chair I don\u2019t recognise.' });
  };
  f.arrive = true;
  g.onArrive = async (u, room) => { if (room === 'stairs' && !f.stairs) { f.stairs = true; await stairs(g); } };
  g.falseCall = () => falseCall(g);
}

async function stairs(g) {
  const n = g.fact(6, 14, 15);
  await g.decide({ id: 'stairs', prompt: 'The stairs go down into the dark.', options: [
    { id: 'count', s: 'Count them', run: async g => { g.you.ready += 4; g.debt = (g.debt || 0) + 4; await g.say('you', n === 14 ? 'Fourteen stairs. Same as Priya said.' : 'Fifteen stairs. I\u2019ll count them again. Fifteen.'); g.conf(n === 14 ? 4 : -3); if (n === 15) g.fearAll(4); } },
    { id: 'run', s: 'Don\u2019t. Just get off them.', run: async g => { if (n === 15) { await g.say('you', 'There was one more than there should have been. My foot found it.'); g.conf(-6); } } }] });
}

async function ringWendy(g) {
  const s = g.s, l = s.line; g.s.flags.wendyCalls = (g.s.flags.wendyCalls || 0) + 1;
  await g.say('wendy', g.s.flags.wendyCalls > 1 ? 'Saltry panel. Five Zulu One Nine has crept forward again. Is it to stay where it is?' : 'Saltry panel. Five Zulu One Nine is asking every few minutes now. Is it to stay where it is?', { style: 'phone' });
  await g.decide({ id: 'zhold', prompt: '5Z19 is at the junction, creeping.', options: [
    { id: 'hold', s: 'It stays there.', u: 'Yes. Can it stay there?', facts: [2, 17], run: async g => { await g.say('wendy', 'Five Zulu One Nine stays at Saltry Junction. That is correct.', { style: 'phone' }); g.holdZ(Math.max(12, 24 - g.s.flags.wendyCalls * 3)); } },
    { id: 'in', s: 'Let it in.', contra: 2, run: async g => { await g.say('wendy', 'Five Zulu One Nine, into the depot. As you wish, Control.', { style: 'phone' }); l.hold = s.t; g.cancel('5Z19 moves'); g.armZ(); } }] });
}
async function ringDez(g) {
  const s = g.s, f = s.flags, sixteen = g.fact(27, 'road three', 'road five');
  if (s.line.taken.length && !f.dezTaken) { f.dezTaken = true; await g.say('dez', `Boss, there\u2019s a road down here with nothing on it, clean as a plate. Was there something on it? You\u2019d think I\u2019d know.`, { style: 'phone' }); }
  await g.say('dez', `[[Sixteen]]\u2019s on [[${sixteen}]], boss. ${sixteen === 'road five' ? 'Always has been.' : 'I can see it from here.'} I\u2019m going to put the kettle on and not look out the window.`, { style: 'phone', facts: sixteen === 'road three' ? [27] : [], quiet: true });
}

// The Relief rings. It can only use lines already said tonight, and it can never repeat a message back.
async function falseCall(g) {
  const s = g.s, io = g.io, line = [...s.said].reverse().find(l => l.who === 'wendy' && l.style === 'phone' && /Do you want|Is it to stay/.test(l.text))?.text || 'Saltry panel. Five Zulu One Nine is asking for a road again. Do you want it held, or do you want it let in?';
  io.fx('ring', 'desk'); g.stats.falseCalls = (g.stats.falseCalls || 0) + 1;
  if (f_(g).kphone === 'answer' && !f_(g).knew) { f_(g).knew = true; io.caption('you\u2019ve heard this silence before', 'dark'); await io.wait(900); }
  if (s.t < s.listen) await g.say('callum', g.vary('nobreath', ['Don\u2019t answer that one. There\u2019s nobody breathing on it.', 'Not that one. I can\u2019t hear a person on it.', 'Leave it. Please leave it. It\u2019s just somebody\u2019s voice, with nobody in it.']), { mood: 'scared' });
  const a = await g.decide({ id: 'pickup', prompt: 'The desk phone is ringing.', options: [{ id: 'up', s: 'Pick it up' }, { id: 'leave', s: 'Let it ring', run: g => { g.fearAll(7); } }] });
  if (a === 'leave') return;
  await g.say('wendy', line, { style: 'phone', quiet: true, wrong: true });
  await g.decide({ id: 'false', prompt: '\u2026', options: [
    { id: 'trust', s: 'It stays there.', u: 'Yes. Can it stay there?', run: async g => {
      io.fx('click'); const l = s.line; l.hold = Math.min(l.hold, s.t + 5); g.cancel('5Z19 moves'); g.armZ();
      const r = s.relief, n = g.reliefPath()[0]; if (n && n !== 'desk') { r.room = n; await io.relief('move', n, g); } } },
    { id: 'repeat', s: 'Repeat that back to me.', u: 'Could you repeat that back?', k: 'Can you say it back? Please?', facts: [19], run: async g => {
      await g.say('wendy', '', { style: 'phone', ms: 3200, wrong: true, quiet: true });
      const said = s.said.filter(l => l.who === 'you' && l.text.length < 90).slice(-6); await g.say('wendy', said.length ? g.pick(said).text : 'Saltry panel.', { style: 'phone', wrong: true, quiet: true });
      s.relief.next += 5; g.conf(4); } },
    { id: 'who', s: 'You\u2019re not Wendy. Get off my line.', needs: 'bold', run: async g => {
      await g.say('wendy', '', { style: 'phone', ms: 2200, wrong: true, quiet: true }); const r = s.relief;
      r.room = { corridor: 'stairs', control: 'corridor', kitchen: 'corridor', stairs: 'roof' }[r.room] || r.room; r.next += 4; await io.relief('back', r.room, g); g.conf(5); } }] });
}

function events(g) {
  const s = g.s, io = g.io, f = s.flags, P = id => s.units[id];
  g.when('02:43', '', async g => {
    if (!P('callum').active) return;
    P('callum').fear = 88; await g.say('callum', 'We apologise for the delay to this service. This is due to someone standing in the corridor.', { mood: 'scared' });
    await g.decide({ id: 'callum', kind: 'big', prompt: 'Callum isn\u2019t moving.', options: [
      { id: 'go', s: 'I\u2019m coming to get you.', u: 'Stay there. I\u2019ll come. I\u2019m coming.', run: async g => {
        const far = g.roomOf(P('callum')) !== 'control'; await g.walkTo('you', near(g, P('callum'))); g.you.ready = s.t + 9; g.fear('callum', -70); g.trust('callum', 26);
        await g.say('callum', far ? 'You came. You came all the way down here. Sorry.' : 'You came over. Sorry. I thought there was somebody standing behind me.'); } },
      { id: 'priya', s: g.roomOf(P('callum')) !== 'control' ? 'Priya, you\u2019re closest. Bring him in.' : 'Priya, could you go and stand with him?', u: 'Priya? Could you get him?', if: g => P('priya').active && !g.frozen(P('priya')), run: async g => {
        await g.walkTo('priya', near(g, P('callum'))); g.fear('callum', -45); g.fear('priya', 24); P('priya').ready = s.t + 6;
        await g.say('priya', 'I\u2019ve got him, he\u2019s all right. Who\u2019s that behind him, though? Is that a coat? Tell me that\u2019s a coat.', { mood: 'scared' }); f.priyaSaw = true; if (s.relief.room !== 'roof') io.fx('mark', s.relief.room); } },
      { id: 'talk', s: 'Callum. Listen to my voice.', u: 'Callum? Can you hear me?', k: 'Callum? Callum?', facts: [7, 20], run: async g => {
        const t = await io.truth('callum', g), ok = t && g.person('callum').truths.some(gr => gr.some(k => g.hasKey(t, k)));
        if (ok) { g.fear('callum', -80); g.trust('callum', 14); g.conf(4); await g.say('callum', /tannoy|cat/i.test(t) ? 'Tannoy. She\u2019s called Tannoy. Yes. Sorry. I\u2019m here, sorry.' : 'Monday. Yes. I did say that. That was me. I\u2019m here. Sorry.'); }
        else { g.conf(-3); await g.say('callum', 'Please stand clear of the closing doors.', { mood: 'scared' }); } } }] });
  });
  g.when('02:47', '', async g => {
    await g.decide({ id: 'tell', prompt: 'They\u2019re all looking at you.', options: [
      { id: 'cut', s: 'It\u2019s a power cut. That\u2019s all it is.', lie: true, run: async g => { g.fearAll(-10); f.lied = true; await g.one({ priya: 'Is it? All right. I\u2019m going to choose to believe that.', callum: 'Just a power cut. Okay. I like that one.', graham: 'If you say so.' }); } },
      { id: 'true', s: 'There\u2019s somebody in this building who isn\u2019t on the rota.', u: 'I think there\u2019s somebody else in here.', own: true, run: async g => { g.fearAll(8); for (const u of g.team()) g.trust(u, 9); if (await g.chat(['graham'], [['graham', 'Good. I thought I was the only one who could hear it.']])) await g.chat(['priya'], [['priya', 'Good? What\u2019s good about it?', '~']]); else await g.one({ priya: 'I knew it. I knew there was. I hate being right.', callum: 'I did think that. I didn\u2019t like to say.' }); } }] });
  }, { spare: true });
  g.when('02:51', '', async g => {
    if (!P('priya').active || g.frozen(P('priya'))) return;
    await g.say('priya', 'Can I ask you something? My [[daughter]]\u2019s got a recorder concert at nine. If I got away at five, I could have a sleep first. Would that be awful of me?');
    await g.decide({ id: 'home', kind: 'big', prompt: 'Priya wants to go home.', options: [
      { id: 'now', s: 'Go now. Get home to her.', u: 'Go now, if you want. Go on.', run: async g => {
        await g.say('you', 'I\u2019ve sent [[Priya]] [[home]].', { facts: [26] }); await g.walkTo('priya', 'landing'); await g.say('priya', 'Twelve, thirteen, fourteen. Night! Who\u2019s that down there? Oh. Night to you as well.');
        P('priya').active = false; f.priyaHome = true; if (s.torch === 'priya') s.torch = null; g.io.sync(g); } },
      { id: 'five', s: 'Five o\u2019clock. That\u2019s a promise.', u: 'Five? Five should be all right. I promise.', run: async g => { await g.say('priya', 'Thank you. I\u2019m holding you to that.'); await g.say('you', '[[Priya]] goes at [[05:00]]. I [[promised]].', { facts: [26] }); g.trust('priya', 14); g.fear('priya', -10); } },
      { id: 'stay', s: 'I need you till six. I\u2019m sorry.', u: 'I don\u2019t think I can spare you. Sorry.', run: async g => { await g.say('you', '[[Priya]] [[stays]] till six.', { facts: [26] }); g.trust('priya', -8); await g.say('priya', 'No, it\u2019s fine. I wasn\u2019t really expecting a yes.'); } },
      { id: 'lie', s: 'The road\u2019s flooded. Nobody\u2019s going anywhere.', u: 'I think the road\u2019s flooded?', lie: true, run: async g => { await g.say('you', 'Told [[Priya]] the [[road\u2019s flooded]].', { facts: [26] }); f.priyaLie = true; await g.say('priya', 'Is it flooded? It wasn\u2019t when I looked.'); } }] });
  });
  g.when('02:54', '', async g => { if (s.phones && s.line.hold < at('03:02')) { io.fx('ring', 'desk'); await g.say('wendy', 'Saltry panel. Your twenty minutes are nearly up, Control. Ring me when you have a moment. I should not leave it long.', { style: 'phone' }); } });
  const echo = async g => {
    const line = [...s.said].reverse().find(l => l.who === 'you' && l.style === 'speech' && l.text.length > 12 && l.text.length < 70)?.text || 'That\u2019s everybody.';
    f.echo = line; await g.say(null, line, { at: [22, 10], style: 'speech', quiet: true, nobody: true, wrong: true });
    await g.decide({ id: 'echo', prompt: 'There\u2019s nobody on that square.', options: [
      { id: 'answer', s: 'Who said that?', u: 'Hello?', run: g => { s.relief.next = Math.max(s.t + 1, s.relief.next - 4); g.conf(-3); g.fearAll(5); return g.one({ callum: 'I thought that was you.', priya: 'That was you, wasn\u2019t it? Tell me that was you.', graham: 'I thought that was you.' }, '~'); } },
      { id: 'ignore', s: 'Say nothing', run: g => { g.conf(2); return g.one({ priya: 'So we\u2019re not going to mention that. Good.', callum: 'Are we just not going to say anything? Okay.', graham: 'I didn\u2019t hear a thing.' }, '~'); } }] });
  };
  const readOut = async g => {
    // Your own notes, read out by nobody. If there's nothing in the book, it says so.
    const own = s.book.filter(n => !n.struck).map(n => n.text), a = own.length ? [own[0], own[Math.floor(own.length / 2)], own[own.length - 1]].filter((x, i, l) => l.indexOf(x) === i) : ['Nothing has been written down', 'Nothing has been written down'];
    await g.say(null, `This is a staff announcement. ${a.map(x => x.replace(/[.\s]+$/, '')).join('. ')}. Thank you.`, { style: 'tannoy', quiet: true, nobody: true, wrong: true });
    const u = P('callum').active ? 'callum' : g.team()[0]?.id; if (u) await g.say(u, u === 'callum' ? 'That wasn\u2019t me. I haven\u2019t touched the speakers. What was it reading out?' : u === 'graham' ? 'That\u2019s your notebook. It\u2019s reading out your notebook.' : 'That\u2019s Callum\u2019s voice. That isn\u2019t Callum, though, is it?', { mood: 'scared' }); if (u === 'callum') await g.chat(['priya'], [['priya', own.length ? 'That\u2019s the notebook. It\u2019s been reading over your shoulder.' : 'That\u2019s your notebook. Haven\u2019t you written anything down? Not all night?', { mood: 'scared' }]]);
    g.fearAll(6); g.conf(-2);
  };
  g.some(1, [['03:00', echo], ['03:02', readOut]]);
  g.when('03:07', '', twoPriyas);
  g.when('03:12', '', async g => { if (s.power === 'emergency' && g.noted(23)) { io.caption('you check your notebook', 'soft'); await g.you_('Forty minutes from 02:36. We\u2019ve got four left. Everybody get near a light.', 'That\u2019s four minutes of battery left, if I\u2019ve got that right.', 'It\u2019s only got four minutes left. It\u2019s written down. Four minutes.'); g.conf(4); g.fearAll(-6); await g.one({ callum: 'Four minutes. Okay. Okay, okay, okay.', graham: 'It\u2019ll give us three, knowing that battery.', priya: 'Four minutes, and then what? No. Don\u2019t tell me.' }, '~'); } }, { sharp: true });
  g.when('03:16', '', async g => {
    if (s.power !== 'emergency') return;
    s.power = 'off'; io.fx('batterydead'); io.sync(g); strayCat(g, true); await io.wait(900); g.fearAll(g.noted(23) ? 4 : 16);
    const u = P('graham').active ? 'graham' : g.team()[0]?.id; if (u === 'graham') await g.say('graham', 'And that\u2019s the battery gone.'); await g.chat(['priya', 'callum'], [['priya', 'Who\u2019s breathing like that?', '~'], ['callum', 'That\u2019s me. Sorry.', '~']]);
    if (!g.noted(23)) { g.conf(-4); g.because('The emergency lights died, and nobody was ready for it', 23); }
    for (const r in s.lights) s.flick[r] = 1; s.relief.next = Math.min(s.relief.next, s.t + (g.noted(23) ? 3 : 1));
  }, { sharp: true });
  g.when('03:20', '', async g => {
    // It finishes your sentence, in words somebody else has already used tonight.
    await g.say('you', 'Nobody touch my chair. It\u2019s', { finish: ' still warm.', quiet: true });
    g.conf(-2); g.fearAll(4); await g.one({ priya: 'Why did you say that in Maureen\u2019s voice?', callum: 'You sounded just like Maureen then.', graham: 'That was Maureen\u2019s voice you had on.' }, { mood: 'scared' });
  }, { spare: true });
  // in the dark, before it's anybody's turn to go
  g.when('03:22', '', async g => {
    if (await g.chat(['callum', 'priya'], [['callum', 'Can somebody just talk? About anything? It doesn\u2019t have to be good.'], ['priya', 'My daughter\u2019s been practising the recorder for a month. She\u2019s got one note.']])) { await g.chat(['graham'], [['graham', 'Which one?', '~']]); await g.chat(['priya'], [['priya', 'The wrong one.', '~']]); }
    else if (!await g.chat(['callum', 'graham'], [['callum', 'Can somebody just talk? About anything? It doesn\u2019t have to be good.'], ['graham', 'I\u2019ve got a shed.'], ['callum', 'What\u2019s in it?', '~'], ['graham', 'More shed, mostly.', '~']])) return;
    g.fearAll(-8);
  });
  g.when('03:24', '', async g => {
    if (g.tier() >= 3 || g.team().some(u => u.fading)) return;
    const u = g.team().filter(u => !g.protectedPerson(u.id)).sort((a, b) => a.trust - b.trust)[0]; if (u) await g.fade(u.id);
  });
}
const near = (g, u) => {
  const gr = g.grid(), o = Object.values(g.s.units).filter(x => x.active).map(x => x.pos.join());
  for (const [dx, dz] of [[1, 0], [0, 1], [0, -1], [-1, 0], [2, 0], [1, 1], [1, -1]]) { const p = [u.pos[0] + dx, u.pos[1] + dz], t = M.tileAt(gr, ...p); if (t?.walk && !o.includes(p.join())) return p; }
  return u.pos;
};

async function twoPriyas(g) {
  const s = g.s, io = g.io, f = s.flags, P = s.units.priya;
  const old = s.said.find(l => l.who === 'priya' && /stairs up/.test(l.text))?.text || 'Is it raining? Course it is.';
  if (P.active && !P.fading) {
    if (g.roomOf(P) === 'control') { await g.say('priya', f.toast ? 'I\u2019m going to get that toast. I know it\u2019s stupid. I\u2019m doing it anyway.' : 'I\u2019m going to get the mugs in. I know it\u2019s stupid. I\u2019m doing it anyway.'); await g.walkTo('priya', [12, 7]); } // and then it's too dark to see which way she went
    const real = s.relief.room === 'corridor' ? 'kitchen' : g.rnd() < 0.5 ? 'kitchen' : 'corridor', fake = real === 'kitchen' ? 'corridor' : 'kitchen';
    g.place('priya', real === 'kitchen' ? 'kitchen' : 'corridor', null, true); const pos = { kitchen: [13, 11], corridor: [11, 6] };
    const order = g.rnd() < 0.5;
    const A = () => g.say('priya', 'Can you open the door? It\u2019s locked. Why\u2019s it locked? There\u2019s somebody out here with me.', { at: P.pos, mood: 'scared', noFace: true });
    const B = () => g.say('priya', old, { at: pos[fake], quiet: true, noFace: true, wrong: true, swap: g.isAltered(6) ? ['fourteen', 'fifteen'] : null });
    if (order) { await A(); await B(); } else { await B(); await A(); }
    // If one of the others is in there with her, they'd say so. And if they're in the other room, they'd say that.
    { const by = r => g.team().find(u => u.id !== 'priya' && !u.fading && !u.outside && !g.frozen(u) && g.roomOf(u) === r), w = by(real), x = w || by(fake); if (x) await g.say(x.id, w ? { graham: 'She\u2019s in here with me. I can hear her teeth going.', callum: 'She\u2019s in here. Somebody\u2019s got hold of my sleeve, and I really hope it\u2019s her.' }[x.id] : { graham: `There\u2019s nobody in the ${fake} but me.`, callum: `I\u2019m in the ${fake}. She isn\u2019t. I don\u2019t think she is.` }[x.id], { mood: 'scared' }); }
    const letIn = async g => { await g.walkTo('priya', [17, 7]); };
    await g.decide({ id: 'priyas', kind: 'big', prompt: `Priya\u2019s in the kitchen. Priya\u2019s in the corridor.`, options: [
      { id: real, s: `Open the door to the one in the ${real}`, facts: [28], run: async g => { await letIn(g); await g.say('priya', 'Thank you. Did you hear her? Did you hear me? Which one of us did you hear?'); g.trust(P, 6); } },
      { id: fake, s: `Open the door to the one in the ${fake}`, facts: [], run: async g => { await letIn2(g, fake); } },
      { id: 'neither', s: 'Keep the door shut', needs: 'calm', run: async g => { g.trust(P, -18); g.fear(P, 26); await g.say('priya', 'You can hear me. I know you can hear me.', { mood: 'cold' }); } },
      { id: 'repeat', s: 'Both of you, say this back to me: breaker six, road three.', u: 'Can you both say something back to me? Breaker six, road three.', needs: 'calm', facts: [19], run: async g => {
        g.you.ready += 5; await g.say('priya', '', { at: pos[fake], ms: 2600, wrong: true, noFace: true, quiet: true });
        await g.say('priya', 'Breaker six, road three. Why am I saying that? Why have you got me saying that?', { at: P.pos }); await letIn(g); g.trust(P, 8); g.conf(5); g.fearAll(4); await g.chat(['callum', 'priya'], [['callum', 'So who was the other one?', '~'], ['priya', 'Don\u2019t.', '~']]); } }].sort(() => order ? 1 : -1) });
  } else {
    await g.say('priya', old, { at: [13, 11], quiet: true, noFace: true, wrong: true });
    await g.say(g.team()[0]?.id || 'you', f.priyaHome ? { graham: 'Priya went home. I watched her go.', callum: 'Priya\u2019s gone home, though. Hasn\u2019t she?', you: 'You went home.' }[g.team()[0]?.id || 'you'] : { graham: 'Who\u2019s that?', callum: 'Who is that?', you: 'You\u2019re gone.' }[g.team()[0]?.id || 'you'], { mood: 'scared' });
    await g.decide({ id: 'priyas', kind: 'big', prompt: 'Somebody in the kitchen sounds like Priya.', options: [
      { id: 'in', s: 'Open the door to her', run: async g => { await letIn2(g, 'kitchen'); } },
      { id: 'neither', s: 'Keep the door shut', facts: [26], run: g => { g.conf(2); } },
      { id: 'repeat', s: 'Say this back to me: breaker six, road three.', u: 'Could you say something back? Breaker six, road three.', facts: [19], needs: 'calm', run: async g => { await g.say('priya', '', { at: [13, 11], ms: 2600, wrong: true, noFace: true, quiet: true }); g.conf(4); s.relief.next += 4; } }] });
  }
}
async function letIn2(g) {
  const s = g.s; s.relief.on = true; s.relief.room = 'control'; s.relief.next = s.t + 6; g.io.fx('scare'); await g.io.relief('move', 'control', g); g.fearAll(22); g.setback(9, 'priyas'); g.collapse();
}

async function finish(g) {
  const s = g.s, io = g.io;
  s.power = 'main'; s.lights = {}; s.emOut = {}; s.iso = {}; s.phones = true; s.phantoms = []; s.torch = null; s.todo = []; const was = s.relief.room; s.relief.on = false;
  io.fx('mainsback'); io.sync(g); io.music('hum'); await io.wait(900);
  await io.first('desk', g);
  const team = g.team(), n = team.length + 1, sayer = team.find(u => u.id === 'priya') || team[0], knew = g.noted(28);
  if (sayer?.id === 'priya') await g.say('priya', knew || n < 2 ? `Lights! Who\u2019ve I got? One, ${['two', 'two, three', 'two, three, four'][n - 2] || 'two'}. That\u2019s right. Is that right? That\u2019s right.` : `Lights! Who\u2019ve I got? One, ${['two', 'two, three', 'two, three, four'][n - 2] || 'two'}, ${['three', 'four', 'five'][n - 2] || 'three'}.`);
  else if (sayer) await g.say(sayer.id, sayer.id === 'graham' ? 'That\u2019s the mains back. Nobody touch anything.' : 'Oh, thank goodness. Hello, lights.');
  else await g.say('you', 'The lights are on. There\u2019s nobody here.');
  await io.finale({ knew, count: n }, g);
  await g.say('relief', s.name.split('').map((c, i) => i % 3 === 0 || c === ' ' ? c : '\u2009_\u2009').join(''), { style: 'relief', at: 'desk', slow: true });
  await io.first(null, g);
}
const f_ = g => g.s.flags;
export { near, letIn2 };
