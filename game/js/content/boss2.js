// NIGHT TWO'S SHOWDOWN: ONE TOO MANY. There's somebody in the building who isn't on the list, and it moves about while you're counting.
// It can only be in one room. It can't get through a lit room with one of you stood in it, and it can't be seen in a dark one.
// So: find out where it is, get the light on, and have somebody in every way out. B.could is every room it could honestly be in.
import { ABILITIES } from '../core/abilities.js';
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
import { showdown, jobs } from './boss.js';
import { count, falseIn, heads } from './gate.js';
const ROOMS = ['stairs', 'corridor', 'equip', 'kitchen', 'control'], NAME = { stairs: 'the stairwell', corridor: 'the corridor', equip: 'the equipment room', kitchen: 'the kitchen', control: 'the control room' }, SHORT = { stairs: 'Stairwell', corridor: 'Corridor', equip: 'Equipment', kitchen: 'Kitchen', control: 'Control room' };
const NEXT = { corridor: ['stairs', 'equip', 'kitchen', 'control'], stairs: ['corridor'], equip: ['corridor'], kitchen: ['corridor'], control: ['corridor'] }, STAND = { stairs: [2, 8], corridor: [9, 7], kitchen: [13, 11], equip: [8, 11], control: [23, 9] };
const first = (g, id) => id === 'you' ? 'you' : PEOPLE[id].first, on = g => g.boss?.id === 'count';
export const inIt = (g, room) => Object.values(g.s.units).filter(u => u.active && !u.outside && g.roomOf(u) === room);
// Somebody's stood there, they can see, and they aren't too frightened to look.
export const held = (g, room) => g.lit(room) && inIt(g, room).some(u => !g.frozen(u));
const spot = (g, room, u) => { const taken = new Set([...Object.values(g.s.units).filter(x => x.active && x !== u).map(x => x.pos.join()), ...g.s.visitors.map(v => v.pos.join()), STAND[room].join()]), at = STAND[room]; return [...g.grid().values()].filter(t => t.walk && M.roomAt(g.grid(), t.x, t.z) === room && !taken.has(t.x + ',' + t.z)).sort((a, b) => M.dist([a.x, a.z], at) - M.dist([b.x, b.z], at)).map(t => [t.x, t.z]).find((t, i, l) => i >= Math.min(2, l.length - 1)) || at; };

