// Every ability: what it's called, how many minutes it takes, what stops it, what it does.
import * as M from './map.js';
import { FACTS } from '../content/facts.js';
import { PEOPLE } from '../content/people.js';
import { showOut } from '../content/gate.js';
import { AWAKE } from '../content/awake.js';
import { QUIET } from '../content/chat.js';
import { STROKE } from '../content/cat.js';
import { open, board, takeOn, letGo, giveIt, chase, announce, lend, lendable } from '../content/board.js';
import { searched, numbers } from '../content/secrets.js';

export const STARTING = {
  you:    ['ring', 'makecall', 'steady', 'walkround'],
  graham: ['diagnose', 'talk', 'panels', 'swap'],
  priya:  ['rollcall', 'favour', 'taxi', 'cover'],
  callum: ['screens', 'announce', 'listen', 'word'],
};
export const LEARN = { you: ['challenge', 'overrule'], graham: ['isolate', 'old'], priya: ['vouch', 'story'], callum: ['again', 'dead'] };
export const ROOM = { stairs: 'the stairwell', corridor: 'the corridor', control: 'the control room', equip: 'the equipment room', kitchen: 'the kitchen', roof: 'the roof' };

const HOUR = ['ten', 'eleven', 'midnight', 'one', 'two', 'three', 'four', 'five'];
const near = (a, b, d) => M.dist(a.pos, b.pos) <= d;
const book = g => [...(g.places?.() || []), ...numbers(g)];
const down = (g, k) => g.s.lock?.[k] && g.s.lock[k] > g.s.t ? 'You put that down till ten to five' : '';
const noPhones = g => down(g, 'phone') || (g.s.phones ? '' : 'The phones are dead');

const again = (g, x) => x.id !== 'priya' && !g.frozen(x) && !x.job && !x.lured && !x.fading && (!g.acted || g.acted(x.id) || x.ready > g.s.t + 3);

