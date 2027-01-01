// WHAT YOU SEE WHEN YOU'RE TIRED. It's all in your head, and it only starts once the mug's getting low.
// Most of it does nothing. Some of it takes a bit more out of you, and if you're given a choice, leaving it alone never costs anything.
// It's never frightening, never worth writing down, and nobody else ever mentions it. It never uses blinking, shadows or wet coats, because on other nights those mean something.
import { energy, weary, unfit } from './awake.js';
import { TEAM } from './people.js';
const think = (g, t) => g.say('you', t, { style: 'dream', quiet: true, odd: true, mood: 'unsure' });
// A thought. fx: what it looks like. cost: how much more tired it leaves you.
const T = (text, fx, cost = 0) => async g => { if (fx) g.io.fx('tired', fx); await think(g, text); if (cost) weary(g, cost); };
// About one of the three, if they're in the room.
const W = (lines, fx) => async (g, id) => { if (fx) g.io.fx('tired', [fx, id]); await think(g, lines[id]); };
// Something you can go along with, or leave alone.
const C = (id, prompt, yes, no, go, left) => async g => { const r = (await g.io.choose({ id: 'tired_' + id, kind: 'small', prompt, options: [{ id: 'go', text: yes }, { id: 'leave', text: no }] }, g)).id; if (r === 'go') await go(g); else if (left) await think(g, left); };

