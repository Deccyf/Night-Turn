// NIGHT THREE'S SHOWDOWN: THE BIG ONE. One signalling fault, and everything that hangs off it.
// Leave a job once and it's about to split. Leave it twice and there are two of it. Nobody can keep up, and that's the point:
// it only stops when all of you go for the cause at the same time, and let everything else burn for a round.
// Fairness: there are six stations. Anything at Tarrow Halt isn't real.
import { ABILITIES } from '../core/abilities.js';
import { PEOPLE, TEAM } from './people.js';
import { showdown, jobs, P } from './boss.js';
const FIT = { graham: ['fleet', 'track'], priya: ['crew'], callum: ['info'], you: [] }, WHO = { fleet: 'graham', track: 'graham', crew: 'priya', info: 'callum' }, MAX = 8;
// [id, what it is, where, whose sort of job]
const POOL = [
  ['b3doors', 'Doors stuck shut', 'Thornholt', 'fleet'], ['b3lift', 'Lift stuck again', 'Merrowby', 'info'], ['b3guard', 'Train with no guard', 'Cold Ashing', 'crew'], ['b3branch', 'Branch on the rails', 'Vennor Road', 'track'], ['b3screens', 'Screens gone blank', 'Pell Street', 'info'], ['b3flat', 'Flat battery', 'the depot', 'fleet'], ['b3keys', 'Driver’s lost his keys', 'Merrowby', 'crew'], ['b3gate', 'Crossing gate jammed', 'Cold Ashing', 'track'],
  ['b3wrong', 'Platform told wrong', 'Thornholt', 'info'], ['b3late', 'Crew stuck in a taxi', 'Vennor Road', 'crew'], ['b3horn', 'Horn won’t stop', 'Saltry Junction', 'fleet'], ['b3tick', 'Ticket gates shut', 'Pell Street', 'info'], ['b3both', 'Two crews, one train', 'Saltry Junction', 'crew'], ['b3wire', 'Cable down', 'Thornholt', 'track'],
], FAKE = [['b3hall1', 'Train waiting', 'Tarrow Halt', 'crew'], ['b3hall2', 'People on the platform', 'Tarrow Halt', 'info'], ['b3hall3', 'Doors stuck open', 'Tarrow Halt', 'fleet']];
const mk = ([id, name, place, kind], x = {}) => ({ id, name, place, kind, age: 0, half: false, ...x });
const on = g => g.boss?.id === 'big', MORE = ['Nothing new’s coming.', 'One more’s coming.', 'Two more are coming.', 'Three more are coming.', 'Four more are coming.'];
export async function bigBoss(g, start) {
  const s = g.s, io = g.io, f = s.flags, D = g.opts.difficulty, fakes = [...FAKE], pool = [...POOL].sort(() => g.rnd() - 0.5), next = B => { const q = pool.shift(); if (q) B.live.push(mk(q)); return q; };
  const B = {
    id: 'big', name: 'The Big One', sub: 'Leave it, and there are two of it', rounds: 8, mins: 3, live: start.map(x => ({ age: 0, half: false, ...x })), layers: 3, know: false, all: false, tried: 0,
    acts: jobs(g, ['b3_all', 'b3_fix', 'b3_drop', ...(f.fifth && !f.took ? ['b3_give'] : []), 'steady'], { graham: ['b3_fix'], priya: ['b3_fix', 'favour'], callum: ['b3_fix'] }),
    async open(g) {
      await g.goal('Get the railway back before the first train'); io.fx('storm', 3); io.fx('ring', 'desk'); await io.wait(700);
      await g.say('wendy', 'Saltry panel. All of my signals have gone red at once, Control, and so has my kettle. I can move nothing until it is found.', P);
      await g.one({ callum: 'It’s all coming off the same thing, isn’t it? Every time I look, there’s another one.', priya: 'There’s another one. And another one. They’re having babies.', graham: 'That’ll be one fault, and everything else is hanging off it.' }); io.hint?.('b3', g);
    },
    plan() { B.all = B.hands = false; },
    // How many new ones land at the end of this round, and it tells you. Nobody can plan for a number they can't see.
    due: g => Math.min(pool.length, D === 'easy' ? 1 + B.n % 2 : D === 'hard' ? 2 + B.n % 2 : 2) + ((B.n === 2 || B.n === 5) && fakes.length ? 1 : 0),
    view(g) {
      const real = B.live.length, hot = B.live.filter(i => i.age >= 1).length; return { score: real, near: real / MAX, track: Array.from({ length: MAX }, (_, k) => { const i = B.live[k]; return i ? { t: i.name, k: `job ${WHO[i.kind]}${i.age >= 1 ? ' hot' : ''}${i.half ? ' half' : ''}`, sub: `${i.place}${i.half ? '. Half done' : ''}` } : { t: '', k: k === MAX - 1 ? 'free last' : 'free' }; }),
        next: B.all ? `Everybody’s on the cause. ${B.layers > 1 ? MORE[B.due(g)] : ''}` : !real ? `The board’s clear. ${MORE[B.due(g)]}` : hot ? `${hot === 1 ? 'The red one splits' : `The ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][hot]} red ones split`} in two if you leave ${hot === 1 ? 'it' : 'them'}. ${MORE[B.due(g)]}` : `Nothing’s about to split. ${MORE[B.due(g)]}`, left: B.know ? `${real} of 8. The cause: ${B.layers === 3 ? 'not touched yet' : B.layers === 2 ? 'a third of the way' : 'nearly there'}` : `${real} on the board. Eight, and it all stops` };
    },
    async go(g) {
      if (B.all) {
        B.layers--; io.fx('dim'); const T = g.team().map(u => u.id);
        if (B.layers === 2) { await g.say('wendy', 'Saltry panel. Some of my signals are back. Whatever you have all just done, please do it again.', P); await g.one({ graham: 'There’s another box behind this one. There’s always another box.', priya: 'Some? After all that, we got some? All right. Again.', callum: 'We have to do that again, don’t we? Okay. I’m all right. I can do that again.' }); }
        else if (B.layers === 1) { await g.say('wendy', 'Saltry panel. I have all but one of them. The kettle has still not come back, but I am hopeful.', P); await g.one({ graham: 'One more go at it. Same again.', priya: 'One more. I can let things burn for one more go.', callum: 'That’s nearly it. That’s nearly all of it. Once more.' }, '~'); }
        else { B.over = 'fixed'; return; }
      }
      const was = B.live.length, grew = []; for (const i of [...B.live]) { if (i.false) { if (i.age++ >= 1) { B.live = B.live.filter(x => x !== i); io.caption(`“${i.name}, ${i.place}” takes itself off the board`, 'dark'); await io.wait(900); } continue; } if (i.age >= 1) { i.age = 0; const q = next(B); if (q) grew.push(q); } else i.age++; }
      if (B.layers > 0) for (let k = 0, n = D === 'easy' ? 1 + B.n % 2 : D === 'hard' ? 2 + B.n % 2 : 2; k < n; k++) { const q = next(B); if (q) grew.push(q); } if ((B.n === 2 || B.n === 5) && fakes.length) B.live.push(mk(fakes.shift(), { false: true }));
      if (grew.length) { io.fx('ring', 'desk'); io.caption(`on the board: ${grew.slice(0, 3).map(q => `${q[1].toLowerCase()} at ${q[2]}`).join(', ')}${grew.length > 3 ? ', and more' : ''}`, 'dark'); await io.wait(1100); } g.fearAll(3 + Math.max(0, B.live.length - 4) * 2);
      if (!B.know && B.n >= 2) { B.know = true; await g.one({ graham: 'We can do this all morning. It’s the junction box at Saltry. Fix that, and the rest of it goes away. It wants all of us, though, and we’d have to drop everything.', priya: 'Hang on. They’ve all got Saltry on them somewhere. It’s one box, isn’t it? It’s one stupid box. It’d take all of us to sort that out.', callum: 'Sorry, only, I’ve drawn a map, and every single line goes through the same box at Saltry. We’d all have to stop what we’re doing, though.', }); }
      if (B.live.length >= MAX) B.over = 'stopped'; else if (B.live.length >= 6 && was < 6) await g.one({ callum: 'There’s nearly no room left on the board.', graham: 'That’s the board nearly full.', priya: 'I’m running out of board. What happens when I run out of board?' }, '~');
    },
    last: () => 'held',
  };
  const gone = async () => { const d = left.find(i => i.id === 'driver'); if (left.some(i => i.id === 'units')) f.lateUnits = true; if (d) await d.bad(g); else { const x = left.find(i => i.bad); if (x) await x.bad(g); } };
  const how = await showdown(g, B); f.big = how; const left = B.live.filter(i => !i.false); f.cleared = (f.cleared || 0) + (B.done_ || 0);
  if (how === 'fixed') {
    io.fx('stormout'); io.fx('mainsback'); io.caption('the board clears. all of it, from the top down', 'soft'); await io.wait(1500); for (const i of left) await quiet(i, g); await g.say('wendy', 'Saltry panel. I have all of my signals, and a kettle. I would like it noted that I am smiling.', P);
    await g.one({ graham: 'One box. All that, and it was one box.', priya: 'We just stood there and let it burn. I’ve never let anything burn before. It was brilliant.', callum: 'We did it! We did it by not doing things!' }); g.conf(10); g.fearAll(-25); g.trustAll(7);
  } else if (how === 'held') {
    (f.lostJobs ||= []).push(...left.map(i => i.id)); io.fx('stormout'); await g.say('wendy', `Saltry panel. I have got ${left.length > 3 ? 'some' : 'most'} of my signals back. They came back on their own, which I do not care for.`, P); await g.one({ graham: 'It’ll do. It’s not fixed, but it’ll do.', priya: 'Is that it? Did it just get bored of us?', callum: 'Is it finished? It doesn’t feel finished. It feels like it’s having a rest.' }); await gone(); g.conf(1);
  } else {
    (f.lostJobs ||= []).push(...left.map(i => i.id)); f.bigStop = true; io.fx('stormout'); io.fx('deadair'); await io.wait(1300); io.caption('every train on the board stops, one after another', 'dark'); await io.wait(1400);
    await g.say('wendy', 'Saltry panel. Nothing is moving, Control. I have looked, and I do not believe that anything is going to.', P); await g.one({ graham: 'That’s the lot. That’s the whole railway stopped.', priya: 'It’s all stopped. All of it. I can hear how stopped it is.', callum: 'It’s gone quiet. I’ve been wanting it to go quiet all night, and I don’t like it.' }, { mood: 'scared' }); await gone(); g.setback(8, 'big'); g.fearAll(10);
  }
  return how;
}
const quiet = async (i, g) => { if (i.ok && !i.okd) { i.okd = true; await i.ok(g, 'you', true); } };
const pick = (g, q, l, u) => g.io.pickOne(q, l.map(i => ({ id: i.id, name: `${i.name}, ${i.place}`, text: [i.half ? 'Half done' : '', u && u !== 'you' ? (FIT[u].includes(i.kind) ? '' : `Not really ${PEOPLE[u].first}’s sort of job${i.half ? ', but one more go would do it' : '. It’d take two goes'}`) : '', i.age >= 1 ? 'About to split' : ''].filter(Boolean).join('. ') })), g);
const DID = {
  graham: ['That’s one down.', 'Sorted. Next.', 'Done. Don’t ask how.', 'That’s holding. I wouldn’t lean on it.'], priya: ['Done, and I was only slightly rude to him.', 'That one’s sorted.', 'Right, that’s one of them. Who’s next?', 'He’s on his way. He’s thrilled.'],
  callum: ['That’s that one. They were quite nice about it.', 'Done! I did one!', 'Okay, they know now. They’re not happy, but they know.', 'I’ve told them. I’ve told them twice.'], you: ['That’s that one done.', 'I’ve sorted that.', 'Done. What’s left?'],
};
const HALF = { graham: 'That’s half of it. It’s not my sort of thing.', priya: 'I’m half way through this one. I don’t know what I’m doing, but I’m doing it loudly.', callum: 'I’ve done half of that. I had to ask somebody what it was.', you: 'That’s half done. I need one more go at it.' };
Object.assign(ABILITIES, {
  b3_fix: { name: 'Sort one out', min: 1, boss: 'big', text: 'Takes one job off the board. People clear their own sort of job in one go, and anybody else’s in two.', why: g => !on(g) ? 'Not now' : g.boss.all ? 'They’re all on the cause' : g.boss.live.length ? '' : 'The board’s clear',
    async run(g, u) {
      const B = g.boss, fit = i => FIT[u.id].includes(i.kind), l = [...B.live].sort((a, b) => fit(b) - fit(a) || b.age - a.age || b.half - a.half), id = l.length > 1 ? await pick(g, `Which one for ${u.id === 'you' ? 'you' : PEOPLE[u.id].first}?`, l, u.id) : l[0].id, i = B.live.find(x => x.id === id); if (!i) return false; B.hands = true;
      if (i.false) { B.live = B.live.filter(x => x !== i); g.s.flags.wasted = (g.s.flags.wasted || 0) + 1; g.s.flags.halt = (g.s.flags.halt || 0) + (i.id === 'b3hall1' ? 1 : 0); g.fear(u, 12); g.conf(-4); await g.say(u.id, { graham: 'There’s nobody there. It rings, and somebody picks up, and then it’s wind.', priya: 'There isn’t a Tarrow Halt. I’ve just spent five minutes talking to a place that isn’t there.', callum: 'They said thank you, and then they asked when we’re coming. Where’s Tarrow Halt?', you: 'There’s no Tarrow Halt. Who was I just talking to?' }[u.id], { mood: 'scared' }); return; }
      if (fit(i) || i.half || u.id === 'you' && g.rnd() < 0.34) { B.live = B.live.filter(x => x !== i); B.done_ = (B.done_ || 0) + 1; g.conf(1); await g.say(u.id, g.vary('b3did' + u.id, DID[u.id]), { auto: 'quip' }); if (i.ok) { i.okd = true; await i.ok(g, u.id); } } else { i.half = true; i.age = 0; await g.say(u.id, HALF[u.id], { auto: 'quip' }); }
    } },
  b3_all: { name: 'Everybody, on the cause', min: 1, boss: 'big', text: 'All of you stop, and go for the box at Saltry Junction. It takes everybody’s go, and nothing else gets done. It needs doing three times.', why: g => !on(g) ? 'Not now' : !g.boss.know ? 'Nobody knows what the cause is yet' : g.boss.hands || TEAM.some(id => g.acted?.(id)) ? 'It needs all of you, and somebody’s already busy' : g.team().some(u => !g.state(u).ok) ? `It needs all of you, and ${PEOPLE[g.team().find(u => !g.state(u).ok).id].first} can’t` : '',
    async run(g) { const B = g.boss; B.all = true; const n = B.said = (B.said || 0) + 1; await g.say('you', n === 1 ? { s: 'Everybody stop. Leave it. All of it. We’re going for the box at Saltry, and we’re going now.', u: 'Can everybody stop what they’re doing? I think we all go for the box at Saltry.', k: 'Leave them. Leave all of them. The box. Just the box.' } : n === 2 ? { s: 'Right, drop it. The box at Saltry. All of us, again.', u: 'I think we go for the box again. All of us. Is that all right?', k: 'The box. Again. Everybody, again.' } : { s: 'Last one. Everybody on the box.', u: 'Once more on the box, everybody. I think this might do it.', k: 'Please be the last one. Everybody. Please.' });
      await g.one(n === 1 ? { priya: 'And we just let all this go? Properly let it go? All right. I’m letting it go.', callum: 'But there are people waiting. No. No, you’re right. Okay.', graham: 'About time. Get your coats on.' } : n === 2 ? { callum: 'I’m putting the phone down. I’m putting it down while it’s ringing.', priya: 'Let it ring. I’ve stopped hearing it.', graham: 'Right behind you.' } : { graham: 'Go on, then. Let’s see what’s in the last one.', priya: 'If there’s another box behind it, I’m going home.', callum: 'Okay. Last one. I’m holding the torch.' }, '~'); for (const u of g.team()) g.spend?.(u.id, 'the box at Saltry'); } },
  b3_drop: { name: 'Let one go', min: 1, boss: 'big', text: 'Decide not to do it, and say so. It comes off the board and doesn’t split. Somebody pays for it, and it goes in the log.', why: g => !on(g) ? 'Not now' : g.boss.all ? 'They’re all on the cause' : g.boss.live.length ? '' : 'The board’s clear',
    async run(g) { const B = g.boss, f = g.s.flags, id = await pick(g, 'Which one do you let go?', B.live), i = B.live.find(x => x.id === id); if (!i) return false; B.live = B.live.filter(x => x !== i); if (i.false) { f.spotted = (f.spotted || 0) + 1; g.conf(5); await g.say('you', { s: 'There’s no Tarrow Halt. Take it off the board.', u: 'I don’t think there is a Tarrow Halt. Can we take that off?', k: 'That isn’t anywhere. Take it off. Take it off.' }); return; } (f.dropped ||= []).push(i.id); g.conf(-1); if (i.drop) { await g.say('you', { s: `We’re not doing “${i.name}”. Tell them it’s a no, and tell them now.`, u: `We can’t do “${i.name}”. Somebody needs to tell them.`, k: 'We can’t. We can’t do that one. Sorry.' }); return i.drop(g); } await g.say('you', { s: `“${i.name}, ${i.place}.” We’re not doing that one. Tell them it’s a no.`, u: `We can’t do “${i.name}”, at ${i.place}. Somebody needs to tell them.`, k: `Not that one. We can’t do “${i.name}”. Sorry.` }); await g.one({ callum: 'I’ll tell them. I’ll say sorry from all of us.', priya: 'Fine. I’ll ring them. I’ll use my nice voice.', graham: 'Right you are.' }, '~'); } },
  b3_give: { name: 'Give one to the fifth line', min: 1, boss: 'big', text: 'It’s free. It says it’s free.', why: g => !on(g) ? 'Not now' : g.boss.all ? 'They’re all on the cause' : g.boss.live.some(i => !i.false) ? '' : 'Nothing waiting',
    async run(g, u) { const B = g.boss, f = g.s.flags, i = [...B.live].filter(i => !i.false).sort((a, b) => b.age - a.age)[0]; B.live = B.live.filter(x => x !== i); f.given = (f.given || 0) + 1; (f.givenIds ||= []).push(i.id); g.io.fx('given'); await g.io.wait(800); g.io.caption(`${i.place}: clear. nobody rang to say so`, 'dark'); g.conf(2); g.fearAll(-3); u.again = f.given < 3; } },
});