export const ABILITIES = {
  ...AWAKE, ...QUIET, ...STROKE,
  // ---- you ----
  ring: { name: 'Ring', min: 3, text: 'Phone a signaller, a driver or the depot.', why: g => noPhones(g) || (book(g).length ? '' : 'Nobody to ring right now'),
    async run(g, u, cmd) {
      const list = book(g); const id = cmd.target || await g.io.pickPlace(list, g); const p = list.find(x => x.id === id); if (!p) return false;
      const t = g.s.timers.find(t => t.label === 'Talk it through'); if (t && p.id === 'ellen') { t.t = g.s.t + 1; g.s.combos.talk = true; }
      g.rung = p.id; await p.run(g); g.rung = null;
    } },
  makecall: { name: 'Make the call', min: 3, text: 'Settle a problem or an argument now, and mean it.', why: g => g.openIssue ? '' : ![4, 5].includes(g.s.chapter) ? 'Nothing to settle yet' : g.s.t < (g.s.called || 0) ? 'You\u2019ve just said it' : '',
    async run(g) {
      if (g.openIssue) { const f = g.openIssue; g.openIssue = null; return f(g); }
      g.s.called = g.s.t + 15; const n = g.s.flags.speech = (g.s.flags.speech || 0) + 1;
      const L = g.speech || [{ s: 'Listen to me. We do this one thing at a time, and I\u2019ll tell you which.', u: 'Right. We\u2019ll do one thing at a time. We\u2019re all right.', k: 'It\u2019s fine. We\u2019re fine. Are we fine?' },
        { s: 'It\u2019s the same as before. Stay in the light, and keep your eyes on the door.', u: 'Stay in the light. That\u2019s all we have to do.', k: 'Stay where it\u2019s light. Is that light?' },
        { s: `It’s gone ${HOUR[Math.floor(g.s.t / 60)] || 'five'}. We’ve done the worst of it.`, u: 'Not long now. I think not long now.', k: 'What time is it? It was that time before, as well.' }]; await g.say('you', L[(n - 1) % L.length]); const by = g.team().filter(x => g.inRange(x) && !x.lured); if (by.length) { const x = g.pick(by); await g.say(x.id, g.vary('heard' + x.id + (g.level === 'shaken'), HEARD[x.id][g.level === 'shaken' ? 1 : 0])); }
      const d = { steady: -16, unsure: -9, shaken: 2 }[g.level];
      for (const x of g.team()) if (g.inRange(x)) { g.fear(x, d); if (d < 0) g.trust(x, 2); }
      if (d < 0) g.conf(2);
    } },
  steady: { name: 'Steady', min: 3, text: 'Calm someone within three squares.', why: (g, u) => down(g, 'people') || (g.team().some(x => near(x, u, 3) && (x.fear > 15 || x.lured)) ? '' : 'Nobody close enough who needs it'),
    async run(g, u, cmd) {
      const list = g.team().filter(x => near(x, u, 3)).sort((a, b) => !!b.lured - !!a.lured || b.fear - a.fear), id = cmd.target || (list.length > 1 ? await g.io.pickPerson(list.map(x => x.id), 'Who needs you?', g) : list[0].id);
      const x = g.unit(id); if (!x) return false;
      const f = Object.entries(FACTS).find(([n, f]) => f.who === id && g.s.seen.includes(+n) && g.noted(+n));
      const early = g.s.flags.early, [ask, back] = early ? EARLY : id === 'callum' && g.s.cat && f ? g.vary('steadycat', HERE) : id === 'graham' && g.s.night === 4 ? g.vary('steadylast', LAST) : g.vary('steady' + id + !!f, STEADY[id][f ? 1 : 0]);
      await g.say('you', ask);
      g.fear(x, f ? -70 : { steady: -45, unsure: -34, shaken: -18 }[g.level]); g.trust(x, f ? 10 : 5); x.lured = null; x.mind = null;
      await g.say(id, back, {});
    } },
  walkround: { name: 'Walk round', min: 4, text: 'Search the room you\u2019re in, properly.', why: () => '',
    async run(g, u) { if (u.id === 'you' && await searched(g, g.roomOf(u))) return; g.looking = true; await g.search?.(u, g.roomOf(u)); g.looking = false; } },
  challenge: { name: 'Challenge', min: 3, text: 'For when something that isn\u2019t one of you gets too close. It goes back a room.', why: g => !g.bold ? 'You don\u2019t sound sure enough' : g.s.t < (g.s.challenged || 0) ? 'It won\u2019t fall for that again yet' : g.s.relief.on && g.s.relief.room !== 'roof' ? '' : 'Nobody to challenge',
    async run(g) {
      await g.say('you', g.vary('challenge', ['You’re not on my rota. Go back.', 'This desk’s taken. Go back the way you came.', 'I know what you’re waiting for, and it isn’t me. Go back.', 'You’re not expected. Go back down.', 'I can see you. We can all see you. Go back.', 'There’s nothing for you in here. Back you go.', 'I’ve got a full rota, and you’re not on it. Go back.']));
      const back = { corridor: 'stairs', control: 'corridor', kitchen: 'corridor', equip: 'corridor', stairs: 'roof' }[g.s.relief.room];
      const was = g.s.relief.room; g.s.challenged = g.s.t + 30; g.s.relief.room = back; g.s.relief.next += 4; await g.io.relief('back', back, g);
      if (g.s.t < g.s.listen) { g.s.combos.trace = true; await g.say('callum', `Sorry. That was coming from ${ROOM[was]}. It\u2019s in ${ROOM[back]} now.`); }
      g.conf(3);
    } },
  overrule: { name: 'Overrule', min: 2, text: 'Make someone act now, whatever they feel. They\u2019ll remember it.', why: g => !g.bold ? 'You don\u2019t sound sure enough' : '',
    async run(g, u, cmd) {
      const id = cmd.target || await g.io.pickPerson(g.team().map(x => x.id), 'Who?', g), x = g.unit(id); if (!x) return false;
      await g.say('you', g.vary('overrule', [n => `${n}. Now. That’s not a request.`, n => `${n}. I’m not asking.`, n => `Up, ${n}. We’re doing this.`])(PEOPLE[id].first)); x.fear = Math.min(x.fear, 55); x.ready = g.s.t; x.mind = null; x.again = true; g.trust(x, -16); x.lured = null;
    } },
  showout: { name: 'Show them out', min: 3, text: 'Walk a visitor to the stairs and see them off.', why: () => '', async run(g, u) { return showOut(g, u); } },
  // ---- Night Three: the board ----
  take: { name: 'Pick one up', min: 0, text: 'Take a fault off the board and deal with it. They\u2019re tied up until it\u2019s done.', why: (g, u) => open(g).length ? '' : 'Nothing waiting', async run(g, u) { return takeOn(g, u); } },
  lend: { name: 'Lend a hand', min: 0, text: 'Help somebody with the job they\u2019re on. It gets done a good bit sooner, and it ties you both up till it is.', why: (g, u) => lendable(g, u).length ? '' : 'Nobody needs a hand', async run(g, u, cmd) { return lend(g, u, cmd.target); } },
  letgo: { name: 'Let one go', min: 1, text: 'Decide not to do it, and say so. Somebody pays for it, but they know where they stand.', why: g => open(g).length ? '' : 'Nothing waiting', async run(g) { return letGo(g); } },
  give: { name: 'Give one to the fifth line', min: 0, text: 'It\u2019s free. It says it\u2019s free.', why: g => g.s.flags.took ? 'You\u2019ve taken them back' : open(g).length ? '' : 'Nothing waiting', async run(g) { return giveIt(g); } },
  chase: { name: 'Chase somebody up', min: 1, text: 'Five minutes off the longest job anybody else is doing.', why: g => g.s.t < (g.s.flags.chaseT || 0) ? 'She\u2019s only just done that' : board(g).some(i => i.state === 'on' && i.who !== 'priya') ? '' : 'Nobody else is on anything', async run(g) { return chase(g); } },
  tellall: { name: 'Tell everybody', min: 2, text: 'Buys five more minutes on everything that\u2019s waiting. They won\u2019t believe it twice in a row.', why: g => g.s.t < (g.s.flags.annT || 0) ? 'They\u2019ve only just been told' : open(g).length ? '' : 'Nothing to tell them', async run(g) { return announce(g); } },
  // ---- Graham ----
  diagnose: { name: 'Diagnose', min: 3, text: 'Find the real fault, and an honest time to fix it.', why: g => g.canDiagnose?.() ?? '',
    async run(g, u) { return g.diagnose(u); } },
  talk: { name: 'Talk it through', min: 4, text: 'Guide someone through a fix by phone or by shouting. It comes right about ten minutes later.', why: (g, u) => g.canTalk?.(u) ?? '',
    async run(g, u) { return g.talkThrough(u); } },
  panels: { name: 'Walk the panels', min: 4, text: 'From the equipment room, get the power back to one room. It comes on a few minutes later.', why: (g, u) => g.s.power === 'main' || (g.s.power === 'half' && !Object.values(g.s.emOut).some(Boolean)) ? 'The power\u2019s fine' : g.roomOf(u) !== 'equip' ? 'He needs to be in the equipment room' : g.s.timers.some(t => t.label === 'Breaker') ? 'He\u2019s already on it' : '',
    async run(g, u) { return g.breaker(u, 5); } },
  swap: { name: 'Swap units', min: 4, text: 'Shuffle the depot by phone, so there\u2019s no gap to fill.', why: g => noPhones(g) || (g.canSwap ? g.canSwap() : g.s.t < (g.s.swapped || 0) ? 'The depot\u2019s still moving the last lot' : ![4, 5].includes(g.s.chapter) ? 'Every road\u2019s full' : ''),
    async run(g, u) {
      if (g.swapUnits) return g.swapUnits(u);
      g.s.swapped = g.s.t + 35;
      await g.say('graham', 'Unit twenty-one goes on the washer road. Unit ten goes in behind it. That leaves no gap, so nothing else can get in.');
      g.holdZ(16);
    } },
  isolate: { name: 'Isolate', min: 3, text: 'Cut a room off completely. Nothing gets through for a while. Then it stays dark.', why: (g, u) => g.roomOf(u) === 'equip' ? '' : 'He needs to be in the equipment room',
    async run(g, u, cmd) {
      const r = cmd.target || await g.io.pickRoom(['stairs', 'corridor', 'control', 'kitchen'], 'Cut the power to which room?', g); if (!r) return false;
      const dead = g.s.dead > g.s.t; g.s.iso[r] = g.s.t + (dead ? 22 : 15); g.s.lights[r] = false; g.s.emOut[r] = true;
      if (dead) { g.s.combos.blackout = true; for (const k of ['stairs', 'corridor', 'control', 'kitchen', 'equip']) { g.s.lights[k] = false; g.s.emOut[k] = true; } g.s.relief.held = g.s.t + 22; }
      await g.say('graham', dead ? 'That\u2019s everything off, all of it. Listen to that.' : 'That\u2019s everything off. There\u2019s nothing coming in, and there\u2019s nothing going out.');
    } },
  old: { name: 'Old knowledge', min: 3, text: 'He tells you one true thing that he\u2019s never told anybody.', why: g => g.s.flags.old ? 'He\u2019s said all he\u2019s going to' : '',
    async run(g) {
      g.s.flags.old = true; if (g.s.night > 1) { await g.say('graham', g.s.night === 2 ? 'My first week here, the old boy on your desk said, listen out for anybody who\u2019s got nothing new to say. I thought he meant the managers.' : 'I had a whole chat with Saltry on a fourth night, once, and I\u2019d had it on the Tuesday. Word for word. If it\u2019s really tonight, there\u2019s always something different in it.'); g.conf(4); return; } await g.say('graham', 'Unit nineteen had a fault booked on it when it went, and nobody ever closed it. You can\u2019t [[scrap]] a unit with a fault still open. We did it anyway, in [[2011]].', { facts: [15] });
      g.conf(4);
    } },
  // ---- Priya ----
  rollcall: { name: 'Roll call', min: 3, text: 'Check where everyone really is, and who\u2019s starting to go.', why: g => '',
    async run(g) {
      const s = g.s, who = roll(g, [g.you, ...g.team(), ...s.visitors.filter(v => v.guest && !v.double)]); // whoever's been let up counts as well
      const extra = s.relief.on && s.relief.room !== 'roof' ? (g.inRoom(s.relief.room).length ? g.vary('onemorehere', [n => ` No, hang on. That\u2019s one too many, in ${n}.`, n => ` And then there\u2019s one more, in ${n}, and I don\u2019t know who that is.`, n => ` That\u2019s right, except that I keep getting one too many in ${n}.`, n => ` So why do I get a different number when I just count the heads in ${n}?`]) : g.vary('onemore', [n => ` And who\u2019s that in ${n}? That\u2019s one more than I\u2019ve got.`, n => ` Then who\u2019s that in ${n}? I haven\u2019t got anybody in ${n}.`, n => ` And there\u2019s somebody in ${n}, and it isn\u2019t any of us.`, n => ` That\u2019s everybody. So who\u2019s that in ${n}?`, n => ` And there\u2019s one in ${n}, and I haven\u2019t got a name for that one.`, n => ` If that\u2019s all of us, somebody tell me who\u2019s in ${n}.`, n => ` And one in ${n}. That one\u2019s not ours.`]))(ROOM[s.relief.room]) : '';
      await g.say('priya', `${g.vary('count', ['Who\u2019ve I got?', 'Right, I\u2019m counting everybody.', 'Let me see who\u2019s here.', 'Roll call.', 'Nobody move. I\u2019m doing heads.', 'Hands up if you\u2019re here. No, don\u2019t, I\u2019ll look.', 'Right. Heads.', 'Hold on. I\u2019m counting, so nobody talk.', 'Who\u2019s where? Let me look.'])} ${who}.${extra}`); s.phantoms = [];
      for (const u of g.team()) if (u.fading && u.id !== 'priya') await g.say('priya', g.vary('goingname', [n => `And there\u2019s [[${n}]]. I nearly didn\u2019t count him. Why did I nearly not count him?`, n => `[[${n}]]. That\u2019s his name. I had to look at his desk to get it.`])(PEOPLE[u.id].full), { mood: 'scared' });
      if (extra) g.io.fx('mark', s.relief.room);
      if (s.t < (s.screens || 0)) { s.combos.headcount = true; await changed(g, 'priya', true); }
      s.rolled = s.t + 12;
    } },
  favour: { name: 'Ask a favour', min: 2, text: 'Get somebody who\u2019s already had their go to have another one. It costs a bit of their trust in you.', why: g => g.team().some(x => again(g, x)) ? '' : 'Nobody\u2019s had their go yet',
    async run(g, u, cmd) {
      const id = cmd.target || await g.io.pickPerson(g.team().filter(x => again(g, x)).map(x => x.id), 'Who should go again?', g), x = g.unit(id); if (!x) return false;
      await g.say('priya', g.vary('favour', [n => `${n}, you\u2019re not that busy. Can you go again for me?`, n => `${n}, can you do one more thing for me? It isn\u2019t a small thing.`, n => `${n}, I already owe you a favour. Can I make it two?`, n => `${n}, I wouldn\u2019t ask if I had anybody else. Can you go again?`])(PEOPLE[id].first)); await g.say(id, g.vary('favour' + id, OBLIGE[id])); x.ready = g.s.t; x.again = true; x.mind = null; g.trust(x, -5);
    } },
  taxi: { name: 'Taxi', min: 3, text: 'Send somebody across The Line. They get there about ten minutes later.', why: g => g.canTaxi ? g.canTaxi() : g.s.flags.tom ? 'Tom\u2019s already out there' : g.s.timers.some(t => t.label === 'Taxi') ? 'There\u2019s one on its way' : g.s.chapter === 4 ? '' : 'Nobody needs moving yet',
    async run(g) {
      if (g.sendTaxi) return g.sendTaxi();
      await g.say('priya', 'Tom\u2019ll be awake. He\u2019s always awake. I\u2019ll try his mobile. I\u2019ve got one bar. Go on. Go on.');
      g.after(9, 'Taxi', async g => { await g.say('priya', 'Tom\u2019s there now. He\u2019s standing at the junction with a lamp, and he says it won\u2019t come past while he\u2019s looking at it.'); g.s.flags.tom = true; g.holdZ(22); g.conf(2); }, { who: 'priya' });
    } },
  cover: { name: 'Find cover', min: 3, text: 'Get a driver for a train. It takes about ten minutes of ringing round.', why: g => g.canCover?.() ?? 'Every train has a driver',
    async run(g) { return g.findCover(); } },
  vouch: { name: 'Vouch', min: 3, text: 'She speaks up for people. You get one more turn to save anyone who fades.', why: g => g.s.flags.vouch ? 'She already has' : '',
    async run(g) { g.s.flags.vouch = true; for (const u of g.team()) if (u.fading) u.fading++; await g.say('priya', 'I know everybody in this room, every single one of them. If anybody asks, they can ask me.'); g.fearAll(-10); } },
  story: { name: 'Cover story', min: 3, text: 'She lies to a caller for you. It buys time.', why: g => noPhones(g) || (![4, 5].includes(g.s.chapter) ? 'Nobody to tell it to' : (g.s.flags.story || 0) > 1 ? 'Nobody believes it a third time' : ''),
    async run(g) { g.s.flags.story = (g.s.flags.story || 0) + 1; await g.say('priya', 'You\u2019ll have to hold, I\u2019m afraid. There\u2019s a, what is it, there\u2019s a possession. There\u2019s an engineering possession, until four o\u2019clock. Well, there is now.'); g.holdZ(20); g.conf(-4); } },
  // ---- Callum ----
  screens: { name: 'Screens', min: 3, text: 'Look for anything that\u2019s changed since you last looked.', why: g => '',
    async run(g) { g.s.screens = g.s.t + 12; const full = g.s.t < (g.s.rolled || 0); if (full) g.s.combos.headcount = true; if (g.s.chapter === 1) return g.screens1(); if (g.screensNow && await g.screensNow()) return; await changed(g, 'callum', full); } },
  announce: { name: 'Announce', min: 3, text: 'A calm voice over the speakers. Settles people, or buys time at the stations.', why: g => '',
    async run(g) {
      if (g.s.chapter === 1) return g.announce1(); if (g.announceNow && await g.announceNow()) return;
      const bad = g.unit('callum').fear > 60;
      await g.say('callum', bad ? g.vary('annbad', ['This is a staff announcement. Would whoever is on the stairs please\u2026 would whoever it is please go home. Thank you.', 'This is a staff announcement. There\u2019s nobody behind you. There\u2019s nobody behind you. Please don\u2019t look. Thank you.', 'This is a staff announcement. This is a staff announcement. Sorry. I\u2019ve forgotten what it was.', 'This is a staff announcement. The doors are all shut. If you can hear a door, it isn\u2019t one of ours. Thank you.', 'This is a staff announcement. Please keep your belongings with you. Please keep each other with you. Thank you.', 'This is a staff announcement. If you don\u2019t know whether you work here, please don\u2019t come in. Thank you.', 'This is a staff announcement. My hands are shaking, so this might be the wrong button. Thank you.', 'This is a staff announcement. Could everybody say something, so I know where you are? Thank you. That was only me.', 'This is a staff announcement. Everything\u2019s normal. I\u2019ve been asked to say that by me. Thank you.']) : g.vary('anngood', ['This is a staff announcement. Everyone’s doing really well. That’s it. That’s the announcement.', 'This is a staff announcement. If you can hear this, you’re still here. Well done.', 'This is a staff announcement. It’s only a building. It’s only the dark. Thank you for your patience.', 'This is a staff announcement. There’s half a packet of biscuits on my desk, and I’m not counting them. Thank you.', 'This is a staff announcement. It’ll be light in the morning. It always has been. Thank you.']), { style: 'tannoy' });
      g.fearAll(bad ? 6 : -14);
    } },
  listen: { name: 'Listen in', min: 2, text: 'He sits on the lines for a while. He\u2019ll tell you if a caller sounds wrong.', why: g => g.s.chapter < 3 ? 'Every line\u2019s quiet' : noPhones(g) || (g.s.t < g.s.listen ? 'He already is' : ''),
    async run(g) { g.s.listen = g.s.t + 22; await g.say('callum', g.vary('listen', ['I\u2019ll listen in on every line, and if somebody sounds like nobody, I\u2019ll say so.', 'I\u2019m listening in on all of the lines again. I\u2019ll put my hand up if it isn\u2019t a person.', 'I\u2019m listening in. I\u2019ll nod if they\u2019re real, and I\u2019ll shake my head if they\u2019re not.', 'I\u2019ve got every line in one ear. It\u2019s mostly humming. I think that\u2019s us.', 'I\u2019ll have a listen. You\u2019d be surprised how many people don\u2019t breathe.', 'Headphones on. If I pull a face, don\u2019t trust them.', 'I\u2019ll listen to all of them at once. It\u2019s like the sea, if the sea was cross.', 'I\u2019m on all the lines. If I hear anybody who isn\u2019t anybody, I\u2019ll wave.', 'I\u2019ll listen in. Nobody talk to me. Well, talk to me if it\u2019s important.'], true)); } },
  word: { name: 'Put the word out', min: 2, text: 'For a while everybody hears you, wherever they are.', why: g => g.s.t < g.s.wide ? 'Everybody can hear you already' : '',
    async run(g) { g.s.wide = g.s.t + 22; await g.say('callum', g.vary('word', ['I’ve put my phone on speaker and rung everyone else’s, so we can all hear each other the whole time.', 'I’ve rung everyone again. Leave your phones on speaker, and we’ll all hear each other.', 'All the phones are on speaker again. If you whisper, I’ll still hear you.'], true)); g.fearAll(-4); } },
  again: { name: 'Say that again', min: 3, text: 'Callum repeats one thing you\u2019ve lost. If he\u2019s frightened, he gets it wrong.', why: g => g.s.flags.again ? 'Once a chapter' : '',
    async run(g) {
      const s = g.s, lost = s.said.filter(l => l.facts.length && l.facts.some(f => !g.noted(f) && FACTS[f].q)).slice(-3); if (!lost.length) { await g.say('callum', 'You\u2019ve got it all written down. You have, honestly, all of it.'); return; }
      s.flags.again = true; const l = lost[0], f = l.facts.find(f => !g.noted(f));
      const wrong = g.unit('callum').fear > 45, t = wrong ? g.F(f).wrong[0] : g.F(f).a;
      await g.say('callum', `${l.who === 'callum' ? 'I' : l.who === 'you' ? 'You' : PEOPLE[l.who]?.first || 'They'} said. Hang on. ${FACT_AS_SAID[f] ? FACT_AS_SAID[f].replace('{a}', `[[${t}]]`) : `[[${t}]]`}. I think.`, { quiet: true });
    } },
  dead: { name: 'Dead air', min: 3, text: 'Every line goes silent. The Relief has no voice for a while.', why: g => noPhones(g),
    async run(g) { g.s.dead = g.s.t + 14; g.io.fx('deadair'); await g.say('callum', '\u2026', { style: 'phone' }); if (Object.values(g.s.iso).some(t => t > g.s.t)) { g.s.combos.blackout = true; g.s.relief.held = g.s.t + 18; } g.s.relief.next += 3; } },
};
const FACT_AS_SAID = { 1: 'In the morning it\u2019s {a}', 2: 'Roads at Eastmere, {a}', 6: 'Stairs, {a}', 9: 'The unit that failed was {a}', 10: 'People off, {a}', 17: 'On road seven, {a}', 22: 'Control room lights, breaker {a}', 27: 'Unit sixteen\u2019s on {a}', 24: 'Doors in the kitchen, {a}' };
const CHANGE = {
  24: ['Has the kitchen always had two doors?', 'How many doors has the kitchen got? It can\u2019t be two. Is it two?'],
  6: ['There\u2019s fifteen stairs on the plan. I thought someone said a different number.', 'This says there\u2019s fifteen stairs. That\u2019s not what I count.'],
  2: ['The depot\u2019s got thirteen roads on my screen. Was it always thirteen?', 'Thirteen roads? Who builds a thirteenth road?'],
  22: ['The panel drawing says breaker nine for in here. I don\u2019t know if that\u2019s new.', 'Is it breaker nine for in here? Was it always nine?'],
  17: ['Road seven\u2019s empty. It looks like it\u2019s been empty for years.', 'There was nobody on road seven, was there? Was it nobody?'],
  27: ['Unit sixteen\u2019s showing on road five. Is that right?', 'Unit sixteen\u2019s on road five? Who moved it?'],
  1: ['It says John Pellow for the morning. Do we know a John?', 'Who\u2019s John Pellow? Have I even got a John Pellow?'],
  10: ['It says thirty-nine people got off. One\u2019s gone from the count.', 'Thirty-nine people? Who\u2019s missing?'],
  9: ['It\u2019s got unit twelve down as the failed train now.', 'So was it unit twelve that failed? Was it?'],
  11: ['It says half five for the points now. Was it half five?', 'Half five for the points? Who said half five?'],
  12: ['Ellen\u2019s down to finish at quarter past two. That can\u2019t be right, can it?', 'Ellen\u2019s down to finish at quarter past two. She isn\u2019t allowed to drive till quarter past two.'],
  16: ['It says it asked for road four. I thought it was\u2026 no. It says four.', 'Did it ask for road four? I didn\u2019t think it was road four.'],
  31: ['The points are showing secured again.', 'Aren\u2019t the points released? I thought they were released.'],
  35: ['Unit sixteen\u2019s down as released at 05:21. Is that what he told us?', 'This says unit sixteen was released at 05:21. Was it?'],
};
async function changed(g, who, all) {
  const s = g.s, list = s.altered.filter(f => !g.noted(f) && CHANGE[f] && !(s.shown ||= []).includes(f)), n = list.slice(0, all ? 3 : 1);
  if (!n.length) { await g.say(who, g.vary('same' + who, who === 'callum' ? ['Nothing\u2019s changed. I\u2019ve looked twice. Well, three times.', 'No, it all matches. I\u2019d tell you if it didn\u2019t.', 'It\u2019s all the same. I\u2019m nearly sure it\u2019s all the same.', 'I\u2019ve gone down the whole lot with my finger. It\u2019s fine. The screen\u2019s a bit smeary now.', 'It\u2019s the same. I was half hoping it wouldn\u2019t be, and then I felt bad.', 'Everything\u2019s where it was the last time I looked.', 'All the same. I said it out loud as I went, so sorry if that was annoying.', 'Nothing\u2019s different. I even turned it off and on.', 'It\u2019s the same on both screens. I\u2019ve got two screens now. I feel very important.', 'No, nothing. I\u2019d bet my lunch on that. I\u2019ve eaten my lunch.'] : ['Nothing\u2019s changed. Not that I can see, anyway.', 'I\u2019ve had a look, and nothing\u2019s moved.', 'It\u2019s the same as it was before. I don\u2019t like it, but it\u2019s the same.', 'No change. I don\u2019t know if that\u2019s good.', 'Same as last time. I\u2019ll take that.', 'It\u2019s all as it was. I counted it twice, so you don\u2019t have to ask.'])); return; }
  for (const f of n) { s.shown.push(f); await g.say(who, CHANGE[f][who === 'callum' ? 0 : 1], { quiet: true }); }
  g.conf(1);
}
// What they say when Priya asks a favour.
const OBLIGE = {
  graham: ['Go on, then. Since you asked nicely.', 'That\u2019s another one you owe me.', 'I\u2019m getting up. I\u2019m not running.'],
  callum: ['Yeah, okay. I don\u2019t mind.', 'Okay. You always say it\u2019s the last one.', 'I was just about to sit down. No, it\u2019s fine. I\u2019ll go.'],
};
// What somebody says when you've spoken to the whole room. The second list is for when you sounded as bad as they feel.
const HEARD = {
  graham: [['Right you are.', 'That\u2019ll do for me.', 'Heard. Carry on, then.'], ['You want to sit down for a minute.', 'I\u2019d feel better if you\u2019d sounded surer than that.']],
  priya: [['All right. I can do that.', 'Say that again in an hour, will you? I\u2019ll need it again in an hour.', 'All right, all right. I\u2019m with you.'], ['Are you all right? You don\u2019t sound all right.', 'That didn\u2019t help, you know. I wanted it to.']],
  callum: [['Okay. That helps, actually.', 'Okay. Thank you. I needed somebody to say something.', 'Okay. I\u2019m all right if you\u2019re all right.'], ['Sorry, but you\u2019re scaring me a bit.', 'Are you okay? You\u2019ve gone a funny colour.']],
};
// What you say to steady somebody, and what they say back. The second list is for when you've written down something they told you.
const STEADY = {
  graham: [[['Graham. Give me a unit number. Any unit number.', 'Unit twenty-one. It\u2019s got a bad compressor. Right. I\u2019m back with you.'], ['Graham. What\u2019s the worst one in the fleet?', 'Unit seven. It\u2019s always unit seven. Right. I\u2019m all right now.'], ['Graham. Hands flat on the desk. Breathe out.', 'I am breathing. I was doing it before you said.']],
    [['Graham. March, remember. You\u2019ve got till March, and I need you till six.', 'Six o\u2019clock, and then March. I can do six o\u2019clock.'], ['Graham. Who\u2019s going to look after your lists, if you don\u2019t?', 'Nobody is. That\u2019s the trouble. Right. I\u2019m back with you.']]],
  priya: [[['Priya. Look at me. Who\u2019s in this room? Count them.', 'There\u2019s you, there\u2019s me, and there\u2019s them. That\u2019s it. That\u2019s everybody. All right.'], ['Priya. Who\u2019s driving the first train?', 'Whoever I can find. I always find somebody. All right. I\u2019m all right.'], ['Priya. Put your feet on the floor. Can you feel the floor?', 'Yes. Yes, I can, and it\u2019s freezing. Thank you.']],
    [['Priya. How many stairs? Fourteen. You counted. You always count.', 'There are. There\u2019s always fourteen. All right.'], ['Priya. Who holds this place together?', 'I do. Obviously I do. All right.']]],
  callum: [[['Callum. In your own words. Not the announcement ones.', 'I\u2019m scared. That\u2019s it. That\u2019s the whole announcement. Sorry. I\u2019m all right now.'], ['Callum. What did you have for your tea?', 'Beans on toast. I burnt the toast. Sorry. I\u2019m all right now.'], ['Callum. Look at me, and not at the door.', 'Okay. I\u2019m looking at you. That\u2019s a bit better.']],
    [['Callum. Tell me about Tannoy. What\u2019s she doing right now?', 'She\u2019ll be asleep on the boiler, probably. Sorry. I\u2019m all right now.'], ['Callum. Who feeds Tannoy when you\u2019re on nights?', 'Next door does, and then she pretends that nobody\u2019s fed her. Sorry. I\u2019m all right now.']]],
};
const LAST = [['Graham. It\u2019s your last night. Let\u2019s get you to the end of it.', 'It is. Right. I\u2019m not going out like this.'], ['Graham. What are you doing on your first morning off?', 'Nothing. And then a bit more of it. Right. I\u2019m back with you.']];
const HERE = [['Callum. Look at Tannoy. What\u2019s she doing?', 'She\u2019s washing her foot. She isn\u2019t bothered at all. Sorry. I\u2019m all right now.'], ['Callum. Does Tannoy look worried to you?', 'No. She looks hungry. Sorry. I\u2019m all right now.']];
const EARLY = ['Callum. It\u2019s only six stations. Breathe out.', 'Okay. I\u2019m breathing out. It\u2019s only six stations. I\u2019m all right.'];
const roll = (g, list) => { const by = {}; for (const u of list) (by[g.roomOf(u)] ||= []).push(u.id === 'you' ? 'you' : u.id === 'priya' ? 'me' : PEOPLE[u.id]?.first || 'somebody'); return Object.entries(by).map(([r, n]) => `${n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n.at(-1) : n[0]}, in ${ROOM[r] || 'the yard'}`).map(t => t[0].toUpperCase() + t.slice(1)).map(t => t.replace('in the roof', 'on the roof')).join('. '); };
