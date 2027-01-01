// TRUST. What they think of you, what they do when they stop listening, and who they ring about it.
import { at } from '../core/game.js';
import * as M from '../core/map.js';
import { ABILITIES } from '../core/abilities.js';
import { PEOPLE } from './people.js';
import { endings } from './endings.js';
const P = { style: 'phone' };
export const word = u => u.trust >= 62 ? 'Trusts you' : u.trust >= 42 ? 'Isn\u2019t sure about you' : u.trust >= 24 ? 'Doesn\u2019t trust you' : 'Has stopped listening';
export const mean = g => { const t = g.team(); return t.length ? t.reduce((n, u) => n + u.trust, 0) / t.length : 50; };

const OWN = {
  graham: { away: ['Going to look for myself. Don\u2019t get up.', 'I\u2019ll see to the panel myself. You carry on.'], act: ['Not asking. Doing.', 'Already started. My way.'], tell: ['Writing this down. Times and all.', 'Yes, they\u2019re still here. No. It\u2019s not what I\u2019d have done.'] },
  priya: { away: ['Am I sitting here waiting to be told? No. I\u2019m not.', 'Where am I going? Out of this room. Why? Guess.'], act: ['Did I ask you? No. Did I need to? No.', 'I\u2019m doing this one. Is that a problem? It isn\u2019t, is it.'], tell: ['Can I talk? Not really. Yes, it\u2019s about the controller. It\u2019s been like this all night.', 'Who do I ring about somebody? Is it you I ring?'] },
  callum: { away: ['Sorry. I just need to not be in here for a bit.', 'I\u2019m going to go and check something. It\u2019s not a real thing. I just want to go.'], act: ['Sorry, I\u2019ve already done it. I didn\u2019t think you\u2019d mind. I did think you\u2019d mind.', 'I\u2019m just going to do what I\u2019d normally do. If that\u2019s all right. I\u2019ve done it.'], tell: ['Hi. Sorry. It\u2019s about the controller. No. No, they\u2019re right there.', 'I don\u2019t want to get anyone in trouble. I just think somebody should know.'] },
};
const HIDE = { graham: 'panel', priya: 'kitchen', callum: 'corridor' };

// Their turn, their idea. Returns true if they've used it up.
export async function ownThing(g, u) {
  const s = g.s, f = s.flags, low = u.trust; if (s.chapter < 2 || s.chapter > 5 || low >= 38 || s.t < (u.ownT || 0) || g.rnd() > (low < 18 ? 0.8 : low < 28 ? 0.55 : 0.34)) return false;
  u.ownT = s.t + 9; g.stats.own = (g.stats.own || 0) + 1; const L = OWN[u.id], kinds = [];
  if (s.phones && !f.dismissed && low < 32 && s.t > (f.toldT || 0)) kinds.push('tell', 'tell');
  const can = ['rollcall', 'listen', 'screens', 'panels', 'diagnose', 'announce'].filter(id => g.abilities(u).includes(id) && !g.why(id, u)); if (can.length) kinds.push('act');
  if (g.roomOf(u) === 'control') kinds.push('away'); if (!kinds.length) { await g.say(u.id, g.vary('act' + u.id, L.act), { mood: 'cold' }); u.ready = s.t + 8; return true; }
  const k = g.pick(kinds);
  if (k === 'tell') { f.told = (f.told || 0) + 1; f.toldBy = u.id; f.toldT = s.t + 24; g.io.caption(`${PEOPLE[u.id].first} is on the phone, back turned to you`, 'dark'); await g.say(u.id, g.vary('tell' + u.id, L.tell), { mood: 'cold' }); g.conf(-3); }
  else if (k === 'away') { await g.say(u.id, g.vary('away' + u.id, L.away), { mood: 'cold' }); const p = M.path(g.grid(), u.pos, M.SPOTS[HIDE[u.id]], g.blocker(u)); if (p && p.length > 1) await g.walk(u, p.slice(0, 7)); if (!g.lit(g.roomOf(u))) g.fear(u, 10); }
  else { await g.say(u.id, g.vary('act' + u.id, L.act), { mood: 'cold' }); await ABILITIES[g.pick(can)].run(g, u, {}); }
  u.ready = s.t + 8; return true;
}

