// NIGHT FOUR'S SHOWDOWN: THE RELIEF. It's sitting in your chair, and it wants a handover for every night you've worked.
// One round a night. Your team buys you time, and then it asks. It only asks about things you were really told that night.
// Every round it's also going to do something else, whatever you answer, and it says what. So each of them has to choose: stop that, or help you with the question.
// The last question isn't in any notebook. DON'T TELL THE OWNER WHAT IT IS: he's asked to find out by playing.
import { ABILITIES } from '../core/abilities.js';
import { FACTS } from './facts.js';
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
import { showdown, jobs } from './boss.js';
const on = g => g.boss?.id === 'relief', SAFE = { 1: [2, 4, 7, 9, 10, 11, 12, 15, 22, 24], 2: [201, 204, 205, 206, 207, 212], 3: [301, 302, 303, 306, 308, 309], 4: [407, 408, 401, 402] }, NTH = ['', 'first', 'second', 'third', 'fourth'];
// The book you had that night, and what you were told. An older save hasn't got the second one, so it sticks to things everybody hears.
const nightOf = (g, n) => { let b = g.s.before; for (let k = 3; b && k > n; k--) b = b.before; return n === 4 ? { seen: g.s.seen } : b; };
export const pool = (g, n) => { const b = nightOf(g, n), ok = id => FACTS[id]?.q && !FACTS[id].dyn && FACTS[id].a && (n === 1 ? id < 200 : FACTS[id].night === n), l = (b?.seen || []).filter(ok); return b && l.length ? l : SAFE[n].filter(ok); };
// One true thing about you, from somebody who was there. It depends what you did.
export function aboutYou(g, id) {
  const s = g.s, b1 = nightOf(g, 1), b2 = nightOf(g, 2), b3 = nightOf(g, 3), L = {
    graham: [[s.early?.peg, 'You kept somebody\u2019s umbrella, because somebody might come back for it.'], [b1?.graham === 'let', 'You let me finish a story nobody\u2019s ever let me finish.'], [b2 && !b2.miss && b2.end === 'signedout', 'You signed every last one of them out. You checked the book twice.'], [1, 'You write everything down, and your handwriting\u2019s terrible.']],
    priya: [[b1?.promise === 'go', 'You said five o\u2019clock, and it was five o\u2019clock. Nobody\u2019s ever been on time for me before.'], [b3?.coat === 'promise' || b3?.promised, 'You promised somebody you\u2019d never met, and you meant it.'], [s.choices.cake === 'cut', 'You cut the cake into five. There are four of us.'], [1, 'You check the door every time you go past it, and you think nobody\u2019s noticed.']],
    callum: [[b1?.came, 'I couldn\u2019t move, and you came and got me. You came all the way down there.'], [b3?.ellen === 'safe', 'You got sixty-three people out of the dark, and you never said anything about it.'], [1, 'You\u2019ve never once told me to stop saying sorry.']],
  }[id]; return L.find(x => x[0])[1];
}
export async function reliefBoss(g) {
  const s = g.s, io = g.io, f = s.flags, any = () => [...g.team()].filter(u => !u.fading).sort((a, b) => b.trust - a.trust)[0]?.id || 'you', sit = on => { s.sits = on ? { pos: M.SPOTS.duty, as: 'relief' } : null; io.sync(g); };
  const B = {
    id: 'relief', name: 'The Relief', sub: 'It wants the handover', rounds: 4, mins: 3, right: 0, bad: 0, res: [], light: false, count: false, hear: false, wait: false, over_: false, hold: false, gone: 0, mem: {}, out: 0, threat: [],
    acts: jobs(g, ['b4_wait', 'b4_hold', 'steady'], { graham: ['b4_light', 'b4_mem'], priya: ['b4_count', 'b4_mem'], callum: ['b4_hear', 'b4_over'] }),
    async open(g) {
      await g.goal('Hand over all four nights, and get your chair back'); g.place('you', [21, 10]); s.units.you.face = [0, -1]; for (const id of TEAM) if (s.units[id].active) g.place(id, { graham: 'fleet', priya: 'crew', callum: 'info' }[id], [0, 1]); sit(true); io.fx('emptychair'); await io.wait(1700); io.caption('it\u2019s got your pen', 'dark'); await io.wait(1300);
      await g.one({ priya: 'It\u2019s just sitting there. It\u2019s sitting there like it works here.', callum: 'It\u2019s opened the log. It\u2019s turned back to the first page.', graham: 'It wants the handover. It\u2019s wanted it all along.' }, { mood: 'scared' });
      await g.say('you', { s: 'Then it can have one. All four nights, and then it gets out of my chair.', u: 'Then I suppose I give it one. All four nights.', k: 'All of it? It wants all of it? All right. All right.' }); io.hint?.('b4', g);
    },
    plan(g) {
      B.ask = false; B.light = B.count = B.hear = B.wait = B.over_ = B.hold = false; B.out = 0; if (B.n === 1) B.acts.you = B.acts.you.filter(a => a !== 'b4_mem'); // only they can remember it for you
      const free = g.team().filter(u => !u.fading).sort((a, b) => a.trust - b.trust)[0], l = ['light', 'book', 'voice', ...(free ? ['name', 'name'] : [])], D = g.opts.difficulty, n = D === 'easy' ? (B.n > 2 ? 1 : 0) : D === 'hard' ? 2 : B.n > 1 ? 2 : 1;
      B.mark = free?.id; B.threat = []; while (B.threat.length < n) { const k = g.pick(l.filter(k => !B.threat.includes(k) && (k !== B.last_ || l.length < 4))); if (!k) break; B.threat.push(k); } B.last_ = B.threat[0];
    },
    view: g => ({ score: B.right, near: 0.3 + B.bad * 0.2, track: [1, 2, 3, 4].map(n => ({ t: ['', 'Night One', 'Night Two', 'Night Three', 'Night Four'][n], k: B.res[n] === 1 ? 'good' : B.res[n] === 0 ? 'past' : n === B.n ? 'here' : '', sub: B.res[n] === 1 ? 'handed over' : B.res[n] === 0 ? 'not good enough' : '' })).concat({ t: 'Six o\u2019clock', k: 'home' }),
      next: B.ask ? '' : `It\u2019ll ask about your ${NTH[B.n] || 'last'} night. ${B.threat.filter(k => !stopped(B, k)).map(k => THREAT[k].say(B)).join(' ') || (B.threat.length ? 'Nothing else it\u2019s trying is going to work.' : '')}`, left: B.bad ? `It\u2019s taken ${B.bad === 1 ? 'one thing' : ['', '', 'two things', 'three things', 'four things'][B.bad]}` : 'It hasn\u2019t taken anything yet' }),
    async go(g) {
      B.ask = true; const n = B.n; for (const k of B.threat) { if (s.over) return; if (stopped(B, k)) { io.caption(THREAT[k].no(B), 'soft'); await io.wait(1300); } else await THREAT[k].yes(g, B); }
      const l = pool(g, n).filter(id => !(B.used ||= []).includes(id)), id = g.pick(l.length ? l : pool(g, n)), F = FACTS[id]; B.used.push(id); let w = [...F.wrong]; io.caption(`it turns to the ${NTH[n]} night`, 'dark'); await io.wait(1000);
      w = w.sort(() => g.rnd() - 0.5).slice(Math.min(B.out, w.length - 1)); // what the others have already ruled out
      if (B.hear && w.length > 1) { const out = w.splice(Math.floor(g.rnd() * w.length), 1)[0]; const c = s.units.callum.active; await g.say(c ? 'callum' : any(), `It isn\u2019t \u201c${out.toLowerCase().replace(/^./, c => c.toUpperCase())}\u201d. I heard it breathe in when it thought about that one.`, { mood: 'scared' }); }
      for (let t = 0; t < 2; t++) {
        const opts = [F.a, ...w].map(v => [g.rnd(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]), a = await io.handover({ q: F.q, options: opts, id }, g); (s.asked ||= []).push(id);
        if (a === F.a) { B.right++; B.res[n] = 1; g.conf(4); g.fearAll(-5); io.fx('sign'); io.caption(['it writes that down. it takes one hand off your desk', 'it turns the page, and pushes your mug back towards you', 'it puts your pen down', 'it closes the log'][Math.min(3, B.right - 1)], 'soft'); await io.wait(1500); return; }
        if (B.wait && !t && w.length > 1) { w = w.filter(x => x !== a); io.caption('it starts to write, and stops. it\u2019s waiting for you to think again', 'dark'); await io.wait(1400); continue; } break;
      }
      B.res[n] = 0; B.bad++; g.conf(-5); io.fx('strike'); g.fearAll(B.light ? 4 : 10);
      // what it takes: a line, then one of you, then your own name
      const free = g.team().filter(u => !u.fading).sort((a, b) => a.trust - b.trust)[0];
      if (B.bad === 1 || !free && B.bad === 2) { if (B.light) { io.caption('it reaches for your notebook. it doesn\u2019t like the light, and it leaves it', 'dark'); await io.wait(1300); } else { const i = s.book.findLastIndex?.(x => x.ink && !x.struck && !x.forged) ?? -1; if (i >= 0) { s.book[i].struck = s.book[i].rubbed = true; io.caption(`it\u2019s rubbed a line out of your notebook: \u201c${s.book[i].text.slice(0, 50)}\u201d`, 'dark'); } else io.caption('it looks in your notebook, and there\u2019s nothing to take', 'dark'); io.sync(g); await io.wait(1600); } }
      else if (B.bad === 2 || free && B.bad === 3) { if (B.count) { io.caption(`it looks at ${PEOPLE[free.id].first}. it gets as far as three, and has to start counting again`, 'dark'); await io.wait(1400); } else await g.fade(free.id); }
      else { f.nameless = true; io.sync(g); io.caption('your name\u2019s gone from the top of the page', 'dark'); await io.wait(1400); }
    },
    last: () => 'asked',
  };
  await showdown(g, B); if (s.over) return 'over'; if (g.team().some(u => u.fading)) { s.relief.held = 1e8; await g.phase({ last: true, done: g => !g.team().some(u => u.fading) }); s.relief.held = 0; if (s.over) return 'over'; }
  // ---- the last thing it asks ----
  io.music('none'); await io.wait(900); io.caption('it doesn\u2019t get up. there\u2019s one more', 'dark'); await io.wait(1700); await io.handover({ q: 'ONE TRUE THING ABOUT YOU', options: ['\u2003', '\u2003', '\u2003', '\u2003'], id: 'you' }, g); await io.wait(700); io.caption('there\u2019s nothing there to choose. none of them has got anything written on it', 'dark'); await io.wait(1900);
  const who = g.team().filter(u => u.trust >= 42 - B.right * 4).sort((a, b) => b.trust - a.trust).map(u => u.id).sort((a, b) => TEAM.indexOf(a) - TEAM.indexOf(b)); let ok = who.length > 0;
  if (ok) {
    io.music('sorrow'); for (const [i, id] of who.entries()) { await g.walkTo(id, [[22, 10], [20, 10], [19, 10]][i]); await g.say(id, aboutYou(g, id)); }
    await io.wait(500); io.fx('sign'); io.caption('it writes all of that down. it takes its time over it', 'soft'); await io.wait(1900);
  } else {
    const t = await io.write('self', 'Nobody says anything. Write it yourself. Your full name, and one true thing.', g); ok = !!t && t.toLowerCase().includes(g.first.toLowerCase()) && t.trim().split(/\s+/).length >= 4; io.fx(ok ? 'sign' : 'strike');
  }
  const how = ok && B.right >= (g.opts.difficulty === 'easy' ? 2 : 3) ? 'handed' : 'kept'; if (how === 'kept') g.because('You couldn\u2019t hand over all four nights', null, `It wanted four answers, and it got ${['none', 'one', 'two', 'three', 'four'][B.right]}.`); sit(false); f.nameless = false; (f.bosses ||= {}).relief = how; for (const u of g.team()) g.place(u.id, { graham: 'fleet', priya: 'crew', callum: 'info' }[u.id]);
  if (how === 'handed') { io.caption('it gets up. it pulls the chair out, and holds it for you', 'soft'); await io.wait(1800); g.place('you', 'duty'); io.sync(g); await g.say('you', { s: 'It\u2019s warm.', u: 'It\u2019s still warm.', k: 'It\u2019s warm. It\u2019s actually warm.' }); g.conf(10); g.fearAll(-30); g.trustAll(6); }
  else { f.slips = (f.slips || 0) + 1; io.caption('it gets up. it takes your pen with it', 'dark'); await io.wait(1700); g.place('you', 'duty'); io.sync(g); await g.say('you', { s: 'It\u2019s left the chair. It\u2019s cold.', u: 'The chair\u2019s cold. Why\u2019s it cold?', k: 'It\u2019s so cold. Who was in here?' }); g.setback(6, 'relief4'); }
  return how;
}
// What it's going to do as well, whatever you answer. Each one's got one person who can stop it.
const THREAT = {
  light: { by: 'light', say: () => 'It\u2019s got its hand over the light switch.', no: () => 'it presses the light switch. it presses it again', async yes(g, B) { const s = g.s; g.io.fx('dim'); g.io.fx('lightsout'); g.fearAll(16); g.conf(-3); g.io.caption('the lights go out. when they come back, it\u2019s a bit nearer', 'dark'); await g.io.wait(1700); } },
  book: { by: 'hold', say: () => 'It\u2019s reaching for your notebook.', no: () => 'it pulls at your notebook. you don\u2019t let go', async yes(g, B) { const s = g.s; for (let k = 0; k < 2; k++) { const i = s.book.findLastIndex?.(x => x.ink && !x.struck && !x.forged) ?? -1; if (i >= 0) s.book[i].struck = s.book[i].rubbed = true; } g.io.fx('strike'); g.io.sync(g); g.conf(-5); g.io.caption('it takes your notebook, rubs two lines out, and gives it you back', 'dark'); await g.io.wait(1900); } },
  voice: { by: 'over_', say: () => 'It\u2019s clearing its throat. It sounds just like you.', no: () => 'it opens its mouth, and all that comes out is the 05:48 to Merrowby', async yes(g, B) { B.wait = false; B.out = 0; g.conf(-6); g.io.fx('borrow'); g.io.caption('\u201cNo, I\u2019m fine on my own,\u201d it says, in your voice. everybody stops helping', 'dark'); await g.io.wait(2200); } },
  name: { by: 'count', say: B => `It\u2019s writing ${PEOPLE[B.mark].first}\u2019s name down.`, no: B => `it writes half of ${PEOPLE[B.mark].first}\u2019s name, and loses count`, async yes(g, B) { const u = g.unit(B.mark); if (u?.active && !u.fading) await g.fade(B.mark); } },
};
const stopped = (B, k) => !!B[THREAT[k].by];
const half = (g, u) => u.id === 'you' || u.trust >= 40 || g.rnd() < 0.5;
Object.assign(ABILITIES, {
  b4_light: { name: 'Keep the lights on', min: 1, boss: 'relief', text: 'It can\u2019t put the lights out, and being wrong won\u2019t cost you as much. He has to trust you to do it well.', why: g => !on(g) ? 'Not now' : g.boss.light ? 'They\u2019re holding' : '',
    async run(g, u) { const ok = g.boss.light = half(g, u); await g.say(u.id, u.id !== 'graham' ? 'I\u2019ll hold the breaker in.' : ok ? g.vary('b4light', ['They\u2019re staying on if I have to stand here with my thumb on it.', 'I\u2019ve got the lights. You talk to it.', 'Still on. Carry on.', 'Nobody\u2019s turning these off. Not tonight.']) : 'I\u2019ll do what I can. I\u2019m not promising.', ok ? {} : { mood: 'cold' }); } },
  b4_count: { name: 'Keep count', min: 1, boss: 'relief', text: 'She keeps saying everybody\u2019s name, over and over, so it can\u2019t write anybody\u2019s down. She has to trust you to do it well.', why: g => !on(g) ? 'Not now' : g.boss.count ? 'She\u2019s counting' : '',
    async run(g, u) { const ok = g.boss.count = half(g, u), T = g.team().filter(x => x.id !== 'priya').map(x => PEOPLE[x.id].first); await g.say(u.id, u.id !== 'priya' ? 'I\u2019ll keep count of us.' : ok ? g.vary('b4count', [`${T.join(', ')}${T.length ? ', ' : ''}me and you. I\u2019m going to keep saying it. Don\u2019t mind me.`, `Still here. All of us. ${T.join(', ')}${T.length ? ', ' : ''}me. You.`, 'I\u2019m counting. I\u2019ve got everybody. Go on.', 'Nobody move, I\u2019ve got you all in my head.']) : 'I\u2019ll count. I\u2019m not counting you, though.', ok ? {} : { mood: 'cold' }); } },
  b4_hear: { name: 'Listen to it', min: 1, boss: 'relief', text: 'He listens to it breathing, and tells you one answer that isn\u2019t right. He has to trust you to do it well.', why: g => !on(g) ? 'Not now' : g.boss.hear ? 'He\u2019s listening' : '',
    async run(g, u) { const ok = g.boss.hear = half(g, u); await g.say(u.id, u.id !== 'callum' ? 'I\u2019m listening to it.' : ok ? g.vary('b4hear', ['I\u2019m listening. It sounds like somebody waiting for a bus.', 'I\u2019ve got my headset on. I can hear it thinking.', 'Shh. Sorry. I\u2019m listening.', 'It\u2019s humming. I think it\u2019s nervous.']) : 'I can\u2019t really hear it. Sorry. I\u2019m not really trying.', ok ? {} : { mood: 'cold' }); } },
  b4_mem: { name: 'Ask what they remember', min: 1, boss: 'relief', text: 'They were there as well. They\u2019ll rule out one wrong answer, if they trust you. Each of them can only do it once.', why: (g, u) => !on(g) ? 'Not now' : g.boss.mem[u.id] ? 'That\u2019s all they can remember' : '',
    async run(g, u) { const B = g.boss; if (B.mem[u.id]) { await g.say(u.id, { graham: 'I\u2019ve told you all I\u2019ve got.', priya: 'That\u2019s all I can remember. I\u2019m sorry. I was asleep for some of it.', callum: 'I don\u2019t remember any more. Sorry.' }[u.id], { auto: 'quip' }); return false; } const ok = half(g, u); B.mem[u.id] = true; if (ok) B.out++; await g.say(u.id, ok ? { graham: `The ${NTH[B.n]} night? I remember that. There\u2019s one on there that\u2019s rubbish, and I\u2019ve put a line through it.`, priya: `Your ${NTH[B.n]} night? I was there. One of those is just wrong. I\u2019ve crossed it out for you.`, callum: 'I remember that one. Well, I remember what it wasn\u2019t. I\u2019ve crossed that off.' }[u.id] : { graham: 'I don\u2019t recall. I don\u2019t recall you being there, either.', priya: 'Why would I remember? Nobody told me anything.', callum: 'I don\u2019t know. I don\u2019t think I want to say.' }[u.id], ok ? {} : { mood: 'cold' }); } },
  b4_over: { name: 'Talk over it', min: 1, boss: 'relief', text: 'Turns the speakers on it, and reads out every train there is. It can\u2019t use your voice if nobody can hear it.', why: g => !on(g) ? 'Not now' : g.boss.over_ ? 'He\u2019s still going' : '',
    async run(g, u) { g.boss.over_ = half(g, u); await g.say(u.id, u.id !== 'callum' ? 'I\u2019ll put the announcements on, as loud as they go.' : g.boss.over_ ? g.vary('b4over', ['The train now standing at platform two is the 05:48 to Merrowby, calling at Saltry Junction, Cold Ashing, Thornholt, and everywhere else I can think of.', 'This is an announcement. It\u2019s quite a long one. Please stand well back from my friend.', 'We\u2019re sorry for any delay to your evening. We\u2019re not sorry for the noise.', 'If you see anything that doesn\u2019t look right, it\u2019s sitting in that chair.']) : 'I\u2019ll do it. I won\u2019t do it very loud, though.', { style: u.id === 'callum' && g.boss.over_ ? 'tannoy' : 'speech' }); } },
  b4_hold: { name: 'Hold on to your notebook', min: 1, boss: 'relief', text: 'Both hands. It can\u2019t take anything out of it this round.', why: g => !on(g) ? 'Not now' : g.boss.hold ? 'You\u2019ve got it' : '',
    async run(g) { g.boss.hold = true; await g.say('you', g.vary('b4hold', [{ s: 'That\u2019s mine. You can\u2019t have it.', u: 'I\u2019m going to hold on to this, if it\u2019s all the same to you.', k: 'No. No, that\u2019s mine.' }, { s: 'Keep your hands on your own side of the desk.', u: 'Please don\u2019t touch that.', k: 'Don\u2019t. Don\u2019t touch it.' }, { s: 'You\u2019ve had a look. That\u2019s enough.', u: 'I think you\u2019ve looked at that for long enough.', k: 'Stop looking at it. Stop it.' }])); } },
  b4_wait: { name: 'Make it wait', min: 1, boss: 'relief', text: 'If your first answer\u2019s wrong, you get to think again. It won\u2019t stand for it more than twice.', why: g => !on(g) ? 'Not now' : g.boss.wait ? 'It\u2019s waiting' : g.boss.waits >= 2 ? 'It won\u2019t wait again' : '',
    async run(g) { g.boss.wait = true; g.boss.waits = (g.boss.waits || 0) + 1; await g.say('you', g.vary('b4wait', [{ s: 'You\u2019ll wait till I\u2019ve finished.', u: 'Hang on. Let me think about it.', k: 'Wait. Please wait.' }, { s: 'I haven\u2019t said that\u2019s my answer yet.', u: 'Don\u2019t write anything down yet.', k: 'Not yet. Don\u2019t write it yet.' }, { s: 'No. We do this at my speed.', u: 'Could we go a bit slower?', k: 'Slow down. Slow down.' }, { s: 'Sit there, and wait.', u: 'Just give me a minute.', k: 'One minute. Just one minute.' }])); } },
});
