// WHAT NOW? Press H on your go. What you're trying to do, what's left, and who could do it.
// It can say who and how. It can never say which answer's right, what to write down, or anything you were supposed to have noticed.
import { PEOPLE } from './people.js';
import { band } from './awake.js';
import { board } from './board.js';
import { clock } from '../core/game.js';
const f = id => PEOPLE[id]?.first || 'They';
// act: the things on somebody's list that help with it. They get a mark beside them on the panel.
const HOW = {
  diag: { act: ['diagnose'], how: 'Graham can work out what\u2019s wrong. Choose him, then Diagnose.' },
  call: { act: ['makecall', 'talk'], how: 'That\u2019s yours. Choose yourself, then Make the call. Graham could talk somebody through a repair instead, once he knows what\u2019s wrong.' },
  tell: { act: ['ring'], how: 'Choose yourself, then Ring, then the signal panel.' },
  cover: { act: ['cover'], how: 'Priya finds drivers. Choose her, then Find cover. It takes about ten minutes, so start early.' },
  log: { act: ['screens', 'walkround', 'makecall'], how: 'It\u2019ll come up by itself in a minute. Carry on.' },
  what: { act: ['diagnose', 'ring', 'old'], how: 'Graham might know something about it, and there are people you can ring. Asking doesn\u2019t decide anything.' },
  where: { act: ['makecall'], how: 'When you\u2019re ready, choose yourself, then Make the call. If you leave it too long, it\u2019ll ask you.' },
  panel: { act: ['panels'], how: 'It\u2019s in the equipment room. Somebody has to walk there. Then it\u2019s Walk the panels for Graham, or you can have a go yourself.' },
  z: { act: ['swap', 'taxi'], how: 'It creeps closer all the time. Graham can Swap units at the depot, and Priya can send a Taxi. Either one holds it up for a while.' },
  all: { act: ['steady', 'word'], how: 'Move them back one at a time. If somebody\u2019s too scared to walk, get close to them and choose Steady.' },
  light: { act: ['panels', 'diagnose'], how: 'If a room goes dark, Graham can get it back from the equipment room.' },
  gate: { act: ['steady', 'rollcall', 'word'], how: 'Move them back one at a time. Priya\u2019s Roll call tells you who\u2019s where.' },
  book: { act: ['rollcall'], how: 'Know who\u2019s up here, and who\u2019s gone home. Priya\u2019s Roll call counts everybody.' },
  flood: { act: ['ring', 'makecall'], how: 'You\u2019ll be asked about it in a minute. Carry on.' },
  points: { act: ['ring'], how: 'Choose yourself, then Ring, then the signal panel. Have your notebook ready. She\u2019s very particular.' },
  six: { act: ['ring'], how: 'Choose yourself, then Ring, then the depot. He\u2019ll ask you where it is.' },
  drv: { act: ['cover'], how: 'Priya finds drivers. Choose her, then Find cover.' },
  when: { act: ['ring', 'walkround'], how: 'Somebody wrote it down once. Walk to a room you haven\u2019t been in, and choose Walk round.' },
  sheet: { act: ['walkround'], how: 'It\u2019ll be wherever he was waiting. Walk there, and choose Walk round.' },
  out: { act: [], how: 'Only you can do that one. Carry on when you\u2019re ready.' },
};
export const how = id => HOW[id]?.how || '';
// Which job, if any, this would help with.
export const helps = (g, act) => g.s.night === 3 || g.boss || g.s.flags.early ? null : g.s.todo.find(t => !t.done && HOW[t.id]?.act.includes(act))?.text || null;

export function whatNow(g) {
  const s = g.s, jobs = [], mind = [], on = s.relief.on && s.power !== 'main', you = g.state(g.unit('you')).ok;
  if (s.night === 3 && board(g).length) { const l = board(g).filter(i => i.state === 'open').sort((a, b) => a.at - b.at); for (const i of l.slice(0, 3)) jobs.push({ text: `${i.name}, ${i.place}`, how: `It gets worse at ${clock(i.at)}.` }); if (l.length) mind.push(`Anybody who\u2019s free can pick one up. Trains are Graham\u2019s, crews are Priya\u2019s, and passengers are Callum\u2019s, and they\u2019re all slower at anybody else\u2019s.`); else if (board(g).some(i => i.state === 'on')) jobs.push({ text: 'Everything on the board has got somebody on it', how: 'Somebody who\u2019s free could lend a hand.' }); }
  else for (const t of s.todo) jobs.push({ text: t.text, done: !!t.done, how: t.done ? '' : how(t.id) });
  for (const u of g.team()) {
    const n = f(u.id), why = g.state(u).why || '';
    if (u.fading) mind.unshift(you ? `${n}\u2019s fading. Choose \u201cWrite ${n} back\u201d, and put their full name and something they\u2019ve really told you.` : `${n}\u2019s fading, and you\u2019re busy. That comes first when you\u2019re free.`);
    else if (why === 'Too scared to move') mind.push(`${n}\u2019s too scared to move. Get within three squares and choose Steady.`);
    else if (/Listening/.test(why)) mind.push(`${n}\u2019s listening to something, and it isn\u2019t you. Get within three squares and choose Steady.`);
    else if (/Too far/.test(why)) mind.push(`${n} can\u2019t hear you from there. Get closer.`);
    else if (u.trust < 30) mind.push(`${n}\u2019s stopped trusting you. Keep your word, and have a chat when it\u2019s quiet.`);
  }
  if (on) mind.push('Whatever\u2019s out there won\u2019t cross a floor that\u2019s lit, as long as somebody\u2019s watching it.');
  if (['dozy', 'spent'].includes(band(g)) && !s.brew && !(s.kicks || []).length) mind.push('You\u2019re dropping off. Coffee\u2019s on your list, and so is your drawer.');
  if (!s.book.length) mind.push('Your notebook\u2019s empty. When somebody tells you something that matters, click the words with a line under them.'); else if (g.left() && g.left() < 6) mind.push(`There are only ${g.left()} lines left in your notebook. Cross out one you don\u2019t need, and you get it back.`);
  if (!jobs.some(j => !j.done) && !mind.length) mind.push('Nothing needs doing this minute. Have a chat with somebody, get ahead on something, or carry on.');
  return { goal: s.goal, jobs, mind: mind.slice(0, 3) };
}