// ---------- the operations director ----------
export const directorDue = g => { const s = g.s, f = s.flags; return s.phones !== false && s.power !== 'emergency' && s.power !== 'off' && [2, 3, 5].includes(s.chapter) && !s.over && !f.dismissed && !f.backed && s.t >= (f.dirT || at('23:50')) && s.relief.room !== 'control' && !g.team().some(u => u.fading) && g.team().length > 0 && (mean(g) < 34 || (f.told || 0) >= (f.warned ? 3 : 2) || g.team().filter(u => u.trust < 24).length >= 2); };
export async function director(g) { return g.s.flags.warned ? goHome(g) : warning(g); }
async function warning(g) {
  const s = g.s, f = s.flags, io = g.io; f.warned = true; f.dirT = s.t + 42; io.music('none'); io.fx('ring', 'desk'); await io.wait(900);
  await g.say('verity', s.before?.warned ? 'Verity Marl. It\u2019s me again. That\u2019s two nights running.' : 'Verity Marl. Operations director. Don\u2019t get up.', P);
  await g.say('verity', 'Somebody\u2019s rung me about you. One of yours. I won\u2019t tell you which, and you won\u2019t ask.', P);
  await g.say('verity', 'They say you don\u2019t listen to them. Do you listen to them?', P);
  await g.decide({ id: 'director1', kind: 'big', pure: true, prompt: 'She\u2019s waiting for an answer. She\u2019s very good at it.', options: [
    { id: 'own', s: 'Some of that\u2019s fair. I\u2019ll put it right.', u: 'They might have a point. I\u2019ll try and put it right.', k: 'They\u2019re right. They\u2019re probably right.', run: async g => { for (const u of g.team()) g.trust(u, 11); g.conf(-4); f.told = 0; await g.say('verity', 'Good. That\u2019s the first sensible thing anybody\u2019s said to me tonight.', P); } },
    { id: 'deny', s: 'We\u2019re fine up here. Whoever rang you was mistaken.', u: 'I think there\u2019s been a mix-up?', lie: true, run: async g => { f.told = 1; await g.say('verity', 'I see. Then one of you is lying to me, and I\u2019ll find out which.', { ...P, mood: 'cold' }); } },
    { id: 'help', s: 'Then send me some help.', u: 'Could you send somebody?', needs: 'calm', run: async g => { for (const u of g.team()) g.trust(u, 5); f.told = 1; await g.say('verity', 'There isn\u2019t any help. There\u2019s you, or there\u2019s nobody. That\u2019s what I\u2019m weighing up.', P); } }] });
  await g.say('verity', 'One more call like that, and you\u2019ll get your coat and go home. You won\u2019t be fit to control. Do you understand me?', { ...P, mood: 'cold' });
  io.fx('click'); io.hint?.('director', g); io.music(s.relief.on ? 'night' : 'hum');
}
async function goHome(g) {
  const s = g.s, f = s.flags, io = g.io, best = [...g.team()].sort((a, b) => b.trust - a.trust)[0], low = [...g.team()].sort((a, b) => a.trust - b.trust)[0]; f.dirT = 1e9; io.music('none'); io.fx('ring', 'desk'); await io.wait(1100);
  await g.say('verity', 'Verity Marl. I\u2019ve had the other call.', { ...P, mood: 'cold' });
  await g.say('verity', 'You\u2019re not fit to control. That isn\u2019t an insult. It\u2019s a form, and I\u2019m filling it in. Get your coat.', { ...P, mood: 'cold' });
  await g.decide({ id: 'director2', kind: 'big', pure: true, prompt: 'They\u2019re all looking at their screens. Nobody\u2019s looking at you.', options: [
    { id: 'go', s: 'All right. I\u2019m going.', u: 'All right. Maybe that\u2019s best.', k: 'Can I go home? Can I really?', run: async g => { g.stop(); s.over = 'senthome'; } },
    { id: 'vouch', s: 'Ask them. Ask any one of them.', if: () => best && best.trust >= 50, run: async g => { await g.say(best.id, { graham: 'Leave them where they are. Seen worse. Seen a lot worse.', priya: 'Are they any good? Yes. Is it a bad night? Yes. Is that their fault? No.', callum: 'Sorry, hello. I\u2019d like them to stay. I\u2019d really like them to stay.' }[best.id]); await g.say('verity', 'Then it\u2019s on your name as well.', P); f.backed = best.id; g.trust(best, 5); g.conf(5); io.fx('click'); io.music(s.relief.on ? 'night' : 'hum'); } },
    { id: 'stay', s: 'No. There\u2019s nobody to hand over to.', u: 'I can\u2019t. There\u2019s nobody to hand over to.', k: 'I can\u2019t. It won\u2019t let me.', run: async g => {
      f.dismissed = true; await g.say('verity', 'Then I\u2019m taking you off the rota. As far as anybody\u2019s concerned, there\u2019s nobody on tonight.', { ...P, mood: 'cold' }); io.fx('click'); g.conf(-9); for (const u of g.team()) g.trust(u, -6);
      if (low && low.trust < 26 && g.team().length > 1 && s.chapter === 5) { await g.say(low.id, { graham: 'Not staying for this. Night.', priya: 'Am I staying? With you? No.', callum: 'I\u2019m really sorry. I\u2019m going to go home now.' }[low.id], { mood: 'cold' }); await g.walkTo(low.id, 'landing'); low.active = false; low.left = true; if (s.torch === low.id) s.torch = null; f.leftId = low.id; io.sync(g); }
      io.music(s.relief.on ? 'night' : 'hum'); } }] });
  if (s.over === 'senthome') return endings(g, 'senthome');
}
// Late on the phone rings and it's her again. She only says what she's said before.
export async function falseDirector(g) {
  const s = g.s, f = s.flags, io = g.io; if (!f.warned || f.dismissed || f.falseDir || s.over || !s.phones) return; f.falseDir = true; const M_ = { ...P, wrong: true, quiet: true };
  io.fx('ring', 'desk'); await io.wait(700); await g.say('verity', 'You\u2019ll get your coat and go home. You won\u2019t be fit to control. Do you understand me?', M_);
  await g.decide({ id: 'director3', pure: true, prompt: 'Your coat\u2019s on the back of the door.', options: [
    { id: 'go', s: 'Yes. I understand.', run: async g => { g.stop(); s.over = 'nextturn'; } },
    { id: 'back', s: 'Say that back to me. Your name, and what time it is.', u: 'Could you tell me your name again? And the time?', facts: [19], run: async g => { await g.say('verity', '', { ...M_, ms: 2600 }); g.conf(6); s.relief.next += 4; } },
    { id: 'no', s: 'No. I\u2019m staying.', run: async g => { io.fx('click'); g.conf(2); } }] });
}
