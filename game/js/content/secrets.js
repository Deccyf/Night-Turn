// THE SECRETS. Nothing in the game points at these. The owner hasn't been told what they are: don't describe them unless you're asked to.
import { at } from '../core/game.js';
import * as N from '../core/notes.js';
import { PEOPLE } from './people.js';
const P = { style: 'phone' }, found = (g, k) => { const f = g.s.flags; (f.secrets ||= {})[k] = 1; g.stats.secrets = (g.stats.secrets || 0) + 1; g.io.fx('secret'); };

// Called whenever you search a room properly. Returns true if something came of it.
export async function searched(g, room) { if ((g.s.night || 1) > 1) return false;
  const s = g.s, f = s.flags, io = g.io, S = f.secrets || {};
  // The fifteenth stair. There's only a fifteenth if you've let the number change, and somebody has to be missing.
  if (room === 'stairs' && s.chapter === 5 && f.lost?.length && !S.stair && s.seen.includes(6)) {
    const id = f.lost.at(-1), X = PEOPLE[id]; io.music('none'); await g.say('you', 'Twelve. Thirteen. Fourteen.'); await io.wait(1300);
    const r = await g.decide({ id: 'stair', kind: 'big', pure: true, prompt: 'There\u2019s one more. Somebody\u2019s standing on it, with their back to you.', options: [{ id: 'name', s: 'Say who it is.' }, { id: 'step', s: 'Step down onto it.' }, { id: 'leave', s: 'Go back up. Don\u2019t count.' }] });
    if (r === 'name') { const t = await io.write('back', 'Their full name, and one true thing they told you.', g); if (t && N.savesPerson(X, t)) { const u = s.units[id]; f.lost = f.lost.filter(x => x !== id); Object.assign(u, { active: true, gone: false, ghost: false, fading: 0, fear: 40, trust: 78, ready: s.t + 9 }); g.place(id, 'landing', [1, 0]); found(g, 'stair'); g.conf(10); await g.say(id, { graham: 'How long was I stood there?', priya: 'It\u2019s fourteen. There\u2019s fourteen of them. How long have I been counting?', callum: 'Sorry, I was just\u2026 I don\u2019t know what I was doing.' }[id], { mood: 'scared' }); await io.wait(300); } else { await io.relief('notsaved', id, g); g.conf(-6); } }
    else if (r === 'step') { g.conf(-10); s.relief.next = s.t + 1; await g.say('you', 'There isn\u2019t a stair there. There\u2019s nothing under my foot.', { mood: 'scared' }); }
    io.music('night'); return true;
  }
  // The other control room, out in the dark. You have to have seen it from the one angle that shows it.
  if (room === 'control' && io.sawOther?.() && !S.wave && s.chapter >= 4 && s.chapter <= 5) {
    const r = await g.decide({ id: 'wave', pure: true, prompt: 'There\u2019s another window, out in the dark, with somebody at a desk in it. They\u2019ve stopped writing.', options: [{ id: 'wave', s: 'Wave.' }, { id: 'light', s: 'Hold your notebook up to the glass.' }, { id: 'no', s: 'Look away first.' }] });
    if (r === 'light') { const id = s.altered.find(x => !g.noted(x)); found(g, 'wave'); await io.wait(900); if (id != null) { s.altered = s.altered.filter(x => x !== id); if (id === 24) s.falseDoor = false; await g.say('you', `They\u2019re holding theirs up as well. It\u2019s in my writing. \u201c${g.F(id).text}.\u201d`, { facts: [id], quiet: true }); g.conf(7); } else { await g.say('you', 'They\u2019re holding their notebook up as well. It says the same as mine. Every line of it does.', { quiet: true }); g.conf(9); } }
    else if (r === 'wave') { await io.wait(1400); await g.say('you', 'They waved first.', { quiet: true, mood: 'scared' }); g.conf(-3); } return true;
  }
  // Tea, for somebody who's been waiting since 2011.
  if (room === 'kitchen' && s.chapter === 5 && g.noted(21) && !f.mug) {
    const r = await g.decide({ id: 'mug', pure: true, prompt: 'There\u2019s one mug nobody ever uses. It\u2019s been washed up every night anyway.', options: [{ id: 'make', s: 'Make a tea in it.' }, { id: 'leave', s: 'Leave it on the hook.' }] });
    if (r === 'make') { f.mug = 1; io.caption('a kettle, clicking off', 'soft'); await io.wait(1200); await g.say('you', 'I\u2019ve no idea how he took his coffee.', { quiet: true }); } return true;
  }
  if (room === 'roof' && f.mug === 1) {
    f.mug = 2; found(g, 'mug'); await g.say('you', 'I\u2019ve put it down by the chair. It\u2019s stopped steaming already.', { quiet: true }); io.caption('for a while, nothing anywhere moves', 'soft'); await io.wait(1600); s.relief.next = Math.max(s.relief.next, s.t + 16); for (const u of g.team()) g.fear(u, -30); g.conf(8); io.sync(g); return true;
  }
  return false;
}
// People you can ring, if you know enough to think of it.
export function numbers(g) { if ((g.s.night || 1) > 1) return [];
  const s = g.s, f = s.flags, io = g.io, S = f.secrets || {}, out = [];
  if ([3, 5].includes(s.chapter) && g.noted(15) && g.noted(19) && !S.cab && s.line.trains.some(t => t.unit === '019')) out.push({ id: 'cab', name: '368 019, driver\u2019s cab', run: async g => {
    found(g, 'cab'); await io.map('line', g, 2, { full: true }); await io.wait(1500); await g.say('z19', '', { style: 'radio', ms: 2200, quiet: true });
    const r = await g.decide({ id: 'cab', kind: 'big', pure: true, prompt: 'Somebody\u2019s picked up. They\u2019re not saying anything.', options: [{ id: 'told', s: 'You were scrapped in 2011. Nobody told you. I\u2019m sorry.' }, { id: 'road', s: 'What do you want?' }, { id: 'hang', s: 'Hang up.' }] });
    if (r === 'told') { await io.wait(1200); await g.say('z19', 'Five Zulu One Nine. Standing by.', { style: 'radio', quiet: true }); s.line.hold = Math.max(s.line.hold === 1e9 ? 0 : s.line.hold, s.t) + 90; g.cancel('5Z19 moves'); g.armZ(); g.conf(8); f.toldZ = true; }
    else if (r === 'road') { await g.say('z19', 'Road seven.', { style: 'radio', quiet: true }); g.conf(-3); }
    await io.map('room', g); } });
  if (s.chapter === 5 && g.noted(33) && !S.roof41) out.push({ id: 'ext41', name: 'Extension 41', run: async g => {
    found(g, 'roof41'); f.variant ??= g.rnd() < 0.5 ? 'phone' : 'door'; await io.wait(900); io.fx('ringat', [2, 2]); await io.wait(1400);
    await g.say('you', f.variant === 'door' ? 'It\u2019s been picked up. It\u2019s indoors. Somebody\u2019s shaking out an umbrella, and complaining about a gate.' : 'It\u2019s been picked up. It\u2019s outside. There\u2019s rain on it, and somebody a long way off, rattling a gate.', { quiet: true });
    await g.say('you', 'The clock at the other end says six.', { quiet: true, mood: 'scared' }); g.conf(5); } });
  return out;
}
