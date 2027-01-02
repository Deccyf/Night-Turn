// THE ENDINGS. The game never says which was the good one.
import { at, clock } from '../core/game.js';
import { PEOPLE } from './people.js';
import { wordForWord } from './doubt.js';
const P = { style: 'phone' }, NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
export const ENDINGS = {
  right: ['Right Time', 'The 05:48 left with its lights on. The kettle went on. There was one mug too many.'],
  near: ['Near Enough', 'You handed over what you could. She didn\u2019t ask about the rest.'],
  relieved: ['Relieved', 'He signed off at 06:00. You counted him down the stairs.'],
  short: ['Short-Handed', 'There\u2019s an extra chair in the control room. Nobody can say why.'],
  vouched: ['Vouched For', 'You were on no rota. Somebody knew your name anyway.'],
  memory: ['From Memory', 'The log for the night is blank. It stays blank.'],
  nobody: ['Nobody\u2019s Shift', 'Somebody has to be on.'],
  senthome: ['Not Fit to Control', 'You were in bed by five. Somebody signed your name at six.'],
  word: ['Word for Word', 'It\u2019s your writing. It\u2019s a good log. You\u2019d like to have been there.'],
  nextturn: ['Next Turn', 'There\u2019s a line under the new controller\u2019s name, with nothing on it.'],
};
export const nextTurn = g => g.s.flags.ended ? null : endings(g, 'nextturn');

