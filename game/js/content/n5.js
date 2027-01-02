// NIGHT FIVE, AND THE BIG SECRET. The owner asked for it, and called it Forced Overtime. He knows that there's a Night Five, and that the secret boss is at the end of it. He's asked NOT to be told how it's
// found, what the boss is, or what happens. Don't describe any of that to him, in a message, a commit or a page, unless he asks outright.
// How it's found: the rota you sign on with has always had a blank line at the bottom. Three ordinary bits of chat say what it's for (n2a.js, n3a.js, n4a.js).
// Once all four nights are done, the picture behind the menu has you in it, still at your desk. Write your own name on the blank line.
// Nobody ever points at any of that, and nothing anywhere says that it's been missed.
// The fairness rules are the health bar. It starts with no shadow and a clean bubble. You start with a shadow and a dirty one. It goes one way or the other.
import { at, clock } from '../core/game.js';
import * as N from '../core/notes.js';
import * as M from '../core/map.js';
import { ABILITIES } from '../core/abilities.js';
import { FACTS } from './facts.js';
import { PEOPLE, TEAM } from './people.js';
import { showdown } from './boss.js';
import { hush } from './n2a.js';
const P = { style: 'phone' }, NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth'], on = g => g.boss?.id === 'self';
export const SELF = { came: ['Somebody Came', 'You can\u2019t leave until you\u2019re relieved. It never said who had to do it.'], stayed: ['Two On', 'You only meant to sit with it until it had finished the page.'] };

