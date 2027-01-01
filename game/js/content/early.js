// YOUR LAST EARLY TURN. 13:10 to 14:00, in daylight. This is how people learn to play, and nothing goes wrong in it.
// Keep it plain and kind: no horror, no false people, no clean bubbles. All of that belongs to the nights.
import * as M from '../core/map.js';
import { at } from '../core/game.js';
const P = { style: 'phone' };

export async function earlyTurn(g) {
  const s = g.s, io = g.io, f = s.flags; Object.assign(s, { chapter: 1, part: 0, t: at('13:10'), power: 'main', dawn: 1, timers: [], visitors: [], phantoms: [] }); f.early = true; g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]); g.place('you', 'duty'); s.units.you.face = [0, -1]; for (const u of Object.values(s.units)) { u.ready = s.t; if (u.id !== 'you') { u.fear = 5; u.trust = 50; } }
  s.line.trains = [{ id: '2M41', unit: '005', at: 1.2, to: 4, state: 'run' }]; io.sync(g); await io.card({ time: '13:10', title: 'Last early turn', n: 0, sub: 'Fifty minutes, and then four days off' }, g); io.music('morning');
  const K = () => io.keys?.() || {}, coach = (t, ok) => io.coach?.(t, ok, g), off = () => io.coach?.(null);
  // One person's turn, with only the one thing to do. If they finish without doing it, they just get another go.
  const turn = async (id, only, text, ok) => { g.only = only; for (let i = 0; i < 9 && !ok(); i++) { g.phaseOn = true; const u = g.unit(id); u.ready = s.t; for (const x of Object.values(s.units)) if (x !== u) x.ready = Math.max(x.ready, s.t + 1); io.sync(g); coach(text()); await g.unitTurn(u); } g.phaseOn = false; g.only = null; off(); await g.pass(s.t + 1); io.sync(g); };

  // reading, and choosing
  coach(`<b>Reading</b>When you\u2019ve read what somebody says, click, or press ${K().ok || 'Space'}. Once it\u2019s gone, you can\u2019t get it back.`);
  await g.say('priya', 'Is it nearly two o\u2019clock yet? It can\u2019t only be ten past one. How is it only ten past one?');
  await g.say('graham', 'It\u2019s the quietest early I\u2019ve ever had. I\u2019ve sharpened every pencil in here.');
  await g.say('callum', 'I\u2019ve only done one announcement all day, and that was about the car park.');
  await g.say('priya', 'We\u2019ve got four days off, and then we\u2019re all on nights. What\u2019s everybody doing with them? I\u2019m going to sleep until I\u2019m a different person.');
  coach(`<b>Choosing</b>Click an answer, or press its number. ${K().nav || 'The arrow keys work as well.'}`);
  f.off = await g.decide({ id: 'off', pure: true, prompt: 'Four whole days. What are you going to do with them?', options: [{ id: 'nothing', s: 'Nothing. I\u2019m going to do absolutely nothing, very slowly.' }, { id: 'sea', s: 'I\u2019m going to the seaside.' }, { id: 'shed', s: 'I\u2019m going to put a shed up.' }] }); off();
  await g.say({ nothing: 'graham', sea: 'callum', shed: 'graham' }[f.off] || 'graham', { nothing: 'That\u2019s the best thing you can do with four days off.', sea: 'Oh, lovely. Will you bring us back some rock?', shed: 'A shed? In four days? It\u2019ll take you eight days. It took me nine.' }[f.off] || 'That\u2019s the best thing you can do with four days off.');

  // writing it down
  // She stays on the line until it's written down, and the yellow box ticks things off as you do them. Six goes, and she lets you off.
  await g.pass(at('13:16')); io.fx('ring', 'desk'); const N = () => g.noted(501);
  io.noteLesson?.(g, 501, ['lunch box', 'Cold Ashing'], () => N() || s.book.length >= 6);
  await g.say('ellen', 'It\u2019s Ellen Sharrock. I\u2019ve left my [[lunch box]] at [[Cold Ashing]]. It\u2019s blue, and it\u2019s got half a pasty in it. Will you write that down, and tell Maureen when she takes over from you?', { ...P, facts: [501], hold: () => N() || s.book.length >= 6 });
  if (N()) { coach('<b>That\u2019s it</b>Dark ink means that you\u2019ve got something useful. Faint writing means that it didn\u2019t quite make sense. You\u2019ve got thirty lines a night, so be choosy.'); await g.say('ellen', 'You\u2019re a star. Don\u2019t let Callum eat the pasty.', P); off(); }
  else { off(); await g.say('ellen', 'Never mind. I\u2019ll ring Maureen and tell her myself. Enjoy your days off.', P); }
  if (io.bookUp?.()) await coach(`<b>Put it away</b>Close your notebook: ${K().shut || 'press Esc'}. You can open it again whenever you like.`, () => !io.bookUp());

  // looking round
  await coach(`<b>Looking round</b>Turn the room: ${K().turn || 'drag with the mouse, or press Q and E'}.`, () => io.turned?.() ?? true);
  await g.say('graham', 'The 13:14\u2019s stopped at Thornholt. Have a look on The Line, will you? Tom says there\u2019s a warning light on, and it won\u2019t let him go.');
  s.line.trains = [{ id: '2M41', unit: '005', at: 4, to: 4, state: 'fault' }]; io.sync(g);
  await coach(`<b>The Line</b>${K().map || 'Press Tab'} to look at the whole railway.`, () => io.where?.() !== 'room');
  await coach(`<b>The Line</b>Every station, every train, and the depot. Yours is the one that\u2019s flashing. ${K().map || 'Press Tab'} again to come back.`, () => (io.where?.() ?? 'room') === 'room');

  // taking turns
  g.canDiagnose = () => ''; let found = false, told = false; g.diagnose = async () => { found = true; await g.say('graham', 'It\u2019s a door fault, on the third door back. There\u2019s an umbrella stuck in the runner.'); };
  coach('<b>Taking turns</b>Everybody takes turns. The names along the top show who\u2019s next. On each turn, somebody can move once and do one thing, and the clock moves on.'); await g.say('priya', 'Whose job\u2019s that, then? Well, it\u2019s a train, and it\u2019s broken, so that\u2019s one for Graham.');
  await turn('graham', 'diagnose', () => `<b>Graham\u2019s turn</b>Choose <em>Diagnose</em>. Everybody\u2019s good at different things, and he\u2019s the one who knows trains.`, () => found); if (!found) await g.diagnose();
  g.openIssue = async g => { told = true; await umbrella(g); };
  await turn('you', 'makecall', () => '<b>Your turn</b>You\u2019re in charge. Choose <em>Make the call</em>, and decide what happens.', () => told); if (!told) { g.openIssue = null; await umbrella(g); }
  s.line.trains = [{ id: '2M41', unit: '005', at: 4, to: 5, state: 'run' }]; io.sync(g);

  // looking after people
  await g.pass(Math.max(s.t, at('13:37'))); const c = s.units.callum; c.fear = 58; io.sync(g); await g.say('callum', 'I\u2019ve got to say sorry for that on the speakers. To everybody, at all six stations, all at once.', { mood: 'unsure' });
  const near = () => M.dist(s.units.you.pos, c.pos) <= 3; let calm = false;
  await turn('you', 'move', () => '<b>Moving</b>Callum\u2019s nervous. You have to be close to somebody to calm them down. Choose <em>Move</em>, then a square near his desk.', near); if (!near()) await g.walkTo('you', [22, 6]);
  await turn('you', 'steady', () => '<b>Steady</b>Now choose <em>Steady</em>. The bar under each name is how far they trust you. People who trust you do what you ask.', () => calm || (calm = c.fear < 40)); if (!calm) c.fear = 10;
  let said = false; g.announce1 = async () => { said = true; await g.say('callum', 'We\u2019re sorry that the 13:14 was held at Thornholt. It was a door fault, caused by an umbrella. It\u2019s moving again now. Thank you for waiting.', { style: 'tannoy' }); };
  await turn('callum', 'announce', () => '<b>Callum\u2019s turn</b>Choose <em>Announce</em>.', () => said); if (!said) await g.announce1(); await g.say('callum', 'I did it. I didn\u2019t even look at the paper.'); g.trust('callum', 6);

  // staying awake
  s.energy = 58; f.mug = true; await g.pass(Math.max(s.t, at('13:41'))); io.sync(g); await g.say('priya', 'Is anybody making a coffee, or is it me again? It\u2019s always me.'); let made = false;
  await turn('you', 'coffee', () => { made ||= !!s.brew; return '<b>Staying awake</b>The mug by the clock is how awake you are. On nights it empties. When it\u2019s nearly empty, you can\u2019t see straight, and you can\u2019t think. Choose <em>Coffee</em>.'; }, () => made || (made = !!s.brew));
  coach('<b>Staying awake</b>Coffee takes eight minutes to make, and a while to work. So have one before you need it, and not after. If the mug runs out, you can’t make big decisions, and you’ll nod off. '); if (s.brew) await g.pass(s.brew.t); await g.say('priya', 'You\u2019ve made one for everybody? Who are you, and what have you done with the controller?'); let ate = false;
  await turn('you', 'snack', () => '<b>Your drawer</b>There’s always something to eat in your desk as well. It works straight away, but there are only two things in it, and they have to last all night. Choose <em>Open your drawer</em>, and eat something.', () => ate || (ate = (s.drawer || []).length === 1)); off();
  if (ate) await g.say('callum', 'Was that from the drawer? I think that was there when I started.');

  // the camera
  await g.pass(Math.max(s.t, at('13:49'))); await g.say('priya', 'Has somebody left the milk out in the kitchen? Can anybody see?');
  await coach(`<b>The camera</b>${K().cctv || 'Press C'}. It shows you the other rooms, one after another.`, () => io.camera?.() ?? true); await io.wait(2600);
  await coach(`<b>The camera</b>${K().cctv || 'Press C'} again to put it away.`, () => !(io.camera?.() ?? false)); await g.say('you', 'That was me. Sorry.');

  // handing over
  await g.pass(Math.max(s.t, at('13:56'))); if (s.units.you.pos.join() !== M.SPOTS.duty.join()) await g.walkTo('you', 'duty'); io.caption('footsteps, coming up the stairs'); await g.comeIn('maureen', 'visitor', { face: [-1, 0] }); await g.say('maureen', 'Afternoon, all. Maureen Bask, late turn, and I\u2019ve brought biscuits. Go on, then. What have I got?');
  coach('<b>Handing over</b>At the end of a turn, somebody takes over from you. They\u2019ll ask, and you tell them what you know. If you wrote it down, it says so next to the answer.');
  const a = await g.decide({ id: 'lunch', kind: 'big', pure: true, prompt: 'Maureen\u2019s got her pen out. \u201cEllen\u2019s left something somewhere. Where is it?\u201d', options: [{ id: 'th', s: 'Her lunch box is at Thornholt.' }, { id: 'ok', s: 'Her lunch box is at Cold Ashing.', facts: [501] }, { id: 'no', s: 'I didn\u2019t catch that. Sorry.' }] });
  await g.say('maureen', a === 'ok' ? 'Cold Ashing. Lovely. I\u2019ll have it sent back, pasty and all.' : 'She rang me as well, so I know that it\u2019s Cold Ashing. That\u2019s what your notebook\u2019s for.');
  const b = await g.decide({ id: 'fault', kind: 'big', pure: true, prompt: '\u201cAnd what was the matter with the 13:14?\u201d', options: [{ id: 'ok', s: 'It had a door fault. There was an umbrella in it.' }, { id: 'sig', s: 'It had a signal fault.' }, { id: 'drv', s: 'It had no driver.' }] }); off();
  await g.say('maureen', b === 'ok' ? 'An umbrella. In this weather. Right, I\u2019ve got it.' : 'Graham\u2019s got it down as a door fault. I\u2019ll go with Graham.');
  await g.say('maureen', 'That\u2019s all it is, a handover. You say it, I say it back, and you go home. You don\u2019t go until I\u2019ve said it back.');
  await g.say('maureen', 'It\u2019s me you\u2019ll be taking over from, on your first night. Ten o\u2019clock. Don\u2019t be late, I\u2019ve got a train to catch.');
  await g.pass(at('14:00')); io.sync(g); await g.say('priya', 'Four days! Is anybody else going to run? I\u2019m going to run.'); await g.say('graham', 'See you on nights.'); await io.wait(500);
  return { off: f.off || 'nothing', peg: !!f.peg };
}
async function umbrella(g) {
  const s = g.s, f = s.flags, r = await g.decide({ id: 'brolly', kind: 'big', pure: true, prompt: 'There\u2019s an umbrella in the door of the 13:14, and Tom Vane\u2019s driving it.', options: [{ id: 'out', s: 'Tom, take the umbrella out, test the door, and then you can carry on.' }, { id: 'leave', s: 'Leave it there. Somebody might want it.' }] });
  if (r === 'leave') await g.say('graham', 'The train won\u2019t move with that door open. Tom\u2019ll have to take the umbrella out.');
  await g.pass(s.t + 3); await g.say('tom', 'It\u2019s out, and the door\u2019s shut. It\u2019s a good umbrella, this. It\u2019s dark blue, with a wooden handle, and somebody\u2019s scratched two letters into it. I, C.', P);
  const k = await g.decide({ id: 'peg', pure: true, prompt: 'Tom\u2019s got the umbrella under his arm.', options: [{ id: 'keep', s: 'Keep it, Tom. It might rain.' }, { id: 'lost', s: 'Hand it in at lost property.' }, { id: 'peg', s: 'Send it up here. We\u2019ll hang it on the end peg until somebody asks for it.' }] });
  f.peg = k === 'peg'; await g.say('tom', { keep: 'It never rains on my days off. All right, then. Thanks very much.', lost: 'Will do. They\u2019ve got about four hundred umbrellas down there.', peg: 'I\u2019ll send it up on the next train. You\u2019ll be waiting a while for somebody to ask, I should think.' }[k], P);
}
// How Maureen feels about it, ten minutes into your first night.
export async function aboutEarly(g) {
  const e = g.s.early; if (!e) return;
  if (e.done) { await g.say('maureen', { nothing: 'How was your nothing? Did you get plenty of it done?', sea: 'How was the seaside? Did you bring me any rock? No. I didn\u2019t think so.', shed: 'Did you get that shed up? You\u2019ve got the look of somebody with half a shed.' }[e.off] || 'Did you have a nice four days?'); if (e.peg) await g.say('maureen', 'Nobody\u2019s come for that umbrella, by the way. It\u2019s still on the end peg.'); return; }
  await g.say('maureen', e.left ? 'And I\u2019ve got a bone to pick with you. You walked out of your last early turn. I came in at two, and your tea was still hot.' : 'And I\u2019ve got a bone to pick with you. You weren\u2019t in for your last early turn. I came in at two, and there was nobody here to take over from.', { mood: 'cold' });
  await g.say('maureen', 'Were you ill? You could have rung. I\u2019d have worried a lot less if you\u2019d rung.', { mood: 'cold' });
  const r = await g.decide({ id: 'where', pure: true, prompt: 'Maureen\u2019s got her arms folded.', options: [{ id: 'ill', s: 'I was ill. I\u2019m sorry, Maureen.' }, { id: 'forgot', s: 'I forgot. I got my days mixed up.' }, { id: 'rang', s: 'I did ring. Didn\u2019t anybody tell you?' }] }); e.why = r;
  await g.say('maureen', { ill: 'Well, then you ring in, and you say so, and somebody says \u201cget well soon\u201d. That\u2019s all there is to it. Are you better now? You don\u2019t look it.', forgot: 'You forgot? There were three of them sat here all morning, looking at your empty chair, and you forgot? Priya had to do your handover, and she did it all in questions.', rang: 'Did you? Who did you speak to? Because nobody told me. So somebody took that call, and never passed it on.' }[r], { mood: 'cold' });
  g.trustAll({ ill: -1, forgot: -4, rang: -2 }[r] || 0); await g.say('maureen', 'Well, you\u2019re here now. Just don\u2019t do it to Joan.');
}
