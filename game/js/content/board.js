// THE BOARD. Night Three's own rules. Faults land faster than four people can clear them.
// Each one: { id, name, place, st (station number), kind: fleet|crew|info|track, min, due, room, false, ok, bad, drop, given }
// Fairness: there are six stations. Anything at a seventh isn't real, and nor is a report you've already heard word for word on another night.
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
import { clock } from '../core/game.js';
import { useIt, gotIt } from './chat.js';
export const board = g => (g.s.board ||= []);
export const live = g => board(g).filter(i => i.state === 'open' || i.state === 'on');
export const open = (g, u) => board(g).filter(i => i.state === 'open');
const FIT = { graham: ['fleet', 'track'], priya: ['crew'], callum: ['info'], you: ['fleet', 'crew', 'info', 'track'] }, HOME = { graham: 'fleet', priya: 'crew', callum: 'info', you: 'duty' };
export const extend = (g, i, n) => { i.end += n; const u = g.unit(i.who); if (u) u.ready = Math.max(g.s.t, u.ready + n); };
// Quicker at their own sort of job. Slower when they're frightened, or when they've stopped trusting you.
export const mins = (i, u) => Math.round(i.min * i.slow * (u.id === 'you' ? 1 : (1 + Math.max(0, u.fear - 20) / 220) * (u.trust < 40 ? 1.25 : u.trust > 78 ? 0.9 : 1)) * (FIT[u.id].includes(i.kind) ? 1 : 1.7) * (u.id === 'you' ? 1.15 : 1));