export async function countBoss(g) {
  const s = g.s, io = g.io, f = s.flags, any = () => [...g.team()].filter(u => !u.fading).sort((a, b) => b.trust - a.trust)[0]?.id || 'you';
  s.power = 'half'; s.emOut = { stairs: true, equip: true, kitchen: true }; s.lights = {}; s.flick = {}; s.torch = null;
  const B = {
    id: 'count', name: 'One Too Many', sub: 'It moves when you count', rounds: g.opts.difficulty === 'easy' ? 6 : 5, mins: 3, room: g.pick(['stairs', 'equip', 'kitchen']), could: new Set(['stairs', 'equip', 'kitchen']), seen: null, stills: 0, want: null, miss: 0,
    acts: jobs(g, ['b2_look', 'b2_still', 'steady'], { graham: ['b2_light', 'b2_look'], priya: ['b2_ring', 'b2_look'], callum: ['b2_hear', 'b2_look'] }),
    async open(g) {
      await g.goal('Find the one who isn\u2019t on the list'); for (const u of Object.values(s.units)) if (u.active && g.roomOf(u) !== 'control' && !u.outside) g.place(u.id, { you: 'duty', graham: 'fleet', priya: 'crew', callum: 'info' }[u.id]); io.sync(g);
      if (!await g.chat(['priya', 'graham'], [['priya', 'I\u2019ve counted everybody again, and there\u2019s still one of us too many.'], ['graham', 'Then count again.', '~'], ['priya', 'I have counted again. It wasn\u2019t in the same place.', { mood: 'scared' }]])) await g.one({ graham: 'I\u2019ve counted us again. There\u2019s one too many, and it\u2019s moved.', priya: 'There\u2019s one of us too many. I\u2019ve counted twice. It moves.', callum: 'There\u2019s one too many of us. I did it on my fingers. It\u2019s in a different place every time.' }, { mood: 'scared' });
      await g.one({ graham: 'Right. Get a light on, and somebody in every doorway. It can\u2019t get past all of us.', callum: 'So we put the lights on, and somebody stands in every way out? Is that it? Okay.', priya: 'So we put the lights on, and stand in the doorways, and then what? Then it\u2019s got nowhere to go.' }); io.hint?.('b2', g);
    },
    plan(g) {
      const lit = ROOMS.filter(r => r !== 'control' && g.lit(r)), alone = ROOMS.filter(r => inIt(g, r).length === 1), l = ['walk', 'still']; if (lit.length) l.push('light', 'light'); if (alone.length) l.push('alone'); const k = B.n === 1 ? 'light' : g.pick(l.filter(k => k !== B.was)); B.was = k;
      B.want = k === 'light' ? { k, room: g.pick(lit.length ? lit : ['corridor']) } : { k };
    },
    view(g) {
      const w = B.want, W = w && { light: `It\u2019s going for the light in ${NAME[w.room]}. It can\u2019t do it if somebody\u2019s stood there.`, walk: 'It\u2019s walking about. You\u2019ll hear where it goes.', still: 'It\u2019s gone very quiet. It\u2019s staying where it is.', alone: 'It\u2019s going to stand behind somebody who\u2019s on their own.' }[w.k];
      return { score: B.n, near: 0.25 + B.miss * 0.15 + (B.seen ? 0.3 : 0), track: ROOMS.map(r => ({ t: SHORT[r], k: [B.seen === r ? 'here' : '', B.could.has(r) && !B.seen ? 'maybe' : '', g.lit(r) ? 'lit' : 'dark', held(g, r) ? 'watch' : ''].join(' '), sub: [[...inIt(g, r), ...g.s.visitors.filter(v => v.guest && !v.double && g.roomOf(v) === r)].map(u => u.id === 'you' ? 'You' : PEOPLE[u.id].first).join(', '), g.lit(r) ? '' : 'no light'].filter(Boolean).join('. ') })),
        next: B.seen ? (ways(g, B).length ? `It\u2019s in ${NAME[B.seen]}. It can still get out through ${ways(g, B).map(r => NAME[r]).join(', or ')}.` : `It\u2019s in ${NAME[B.seen]}, and there\u2019s no way out.`) : W || '', left: B.rounds - B.n ? `${['', 'One more round', 'Two more rounds', 'Three more rounds', 'Four more rounds', 'Five more rounds'][B.rounds - B.n]} till the power\u2019s back` : 'The power\u2019s nearly back' };
    },
    async go(g) {
      const w = B.want; B.want = null;
      if (B.seen) { B.ever = true;
        const out = ways(g, B); if (!out.length) { B.over = 'caught'; return; }
        if (B.held === B.n) { io.caption('it doesn\u2019t move. it\u2019s looking at the way out', 'dark'); return; }
        const to = g.pick(out), from = B.seen; B.room = to; B.seen = null; B.could = new Set([to]); io.fx('step1'); ghost(g, null); io.caption(`it\u2019s gone. a door, and then somebody walking, in ${NAME[to]}`, 'dark'); g.fearAll(5); if (!g.lit(to) || !inIt(g, to).length) return; B.seen = to; ghost(g, to); return;
      }
      // putting a light out
      if (w.k === 'light' && g.lit(w.room) && !inIt(g, w.room).some(u => !g.frozen(u))) { s.emOut[w.room] = true; s.lights[w.room] = false; await io.relief('lightsout', w.room, g); if (w.room === 'corridor') B.could.add('corridor'); } else if (w.k === 'light') io.caption(`the light in ${NAME[w.room]} dips, and comes back up`, 'soft');
      // and moving
      if (w.k !== 'still' && B.held !== B.n) {
        const open = [B.room, ...NEXT[B.room]].filter(r => r === B.room || !held(g, r)); let to = g.pick(w.k === 'walk' ? open.filter(r => r !== B.room).concat(open.length === 1 ? open : []) : open);
        if (w.k === 'alone') { const t = open.filter(r => inIt(g, r).length === 1 && !(g.lit(r))); if (t.length) to = g.pick(t); }
        const was = new Set(B.could); for (const r of was) for (const n of NEXT[r]) if (!held(g, n)) B.could.add(n); B.room = to;
        if (w.k === 'walk') { io.fx('step1'); io.caption(to === B.was_ ? `nobody\u2019s walking. it\u2019s stopped in ${NAME[to]}` : `somebody walking, in ${NAME[to]}`, 'dark'); B.could = new Set([to]); await io.wait(900); }
      }
      for (const r of ROOMS) if (held(g, r) && r !== B.room) B.could.delete(r); if (held(g, B.room)) { B.seen = B.room; B.could = new Set([B.room]); ghost(g, B.room); io.caption(`there\u2019s one too many in ${NAME[B.room]}`, 'dark'); await io.wait(700); }
      // whoever's in the dark with it
      const near = inIt(g, B.room).filter(u => u.id !== 'you' && !g.lit(B.room)); if (near.length) { for (const u of near) g.fear(u, 28); io.caption(`something\u2019s stood behind ${first(g, near[0].id)}, in the dark`, 'dark'); B.could = new Set([B.room]); await io.wait(900); }
      B.miss++; g.fearAll(g.opts.difficulty === 'easy' ? 3 : 6); if (B.n === 3 || B.n === 5) { io.fx('strike'); g.decay(); io.caption('in the signing-in book, somebody\u2019s been signed out. it isn\u2019t six o\u2019clock yet', 'dark'); g.conf(-2); await io.wait(900); }
    },
    last: () => 'loose', lost: how => how === 'loose' && ['You never caught the one too many', null, B.ever ? 'You saw it, and there was always one doorway with nobody in it.' : 'It was never in a room with a light on and somebody in there.'],
  };
  let how = await showdown(g, B); ghost(g, how === 'caught' ? B.room : null);
  if (how === 'caught') {
    io.music('none'); io.focus?.(STAND[B.room]); const w = inIt(g, B.room).find(u => u.id !== 'you')?.id || any(); await io.wait(900);
    await g.say(w, { graham: 'Got you. It\u2019s just stood there, facing the wall. What do we do with it now?', priya: 'It\u2019s in the corner. It\u2019s facing the wall, and it\u2019s counting. I can hear it counting us.', callum: 'It\u2019s in here with me. It\u2019s counting. It keeps getting to the end, and then starting again.', you: 'It\u2019s facing the wall. It\u2019s counting.' }[w], { mood: 'scared' });
    const c = await count(g, 'count_boss', 'It\u2019s counting everybody in the building. If you say the right number, there\u2019s no room in it for anybody else.');
    if (c.ok) { ghost(g, null); io.fx('unguest'); io.caption('it stops counting. then there\u2019s just a corner', 'soft'); for (const e of falseIn(g)) { e.gone = true; e.out = s.t; } s.visitors = s.visitors.filter(v => !v.false); io.sync(g); await io.wait(1000); await g.one({ graham: 'That\u2019s all of us, then. That\u2019s the right number.', priya: 'It\u2019s gone. Say the number again. I liked it when you said the number.', callum: 'It worked. It was just maths. I\u2019ve never liked maths before.' }); g.conf(8); g.fearAll(-25); g.trustAll(5); }
    else { how = 'loose'; io.caption('it turns round. it looks pleased. you\u2019ve left it a space', 'dark'); await io.wait(1200); ghost(g, null); g.fearAll(12); }
  } else { io.caption('the lights come up all at once, and every room\u2019s empty', 'dark'); await io.wait(1000); await g.one({ graham: 'We never found it. It\u2019s still in here somewhere.', priya: 'So where is it? Nobody\u2019s left. So it\u2019s still here, isn\u2019t it?', callum: 'We didn\u2019t get it, did we? Is it still one too many? I don\u2019t want to count.' }, { mood: 'scared' }); g.setback(6, 'count'); }
  f.bossExtra = how !== 'caught'; if (!f.bossExtra) (s.flags.bosses ||= {}).count = 'caught'; else s.flags.bosses.count = 'loose'; s.phantoms = []; io.sync(g); return how;
}
const ways = (g, B) => NEXT[B.seen || B.room].filter(r => !held(g, r));
const ghost = (g, room) => { g.s.phantoms = room ? [{ pos: STAND[room], as: 'relief' }] : []; g.io.sync(g); };
const why = g => on(g) ? '' : 'Not now', B_ = g => g.boss;
const EMPTY = { graham: ['There\u2019s nobody in here. Just me and the draught.', 'Empty. I\u2019ve looked behind the door and everything.'], priya: ['There\u2019s nobody in here. Just me, talking to myself.', 'It\u2019s empty in here. I\u2019m going to stay by the door, though.'], callum: ['It\u2019s only me in here. I did say hello, to be polite.', 'Nobody in here. I\u2019ve looked twice, in case I missed it.'], you: ['There\u2019s nobody in here.', 'It\u2019s empty.'] };
const DARK = { graham: 'I can\u2019t see my own hand in here. Somebody get that light on.', priya: 'It\u2019s pitch black in here. If something touches me, I\u2019m going to scream.', callum: 'I can\u2019t see anything. Hello? I don\u2019t know why I said hello.', you: 'I can\u2019t see a thing in here.' };
const FOUND = { graham: 'It\u2019s in here. It\u2019s stood in the corner with its back to me.', priya: 'There are two of us in here, and there\u2019s only meant to be me.', callum: 'Um. There\u2019s somebody in here. They\u2019ve got their back to me. I\u2019m not going to say hello.', you: 'There\u2019s somebody in here with me.' };
const pickRoom = (g, q, l, note) => g.io.pickOne(q, l.map(r => ({ id: r, name: NAME[r].replace(/^t/, 'T'), text: note?.(r) || '' })), g);
Object.assign(ABILITIES, {
  b2_look: { name: 'Go and look', min: 1, boss: 'count', text: 'Go to any room, and stay there. You\u2019ll only see it if the light\u2019s on. It can\u2019t get past you in a lit room.', why,
    async run(g, u) {
      const B = g.boss, here = g.roomOf(u), r = await pickRoom(g, `Where should ${u.id === 'you' ? 'you' : PEOPLE[u.id].first} go?`, ROOMS, r => r === here ? 'Already there' : !g.lit(r) ? 'There\u2019s no light in there' : inIt(g, r).length ? inIt(g, r).map(x => x.id === 'you' ? 'You\u2019re' : PEOPLE[x.id].first + '\u2019s').join(' and ') + ' there' : ''); if (r == null) return false;
      if (r !== here) await g.walkTo(u.id, spot(g, r, u)); if (!g.lit(r)) { g.fear(u, 10); await g.say(u.id, DARK[u.id], { mood: 'scared' }); return; }
      if (B.room === r) { B.seen = r; B.could = new Set([r]); ghost(g, r); g.fear(u, 12); g.io.fx('strike'); await g.say(u.id, FOUND[u.id], { mood: 'scared' }); return; }
      B.could.delete(r); if (r !== 'control' || here !== 'control') await g.say(u.id, g.vary('b2empty' + u.id, EMPTY[u.id]));
    } },
  b2_light: { name: 'Get a light on', min: 1, boss: 'count', text: 'Puts the light back on in one dark room, straight away. It\u2019ll put it out again if nobody stays there.', why: g => !on(g) ? 'Not now' : ROOMS.some(r => !g.lit(r)) ? '' : 'They\u2019re all on',
    async run(g, u) { const B = g.boss, l = ROOMS.filter(r => !g.lit(r)), r = l.length > 1 ? await pickRoom(g, 'Which light?', l, r => inIt(g, r).length ? 'Somebody\u2019s in there in the dark' : '') : l[0]; if (r == null) return false; g.s.emOut[r] = false; g.s.lights[r] = true; await g.io.relief('lightson', r, g); await g.say(u.id, u.id === 'graham' ? g.vary('b2light', [`That\u2019s the light on in ${NAME[r]}. Don\u2019t everybody thank me.`, `There you go, ${NAME[r]}’s lit. I can hold that one for a bit.`, `That\u2019s ${NAME[r]} back. Now somebody go and look.`]) : `I think that\u2019s the light on in ${NAME[r]}.`); if (B.room === r && inIt(g, r).length) { B.seen = r; B.could = new Set([r]); ghost(g, r); const w = inIt(g, r)[0].id; await g.say(w, FOUND[w], { mood: 'scared' }); } else if (inIt(g, r).length) B.could.delete(r); } },
  b2_ring: { name: 'Ring a room', min: 1, boss: 'count', text: 'Rings the phone in one of the rooms. If it\u2019s in there, it picks up. It works in the dark, and it doesn\u2019t scare it off.', why,
    async run(g, u) { const B = g.boss, r = await pickRoom(g, 'Which phone?', ROOMS.filter(r => r !== 'control'), r => B.could.has(r) ? '' : 'It can\u2019t be in there'); if (r == null) return false; g.io.fx('ringfar', r); if (B.room === r) { B.could = new Set([r]); await g.say(u.id, u.id === 'priya' ? g.vary('b2yes', [`Somebody\u2019s just picked up in ${NAME[r]}. They\u2019re not saying anything. They\u2019re just there.`, `It picked up. It\u2019s in ${NAME[r]}. It\u2019s breathing in time with me.`]) : `Somebody picked up in ${NAME[r]}.`, { mood: 'scared' }); } else { B.could.delete(r); await g.say(u.id, u.id === 'priya' ? g.vary('b2no', [`It\u2019s ringing out in ${NAME[r]}. There\u2019s nobody there.`, `No answer in ${NAME[r]}. That\u2019s good. Is that good? That\u2019s good.`.replace(' Is that good? That\u2019s good.', ' I\u2019ll take that.'), `Nobody\u2019s picking up in ${NAME[r]}.`]) : `Nobody\u2019s picking up in ${NAME[r]}.`); } } },
  b2_hear: { name: 'Listen for it', min: 1, boss: 'count', text: 'Turns the speakers round, so they listen. He\u2019ll tell you two rooms, and it\u2019s in one of them.', why,
    async run(g, u) { const B = g.boss, o = ROOMS.filter(r => r !== B.room && r !== 'control'), t = o.filter(r => B.could.has(r)), a = g.pick(t.length ? t : o), two = [B.room, a].sort(); B.could = new Set(two.filter(r => r === B.room || B.could.has(r))); await g.say(u.id, u.id === 'callum' ? g.vary('b2hear', [`I can hear shoes. Dry ones. It\u2019s ${NAME[two[0]]}, or it\u2019s ${NAME[two[1]]}.`, `It\u2019s humming. It\u2019s in ${NAME[two[0]]} or ${NAME[two[1]]}. Sorry, they sound the same.`, `Somebody\u2019s counting under their breath. That\u2019s ${NAME[two[0]]}, or ${NAME[two[1]]}.`]) : `I can hear it in ${NAME[two[0]]}, or ${NAME[two[1]]}.`); } },
  b2_still: { name: 'Nobody move', min: 1, boss: 'count', text: 'Tells everybody to stand still. Anything that moves then isn\u2019t one of you, and it knows that, so it stays put this round. You can do it twice.', why: g => !on(g) ? 'Not now' : g.boss.stills >= 2 ? 'It won\u2019t fall for that again' : '',
    async run(g) { const B = g.boss; B.stills++; B.held = B.n; await g.say('you', { s: 'Everybody stand still. If anything moves, it isn\u2019t one of us.', u: 'Nobody move. If something moves, it isn\u2019t us.', k: 'Stop. Stop moving. Everybody stop.' }); await g.one({ graham: 'Wasn\u2019t planning to.', priya: 'I\u2019m not even breathing.', callum: 'I\u2019ve got an itch. It\u2019s fine. I\u2019m ignoring it.' }, '~'); } },
});