// ---------- what's on the page ----------
// What it says, with the right answer in it or a wrong one. Most are the note itself with one thing changed. These ones need their own words.
const SAY = {
  24: a => a === 'One' ? 'The kitchen has one door' : `The kitchen has ${a.toLowerCase()} doors`,
  13: a => `There are ${a} units in the fleet`, 14: a => `Tom Vane has worked ${a} days in a row`, 207: a => `${{ 9: 'Nine', 4: 'Four', 8: 'Eight', 10: 'Ten' }[a]} pizzas were ordered for the night turn`, 209: a => `Hanne Quill has a bandaged ${a.replace(/^The /, '')} hand`,
  215: a => `${{ 11: 'Eleven', 10: 'Ten', 12: 'Twelve' }[a]} people walked from Vennor Road`, 306: a => `There were ${{ 14: 'fourteen', 13: 'thirteen', 15: 'fifteen' }[a]} cows`, 402: a => `Ivy Calder rang at ${a} to say that she\u2019d be late`, 404: a => a === 'She overslept' ? 'Ivy Calder was late because she overslept' : 'Ivy Calder was late because the road was flooded',
};
const SWAP = { 1: ['John Pellow', 'Joan Fellowes'], 4: ['Wendy Drake', 'Wanda Strake'], 7: ['Tango', 'Tiffany'], 15: ['2001'], 17: ['368 019', '368 014'], 24: ['Two', 'Three'], 31: ['Wendy Drake', 'Ellen Sharrock'], 204: ['Lionel Batt', 'Leonard Catt'], 205: ['Once', 'Three times'], 207: ['4', '8', '10'], 209: ['The right'], 213: ['Bobbin', 'Buttons'], 215: ['10', '12'], 216: ['Eastmere'], 217: ['Shut'], 301: ['Five', 'Seven'], 302: ['Six'], 303: ['62', '64'], 305: ['Ken Astley', 'Len Ashley'], 306: ['13', '15'], 308: ['Twice'], 309: ['15 March 2011', '14 May 2011'], 401: ['Ida Calder', 'Ivy Carder'], 404: ['She overslept'], 407: ['4471', '1447'] };
const NOT = [5, 6, 8, 18, 20, 202, 203, 210, 212, 214, 304, 408];
const shape = v => /^\d\d:\d\d$/.test(v) ? 't' : /^368 /.test(v) ? 'u' : /^Road \d/.test(v) ? 'r' : /^\d+$/.test(v) ? 'n' : '';
export const wrongs = id => SWAP[id] || FACTS[id].wrong.filter(w => shape(w) && shape(w) === shape(FACTS[id].a));
export function line(id, a) {
  const F = FACTS[id], v = a ?? F.a; if (SAY[id]) return SAY[id](v); if (v === F.a) return F.text;
  const i = F.text.toLowerCase().indexOf(F.a.toLowerCase()), was = F.text.slice(i, i + F.a.length); return F.text.slice(0, i) + (/^[a-z]/.test(was) ? v[0].toLowerCase() + v.slice(1) : v) + F.text.slice(i + was.length);
}
export const askable = id => !!FACTS[id]?.q && !FACTS[id].dyn && !NOT.includes(+id) && wrongs(id).length > 0;
const night = (g, n) => { if (n === 5) return { book: g.s.book, seen: g.s.seen }; let b = g.s.before; for (let k = 4; b && k > n; k--) b = b.before; return b; }, nightOf = id => id < 200 ? 1 : FACTS[id].night;
const wrote = (g, n, id) => g.linesFor(id, night(g, n)?.book || []).length > 0;
export function page(g, n, bad) {
  const all = Object.keys(FACTS).map(Number).filter(id => askable(id) && nightOf(id) === n), heard = new Set(night(g, n)?.seen || []); let l = all.filter(id => heard.has(id)); if (l.length < 3) l = [...l, ...all.filter(id => !l.includes(id)).slice(0, 3 - l.length)];
  const mix = a => a.map(x => [g.rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), mine = mix(l.filter(id => wrote(g, n, id))), rest = mix(l.filter(id => !mine.includes(id)));
  const false_ = bad ? (mine.length && (g.rnd() < 0.92 || !rest.length) ? mine.shift() : rest.shift()) : null, out = mix([...mine, ...rest]).filter(id => id !== false_).slice(0, false_ ? 2 : 3).map(id => ({ id, text: line(id) }));
  if (false_) { const w = g.pick(wrongs(false_)); out.push({ id: false_, text: line(false_, w), was: w }); } return mix(out);
}
// It can only say what's in your notebooks, or things you've said out loud this week.
const it = (g, text, o) => g.say('you', text, { wrong: !g.s.flags.itsReal, quiet: true, twin: true, ...o });
const me = (g, t, o) => g.say('you', t, g.s.flags.imNot ? { wrong: true, faded: true, ...o } : o);
const mine = (g, n) => (night(g, n)?.book || []).filter(x => x.text && !/signed on/i.test(x.text) && x.text.length > 8);
const went = (g, id) => { const b = g.s.before; return (b?.lost || []).includes(id) || b?.left === id; };

// ---------- NIGHT FIVE: FORCED OVERTIME ----------
// You're on by yourself, and so's it. It's been on the phone to everybody all night, being you. So before anybody'll do anything for you, you've got to prove which one you are,
// out of your four notebooks. Whoever believes you is on your side at the end (f.mine), and whoever doesn't won't pick up.
const SPOT = [18, 9], twinOf = g => g.s.visitors.find(v => v.double), call = async g => { g.io.fx('ring', 'desk'); await g.io.wait(800); }, know = (g, id, yes) => { (g.s.flags.mine ||= {})[id] = yes ? 1 : 0; g.conf(yes ? 5 : -4); if (!yes) g.setback(4, 'n5' + id); };
function clockOn(g, part, chapter, t) {
  const s = g.s, f = s.flags, old = twinOf(g); Object.assign(s, { night: 5, part, chapter, t: Math.max(t, part === 19 ? -99 : s.t), power: 'half', emOut: { stairs: true, corridor: true, kitchen: true, equip: true }, lights: {}, timers: [], phantoms: [], todo: [], board: [], atGate: null, sits: null, dawn: 0 }); s.relief.on = false; g.clearHooks(); hush(g); f.old = true; f.backed = true; s.phones = true;
  for (const id of TEAM) Object.assign(s.units[id], { active: false, left: true }); const twin = old || { id: 'you', pos: [...M.SPOTS.duty], face: [0, -1], noShadow: true, false: true, double: true }; s.visitors = [twin]; if (part > 19) { s.units.you.active = true; g.place('you', SPOT, [1, 0]); } s.units.you.ready = s.t;
  g.places = () => []; g.search = (u, room) => found(g, room); return twin;
}
// Wandering about while it's quiet. Two of these are worth finding.
async function found(g, room) {
  const s = g.s, f = s.flags, io = g.io, o = f.saw5 ||= {}, first = !o[room]; o[room] = 1;
  if (room === 'kitchen' && first) {
    await g.say('you', 'There are eleven cups of tea on the side, all stone cold, and they\u2019re all how I have it.');
    if (await g.decide({ id: 'tea5', pure: true, prompt: 'The kettle\u2019s still warm.', options: [{ id: 'make', s: 'Make it a fresh one, and take it in.' }, { id: 'leave', s: 'Leave it. It\u2019ll only let that one go cold as well.' }] }) === 'make') { f.tea5 = 1; io.fx('kettle'); await io.wait(1200); await g.walkTo('you', [18, 9]); io.caption('you put it down by its elbow. it doesn\u2019t look round. after a bit, it moves it an inch nearer', 'soft'); await io.wait(1900); g.conf(3); } return;
  }
  if (room === 'equip' && first) { f.pen5 = 1; await g.say('you', { s: 'There\u2019s my pen. It\u2019s down the side of the racks. Then what\u2019s that one writing with?', u: 'That\u2019s my pen, down the side of the racks. So what\u2019s it writing with?', k: 'That\u2019s my pen. That\u2019s my pen, so what\u2019s it got in its hand?' }); g.conf(4); return; }
  await g.say('you', { kitchen: 'There are still ten cold teas. I\u2019m not washing them all up.', equip: 'It\u2019s only the racks, humming. I\u2019ve got my pen. I don\u2019t need anything else in here.', corridor: 'There are two coats on my hook, and they\u2019re both mine. One of them\u2019s dry.', stairs: 'Fourteen. There\u2019s a wet footprint on every stair, coming up. They\u2019re all mine.', control: 'The log\u2019s all in my writing, and it\u2019s right up to date. There\u2019s only one thing not filled in. It says \u201crelieved by\u201d, and then there\u2019s nothing.' }[room] || 'The hatch is padlocked. For once, that\u2019s all it is.');
}
// Somebody asks you to prove it. Options first, the right one's ok. Watching it beforehand takes one of the wrong ones away.
async function proof(g, id, prompt, ok, bad) {
  const f = g.s.flags, l = bad.slice(f.warn === id ? 1 : 0); f.warn = null; const r = await g.decide({ id: id + '5', kind: 'big', pure: true, prompt, options: [[g.rnd(), { id: 'ok', s: ok }], ...l.map((s, i) => [g.rnd(), { id: 'no' + i, s }])].sort((a, b) => a[0] - b[0]).map(x => x[1]) }); return r === 'ok';
}
// Somebody at home asks for something they've told you. Anything they've really said, any night.
async function told(g, id) { const t = await g.io.truth(id, g); return !!t && N.trueOf(PEOPLE[id], t, g.toldBy(id)); }

export async function forcedOvertime(g) {
  const s = g.s, io = g.io, f = s.flags; s.line = g.freshLine(); s.line.trains = []; s.energy = null; s.odd = { n: 2, next: at('23:10'), seen: [] }; const twin = clockOn(g, 19, 2, -14); s.visitors = []; s.units.you.active = false; io.sync(g);
  await io.day?.({ on: true, time: '19:20', light: 0.1, text: 'It\u2019s the second of your four days off. Your phone\u2019s ringing. It\u2019s work.' });
  await io.day?.({ text: 'It\u2019s Verity Marl. She says, \u201cYou\u2019re on tonight.\u201d You say that you aren\u2019t.' });
  const r = await io.day?.({ text: 'She says, \u201cIt says here that you are. You\u2019ve written yourself in.\u201d', options: [{ id: 'no', text: 'Tell her that it\u2019s a mistake.' }, { id: 'who', text: 'Ask her whose writing it\u2019s in.' }] });
  await io.day?.({ text: r === 'who' ? '\u201cIt\u2019s in yours,\u201d she says. \u201cIt\u2019s very neat. You must have been pleased.\u201d' : '\u201cIt\u2019s down as forced overtime,\u201d she says. \u201cThere\u2019s hardly anything running. They said that one of you would do.\u201d' });
  await io.day?.({ text: 'Your coat\u2019s still damp from last time. You can\u2019t find your pen anywhere.' }); await io.day?.({ off: true });
  await io.card({ time: '21:46', title: 'Forced overtime', n: 19, night: 5, sub: 'Night five of four' }, g); await g.goal('Get in, and find out what you\u2019re on for');
  // the yard
  s.visitors = [{ id: 'you', pos: [4, 18], face: [1, -1] }]; io.sync(g); io.music('night'); await io.yard?.(true, g); await io.wait(1200); io.caption('every window\u2019s dark but one', 'dark'); await io.wait(2200);
  await g.say('you', { s: 'That\u2019s my desk. There\u2019s somebody at my desk already.', u: 'That\u2019s my desk, isn\u2019t it? Is there somebody sat at it?', k: 'There\u2019s somebody at my desk. Who\u2019s at my desk?' }, { quiet: true });
  const c = await g.decide({ id: 'gate5', kind: 'big', quiet: true, pure: true, prompt: 'The gate\u2019s shut. There\u2019s a keypad, and there\u2019s a bell.', options: [[g.rnd(), { id: 'joan', s: '4417' }], [g.rnd(), { id: 'other', s: '4471' }], [g.rnd(), { id: 'old', s: '1447' }]].sort((a, b) => a[0] - b[0]).map(x => x[1]).concat({ id: 'bell', s: 'Ring the bell.' }) });
  f.knew5 = 1; if (c === 'bell') { io.fx('buzz', 1); await io.wait(1900); io.caption('nobody asks who it is. the gate opens', 'dark'); f.knew5 = 2; } else { io.fx('keypad'); await io.wait(1600); if (c === 'joan') { io.caption('the gate opens. nothing else does anything', 'soft'); f.knew5 = 0; } else { io.caption('that isn\u2019t the code. the gate opens anyway', 'dark'); f.knew5 = 2; } }
  io.fx('gateopen'); await io.wait(1500); await io.yard?.(false, g);
  // upstairs
  s.visitors = [twin, { id: 'maureen', pos: [22, 9], face: [-1, 0] }]; Object.assign(s.units.you, { active: true, pos: [...M.SPOTS.landing], face: [1, 0] }); io.cut?.(); io.sync(g); io.caption('fourteen stairs. you didn\u2019t mean to count them', 'soft'); await io.climb?.('you'); await io.wait(700);
  await g.walkTo('you', 'door'); s.units.you.face = [1, 0]; io.sync(g); io.focus?.([19, 8], 16); await io.wait(900); io.music('none'); io.caption('Maureen\u2019s handing over. she\u2019s handing over to you', 'dark'); await io.wait(2400);
  await g.say('maureen', 'And that\u2019s about it, really. You\u2019re very quiet tonight, love. Are you coming down with something? Oh.');
  await g.say('you', { s: 'Maureen, that isn\u2019t me.', u: 'Maureen? I don\u2019t think that\u2019s me.', k: 'That\u2019s not me. Maureen, that\u2019s not me. I\u2019m over here.' });
  const b1 = mine(g, 1); if (b1.length) await it(g, b1[0].text.replace(/\.?$/, '.')); else { io.caption('it turns a page. there\u2019s nothing on it. it writes that down as well', 'dark'); await io.wait(1900); }
  await g.say('maureen', 'It keeps coming out with things like that. I thought you were overtired. I gave it a biscuit.'); await g.say('maureen', 'Well, one of you\u2019s having me on, and I\u2019m only doing this once more. Who takes over from you in the morning?');
  const m = await proof(g, 'mau', 'She wants the name of whoever relieves you at six.', 'Joan Pellow.', ['John Pellow.', 'Joan Fellowes.']); know(g, 'maureen', m);
  await g.say('maureen', m ? 'That\u2019s my one. You look worse than it does, love, if that\u2019s any help.' : 'Is it? I\u2019d better tell you both, then, and you can sort it out between you.');
  await g.say('maureen', 'The line\u2019s shut for the engineers. There\u2019s one train all night. It\u2019s the [[23:40]] from [[Merrowby]], and [[Ruth Amey]]\u2019s [[driving]] it.', { facts: [601, 602] });
  await g.say('maureen', 'And somebody\u2019s dug a great big [[hole]] in [[road nine]] at the depot. Dez knows about it. Don\u2019t let anybody park in it.', { facts: [603] });
  await g.say('you', { s: 'Where\u2019s everybody else?', u: 'Is nobody else on?', k: 'Where is everybody? Where\u2019s Graham?' }); await g.say('maureen', 'They\u2019re all off. It\u2019s one train, so the office said that one of you would do. They\u2019ve turned half the lights out as well, to save a bit.');
  await g.say('maureen', 'I don\u2019t like leaving you with it. I don\u2019t much like leaving it with you, either.'); await Promise.all([io.leave?.('maureen', g), io.wait(300)]); s.visitors = [twin]; io.sync(g);
  await g.walkTo('you', SPOT); s.units.you.face = [1, 0]; io.sync(g); io.caption('there are marks on the floor here, where there used to be a fifth desk. you put your bag down on them', 'soft'); await io.wait(2200); io.music('night'); await g.goal('Make sure that people know which one\u2019s you'); io.hint?.('n5', g); f.next5 = 'dez';
  g.when('22:24', '', dez5, { sharp: true }); g.when('22:58', '', wendy5); g.when('00:20', '', len5);
  await g.phase({ until: at('00:52'), quiet: true, roam: true, done: () => f.did5 === 3 }); await g.pass(Math.max(s.t, at('00:56'))); s.line.trains = []; io.sync(g); await g.say('wendy', f.mine?.wendy ? 'Saltry panel. The 23:40 is in, and it was the only one. There is nothing else in my book until the morning. I do not know why I feel that there ought to be.' : 'Saltry panel. The 23:40 is in. I would like it written down that I managed by myself.', P);
}
async function dez5(g) {
  const s = g.s, io = g.io, f = s.flags; await call(g); await g.say('dez', 'Boss, it\u2019s Dez. You\u2019ve rung me twice in five minutes, and you\u2019ve told me two different things.', P);
  await g.say('you', { s: 'I haven\u2019t rung you at all. I\u2019ve only just put my bag down.', u: 'I don\u2019t think I have. I\u2019ve only just got here.', k: 'That wasn\u2019t me. I haven\u2019t rung anybody.' }); io.caption('it\u2019s got the other phone against its ear. it isn\u2019t saying anything', 'dark'); await io.wait(1500);
  await g.say('dez', 'Well, somebody did, and they\u2019ve got your voice. So, no offence, boss. How many roads have I got here?', P); const ok = await proof(g, 'dez', 'Dez wants to know how many roads there are at Eastmere.', 'You\u2019ve got twelve.', ['You\u2019ve got eleven.', 'You\u2019ve got thirteen.']); know(g, 'dez', ok);
  await g.say('dez', ok ? 'There you are. The other one said fourteen, and I thought, that\u2019s not my boss.' : 'Right. Only, that\u2019s nearly what the other one said. Now I don\u2019t know what to think.', P);
  await g.say('dez', 'First you said to put unit sixteen on road three, and then you said road nine. I\u2019m sat in the cab now. Where am I going?', P);
  const r = await g.decide({ id: 'dezroad', kind: 'big', prompt: 'Dez is sat in the cab, waiting to move it.', options: [{ id: 'three', s: 'Road three. And nobody goes anywhere near road nine.', u: 'Road three, I think. Keep away from road nine.' }, { id: 'nine', s: 'Road nine.' }, { id: 'stay', s: 'Don\u2019t move it at all till I ring you back.', u: 'Could you leave it where it is till I ring you back?' }] });
  if (r === 'nine') { f.mine.dez = 0; await g.say('dez', 'Boss, there\u2019s a hole in road nine. I helped to dig it. I\u2019m not moving an inch, and I\u2019m having my sandwiches.', P); g.conf(-5); g.setback(5, 'dezroad'); } else await g.say('dez', r === 'three' ? 'Road three. Good. You could lose a bus in road nine.' : 'Right you are. I\u2019ll sit here with my sandwiches, then.', P);
  f.next5 = 'wendy'; f.did5 = 1;
}
async function wendy5(g) {
  const s = g.s, io = g.io, f = s.flags; await call(g); await g.say('wendy', 'Saltry panel. I have Control on both of my telephones. That has not happened before, and I do not care for it.', P);
  await g.say('wendy', 'I am going to give one message, and I am going to give it once. Whichever of you can repeat it is Control.', P); await g.say('you', { s: 'Go ahead, Wendy.', u: 'Okay. Go ahead.', k: 'I\u2019m listening. I\u2019m the one that\u2019s listening.' });
  await g.say('wendy', 'The 23:40 from Merrowby must wait at [[Thornholt]] until [[00:50]], because the engineers will not be out of its way.', { ...P, facts: [604] });
  const l = mine(g, 2)[0] || mine(g, 1)[1]; if (l) await it(g, l.text.replace(/\.?$/, '.'), P); else { io.caption('on the other line, somebody breathes in', 'dark'); await io.wait(1500); } await g.say('wendy', 'That is not what I said.', P);
  const ok = await proof(g, 'wendy', 'She\u2019s waiting to hear it back.', 'The 23:40 waits at Thornholt until 00:50.', ['The 23:40 waits at Cold Ashing until 00:50.', 'The 23:40 waits at Thornholt until 00:15.']); know(g, 'wendy', ok);
  await g.say('wendy', ok ? 'That is correct, Control. I am glad that it is you. The other one breathes in before it speaks, and I have not once heard it breathe out.' : 'That is not correct either. I shall not listen to either of you. I shall do what my book says.', P); f.next5 = 'len'; f.did5 = 2; s.line.trains = [{ id: '2P97', unit: '014', at: 5, to: 4, state: 'run' }]; io.sync(g);
}
async function len5(g) {
  const s = g.s, io = g.io, f = s.flags, held = f.mine.wendy; await call(g); await g.say('len', 'Astley. There\u2019s [[five]] of us on the track at [[Cold Ashing]]. You rang me two minutes ago, and you told me the train\u2019s been.', { ...P, facts: [605] });
  await g.say('len', 'It hasn\u2019t been. I\u2019ve been stood here all night, and I\u2019d have noticed a train.', P); await g.say('you', { s: 'That wasn\u2019t me. It hasn\u2019t been.', u: 'I don\u2019t think that was me, Len. I don\u2019t think it\u2019s been.', k: 'That wasn\u2019t me. Don\u2019t listen to that one. It hasn\u2019t been.' });
  s.line.trains = [{ id: '2P97', unit: '014', at: held ? 4 : 3.6, to: held ? 4 : 3, state: held ? 'held' : 'run' }]; io.sync(g); await io.map('line', g, 3.5); io.caption(held ? 'the 23:40\u2019s standing at Thornholt. it\u2019s due to leave in half an hour' : 'nobody told Wendy to hold it. the 23:40\u2019s just left Thornholt', 'dark'); await io.wait(2000);
  const r = await g.decide({ id: 'len5', kind: 'big', prompt: held ? 'There are five people on the track, and one train.' : 'There are five people on the track, and it\u2019s four minutes away.', options: [{ id: 'off', s: 'Get everybody off the track. Count them, and then ring me back.', u: 'Can you get everybody off? And count them? And then ring me?', k: 'Get off the track. All of you. Count everybody.' }, { id: 'hold', s: 'Stay where you are. I\u2019ll stop the train.' }, { id: 'been', s: 'If I said that it\u2019s been, then it\u2019s been.' }] });
  if (r === 'off') { await io.wait(1200); await g.say('len', 'Five off. That\u2019s me and four others, all stood in a hedge. You\u2019re the right one, then. The other one never asked me to count.', P); know(g, 'len', true); }
  else if (r === 'hold') { await g.say('wendy', held ? 'Saltry panel. The 23:40 is at Thornholt, and I am not letting it go until you tell me to.' : 'Saltry panel. I have put my signals back to danger. Ruth Amey has stopped a good way short, and she would like to know whose idea this was.', P); await g.say('len', held ? 'Right. We\u2019ll get on, then. You might have rung me first, and not after.' : 'I can see her lights, and she\u2019s stopped. We\u2019re off anyway. We didn\u2019t fancy waiting to find out.', P); know(g, 'len', held); }
  else { await g.say('len', 'No. I\u2019m not having that. I\u2019m getting them off.', P); await io.wait(900); await g.say('len', 'We\u2019re all off, and no thanks to you. Either of you.', P); know(g, 'len', false); }
  await io.map('room', g); io.caption('it puts a tick next to something, and turns over', 'dark'); await io.wait(1300); f.next5 = 'callum'; f.did5 = 3;
}

export async function whichOne(g) {
  const s = g.s, io = g.io, f = s.flags; clockOn(g, 20, 3, at('01:08')); io.sync(g); await io.card({ time: '01:08', title: 'Which one\u2019s Control?', n: 20, night: 5 }, g); await g.goal('Get to the people at home before it does'); io.music('dark');
  io.caption('it\u2019s been right through the phone book. it\u2019s starting on people\u2019s houses', 'dark'); await io.wait(2000); await g.say('you', { s: 'Leave them alone. They\u2019re on their days off.', u: 'Could you leave them alone? They\u2019re on their days off.', k: 'Don\u2019t ring them. Don\u2019t. They\u2019re asleep.' }); io.caption('it dials', 'dark'); await io.wait(1300);
  const l = ['callum', 'priya', 'graham'].filter(id => !went(g, id)), T = [at('01:28'), at('02:12'), at('02:58')]; f.next5 = l[0]; f.did5 = 0; l.forEach((id, i) => g.when(clock(T[i]), '', async g => { await HOME5[id](g); f.next5 = l[i + 1] || null; f.did5++; }));
  g.when('03:31', '', self5);
  await g.phase({ until: at('03:52'), quiet: true, roam: true, done: () => f.did5 > l.length }); if (!l.length) { io.caption('all three of them ring out', 'dark'); await io.wait(1500); } f.next5 = null;
}
// It gets to the last number in the book, and that's yours.
async function self5(g) {
  const s = g.s, io = g.io, f = s.flags; io.music('none'); io.caption('your own phone\u2019s ringing, in your coat. it says \u201cwork\u201d', 'dark'); io.fx('ring', 'desk'); await io.wait(2300); await it(g, 'Is everybody all right?', P); io.caption('you heard it twice. once in your ear, and once from across the room', 'dark'); await io.wait(1900);
  const r = await g.decide({ id: 'self55', kind: 'big', pure: true, prompt: 'It\u2019s holding the phone with both hands. It\u2019s waiting.', options: [{ id: 'tell', s: 'They\u2019re all right. They\u2019re all at home.', u: 'They\u2019re all right. I think they\u2019re all at home.' }, { id: 'you', s: 'Are you?' }, { id: 'hang', s: 'Hang up.' }] });
  if (r === 'tell') { io.caption('across the room, it nods, and writes that down. then it underlines it', 'soft'); f.kind5 = 1; g.conf(3); } else if (r === 'you') { io.caption('it looks at the phone for a long time. nobody\u2019s ever asked it that', 'soft'); f.kind5 = 1; g.conf(3); } else { io.caption('it goes on holding the phone. it holds it for about a quarter of an hour', 'dark'); g.conf(-3); } await io.wait(2500); io.music('dark'); f.did5++;
}
const HOME5 = {
  async callum(g) {
    const s = g.s, io = g.io, f = s.flags; await call(g); await g.say('callum', 'Hi. Sorry. It\u2019s Callum. You keep ringing me up and asking if everybody\u2019s all right.', P); await g.say('callum', 'The first time, I said yes. The second time, I went round the house and checked. My nan says hello.', P);
    await g.say('you', { s: 'Hello to your nan. That wasn\u2019t me, Callum.', u: 'I don\u2019t think that was me. Sorry. Say hello to your nan.', k: 'That wasn\u2019t me. It\u2019s sat at my desk. It\u2019s got my phone.' }); await g.say('callum', 'Okay. Only, this is a bit awkward. Could you say something I\u2019ve told you? So that I know?', P);
    const ok = await told(g, 'callum'); know(g, 'callum', ok); if (!ok) { await g.say('callum', 'I don\u2019t think I did tell you that. Sorry. I\u2019m going to put my phone in the bread bin now.', P); return; }
    await g.say('callum', 'Yeah. I did tell you that. Okay. It\u2019s you. Hi.', P); await g.say('callum', 'Do you want me to come in? I\u2019ve got my coat on over my pyjamas.', P);
    const r = await g.decide({ id: 'cal5', kind: 'big', prompt: 'It\u2019s ten miles, and it\u2019s the middle of the night.', options: [{ id: 'yes', s: 'Would you? I\u2019d like that.' }, { id: 'no', s: 'Stay there. Just keep your phone on.', u: 'No, you stay there. Could you keep your phone on, though?' }] });
    if (r === 'yes') { f.bus5 = true; await g.say('callum', 'I\u2019m putting my shoes on. They\u2019re my nan\u2019s. It\u2019s fine.', P); } else await g.say('callum', 'Okay. I\u2019ll put it under my pillow. I\u2019ll be awake anyway.', P);
  },
  async priya(g) {
    const f = g.s.flags; if (f.bus5) { await g.say('callum', 'Hi, I\u2019m outside. The gate won\u2019t let me in. It says I\u2019m not on tonight. I\u2019m in the bus shelter, and I\u2019m fine, and I\u2019ve got two phones.', P); await g.say('you', { s: 'Stay in the dry. I\u2019ll ring you if I need you.', u: 'Stay in the dry, will you? I might need to ring you.', k: 'Don\u2019t go anywhere. Please don\u2019t go anywhere.' }); }
    await call(g); await g.say('priya', 'I\u2019ve been in bed for three hours, and you\u2019ve rung me seven times. I counted. What?', P); await g.say('you', { s: 'Priya, I haven\u2019t rung you once.', u: 'I don\u2019t think that was me.', k: 'It wasn\u2019t me. None of them were me.' });
    await g.say('priya', 'You keep asking me where I\u2019ve been all night. I\u2019ve been in bed! And you sound odd. You sound like you\u2019re reading it out.', P); await g.say('priya', 'Tell me something I\u2019ve told you, or I\u2019m hanging up.', P);
    const ok = await told(g, 'priya'); know(g, 'priya', ok); if (!ok) { await g.say('priya', 'No, I never said that. Goodnight.', P); return; }
    await g.say('priya', 'All right, that\u2019s you. Nobody else would bother remembering that. So who\u2019s the other one?', P);
    const r = await g.decide({ id: 'pri5', kind: 'big', prompt: 'You can hear her putting the light on.', options: [{ id: 'ask', s: 'It\u2019s me as well. What would you do with it?', u: 'I think it\u2019s me as well. What would you do?' }, { id: 'sleep', s: 'Go back to sleep, Priya.' }] });
    await g.say('priya', r === 'ask' ? 'How long\u2019s it been sat there? Has anybody given it a drink? Be nice to it, and then make it go home. That\u2019s what I\u2019d do with you.' : 'I will. Ring me if it matters, and don\u2019t ring me if it doesn\u2019t.', P);
  },
  async graham(g) {
    const s = g.s, io = g.io; await call(g); await g.say('graham', 'It\u2019s Graham. I was up. You don\u2019t get over thirty-one years of nights in one day.', P); await g.say('graham', 'I\u2019ve had the other one on. It read me my own retirement date. I said, I know when it is, I picked it.', P);
    await g.say('you', { s: 'Do you want me to prove which one I am?', u: 'Do I have to prove that I\u2019m me?', k: 'It\u2019s me. I can prove it. Ask me something.' }); await g.say('graham', 'No. I can hear you worrying. It doesn\u2019t worry.', P); know(g, 'graham', true);
    await g.decide({ id: 'gra5', kind: 'big', prompt: 'He\u2019s got the radio on low. He\u2019s in no hurry.', options: [{ id: 'what', s: 'What do I do with it, Graham?', run: async g => { await g.say('graham', 'It\u2019s waiting for a handover. That\u2019s all it\u2019s doing. Nobody\u2019s told it that it\u2019s finished.', P); } }, { id: 'how', s: 'How\u2019s being retired?', run: async g => { await g.say('graham', 'Quiet. I keep getting up to check on the greenhouse.', P); await g.say('graham', 'That thing at your desk. Nobody\u2019s told it that it\u2019s finished. That\u2019s all that\u2019s wrong with it.', P); } }] });
    await g.say('graham', 'So tell it. You know how it goes. You say it, and then they say it back. It\u2019s the saying it back that matters. I ought to know.', P); g.conf(4);
  },
};

// ---------- the end of it ----------
export async function oneOfYou(g) {
  const s = g.s, io = g.io, f = s.flags, twin = clockOn(g, 21, 5, at('04:10')); io.sync(g); await io.card({ time: '04:10', title: 'One of you', n: 21, night: 5 }, g); io.music('none');
  io.caption('every light on your phone goes out', 'dark'); await io.wait(1800); io.caption('it\u2019s stopped writing', 'dark'); await io.wait(1900); io.caption('it turns its chair round', 'dark'); twin.face = [-1, 0]; io.sync(g); await io.wait(1700);
  await g.say('you', { s: 'It\u2019s only me left to ring, is it?', u: 'I think it wants to talk to me.', k: 'It\u2019s looking at me. It\u2019s looking right at me.' }); const b1 = mine(g, 1); await it(g, (b1[1] || b1[0] || { text: 'Is everybody all right' }).text.replace(/\.?$/, '.')); await g.say('you', { s: 'Everybody\u2019s at home. You\u2019ve been on since the first night.', u: 'They\u2019re all at home. Have you been here since the first night?', k: 'They\u2019ve gone home. They all went home. Why didn\u2019t you go home?' });
  if (friends5(g).length < 2) { io.caption('it slides the log across. it\u2019s got a page for every night', 'dark'); await io.wait(1500); } twin.face = [0, -1];
  const how = await selfBoss(g, twin, f.knew5 ?? 1); g.s.phantoms = []; (f.bosses ||= {}).self = how === 'home' ? 'went' : 'sat'; return how === 'home' ? came(g, twin) : stayed(g, twin);
}
const friends5 = g => Object.entries(g.s.flags.mine || {}).filter(([, v]) => v).map(([k]) => k);

// ---------- the boss ----------
// It reads you a page from each night, and it's got something wrong. Put it right, and it's a bit nearer going home. Don't, and you're a bit nearer staying.
async function selfBoss(g, twin, knew) {
  const s = g.s, io = g.io, f = s.flags, D = g.opts.difficulty;
  const B = {
    id: 'self', name: s.name, sub: 'Nobody\u2019s told them that they can go', rounds: 5, mins: 4, still: true, right: 0, half: 0, bad: 0, res: [], used: [], teas: (f.tea5 || 0) + (f.kind5 || 0), can: 2, did: 0, threat: [], stop: {}, page: [], told: {}, rung: [],
    acts: { you: ['b5_ring', 'b5_hold', 'b5_light', 'b5_tea'] },
    async open(g) { await g.walkTo('you', [18, 9]); s.units.you.face = [1, 0]; io.sync(g); await g.goal('Get them to go home'); io.hint?.('b5', g); },
    async plan(g) {
      B.can = B.doze ? 1 : 2; /* and from half way, it's doing more than you can stop */ B.doze = false; B.did = 0; B.stop = {}; B.told = {}; B.ask = false; { const bad = B.n === 1 || B.fine || g.rnd() > 0.28; B.fine ||= !bad; B.page = page(g, B.n, bad); } // one of them, at most, has got nothing wrong with it io.oldbook?.(B.n);
      const n = D === 'easy' ? [0, knew, 1, 1, 2, 2][B.n] : D === 'hard' ? [0, knew + 1, 3, 3, 3, 4][B.n] : [0, knew + 1, 2, 2, 3, 3][B.n], l = Object.keys(THREAT).filter(k => !B.threat.includes(k) || n > 2); B.threat = []; while (B.threat.length < n && l.length) { const k = l.splice(Math.floor(g.rnd() * l.length), 1)[0]; B.threat.push(k); }
      io.caption(B.n === 5 ? 'it turns to tonight' : `it turns to your ${NTH[B.n]} night`, 'dark'); await io.wait(1100); for (const x of B.page) await it(g, x.text + '.');
    },
    view: g => ({ score: B.right, near: 0.25 + B.bad * 0.25, track: [1, 2, 3, 4, 5].map(n => ({ t: ['', 'Night One', 'Night Two', 'Night Three', 'Night Four', 'Tonight'][n], k: B.res[n] === 1 ? 'good' : B.res[n] != null ? 'past' : n === B.n ? 'here' : '', sub: B.res[n] === 1 ? 'put right' : B.res[n] === 0 ? 'left as it is' : '' })).concat({ t: 'Home', k: 'home' }),
      next: B.ask ? '' : `${B.can - B.did > 1 ? 'You\u2019ve got time for two things.' : B.can - B.did === 1 ? 'You\u2019ve got time for one thing.' : ''} ${B.threat.filter(k => !B.stop[k]).map(k => THREAT[k].say).join(' ')}`.trim(), left: ['You\u2019re all here', 'You haven\u2019t got a shadow', 'You\u2019re not in the wet floor', 'You\u2019re hardly here'][B.bad] }),
    async go(g) {
      B.ask = true; for (const k of B.threat) { if (B.stop[k]) { io.caption(THREAT[k].no, 'soft'); await io.wait(1400); } else await THREAT[k].yes(g, B); }
      const X = B.page.find(x => x.was), all = 'They\u2019re all right', a = await io.handover({ q: 'IS THAT RIGHT', options: [...B.page.map(x => x.text), all], id: 'self', as: 'you', right: X ? X.text : all, tip: 'It\u2019s waiting. Tell it which one\u2019s wrong. You can look at your notebooks.' }, g); let ok = a === (X ? X.text : all), near = false;
      if (ok && X) { const F = FACTS[X.id], o = [F.a, ...F.wrong].map(v => [g.rnd(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]), r = await io.handover({ q: F.q, options: o, id: X.id, as: 'you', right: F.a, tip: 'It\u2019s put its pen on the line. It\u2019s waiting for you to say.' }, g); ok = r === F.a; near = !ok; }
      if (s.dark5) { s.dark5 = false; s.power = 'half'; io.sync(g); }
      if (ok) { B.right++; B.res[B.n] = 1; g.conf(4); io.fx('sign'); io.caption(X ? 'it crosses that out, and writes it in again underneath' : 'it puts a tick at the bottom of the page', 'soft'); await io.wait(1500); await gets(g, twin, B.right); return; }
      if (near) { B.half++; B.res[B.n] = 0; g.conf(-2); io.fx('strike'); io.caption('it crosses that out. it writes what you said, and looks at it, and puts a question mark', 'dark'); await io.wait(2000); return; }
      B.bad++; B.res[B.n] = 0; g.conf(-5); io.fx('strike'); io.caption('it shakes its head. it leaves the page the way it was', 'dark'); await io.wait(1500); await loses(g, B.bad); if (B.bad >= 3) B.over = 'stay';
    },
    last: () => B.right + B.half / 2 >= (D === 'easy' ? 3 : 4) || B.right >= 3 && B.teas >= 2 ? 'last' : 'stay', // if you've been kind to it, it gives you the benefit of the doubt
  };
  let how = await showdown(g, B); twin.noShadow = B.right < 1; if (how !== 'last') return 'stay';
  // there's nothing left to put right. Somebody has to say it, and it has to be said the way it's always said.
  io.music('none'); await io.wait(800); io.caption('it turns to the last page. \u201crelieved by\u201d, and a line with your name on it', 'dark'); await io.wait(2400);
  for (let k = 0; k < 2; k++) {
    const r = await g.decide({ id: 'last5', kind: 'big', pure: true, prompt: 'It\u2019s looking at you. It hasn\u2019t put the pen down.', options: [{ id: 'go', s: 'You can go home now.', u: 'You can go home. If you want to.', k: 'Go home. Please go home.' }, { id: 'back', s: 'You\u2019re relieved. Say it back to me.', u: 'I think you\u2019re relieved. Can you say it back to me?', k: 'You\u2019re relieved. Say it back. Please say it back.' }, { id: 'none', s: 'Nobody\u2019s coming. I\u2019m sorry.' }].filter(o => !k || o.id !== 'go') });
    if (r === 'back') return 'home'; if (r === 'none') return 'stay';
    io.caption('it gets half way up. then it looks at the page, and sits down again. nobody\u2019s told it properly', 'dark'); await io.wait(2600);
  } return 'stay';
}
// What it gets back, and what you lose. It's always the same things, in the same order.
async function gets(g, twin, n) {
  const s = g.s, io = g.io; if (n === 1) { twin.noShadow = false; io.sync(g); io.caption('it\u2019s got a shadow now. it\u2019s only a small one', 'soft'); } else if (n === 2) io.caption('there\u2019s a wet footprint under your chair. there wasn\u2019t, before', 'soft'); else if (n === 3) io.caption('it blinks', 'soft'); else if (n === 4) io.caption('it yawns, and it means it', 'soft'); await io.wait(1800);
}
async function loses(g, n) {
  const s = g.s, io = g.io, y = s.units.you; if (n === 1) { y.noShadow = true; io.sync(g); io.caption('you haven\u2019t got a shadow', 'dark'); } else if (n === 2) { s.flags.imNot = true; io.caption('you look down at the floor. there\u2019s the desk, and the lamp, and nobody standing next to them', 'dark'); } else { s.flags.youFade = true; io.sync(g); io.fx('youfade'); } g.io.fx('dim'); await io.wait(2300);
}
// What it's doing while you think. Each of your jobs stops one of them.
const THREAT = {
  phone: { say: 'It\u2019s reaching for the phone.', no: 'it picks the phone up. you\u2019re already on it', async yes(g, B) { const l = book(g, B), id = l.length ? g.pick(l) : null; g.io.fx('click'); if (id) { B.rung.push(id); g.io.caption(`it rings ${PEOPLE[id].first}, and says that everything\u2019s fine. they won\u2019t be picking up again tonight`, 'dark'); } else g.io.caption('it rings somebody, and listens to it ring', 'dark'); g.conf(-2); await g.io.wait(2100); } },
  book: { say: 'It\u2019s got its eye on your notebooks.', no: 'it tries to turn your page over. you\u2019ve got your hand on it', async yes(g, B) {
    if (g.s.flags.pen5 === 1) { g.s.flags.pen5 = 2; g.io.caption('it leans over to write in your notebook, and its pen\u2019s run out. you\u2019ve got the one that works', 'soft'); await g.io.wait(2300); return; } const n = B.n, b = night(g, n)?.book || [], x = B.page.filter(x => g.linesFor(x.id, b).length).sort((a, c) => !!c.was - !!a.was)[0]; g.io.fx('strike'); if (x) { const l = g.linesFor(x.id, b), w = x.was || g.pick(wrongs(x.id)); l[0].text = line(x.id, w); l[0].t = -8; for (const o of l.slice(1)) b.splice(b.indexOf(o), 1); } // its own entries always say 21:52, before you'd signed on
    g.io.caption(x ? 'it leans over, and writes something in your notebook' : 'it leans over, and looks at your notebook. it can\u2019t find what it wants', 'dark'); await g.io.wait(2000); } },
  light: { say: 'It\u2019s got its hand on the light switch.', no: 'it presses the switch. the lights stay on', async yes(g) { g.s.dark5 = true; g.s.power = 'off'; g.io.fx('lightsout'); g.io.sync(g); g.conf(-2); g.io.caption('the lights go out. it carries on writing. it\u2019s too dark for you to read anything', 'dark'); await g.io.wait(2100); } },
  tired: { say: 'It\u2019s yawning, and now so are you.', no: 'you both have some tea. it looks at the mug for a long time', async yes(g, B) { B.doze = true; g.io.fx('swim'); g.io.caption('you shut your eyes, only for a second. it\u2019s four minutes later', 'dark'); await g.io.wait(2000); } },
};
// Who you could still ring.
const WHO = ['graham', 'priya', 'callum', 'wendy', 'dez', 'len'], book = (g, B) => WHO.filter(id => g.s.flags.mine?.[id] && B.rung.filter(x => x === id).length < (id === 'callum' && g.s.flags.bus5 ? 2 : 1)); // the ones who know which one's you
const CALL = {
  graham: ['Graham Tull. I\u2019m still up. What\u2019s it got wrong?', () => 'That\u2019s right, that is.', t => `No. ${t}. That\u2019s how it was.`], priya: ['This had better matter.', () => 'Yes, that\u2019s right. Can I go back to sleep now?', t => `No, that\u2019s wrong. ${t}. Who told you that?`],
  callum: ['I\u2019m awake! I was awake. Is that you?', () => 'Yeah, that\u2019s right. I remember that one.', t => `Sorry, no, I don\u2019t think so. ${t}. I\u2019m nearly sure.`], wendy: ['Saltry panel. I can hear you breathing out, Control, so I know that it is you. What do you need?', () => 'That is correct.', t => `That is not correct. ${t}.`],
  dez: ['Go on, boss. Ask me one.', () => 'That\u2019s it, boss. Spot on.', t => `Nah, that\u2019s not right, boss. ${t}.`], len: ['Astley. We\u2019re back in the van, all five of us. I\u2019ve counted.', () => 'That\u2019s what I heard, yeah.', t => `That\u2019s not what I heard. ${t}.`],
};
const spend = (g, u) => { const B = g.boss; if (++B.did < B.can) u.again = true; }, no = (g, k) => !on(g) ? 'Not now' : g.boss.stop[k] ? 'You\u2019ve done that' : '';
Object.assign(ABILITIES, {
  b5_ring: { name: 'Ring somebody who was there', min: 2, boss: 'self', text: 'Read them one thing off the page, and they\u2019ll tell you if it\u2019s right. You can only ring the ones who know which one\u2019s you, and they\u2019ll only pick up once. It can\u2019t use the phone while you\u2019re on it.', why: g => !on(g) ? 'Not now' : book(g, g.boss).length ? '' : 'There\u2019s nobody left who\u2019d pick up',
    async run(g, u) {
      const B = g.boss, id = await g.io.pickOne('Who do you ring?', book(g, B).map(id => ({ id, name: PEOPLE[id].full, text: '' }))); if (!id) return false; const q = await g.io.pickOne('What do you ask about?', B.page.filter(x => !B.told[x.id]).map(x => ({ id: String(x.id), name: x.text }))), x = B.page.find(x => String(x.id) === q); if (!x) return false;
      B.rung.push(id); B.stop.phone = true; B.told[x.id] = true; await g.say(id, id === 'callum' && g.s.flags.bus5 ? g.vary('bus5', ['I\u2019m still in the bus shelter. It\u2019s quite nice, actually. What do you need?', 'Hi! Still here. I\u2019ve been joined by a fox.']) : CALL[id][0], P); await me(g, g.vary('b5ask', [`Sorry. Quick question. \u201c${x.text}.\u201d Is that right?`, `I\u2019ll be quick. \u201c${x.text}.\u201d Is that how it was?`, `Can you settle something for me? \u201c${x.text}.\u201d`, `I\u2019m going to read you something. \u201c${x.text}.\u201d Does that sound right?`, `You were there. \u201c${x.text}.\u201d Was it like that?`])); await g.say(id, CALL[id][x.was ? 2 : 1](line(x.id)), P); spend(g, u);
    } },
  b5_hold: { name: 'Keep a hand on your notebooks', min: 1, boss: 'self', text: 'All four of them. It can\u2019t write in them if you don\u2019t let go.', why: g => no(g, 'book'), async run(g, u) { g.boss.stop.book = true; await me(g, g.vary('b5hold', [{ s: 'Those are mine. Yours is in front of you.', u: 'I\u2019ll hang on to these, if you don\u2019t mind.', k: 'Don\u2019t touch them. You\u2019ve got your own.' }, { s: 'No. You\u2019ve written enough.', u: 'I think you\u2019ve written enough for one week.', k: 'Stop writing. Just stop writing.' }, { s: 'I know that trick. I was there.', u: 'You tried that before, didn\u2019t you?', k: 'No. Not in mine.' }])); spend(g, u); } },
  b5_light: { name: 'Put the big light on', min: 1, boss: 'self', text: 'And stand in front of the switch. You can\u2019t read in the dark, and it can.', why: g => no(g, 'light'), async run(g, u) { g.boss.stop.light = true; await me(g, g.vary('b5light', [{ s: 'You\u2019ll ruin your eyes.', u: 'Let\u2019s have the light on. You\u2019ll ruin your eyes.', k: 'I need the light on. I need to see you.' }, { s: 'The light stays on.', u: 'Can we leave the light on?', k: 'Leave it on. Leave it on.' }, { s: 'I can\u2019t talk to you in the dark.', u: 'It\u2019s easier if I can see you.', k: 'Don\u2019t turn it off. Don\u2019t.' }])); spend(g, u); } },
  b5_tea: { name: 'Make you both a tea', min: 1, boss: 'self', text: 'It\u2019ll keep your eyes open. And it\u2019s been sat there for days.', why: g => no(g, 'tired'), async run(g, u) { const B = g.boss; B.stop.tired = true; B.teas++; await me(g, g.vary('b5tea', [{ s: 'Here. Milk, no sugar. I know how you take it.', u: 'I\u2019ve made you a tea. I think I know how you have it.', k: 'Drink that. Please. You look awful.' }, { s: 'There\u2019s another one. Drink it while it\u2019s hot, for once.', u: 'I did you another. Try and have it hot, this time.', k: 'Have another one. I\u2019m having another one.' }, { s: 'When did you last eat anything?', u: 'Have you had anything to eat?', k: 'You haven\u2019t eaten, have you? I haven\u2019t either.' }])); spend(g, u); } },
});

// Before all that, it's worth keeping an eye on. What you see takes one wrong answer off the next person who asks you to prove yourself.
const SEES = { dez: 'it\u2019s rung the depot. it\u2019s counting something on its fingers, and it\u2019s run out of fingers', wendy: 'it\u2019s on to Saltry panel. whatever she says to it, it doesn\u2019t say it back', len: 'it\u2019s telling somebody that a train\u2019s gone by. it hasn\u2019t looked at the clock', callum: 'it\u2019s asking somebody if everybody\u2019s all right. it isn\u2019t waiting for an answer', priya: 'it\u2019s asking somebody where they\u2019ve been all night. it\u2019s written the answer down already', graham: 'it\u2019s reading somebody a date. it says it again, in exactly the same voice' };
Object.assign(ABILITIES, { n5_watch: { name: 'Watch what it\u2019s doing', min: 3, text: 'See who it\u2019s ringing, and what it\u2019s telling them. You\u2019ll know what\u2019s coming when they ring you.', why: g => g.s.night !== 5 || !g.s.flags.next5 ? 'It\u2019s only writing' : g.s.flags.warn === g.s.flags.next5 ? 'You know what it\u2019s up to' : '', async run(g) { const f = g.s.flags; f.warn = f.next5; g.io.focus?.(M.SPOTS.duty, 14.5); g.io.caption(SEES[f.next5], 'dark'); await g.io.wait(2600); g.conf(2); } } });

// ---------- how it ends ----------
const finish = (g, id, time) => { g.s.over = id; g.s.goal = null; return g.io.ending({ id, title: SELF[id][0], text: SELF[id][1], time, book: g.s.book }, g); };
// She's had a code since Night Four, so she doesn't ring.
async function joanRings(g) { g.io.fx('keypad'); await g.io.wait(1300); g.io.caption('four, four, one, seven', 'soft'); await g.io.wait(900); g.io.fx('gateopen'); g.io.fx('doorsteps', 'up'); await g.io.wait(900); }
async function came(g, twin) {
  const s = g.s, io = g.io, f = s.flags, b = s.before || {}, gone = [1, 2, 3, 4].some(n => night(g, n)?.lost?.length); f.itsReal = true; f.imNot = false; f.youFade = false; twin.noShadow = false; twin.false = false; s.units.you.noShadow = false; io.sync(g); await io.wait(900);
  io.fx('settle'); await g.goal(null); io.music('sorrow'); await it(g, 'I\u2019m relieved.', { slow: true }); await io.wait(500); await it(g, 'I\u2019m going home.', { slow: true }); io.caption('it puts the pen down. there\u2019s a dent in its finger, where the pen\u2019s been', 'soft'); await io.wait(2600);
  await it(g, 'Did everybody get home?'); await g.decide({ id: 'home5', kind: 'big', pure: true, prompt: 'They\u2019re looking at the other three desks.', options: gone ? [{ id: 'nearly', s: 'Nearly everybody. We did what we could.' }, { id: 'all', s: 'They\u2019re all in bed. It\u2019s only us two left.' }] : [{ id: 'all', s: 'Everybody. It\u2019s only us two left.' }, { id: 'graham', s: 'Every one of them. Graham\u2019s learning how to sleep at night.' }] });
  await it(g, { nearly: 'I wrote their names down. I kept writing them down.', all: 'Oh, good. I kept thinking I\u2019d missed somebody.', graham: 'He\u2019ll be awful at that.' }[s.choices.home5]); await g.say('you', { s: 'Go to bed. Leave the lamp on, I\u2019ve got it.', u: 'Go and get some sleep. I\u2019ll sort the lamp out.', k: 'Go home. Go on. I\u2019ve got it from here.' });
  s.visitors = []; await io.twinOut?.(twin, g); io.sync(g); io.caption('fourteen stairs. you both count them', 'soft'); await io.wait(2400);
  await g.goal('Stay till six'); const r = await g.decide({ id: 'chair5', kind: 'big', quiet: true, pure: true, prompt: 'Somebody has to be here till six. There\u2019s only you.', options: [{ id: 'sit', s: 'Sit down.' }, { id: 'stand', s: 'Stay on your feet.' }] }); if (r === 'sit') { await g.walkTo('you', 'duty'); io.sync(g); await g.say('you', 'It\u2019s warm.', { quiet: true }); } else { await g.say('you', { s: 'I\u2019m not falling for that again.', u: 'I don\u2019t think I\u2019ll sit down.', k: 'No. I know what happens if I sit down.' }, { quiet: true }); }
  io.music('dawn'); await g.pass(at('05:56')); s.power = 'main'; s.emOut = {}; s.dawn = 0.9; io.sync(g); await joanRings(g); await g.comeIn('joan', [22, 9]); await g.say('joan', 'Morning. I told them they couldn\u2019t put you on tonight. You\u2019re off till Thursday.');
  await g.say('you', { s: 'It\u2019s all right. It needed doing.', u: 'It\u2019s all right. I think it needed doing.', k: 'It\u2019s all right. It\u2019s done now. It\u2019s done.' }); await g.say('joan', 'I\u2019ve just held the gate for somebody the spit of you. They said good morning, and they couldn\u2019t stop yawning. They looked like they\u2019d been on for a week.');
  await g.say('you', { s: 'They had.', u: 'I think they had.', k: 'They had. They really had.' }); await g.say('joan', 'Well, I\u2019m here now. You\u2019re relieved, love. Go on, before the phone rings.'); await io.wait(500);
  await io.day?.({ on: true, time: '06:50', light: 0.5, text: 'Your front door\u2019s on the latch. You\u2019d locked it.' }); await io.day?.({ text: 'The kettle\u2019s warm. There are two mugs out, and one of them\u2019s been used.' }); await io.day?.({ text: 'Upstairs, somebody\u2019s snoring. It sounds as if they\u2019ve earned it.' }); await io.day?.({ off: true });
  return finish(g, 'came', '06:00');
}
async function stayed(g, twin) {
  const s = g.s, io = g.io, f = s.flags, y = s.units.you; f.imNot = true; y.noShadow = true; f.youFade = true; twin.noShadow = false; io.sync(g); io.music('dark'); await g.goal(null); await io.wait(900); io.caption('it gets another chair, and puts it on the marks on the floor. it fits them', 'dark'); await io.wait(2600);
  await me(g, { s: 'Only till you\u2019ve finished that page.', u: 'I\u2019ll just stay till you\u2019ve finished that page.', k: 'One page. I\u2019ll stay for one page.' }); await g.walkTo('you', [18, 9]); y.face = [1, 0]; io.sync(g); await io.wait(900); io.caption(f.pen5 ? 'it holds its hand out for your pen. you give it back' : 'it gives you a pen. it\u2019s yours. you\u2019d been looking for it', 'dark'); await io.wait(2400);
  await g.pass(at('05:57')); s.power = 'main'; s.emOut = {}; s.dawn = 0.9; io.sync(g); await joanRings(g); await g.comeIn('joan', [22, 9]); await g.say('joan', 'Morning, love. Was it a quiet one?'); const l = mine(g, 4).at(-1) || mine(g, 1)[0]; if (l) await it(g, l.text.replace(/\.?$/, '.')); else { io.caption('it holds the log out to her', 'dark'); await io.wait(1400); }
  await g.say('joan', 'Just you, was it?'); io.caption('it looks across at you. it doesn\u2019t say', 'dark'); await io.wait(2200); await me(g, { s: 'Joan. Joan, I\u2019m over here.', u: 'Joan? Can you see me?', k: 'Joan! I\u2019m here. I\u2019m sat right here.' });
  await g.say('joan', 'It\u2019s always cold, that corner. I don\u2019t know why they keep a chair there.'); io.fx('blackout'); await io.wait(1600); return finish(g, 'stayed', '05:59');
}
