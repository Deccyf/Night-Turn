// THE SHOWDOWNS. One at the end of each night, and everything else stops for it.
// It tells you what it's going to do next. Your team goes, with jobs they've only got for this. Then it does it.
// None of them can be killed, and losing one never ends the night. It leaves you worse off, and the next night knows.
// B: { id, name, sub, rounds, mins, acts: { graham: [ids] }, open(g), plan(g), go(g), view(g), over }
import { ABILITIES } from '../core/abilities.js';
import { PEOPLE, TEAM } from './people.js';
import { strayCat } from './cat.js';
export const P = { style: 'phone' }, R = { style: 'radio' };
export async function showdown(g, B) {
  const s = g.s, io = g.io, r = s.relief, was = { on: r.on, next: r.next }; s.timers = []; r.on = false; s.phantoms = []; g.boss = B; B.n = 0; B.over = null; g.stats.boss = B.id; g.still = false; g.phaseOn = true;
  for (const u of Object.values(s.units)) { u.ready = s.t; u.job = null; u.lured = null; }
  s.todo = []; B.redraw = () => show(g); io.music('boss'); await io.bossCard?.(B.name, B.sub, g); await B.open(g);
  while (!B.over && !s.over && B.n < B.rounds) {
    B.n++; await B.plan?.(g); show(g); for (const u of Object.values(s.units)) u.ready = s.t; g.phaseOn = true;
    await g.teamTurn(); if (s.over || B.over) break; await B.go(g); show(g); if (!B.over) await g.pass(s.t + (B.mins || 3));
  }
  const how = B.over || B.last?.(g) || 'held'; if (B.lost) { const w = B.lost(how); if (w) { g.because(...w); strayCat(g, true); } } g.boss = null; g.phaseOn = false; io.boss?.(null, g); r.on = was.on; r.next = Math.max(was.next, s.t + 4); for (const u of Object.values(s.units)) u.ready = s.t; (s.flags.bosses ||= {})[B.id] = how; g.stats.bossEnd = how; io.sync(g); return how;
}
export const show = g => { const B = g.boss; if (B) g.io.boss?.({ id: B.id, name: B.name, round: B.n, rounds: B.rounds, ...B.view(g) }, g); };
// If somebody's gone, their jobs are yours. You've still only got the one go.
export const jobs = (g, mine, l) => { const o = { you: [...mine] }; for (const id of TEAM) { if (g.unit(id).active) o[id] = l[id]; else o.you.push(...l[id].filter(a => a !== 'favour')); } return o; };
const on = (g, id) => g.boss?.id === id, other = (g, l) => g.one(l, '~');