export const TIRED = {
  breathe: T('The room\u2019s breathing. It\u2019s quite slow. I think it\u2019s asleep.', 'breathe'),
  clock: T('The clock\u2019s the wrong way round. Or I am.', 'clock'),
  badge: T('Everybody\u2019s got my name on. That\u2019ll make the rota easier.', 'names'),
  jay: T('I\u2019ve typed the letter J four hundred times. I don\u2019t think I can send that.', 'typing'),
  toast: T('I can smell toast. It\u2019s really good toast. There isn\u2019t any toast.'),
  plant: T('The plant\u2019s leaning over to hear what I\u2019m thinking.', 'plant'),
  train: T('A very small train\u2019s just gone across my desk, from the stapler to the stapler. It was on time.', 'smalltrain'),
  tilt: T('The floor isn\u2019t level any more. I\u2019ll hold on to the desk until it stops.', 'tilt', 4),
  hands: T('My hands are a long way off. I waved at them, and they waved back later on.', 'far', 4),
  tune: T('The lights are humming a tune. I know all the words, and I\u2019ve never heard it before. Now I can\u2019t stop.', 'tune', 3),
  tide: T('The floor’s going in and out, like the tide. I\u2019ll keep my feet up.', 'tide', 3),
  small: W({ graham: 'Graham\u2019s about six inches tall. He seems all right about it.', priya: 'Priya\u2019s gone very small. She\u2019s still telling people off.', callum: 'Callum\u2019s the size of a teapot. I won\u2019t say anything. He\u2019d only worry.' }, 'small'),
  big: W({ graham: 'Graham\u2019s taking up most of the room. I hadn\u2019t noticed him growing.', priya: 'Priya\u2019s nearly up to the ceiling. She hasn\u2019t stopped working.', callum: 'Callum\u2019s enormous. He\u2019s trying to sit as if he isn\u2019t.' }, 'big'),
  heron: W({ graham: 'Graham\u2019s a heron. I think he\u2019s been a heron for a while. I don\u2019t like to bring it up.', priya: 'Priya\u2019s desk is full of sand. She hasn\u2019t mentioned it, so I won\u2019t.', callum: 'Callum\u2019s eating a very long sandwich. I’ve never seen the other end of it.' }, 'heron'),
  // ---------- and some you can go along with ----------
  button: C('button', 'There\u2019s a button on your desk that you\u2019ve never noticed before. It says NO.', 'Press it.', 'Leave it alone.', async g => { g.io.fx('tired', 'press'); await think(g, 'Nothing\u2019s happened. Somewhere, somebody\u2019s just been told no.'); }),
  shoe: C('shoe', 'Your shoe\u2019s ringing.', 'Answer it.', 'Let it ring.', async g => { await think(g, 'Control. Hello? No. No, I\u2019m sorry. You\u2019ve got the wrong shoe.'); await g.pass(g.s.t + 1); weary(g, 5); }, 'It\u2019s stopped. I hope that it wasn\u2019t important.'),
  tiles: C('tiles', 'You\u2019ve started counting the ceiling tiles.', 'Finish the row.', 'Stop counting.', async g => { await g.pass(g.s.t + 3); await think(g, 'Ninety-one. No. I\u2019ve counted that one twice. I\u2019ll have to start again.'); weary(g, 6); }, 'Now I\u2019ll never know how many there are.'),
  pillow: C('pillow', 'Your desk\u2019s gone soft. It looks really comfortable.', 'Put your head down, just for a second.', 'Sit up straight.', async g => { await g.pass(g.s.t + 4); await think(g, 'It isn\u2019t soft. It\u2019s a desk. There\u2019s a paper clip stuck to my face.'); weary(g, 7); }),
  mug: C('mug', 'There\u2019s a full mug of coffee next to you. You don\u2019t remember making it.', 'Drink it.', 'Leave it alone.', async g => { await think(g, 'It\u2019s empty. It\u2019s been empty the whole time. I\u2019ve just spent a minute drinking nothing.'); await g.pass(g.s.t + 1); weary(g, 5); }),
  word: async g => {
    const r = (await g.io.choose({ id: 'tired_word', kind: 'small', prompt: 'You\u2019ve forgotten the word for a train.', options: [{ id: 'go', text: 'Call it a long car.' }, { id: 'lift', text: 'Call it a sideways lift.' }, { id: 'leave', text: 'Say nothing. It\u2019ll come back to you.' }] }, g)).id; if (r === 'leave') return think(g, 'Train. It\u2019s a train. It was right there.');
    const u = here(g)[0], x = r === 'go' ? 'long car' : 'sideways lift'; await g.say('you', `Have we got a ${x} due in?`, { odd: true, quiet: true }); if (u) await g.say(u.id, { graham: 'A train. It\u2019s called a train.', priya: `A ${x}? Do you mean a train? You mean a train.`, callum: `I like that, actually. I might put \u201c${x}\u201d on the screens.` }[u.id], { odd: true, quiet: true }); weary(g, 2);
  },
};
const here = g => g.team().filter(u => !u.fading && !u.outside && !u.lured && g.roomOf(u) === 'control').sort(() => g.rnd() - 0.5), NEED = ['small', 'big', 'heron'];
const FREE = ['breathe', 'clock', 'badge', 'jay', 'toast', 'plant', 'train', 'small', 'big', 'heron']; // the ones that never do anything, which start a bit sooner
// Asked at the start of every turn of yours. Returns true if something did.
export async function strange(g) {
  const s = g.s, e = energy(g); if (g.only || unfit(g) || e >= 56 || s.power === 'off' || s.atGate || g.roomOf(g.you) !== 'control' || s.relief.on && ['control', 'desk'].includes(s.relief.room) || g.team().some(u => u.fading)) return false;
  const o = s.weird ||= { n: 0, next: s.t + 3 + g.rnd() * 9, seen: [] }; if (s.t < o.next || o.n >= 6 || s.timers.some(t => !t.tick && t.t - s.t < 1.5) || (s.board || []).filter(i => i.state === 'open').length > 2) return false;
  let past = [], b = s.before; while (b) { past.push(...(b.weird || [])); b = b.before; } const who = here(g)[0];
  let l = (e >= 44 ? FREE : Object.keys(TIRED)).filter(k => !o.seen.includes(k) && (who || !NEED.includes(k))); const fresh = l.filter(k => !past.includes(k)); if (fresh.length) l = fresh; if (!l.length) return false;
  const k = l[Math.floor(g.rnd() * l.length)]; o.n++; o.seen.push(k); o.next = s.t + 12 + g.rnd() * 16 + e * 0.15; g.stats.weird = (g.stats.weird || 0) + 1; await TIRED[k](g, who?.id); return true;
}