export function show(g) {
  const s = g.s; s.todo = board(g).filter(i => i.state !== 'old').map(i => ({ id: i.id, k: i.state === 'given' ? 'blank' : i.state, done: ['done', 'gone', 'dropped', 'given'].includes(i.state), text: `${i.name}, ${i.place}` + (i.state === 'open' ? `. Worse at ${clock(i.at)}` : i.state === 'on' ? `. ${i.two ? `${i.who === 'you' ? 'You' : PEOPLE[i.who].first} and ${PEOPLE[i.two].first} are` : i.who === 'you' ? 'You\u2019re' : PEOPLE[i.who].first + '\u2019s'} on it` : i.state === 'given' ? ' \u2014\u2014\u2014' : i.state === 'gone' ? '. Lost' : '') }));
  s.line.trouble = live(g).filter(i => i.st != null).map(i => i.st); s.line.halt = live(g).some(i => i.place === 'Tarrow Halt'); g.io.sync(g);
}
export async function raise(g, i) {
  const s = g.s; const D = g.opts.difficulty; i = { state: 'open', ...i }; i.slow = (s.part === 12 ? 2.4 : 1.5) * ({ easy: 0.8, hard: 1.2 }[D] || 1); i.due += { easy: 5, hard: -2 }[D] || 0; i.t = s.t; i.at = s.t + i.due; board(g).push(i); s.flags.raised = (s.flags.raised || 0) + 1;
  g.io.fx(i.room ? 'alarm' : 'ring', 'desk'); show(g); if (i.ask) await i.ask(g); for (const [who, text, o] of (typeof i.said === 'function' ? i.said(g) : i.said) || []) if (!o?.chip || g.here(who)) await g.say(who, text, o || {});
  for (const u of Object.values(s.units)) if (u.active && !u.job) u.ready = Math.min(u.ready, s.t + 0.5);
  i.dueT = g.after(i.due, '', async g => { if (i.state === 'open') await worse(g, i); }, { due: true });
  if (s.flags.fifth && !s.flags.fifthOff) { const n = open(g).length; if (n >= 3 && g.rnd() < 0.5) { g.io.caption(`on the board, the fifth line has moved itself next to \u201c${i.name}\u201d`, 'dark'); } }
}
async function worse(g, i) {
  const s = g.s; i.state = 'gone'; (s.flags.lostJobs ||= []).push(i.id); show(g);
  if (i.false) { i.state = 'old'; show(g); g.conf(2); g.io.caption(`\u201c${i.name}\u201d takes itself off the board`, 'dark'); return; } // nothing was ever there
  await i.bad?.(g); g.setback(5, i.id); g.fearAll(4);
}
// Somebody picks one up. If it's in the building, they have to go and stand next to it.
export async function takeOn(g, u) {
  const l = open(g).sort((a, b) => a.at - b.at); if (!l.length) return false;
  const id = await g.io.pickIncident?.(l, u, g), i = l.find(x => x.id === id); if (!i) return false;
  i.state = 'on'; i.who = u.id; let m = mins(i, u); const set = u.set; if (set) { m = Math.max(2, Math.ceil(m / 2)); await useIt(g, u, true); } i.end = g.s.t + m + (i.room && g.roomOf(u) !== i.room ? 1 : 0); show(g); u.ready = g.s.t + m; u.job = i.id;
  if (i.room && g.roomOf(u) !== i.room) { const p = M.path(g.grid(), u.pos, ROOMSPOT[i.room], g.blocker(u)); if (p && p.length > 1) await g.walk(u, p); m += 1; }
  await g.say(u.id, set ? gotIt(g, u) : g.vary('take' + u.id, TAKE[u.id])); g.debt = (g.debt || 0) + m; i.end = g.s.t + m; finishLater(g, i, u, m); if (i.mid) g.after(Math.max(2, Math.round(m * 0.45)), '', async g => { if (i.state === 'on') await i.mid(g, u, i); }, { job: true }); return true;
}
const ROOMSPOT = { equip: [8, 10], kitchen: [12, 10], corridor: [10, 7], stairs: [3, 6] };
function finishLater(g, i, u, m) {
  i.timer = g.after(m, '', async g => {
    if (i.state !== 'on') return; if (!u.active) { u.job = null; i.state = 'open'; i.who = null; i.at = g.s.t + 9; i.dueT = g.after(9, '', async g => { if (i.state === 'open') await worse(g, i); }); show(g); return; } // they've gone, so it's going spare again
    if (i.end > g.s.t + 0.5) return finishLater(g, i, u, i.end - g.s.t); u.job = null;
    if (i.false) { i.state = 'old'; show(g); g.s.flags.wasted = (g.s.flags.wasted || 0) + 1; g.because(`${u.id === 'you' ? 'You' : PEOPLE[u.id].first} spent a go on \u201c${i.name}\u201d at ${i.place}, and it wasn\u2019t a job`, null, i.place === 'Tarrow Halt' ? 'There are six stations on The Line, and Tarrow Halt isn\u2019t one of them.' : i.was || 'The same report had come in, word for word, on another night.'); await i.ok?.(g, u); g.conf(-5); g.fear(u, 14); } else { i.state = 'done'; g.s.flags.cleared = (g.s.flags.cleared || 0) + 1; show(g); await i.ok?.(g, u); g.conf(2.5); g.trust(u, 1.5); }
    if (i.room && u.active && u.id !== 'you') { u.ready = Math.max(u.ready, g.s.t + 1); await g.walkTo(u.id, HOME[u.id]); }
  });
}
const TAKE = {
  you: ['Leave that one with me.', 'I\u2019ll ring them.', 'Mine.', 'I\u2019ve got this one.', 'Put me down for that.', 'I\u2019ll do that one myself.', 'I know that one. I\u2019ll take it.'],
  graham: ['On it.', 'Got that.', 'Give me that one.', 'I\u2019ll have it.', 'Go on, then.', 'That\u2019s mine.', 'That\u2019s got my name on it. It usually has.', 'I\u2019d have been upset if you\u2019d given that to anybody else.', 'Pass it here.'],
  priya: ['That one\u2019s mine now.', 'I suppose I\u2019m doing this one.', 'I know who to ring about that.', 'That can\u2019t wait. I\u2019ll do it.', 'I don\u2019t want this one, but I\u2019ve got it.', 'Give it here before somebody makes it worse.', 'I\u2019ve already got the phone in my hand.'],
  callum: ['I\u2019ll do that one. I\u2019ve started, so.', 'Okay. That\u2019s me.', 'I can take that.', 'I\u2019ll have a go at that.', 'That\u2019s mine, I think. Yes, it\u2019s mine.'],
};
const s_ch = g => { g.s.flags.chaseT = g.s.t + 14; };
const CHASE = [n => `Is \u201c${n}\u201d done yet? Why not? What do you need? Then have it.`, n => `\u201c${n}.\u201d Who\u2019s on that? How long? Can it be less than that?`, n => `Who\u2019s got \u201c${n}\u201d? Are they waiting for somebody to ring back? Stop waiting. Ring them again.`, n => `What\u2019s holding up \u201c${n}\u201d? One person? What\u2019s their number? Give it to me.`, n => `Can I say something about \u201c${n}\u201d? It\u2019s been a while, hasn\u2019t it? That\u2019s all I wanted to say.`, n => `Do you want me to be horrible to somebody about \u201c${n}\u201d? I don\u2019t mind. I\u2019m good at it.`];
// Deciding not to. It's an honest answer, and somebody still pays for it.
export async function letGo(g) {
  const l = open(g).sort((a, b) => a.at - b.at), id = await g.io.pickIncident?.(l, null, g), i = l.find(x => x.id === id); if (!i) return false;
  if (i.false) { i.state = 'old'; show(g); await g.say('you', g.vary('notreal', [{ s: 'That\u2019s not a real job. Take it off the board.', u: 'I don\u2019t think that one\u2019s real. Can we take it off the board?', k: 'That isn\u2019t real. That isn\u2019t anywhere. Take it off.' }, { s: 'Nobody rang us about that. Take it off.', u: 'Did anybody actually ring us about that? I think it wants to come off.', k: 'Who rang about that? Nobody did! Take it off.' }, { s: 'We\u2019re not sending anybody to that one. It isn\u2019t there.', u: 'I don\u2019t think we should send anybody to that. I don\u2019t think it\u2019s there.', k: 'Nobody goes to that one. Nobody. It isn\u2019t there.' }, { s: 'That one\u2019s made up. Rub it out.', u: 'I think somebody\u2019s made that one up. Can we rub it out?', k: 'It\u2019s made up. It\u2019s all made up. Rub it out.' }])); g.conf(6); g.trustAll(2); g.s.flags.spotted = (g.s.flags.spotted || 0) + 1; await i.drop?.(g); return true; }
  i.state = 'dropped'; (g.s.flags.dropped ||= []).push(i.id); show(g); await g.say('you', { s: `We\u2019re not doing \u201c${i.name}\u201d. Tell them it\u2019s a no, and tell them now.`, u: `We can\u2019t do \u201c${i.name}\u201d. Somebody needs to tell them.`, k: 'We can\u2019t. We can\u2019t do that one. Sorry.' }); await i.drop?.(g); g.conf(-1); return true;
}
// The fifth line. It's always free, it never makes a mistake, and it doesn't ask for anything. Not tonight.
export async function giveIt(g, it) {
  const s = g.s, f = s.flags, l = open(g).sort((a, b) => a.at - b.at), id = it?.id || await g.io.pickIncident?.(l, 'fifth', g), i = l.find(x => x.id === id); if (!i) return false;
  i.state = 'given'; f.given = (f.given || 0) + 1; (f.givenIds ||= []).push(i.id); show(g); g.io.fx('given'); await g.io.wait(900);
  g.io.caption(i.given || `${i.place}: clear. nobody rang to say so`, 'dark'); g.conf(3); g.fearAll(-3); g.after(4 + f.given, '', async g => cost(g, f.given, i)); return true;
}
// What it costs. It never says so. Things are just a bit further away than they were.
async function cost(g, n, i) {
  const s = g.s, f = s.flags, io = g.io;
  if (n === 1) { s.sits = { pos: [23, 9], as: 'relief' }; io.sync(g); io.caption('somebody\u2019s standing at the end of your desk. nobody else has looked up', 'dark'); }
  else if (n === 2) { s.line.dark = [i.false ? 4 : i.st ?? 4]; io.sync(g); await g.say('wendy', `Saltry panel. ${i.st != null && !i.false ? i.place : 'Thornholt'} has gone very quiet. The lamps are out, and I cannot raise anybody there. Everything is running to time.`, { style: 'phone' }); g.fearAll(5); }
  else if (n === 3) { const u = [...g.team()].sort((a, b) => a.trust - b.trust)[0]; if (u) { u.chair = true; g.fear(u, 16); await g.say(u.id, { graham: 'Everything that I pick up\u2019s already been done. Who\u2019s doing it?', priya: 'I\u2019ve just gone to ring somebody, and they said they\u2019ve already spoken to me. I never rang them.', callum: 'I went to do an announcement, and it\u2019d already been done, in my voice. It was better than I\u2019d have done it.' }[u.id], { mood: 'scared' }); } }
  else if (n === 4) { g.decay(); g.decay(); if (!(await g.rub())) io.caption('somebody has tidied your notebook', 'dark'); }
  else { const u = g.team().filter(u => !u.fading).sort((a, b) => a.trust - b.trust)[0]; if (u) await g.fade(u.id); }
}
export async function chase(g) {
  const l = board(g).filter(i => i.state === 'on' && i.who !== 'priya'); if (!l.length) return false; const i = l.sort((a, b) => b.end - a.end)[0]; i.end = Math.max(g.s.t + 1, i.end - 5); const u = g.unit(i.who); u.ready = Math.min(u.ready, i.end + 1); if (i.timer) i.timer.t = i.end;
  s_ch(g); await g.say('priya', g.vary('chase', CHASE)(i.name)); g.trust(i.who, -1); return true;
}
// Two people on one job. It only helps if there's a fair bit of it left, and only once.
export const lendable = (g, u) => board(g).filter(i => i.state === 'on' && i.who !== u.id && !i.two && i.end - g.s.t >= 6);
export async function lend(g, u, to) {
  const l = lendable(g, u).sort((a, b) => b.end - a.end); if (!l.length) return false; const id = to || (l.length > 1 ? await g.io.pickIncident?.(l, 'lend', g) : l[0].id), i = l.find(x => x.id === id); if (!i) return false;
  const left = i.end - g.s.t, m = Math.max(2, Math.round(left * (FIT[u.id].includes(i.kind) ? 0.5 : 0.65))), o = g.unit(i.who); i.two = u.id; i.end = g.s.t + m; o.ready = Math.min(o.ready, i.end + 1); if (i.timer) i.timer.t = i.end;
  await g.say(u.id, g.vary('lend' + u.id, LEND[u.id])); if (i.who !== 'you') await g.say(i.who, g.vary('ta' + i.who, TA[i.who]), { auto: 'quip' }); g.debt = (g.debt || 0) + m; g.trust(u, 1); if (i.who !== 'you') g.fear(o, -6); show(g); return true;
}
const LEND = { graham: ['Shove up. I\u2019ll hold the other end.', 'Two of us\u2019ll be quicker. Budge over.', 'I\u2019ll do the ringing, and you do the writing.', 'I\u2019ve done one of these. You want to start at the other end.', 'Move your tea. I\u2019m sitting down.'], priya: ['Give me half of that. The worse half, go on.', 'Right, what\u2019s left? I\u2019ll take the phone.', 'You\u2019re going to be there all night. Move up.', 'I\u2019m not helping. I\u2019m just going to do some of it.', 'Who are you on hold to? I\u2019ll be on hold. You do the rest.'], callum: ['I could help with that? I could do the boring bit.', 'Do you want a hand? I\u2019m only sitting here.', 'I\u2019ll look things up, and you talk.', 'I\u2019ll come and sit with you. I\u2019ve brought my own pen.', 'You hold that phone, and I\u2019ll hold the other one.', 'I can do the typing. I like the typing.'] };
const TA = { graham: ['Ta.', 'I had it. But ta.', 'Mind my flask.', 'Good lad. Good. Whoever that is.', 'I wasn\u2019t going to ask.'], priya: ['Oh, thank God.', 'Finally.', 'You\u2019re a star. Here, have this bit.', 'I love you. Don\u2019t tell anybody.', 'About time. Thank you. About time, though.'], callum: ['Oh, thank you. Thank you.', 'I wasn\u2019t stuck. I was a bit stuck.', 'Yes please.', 'Is that allowed? Thank you.', 'I was just going to ask. I wasn\u2019t. I was going to panic.'] };
export async function announce(g) { for (const i of open(g)) if (!i.false && i.dueT) { i.at += 5; i.dueT.t += 5; } g.s.flags.annT = g.s.t + 16; show(g); await g.say('callum', g.vary('tellall', ['This is a real person, at a real desk. We know. We\u2019re working through it in order, and you\u2019re all on the list.', 'We\u2019re sorry for the delays this evening. There\u2019s a lot of them, and they\u2019re all different. We\u2019ll get to yours.', 'If you\u2019re waiting for a train, thank you. If you\u2019ve stopped waiting, that\u2019s fair enough.']), { style: 'tannoy' }); return true; }