// ================= NIGHT ONE: THE TRAIN NOBODY'S DRIVING =================
const LINE = ['Merrowby', 'the long curve', 'Thornholt', 'Thornholt hill', 'Cold Ashing', 'the cutting', 'Saltry Junction', 'the depot'], POS = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.86], STOPS = [2, 4, 6];
const WANT = {
  roll: { n: 3, say: 'It’s coming on steadily. Three places.' }, run: { n: 4, say: 'It’s picking up speed. Four places.' },
  dark: { n: 2, say: 'It’s turned its lights off. Nobody can slow it down until somebody finds it.' }, ring: { n: 3, say: 'It’s coming on three places, and it’s ringing your desk.' },
};
const cap1 = t => t[0].toUpperCase() + t.slice(1);
export async function trainBoss(g) {
  const s = g.s, io = g.io, f = s.flags, alive = id => s.units[id].active;
  const B = {
    id: 'z19', name: '5Z19', sub: 'Nobody’s driving it', rounds: 5, mins: 2.8, at: 0, slow: 0, talk: 0, lamps: 0, watch: {}, booked: [], want: null, buffer: 0,
    acts: jobs(g, ['b1_talk', 'b1_wendy', 'steady'], { graham: ['b1_power', 'b1_fill'], priya: ['b1_lamp', 'favour'], callum: ['b1_find', 'b1_book'] }),
    async open(g) {
      await g.goal('Keep 5Z19 out of the depot till it’s light'); s.line.trains = [{ id: '5Z19', unit: '019', at: 5, to: 5, state: 'held' }]; s.line.hold = 1e9; io.sync(g); await io.map('line', g, 5); io.fx('ring', 'desk'); await io.wait(700);
      await g.say('wendy', 'Saltry panel. Five Zulu One Nine is not at my signal any more. It has gone all the way back to Merrowby, and it has turned round.', P);
      if (!await g.chat(['graham', 'priya'], [['graham', 'It’s giving itself a run-up.'], ['priya', 'A run-up at what?', '~'], ['graham', 'At us.', '~']])) await g.one({ graham: 'It’s giving itself a run-up.', priya: 'Why would it turn round? What’s it turned round for?', callum: 'Is it going away? It isn’t, is it? It’s getting a run-up.' });
      await g.say('wendy', f.points ? 'I released my points for your first train, Control, as you asked. I am afraid that it can use them as well.' : 'My points are still secured. I do not think that it cares.', P); io.hint?.('b1', g);
    },
    plan(g) { B.slow = 0; B.found = false; const l = ['run', 'dark', 'ring', 'roll'].filter(k => k !== B.was && !(k === 'dark' && !alive('callum') && !B.acts.you.includes('b1_find'))); B.want = B.n === 1 ? 'roll' : g.pick(l); if (B.want === 'dark') io.caption('on The Line, 5Z19’s lights go out', 'dark'); },
    speed(g) { if (!B.want) return 0; const w = WANT[B.want].n + (B.cross ? 1 : 0) + ({ easy: 0, hard: B.n % 2 ? 0 : 1 }[g.opts.difficulty] || 0) - (g.team().length < 2 ? 1 : 0); return Math.max(0, w - B.slow); },
    view(g) {
      const hid = B.want === 'dark' && !B.found, sp = B.speed(g);
      return { score: B.at, track: LINE.map((t, i) => ({ t: cap1(t.replace(/^the /, '')), k: [i === B.at && !hid ? 'here' : '', i < B.at ? 'past' : '', B.watch[i] ? 'watch' : '', i === 7 ? 'home' : '', hid && i >= B.at && i < 7 ? 'maybe' : ''].join(' '), sub: B.watch[i] ? (B.watch[i] > B.n ? 'lamp on its way' : 'somebody’s watching') : i === 7 && B.buffer ? 'blocked' : '' })),
        next: B.slow ? sp ? `You’ve slowed it down. It’ll get ${['', 'one place', 'two places', 'three places', 'four places', 'five places'][sp]} now.` : 'You’ve stopped it, for now.' : B.want ? WANT[B.want].say : '', left: B.rounds - B.n ? `${['', 'One more round', 'Two more rounds', 'Three more rounds', 'Four more rounds', 'Five more rounds'][B.rounds - B.n]} till it’s light` : 'It’s nearly light' };
    },
    async go(g) {
      let n = B.speed(g); B.cross = false; const from = B.at; io.fx('zrush', n); await io.map('line', g, POS[Math.min(7, B.at + n)]);
      for (let k = 0; k < n && B.at < 7; k++) {
        if (B.at === 6 && B.buffer) { B.buffer = 0; io.caption('something heavy, a long way off. it’s found what Dez put in the way', 'dark'); continue; }
        B.at++; if (B.watch[B.at] > B.n) { delete B.watch[B.at]; B.late = B.at; } if (B.watch[B.at]) { const w = B.watch[B.at]; delete B.watch[B.at]; B.stopped = true; await io.wait(500); const l = ['They say it’s stopped. It’s right in front of them with nobody in it, and they’re not going to blink.', 'It’s stopped again. She says she can see the station through it. She says the dog won’t look.']; if (w) await g.say(alive('priya') ? 'priya' : g.team()[0]?.id || 'you', alive('priya') ? l[Math.min(1, B.seen = (B.seen ?? -1) + 1)] : 'It’s stopped. There’s somebody looking at it, and it’s stopped.'); break; }
      }
      const t = s.line.trains.find(t => t.id === '5Z19'); if (t) Object.assign(t, { at: POS[B.at], to: POS[B.at], state: 'held' }); io.sync(g); await io.wait(900);
      if (B.at >= 7) { B.over = 'in'; return; } io.caption(B.at === from ? `it’s still at ${LINE[B.at]}` : `it’s got to ${LINE[B.at]}`, 'dark'); g.fearAll(B.at >= 5 ? 9 : 5); if (B.late != null) { await io.wait(900); io.caption(`it went through ${LINE[B.late]} before anybody got there`, 'dark'); B.late = null; } if (B.at >= 5 && from < 5) await other(g, { graham: 'I can feel that through the floor.', callum: 'Can you hear that? Is that it? Can you hear it?', priya: 'The pens are moving. Why are all the pens moving?' });
      const w = B.want; B.was = w; B.want = null; B.slow = 0; if (w === 'ring') await ringing(g, B);
    },
    last: () => 'held', lost: how => how === 'in' && ['5Z19 got into the depot', null, B.talk ? `You\u2019d told it ${['', 'one', 'two'][B.talk]} of the three things it needed to hear.` : 'Nobody had told it that it didn\u2019t have to run any more.'],
  };
  const how = await showdown(g, B); f.z19 = how; await io.map('line', g, 2);
  if (how === 'rest') {
    s.line.trains = s.line.trains.filter(t => t.id !== '5Z19'); io.sync(g); await io.wait(1100); io.caption('it stops. then there’s only the line, where it was', 'soft'); await io.wait(900);
    await g.say('wendy', 'Saltry panel. I had a train on my board, Control, and now I do not. I have written down that it was cancelled. I hope that is right.', P); await g.you_('That’s right. It’s cancelled. Thank you, Wendy.', 'I think that’s right. Thank you.', 'It’s gone? Is it really gone?'); await g.one({ graham: 'All these years that’s been trying to get in.', priya: 'You just talked to it. You just told it to go home.', callum: 'It only wanted somebody to tell it. That’s quite sad, isn’t it?' }); g.conf(10); g.fearAll(-25); g.trustAll(6);
  } else if (how === 'held') {
    s.line.trains = s.line.trains.filter(t => t.id !== '5Z19'); io.caption('it slows down as the sky goes grey. by the next signal, you can see the rails through it', 'soft'); io.sync(g); await io.wait(1500);
    await g.say('wendy', `Saltry panel. Five Zulu One Nine got as far as ${LINE[B.at]}, and then it got light. There is nothing there now.`, P); await g.one({ graham: 'Same time tomorrow, I expect.', priya: 'Is that it? Is that us? Did we win?', callum: 'It’s gone. Is it gone? I’m going to keep looking until you tell me to stop.' }); g.conf(6); g.fearAll(-15); g.trustAll(3);
  } else {
    f.ready = false; f.zin = true; s.line.roads[3] = '019'; s.line.trains = s.line.trains.filter(t => t.id !== '5Z19'); io.fx('zsignal'); io.fx('dim'); io.sync(g); await io.wait(1000); g.setback(10, 'z19'); g.fearAll(14);
    await g.say('dez', 'Boss, something’s just come in with no lights on, and it’s gone straight onto road three. That’s where sixteen was. Boss, where’s sixteen gone?', P); await g.takeTrain(); await g.one({ graham: 'It got in. After all that.', priya: 'So it’s in there, with all the others? With Dez?', callum: 'I’m sorry. I thought it was listening to me. I really thought it was.' }, { mood: 'scared' });
  }
  await io.map('room', g); return how;
}
// It rings in Wendy's voice, with something she's already said. Anything you tell it, it uses.
async function ringing(g, B) {
  const s = g.s, io = g.io, l = [...s.said].reverse().find(l => l.who === 'wendy' && l.style === 'phone' && /Do you want|Is it to stay/.test(l.text))?.text || 'Saltry panel. Five Zulu One Nine is asking for a road again. Do you want it held, or do you want it let in?'; io.fx('ring', 'desk');
  const a = await g.decide({ id: 'b1ring', prompt: 'The desk phone’s ringing. It’s Wendy’s number.', options: [{ id: 'up', s: 'Pick it up' }, { id: 'leave', s: 'Let it ring' }] }); if (a === 'leave') { io.caption('it rings for a long time', 'dark'); g.fearAll(5); return; }
  await g.say('wendy', l, { ...P, wrong: true, quiet: true });
  await g.decide({ id: 'b1said', prompt: '…', options: [
    { id: 'repeat', s: 'Repeat that back to me.', u: 'Could you repeat that back?', k: 'Can you say it back? Please?', facts: [19], run: async g => { await g.say('wendy', '', { ...P, ms: 2400, wrong: true, quiet: true }); io.caption('on The Line, it slows down. it’s thinking about it', 'dark'); g.conf(4); B.at = Math.max(0, B.at - 1); const t = s.line.trains.find(t => t.id === '5Z19'); if (t) t.at = t.to = POS[B.at]; io.sync(g); } },
    { id: 'stay', s: 'It stays where it is.', u: 'Can it stay where it is?', run: async g => { io.fx('click'); io.caption('the line goes dead. a long way off, something speeds up', 'dark'); B.cross = true; g.conf(-4); g.fearAll(6); } },
    { id: 'hang', s: 'Put the phone down.', run: g => { g.fearAll(3); } }] });
}
const ahead = B => STOPS.filter(i => i > B.at && !B.watch[i]), hid = g => g.boss.want === 'dark' && !g.boss.found;
const ASK = [
  { id: 'b1who', q: 'The cab phone’s picked up. Nobody’s breathing on it. What train is it?', facts: [16, 13], ok: 'Five Zulu One Nine. You’re unit 368 019.', no: ['Two Mike One Nine. You’re unit 368 009.', 'Five Zulu Nine One. You’re unit 368 019.'], yes: 'the humming on the line gets a bit quieter' },
  { id: 'b1when', q: 'It’s listening. What happened to it?', facts: [15], ok: 'You were scrapped in 2011. You don’t have to run tonight.', no: ['You were scrapped in 2001. You don’t have to run tonight.', 'You’re on the sheet for 05:48. You’re just early.'], yes: 'for a second, the speed on your screen says nought' },
  { id: 'b1road', q: 'It wants to know where it’s supposed to go.', facts: [17, 16, 2], ok: 'Road seven isn’t yours. 004 was on it. There’s no road for you here.', no: ['Road seven’s clear. 004 was never on it.', 'There are thirteen roads here. One of them’s yours.'], yes: 'the humming stops' },
];
Object.assign(ABILITIES, {
  b1_power: { name: 'Cut the power', min: 1, boss: 'z19', text: 'Takes the current off the line in front of it, so it has to coast. Two places slower. It won’t work twice running.', why: g => !on(g, 'z19') ? 'Not now' : hid(g) ? 'You don’t know where it is' : g.boss.cut === g.boss.n - 1 ? 'The breaker’s still hot' : '',
    async run(g, u) { const B = g.boss; B.cut = B.n; B.slow += 2; await g.say(u.id, u.id === 'graham' ? g.vary('b1power', ['That’s the current off in front of it. Let it coast.', 'It’s off. It can push itself, if it’s that keen.', 'Off again. I’ll have to let that breaker cool down.'], true) : 'I’ve turned the current off in front of it. I hope that was the right one.'); g.io.caption('the lights in here go down as well, and come back up', 'dark'); g.io.fx('dim'); } },
  b1_fill: { name: 'Block the way in', min: 1, boss: 'z19', text: 'Has Dez put a unit across the depot entrance. It’s one more thing to get past. You can only do it once.', why: g => !on(g, 'z19') ? 'Not now' : g.boss.filled ? 'There’s one there already' : '',
    async run(g, u) { const B = g.boss; B.filled = B.buffer = 1; if (u.id === 'graham') await g.say('graham', 'Dez? Put something heavy across the way in. I don’t care what. Something you don’t like.'); await g.say('dez', 'I’ve put unit twelve across it, boss. It isn’t pretty, but nothing’s getting past that in a hurry.', P); } },
  b1_lamp: { name: 'Send somebody with a lamp', min: 1, boss: 'z19', text: 'It won’t go past anybody who’s looking at it. They get there next round, and there are only two people near enough to ask.', why: g => !on(g, 'z19') ? 'Not now' : g.boss.lamps >= 2 ? 'There’s nobody else near enough' : ahead(g.boss).length ? '' : 'It’s past everywhere you could send them',
    async run(g, u) { const B = g.boss, i = await g.io.pickOne('Where should they stand?', ahead(B).map(i => ({ id: i, name: cap1(LINE[i]), text: i <= B.at + B.speed(g) ? 'It could be past here before they arrive' : '' })), g); if (i == null) return false; B.watch[i] = B.n + 1; const w = LINE[i]; await g.say(u.id, [`There’s a track man who lives by ${w}. He’s up. He’s always up. He’ll be there in a few minutes, with a lamp.`, `I’ve found a driver’s mum in ${w} who doesn’t mind going out. She’s taking the dog.`][B.lamps++]); } },
  b1_find: { name: 'Find it', min: 1, boss: 'z19', text: 'Works out where it is, now that it’s turned its lights off. The others can slow it down after that.', why: g => !on(g, 'z19') ? 'Not now' : hid(g) ? '' : 'You can see it',
    async run(g, u) { const B = g.boss; B.found = true; await g.say(u.id, u.id === 'callum' ? g.vary('b1find', [`I’ve got it. It’s at ${LINE[B.at]}. It’s got no lights on, but the announcements stop when it’s near them.`, `It’s at ${LINE[B.at]}. I can’t see it. I can just see where the rain isn’t.`]) : `It’s at ${LINE[B.at]}. I can see where the rain isn’t.`); } },
  b1_book: { name: 'Book it a stop', min: 1, boss: 'z19', text: 'Announces that it’s calling at the next station. It wants to be a real train, so it stops like one. One place slower. It won’t fall for the same station twice.', why: g => !on(g, 'z19') ? 'Not now' : hid(g) ? 'You don’t know where it is' : nextStop(g.boss) == null ? 'It’s tried all of them' : '',
    async run(g, u) { const B = g.boss, i = nextStop(B); B.booked.push(i); B.slow += 1; g.fear(u, 11); await g.say(u.id, g.vary('b1book', [`The train now approaching ${LINE[i]} is not in service. It’ll be stopping here for a minute. Please don’t get on it.`, `Good morning, ${LINE[i]}. The next train’s calling here, and here only. Please stand well back from it.`, `This is an announcement for the train. You’re stopping at ${LINE[i]}. It’s on the sheet. I’ve just put it on the sheet.`]), { style: 'tannoy' }); await g.one({ callum: g.vary('b1heard', ['It listened. It actually listened.', 'It’s slowing down. It’s actually slowing down for me.', 'I’ve never had a train do what I said before.']), priya: 'You just lied to a train, Callum.', graham: 'Well, I’ll be blowed.' }, '~'); } },
  b1_wendy: { name: 'Ring Wendy', min: 1, boss: 'z19', text: 'She can set the points against it, if you repeat it back right. Two places slower. It has to be near her, and she can’t do it twice running.', why: g => !on(g, 'z19') ? 'Not now' : g.boss.at < 3 ? 'It’s nowhere near her yet' : g.boss.pts === g.boss.n - 1 ? 'She’s only just put them back' : '',
    async run(g) {
      const B = g.boss, [ok, a, b] = g.vary('b1pts', [['Saltry Junction points, set for the siding, and not for the depot.', 'Saltry Junction points, set for the depot, and not for the siding.', 'Saltry Junction points, released for the siding and the depot.'], ['Saltry Junction points, set away from the depot, till 05:00.', 'Saltry Junction points, set for the depot, till 05:00.', 'Saltry Junction points, set away from the depot, till 04:30.'], ['Saltry Junction points, secured against Five Zulu One Nine.', 'Saltry Junction points, secured for Five Zulu One Nine.', 'Saltry Junction points, released against Five Zulu One Nine.']]); B.pts = B.n;
      await g.say('wendy', `Saltry panel. I can hold it off for a few minutes. Repeat this back to me. ${ok}`, P); const r = await g.decide({ id: 'b1back', prompt: 'Repeat it back to her.', options: [['ok', ok], ['a', a], ['b', b]].map(x => [g.rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, [id, s]]) => ({ id, s })) });
      if (r === 'ok') { B.slow += 2; await g.say('wendy', 'That is correct.', P); g.conf(2); } else { await g.say('wendy', 'That is not what I said. It is gone past my signal while we were talking.', { ...P, mood: 'cold' }); g.conf(-3); }
    } },
  b1_talk: { name: 'Talk to it', min: 1, boss: 'z19', text: 'Rings the cab. Nobody’s in there, but something always picks up. Get three things right and it hasn’t got a reason to come. It has to be near enough to hear you.', why: g => !on(g, 'z19') ? 'Not now' : g.boss.at < 2 ? 'It can’t hear you till it gets to Thornholt' : g.boss.talkN === g.boss.n ? 'It’s hung up' : '',
    async run(g) {
      const B = g.boss, Q = ASK[B.talk], r = await g.decide({ id: Q.id, kind: 'big', prompt: Q.q, pure: true, options: [['ok', Q.ok], ['a', Q.no[0]], ['b', Q.no[1]]].map(x => [g.rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, [id, s]]) => ({ id, s, ...(id === 'ok' ? { facts: Q.facts } : {}) })) }); B.talkN = B.n;
      if (r === 'ok') { B.talk++; B.slow += 1; g.conf(4); g.io.caption(Q.yes, 'soft'); await g.io.wait(900); if (B.talk >= 3) B.over = 'rest'; else if (B.talk === 1) await other(g, { graham: 'You’re talking to it. Are you allowed to talk to it?', priya: 'Did it answer? Don’t tell me if it answered.', callum: 'Is it listening? It’s listening, isn’t it?' }); }
      else { B.cross = true; g.conf(-5); g.fearAll(7); g.io.fx('click'); g.io.caption('it hangs up. a long way off, something speeds up', 'dark'); await g.io.wait(900); }
    } },
});
const nextStop = B => STOPS.find(i => i > B.at && !B.booked.includes(i)) ?? null;