export async function endings(g, id) {
  const s = g.s, io = g.io, f = s.flags, team = () => g.team(), last = () => team()[0];
  s.timers = []; s.phantoms = []; s.relief.on = false; s.power = 'main'; s.lights = {}; s.emOut = {}; s.torch = null; s.todo = []; s.over = id; s.goal = null; f.ended = id; g.clearHooks();
  if (id === 'nextturn') {
    io.fx('taken'); await io.wait(1600); s.dawn = 0; s.t = 0; f.nameless = false; await io.card({ time: '22:00', title: 'Next turn', n: 0 }, g);
    s.visitors = [{ id: 'maureen', pos: [21, 9], face: [-1, 0] }]; s.units.you.active = false; for (const u of Object.values(s.units)) if (u.id !== 'you') { u.active = !(f.lost || []).includes(u.id); g.place(u.id, PEOPLE[u.id].spot, [0, -1]); } io.sync(g); io.music('calm');
    await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm.'); await g.say('maureen', 'Who was on before you? Do you know, I couldn\u2019t tell you. Look, there\u2019s a line for them, but there\u2019s nobody\u2019s name on it.');
    return io.ending(card(g, id), g);
  }
  if (id === 'senthome') {
    io.music('none'); s.units.you.ready = 0; await g.walkTo('you', 'landing'); await g.say('you', 'Twelve. Thirteen. Fourteen.', { quiet: true }); s.units.you.active = false; io.sync(g); io.caption('the gate, closing behind you', 'dark'); await io.wait(2200);
    io.fx('emptychair'); await io.wait(1800); const own = s.said.filter(l => l.who === 'you' && l.text.length > 6 && l.text.length < 60).map(l => l.text), mine = own.at(-3) || own.at(-1) || 'It’s only me.';
    if (last()) await g.say(last().id, { graham: 'You\u2019re back quick.', priya: 'Did you forget something? You\u2019ve got your coat off already.', callum: 'Oh. Hello. I thought you\u2019d gone.' }[last().id]);
    await g.say(null, mine, { at: [20, 9], nobody: true, wrong: true, quiet: true }); await io.wait(700); return io.ending(card(g, id), g);
  }
  if (id === 'nobody') {
    s.visitors = []; io.sync(g); await g.say('you', 'It\u2019s my shift. It\u2019s still my shift.'); await g.pass(at('05:59')); io.music('none'); await io.wait(1800); await g.pass(at('06:00')); await io.wait(1500);
    io.fx('blackout'); s.dawn = 0; s.t = 0; for (const u of team()) u.active = false; io.sync(g); await io.wait(1800); io.fx('mainsback');
    s.visitors = [{ id: 'maureen', pos: [22, 9], face: [-1, 0] }]; io.sync(g); await g.say('maureen', 'There you are. Sit, sit, it\u2019s still warm.', { wrong: true, quiet: true });
    await io.wait(500); return io.ending(card(g, id), g);
  }
  if (id === 'relieved') {
    io.music('none'); s.visitors = [{ id: 'keith', pos: [18, 7], face: [1, 1] }]; s.units.you.face = [-1, -1]; f.keith = true; io.fx('keith'); io.sync(g); await io.wait(2200);
    await g.say('keith', 'Keith Tarrow. Duty controller.', { slow: true, quiet: true });
    await g.say('keith', 'There\u2019s twelve roads, and eleven units. There\u2019s one fault booked, on the doors, third back. There\u2019s one train outstanding, and it\u2019s on its way in. That\u2019s everything. That\u2019s all I wanted to say.', { quiet: true });
    await g.say('you', 'Twelve roads, and eleven units. One fault, on the doors, and one train outstanding. You\u2019re relieved, at 06:00, on the 14th of March 2011.');
    await g.say('keith', 'That is correct.', { quiet: true }); await g.pass(at('06:00')); s.dawn = 1; io.sync(g);
    await io.leave('keith', g); s.visitors = []; io.sync(g); await io.wait(600);
    if (s.units.priya.active) await g.say('priya', 'Twelve, thirteen, fourteen. That\u2019s right. Is that right? That\u2019s right.'); else await g.say('you', 'Twelve. Thirteen. Fourteen.');
    await io.map('line', g, 2, { full: true }); s.line.trains = [{ id: '5Z19', unit: '019', at: 2, to: 5, state: 'run', lit: true }]; if (f.gone004) s.line.roads[7] = '004'; io.sync(g); await g.say('wendy', 'Saltry panel. Five Zulu One Nine has passed my signal with all its lights on. It was not in my book, so I have put it in.', P); await io.map('room', g);
    io.fx('doorsteps'); await g.comeIn('joan'); await g.say('joan', 'Morning. Who was that on the stairs? He held the door for me.');
    return io.ending(card(g, id), g);
  }
  // ---- the real Joan takes over ----
  io.fx('mainsback'); io.music('none'); if (!s.visitors.some(v => v.id === 'joan' && !v.false)) { s.visitors = []; io.sync(g); io.fx('doorsteps'); await g.comeIn('joan'); } await g.pass(at('06:00')); s.dawn = 1; io.sync(g); io.music('morning'); await io.wait(700);
  if (f.variant === 'phone') await g.say('joan', 'There was nobody on the stairs, but it was wet all down the middle of them. Right, then. Tell me.');
  if (id === 'word') { const r = await wordForWord(g); return io.ending({ ...card(g, id), ...r }, g); }
  if (id === 'memory') {
    await g.say('joan', 'Where\u2019s the log? There\u2019s nothing in this one. There\u2019s nothing in it at all.'); await g.say('you', 'I remember it.'); await g.say('joan', 'All of it?'); await g.say('you', 'Enough of it.'); await g.say('joan', 'Then you\u2019d better not go forgetting.');
  } else {
    const aloud = n => { const h = g.hits(n.text).find(i => i !== 29 && i !== 26 && i !== 28); return n.changed || !h ? n.text.replace(/[.\s]+$/, '') : g.F(h).text; }, mine = [...new Set(s.book.filter(n => n.ink && !n.struck && !n.forged).map(aloud))], pick = mine.length > 3 ? [mine[1], mine[Math.floor(mine.length / 2)], mine[mine.length - 1]] : mine;
    if (pick.length) await g.say('you', (['ok', 'late', '019'].includes(f.first) ? pick.map(t => t.replace(', all full', '')) : pick).join('. ') + '.'); // one of them's gone out since
    if (id === 'right') {
      await g.say('joan', 'That\u2019s the best handover I\u2019ve ever had. You look dreadful. Go home.'); const n = team().length + 2, m = on(g, 'callum') ? 'callum' : last()?.id;
      if (m) await g.say(m, { callum: `I\u2019ve made tea. I\u2019ve made ${NUM[n + 1]}.`, priya: `Who wants tea? I\u2019ve done ${NUM[n + 1]}. Have I done ${NUM[n + 1]}?`, graham: `Tea. ${NUM[n + 1][0].toUpperCase() + NUM[n + 1].slice(1)} of them.` }[m]); await g.say('joan', `There\u2019s ${NUM[n]} of us.`); io.caption('a kettle, clicking off', 'soft'); await io.wait(1500);
    } else if (id === 'vouched') {
      const u = PEOPLE[f.savedBy]; await g.say('joan', 'You\u2019re not on this rota, and your pass doesn\u2019t say anything. It\u2019s not even a bad photo. Who is this?');
      f.nameless = false; await g.say(f.savedBy, { graham: '{full}. Duty controller. Wrote it on my hand at half past four, so nobody could rub it out.', priya: 'This is {full}, that\u2019s who this is. I wrote it on my hand at half past four.', callum: 'Sorry, this is {full}. I wrote it on my hand at half past four. I couldn\u2019t find any paper that would keep it.' }[f.savedBy]);
      await g.say('joan', 'Then you\u2019d better walk them out yourself. The gate won\u2019t open for somebody who isn\u2019t here.'); io.sync(g);
    } else if (id === 'short') {
      const X = PEOPLE[f.lost[0]]; await g.say('joan', 'Why\u2019s there an extra chair?');
      if (last()) await g.say(last().id, { graham: 'Always been there.', priya: 'Is there an extra chair? Oh. So there is.', callum: 'I\u2019ve been meaning to ask about that chair. Nobody knows.' }[last().id]);
      if (g.noted(30) || f.rememberedLost) { await g.say('you', `${X.full} sat there. All night.`); await g.say('joan', 'I\u2019ve never heard of them. Write it down for me, and I\u2019ll leave the chair there.'); } else await g.say('you', { s: 'I don\u2019t know either.', u: 'I did know. I knew an hour ago.', k: 'Is it mine?' });
    } else {
      const odd = { 6: 'Fifteen stairs, and that gate. I\u2019ll be glad when I retire.', 2: 'Thirteen roads, all full. Business as usual.', 24: 'I came in by the kitchen. The other door.', 17: 'Road seven empty, as ever.', 27: 'Unit sixteen came off road five, did it?', 10: 'Thirty-nine people, was it, at Cold Ashing?', 9: 'I heard it was unit twelve that sat down.', 1: 'They\u2019d got John down for today. I said, there\u2019s no John.', 11: 'Points released at half past five, I see.', 22: 'Breaker nine\u2019s been playing up again.' }, bad = s.altered.filter(x => !g.noted(x) && odd[x]).slice(0, 2);
      for (const x of bad) await g.say('joan', odd[x]); await g.say('joan', 'Quiet night, then?'); await g.say('you', { s: 'Parts of it.', u: 'I think so. I wrote some of it down.', k: 'I don\u2019t know. What did I tell you?' });
    }
  }
  await coda(g); return io.ending(card(g, id), g);
}
const on = (g, id) => g.s.units[id].active;
// What became of the old unit, and of the train on road seven.
async function coda(g) {
  const s = g.s, io = g.io, f = s.flags, loose = f.first === '019' || (f.seven === 'give' && !g.noted(17));
  await io.map('line', g, 2, { full: true }); s.line.trains = s.line.trains.filter(t => t.unit !== '019');
  if (loose) { s.line.roads[7] = '019'; io.sync(g); await io.wait(900); await g.say('dez', 'Who\u2019s put that on road seven, boss? It\u2019s got no number on it, and one of the seats is warm.', P); }
  else if (g.noted(17)) { s.line.roads[7] = '004'; s.line.taken = s.line.taken.filter(u => u !== '004'); io.sync(g); await io.wait(900); await g.say('dez', f.gone004 || s.line.taken.length ? 'Unit four\u2019s on road seven, boss. There\u2019s half a pasty on the step. I don\u2019t remember buying a pasty.' : 'Unit four\u2019s still on road seven, boss, and there\u2019s nothing at the junction now. There isn\u2019t even the gap in the rain.', P); }
  else { io.sync(g); await io.wait(900); await g.say('dez', 'It\u2019s quiet on road seven, boss. It always is. I don\u2019t know why I keep looking at it.', P); }
  await io.map('room', g);
}
function card(g, id) { const [title, text] = ENDINGS[id]; return { id, title, text, time: id === 'nextturn' || id === 'nobody' ? '22:00' : id === 'senthome' ? clock(g.s.t) : '06:00', book: id === 'memory' ? [] : g.s.book }; }
