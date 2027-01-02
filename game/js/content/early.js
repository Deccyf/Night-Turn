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
  const turn = async (id, only, text, ok) => { g.only = only; g.onlyWho = id; for (let i = 0; i < 9 && !ok(); i++) { g.phaseOn = true; for (const x of Object.values(s.units)) x.ready = s.t; io.sync(g); coach(text()); await g.teamTurn(); } g.phaseOn = false; g.only = g.onlyWho = null; off(); await g.pass(s.t + 1); io.sync(g); };

  // reading, and choosing
  coach(`<b>Reading</b>When you\u2019ve read what somebody says, click, or press ${K().ok || 'Space'}. Once it\u2019s gone, you can\u2019t get it back.`);
  await g.say('priya', 'Please tell me it\u2019s nearly two o\u2019clock.');
  await g.say('graham', 'It\u2019s ten past one.'); await g.say('priya', 'It can\u2019t be. It was ten past one an hour ago.'); await g.say('graham', 'Quietest early I\u2019ve ever had, this. I\u2019ve sharpened every pencil in here.');
  await g.say('callum', 'I\u2019ve done one announcement all day, and it was about the car park.');
  await g.say('priya', 'Four days off, though, and then we\u2019re on nights. What\u2019s everybody doing? I\u2019m going to sleep until I\u2019m a different person.');
  coach(`<b>Choosing</b>Click an answer, or press its number. ${K().nav || 'The arrow keys work as well.'}`);
  f.off = await g.decide({ id: 'off', pure: true, prompt: 'Four whole days. What are you going to do with them?', options: [{ id: 'nothing', s: 'Nothing. Absolutely nothing, very slowly.' }, { id: 'sea', s: 'The seaside. I don\u2019t care what the weather\u2019s doing.' }, { id: 'shed', s: 'I\u2019m finally putting that shed up.' }] }); off();
  await g.say({ nothing: 'graham', sea: 'callum', shed: 'graham' }[f.off] || 'graham', { nothing: 'That\u2019s the best thing you can do with four days off.', sea: 'Oh, lovely. Will you bring us some rock back?', shed: 'A shed, in four days? Mine took me nine, and it leans.' }[f.off] || 'That\u2019s the best thing you can do with four days off.');

  // writing it down
  // She stays on the line until it's written down, and the yellow box ticks things off as you do them. Six goes, and she lets you off.
  await g.pass(at('13:16')); io.fx('ring', 'desk'); const N = () => g.noted(501);
  io.noteLesson?.(g, 501, ['lunch box', 'Cold Ashing'], () => N() || s.book.length >= 6);
  await g.say('ellen', 'Hello, it\u2019s only me. Ellen Sharrock. I\u2019ve gone and left my [[lunch box]] at [[Cold Ashing]]. It\u2019s the blue one, and there\u2019s half a pasty in it that I was looking forward to. Write that down for me, would you, and tell Maureen when she gets in?', { ...P, facts: [501], hold: () => N() || s.book.length >= 6 });
  if (N()) { coach('<b>That\u2019s it</b>Dark ink means that you\u2019ve got something useful. Faint writing means that it didn\u2019t quite make sense. You\u2019ve got thirty lines a night, so be choosy. When you see a pencil next to what somebody\u2019s saying, there\u2019s something in it worth having.'); await g.say('ellen', 'You\u2019re a star. And keep Callum away from my pasty.', P); off(); }
  else { off(); await g.say('ellen', 'Never mind, I\u2019ll ring Maureen myself. You have a nice few days off.', P); }
  if (io.bookUp?.()) await coach(`<b>Put it away</b>Close your notebook: ${K().shut || 'press Esc'}. You can open it again whenever you like.`, () => !io.bookUp());

  // looking round
  await coach(`<b>Looking round</b>Turn the room: ${K().turn || 'drag with the mouse, or press Q and E'}.`, () => io.turned?.() ?? true);
  await g.say('graham', 'The 13:14\u2019s stopped at Thornholt. Tom\u2019s got a warning light on, and it won\u2019t let him pull away. Have a look on The Line, will you?');
  s.line.trains = [{ id: '2M41', unit: '005', at: 4, to: 4, state: 'fault' }]; io.sync(g);
  await coach(`<b>The Line</b>${K().map || 'Press Tab'} to look at the whole railway.`, () => io.where?.() !== 'room');
  await coach(`<b>The Line</b>Every station, every train, and the depot. Yours is the one that\u2019s flashing. ${K().map || 'Press Tab'} again to come back.`, () => (io.where?.() ?? 'room') === 'room');

  // taking turns
  g.canDiagnose = () => ''; let found = false, told = false; g.diagnose = async () => { found = true; await g.say('graham', 'It\u2019s a door fault, third one back. And you\u2019ll like this. There\u2019s an umbrella stuck in it.'); };
  coach('<b>Giving out jobs</b>When something needs doing, everything stops and waits for you. There\u2019s no hurry. You choose who does what.'); await g.say('priya', 'It\u2019s a train, and it\u2019s broken. Whose job\u2019s that, I wonder? I\u2019m looking at you, Graham.'); await g.say('graham', 'I\u2019m getting up, I\u2019m getting up.');
  await turn('graham', 'diagnose', () => `<b>A job for Graham</b>Everybody\u2019s good at different things, and Graham\u2019s the one who knows trains. Choose <em>Diagnose</em>.`, () => found); if (!found) await g.diagnose();
  g.openIssue = async g => { told = true; await umbrella(g); };
  await turn('you', 'makecall', () => '<b>A job for you</b>You\u2019re in charge, so this one\u2019s yours. Choose <em>Make the call</em>, and decide what happens.', () => told); if (!told) { g.openIssue = null; await umbrella(g); }
  s.line.trains = [{ id: '2M41', unit: '005', at: 4, to: 5, state: 'run' }]; io.sync(g);

  // looking after people
  await g.pass(Math.max(s.t, at('13:37'))); const c = s.units.callum; c.fear = 58; io.sync(g); await g.say('callum', 'I\u2019ve got to go on the speakers now and say sorry for that. At all six stations. All at the same time.', { mood: 'unsure' });
  const near = () => M.dist(s.units.you.pos, c.pos) <= 3; let calm = false;
  await turn('you', 'move', () => '<b>Moving</b>Callum\u2019s nervous. You have to be close to somebody to calm them down. Choose <em>Move</em>, then a square near his desk.', near); if (!near()) await g.walkTo('you', [22, 6]);
  await turn('you', 'steady', () => '<b>Steady</b>Now choose <em>Steady</em>. The line under each face is how far they trust you. People who trust you do what you ask.', () => calm || (calm = c.fear < 40)); if (!calm) c.fear = 10;
  let said = false; g.announce1 = async () => { said = true; await g.say('callum', 'We\u2019re sorry that the 13:14 was held at Thornholt. It was a door fault, and the door fault was an umbrella. It\u2019s moving again now. Thank you for waiting.', { style: 'tannoy' }); };
  await turn('callum', 'announce', () => '<b>A job for Callum</b>He\u2019s the one who talks to the passengers. Choose <em>Announce</em>.', () => said); if (!said) await g.announce1(); await g.say('callum', 'I did it! I didn\u2019t even look at the paper.'); await g.say('priya', 'We heard you. Everybody heard you.', { auto: 'quip' }); g.trust('callum', 6);
  // the whole team at once: that's how it is on nights
  let went = false; await turn(null, 'carry', () => { const n = went; went = true; return n ? '' : `<b>All four of you</b>On nights you get everybody at once. Each of you can move once and do one thing, in any order you like. ${K().who || 'Click a face, or use the left and right arrows, to see what somebody can do.'} There’s nothing that needs doing now, so choose <em>Carry on</em>, and the clock moves.`; }, () => went);

  // staying awake
  s.energy = 58; f.mug = true; await g.pass(Math.max(s.t, at('13:41'))); io.sync(g); await g.say('priya', 'I need a coffee. I made the last one, and the one before that. I\u2019m only saying.'); let made = false;
  await turn('you', 'coffee', () => { made ||= !!s.brew; return '<b>Staying awake</b>The mug by the clock is how awake you are. On nights it empties. When it\u2019s nearly empty, you can\u2019t see straight, and you can\u2019t think. Choose <em>Coffee</em>.'; }, () => made || (made = !!s.brew));
  coach('<b>Staying awake</b>Coffee takes eight minutes to make, and a while to work. So have one before you need it, and not after. If the mug runs out, you can’t make big decisions, and you’ll nod off. '); if (s.brew) await g.pass(s.brew.t); await g.say('priya', 'You made everybody one? Who are you, and what have you done with the controller?'); let ate = false;
  await turn('you', 'snack', () => '<b>Your drawer</b>There’s always something to eat in your desk as well. It works straight away, but there are only two things in it, and they have to last all night. Choose <em>Open your drawer</em>, and eat something.', () => ate || (ate = (s.drawer || []).length === 1)); off();
  if (ate) { await g.say('callum', 'Did you just eat that out of the drawer? That was there when I started.'); await g.say('you', 'It was fine. It crunched a bit.'); }

  // the camera
  await g.pass(Math.max(s.t, at('13:49'))); await g.say('priya', 'Has somebody left the milk out in the kitchen again? Can anybody see?');
  await coach(`<b>The camera</b>${K().cctv || 'Press C'}. It shows you the other rooms, one after another.`, () => io.camera?.() ?? true); await io.wait(2600);
  await coach(`<b>The camera</b>${K().cctv || 'Press C'} again to put it away.`, () => !(io.camera?.() ?? false)); await g.say('you', 'That was me. Sorry.'); await g.say('priya', 'Every time. Every single time.', { auto: 'quip' });

  // handing over
  await g.pass(Math.max(s.t, at('13:56'))); if (s.units.you.pos.join() !== M.SPOTS.duty.join()) await g.walkTo('you', 'duty'); io.caption('footsteps, coming up the stairs'); await g.comeIn('maureen', 'visitor', { face: [-1, 0] }); await g.say('maureen', 'Afternoon, all! I\u2019ve brought biscuits. Maureen Bask, for anybody who\u2019s forgotten me since Tuesday. Go on, then, love. What have I got?');
  coach('<b>Handing over</b>At the end of a turn, somebody takes over from you. They\u2019ll ask, and you tell them what you know. If you wrote it down, it says so next to the answer.');
  const a = await g.decide({ id: 'lunch', kind: 'big', pure: true, prompt: 'Maureen\u2019s got her pen out. \u201cEllen\u2019s left something somewhere. Where is it?\u201d', options: [{ id: 'th', s: 'Ellen\u2019s left her lunch box at Thornholt.' }, { id: 'ok', s: 'Ellen\u2019s left her lunch box at Cold Ashing.', facts: [501] }, { id: 'no', s: 'I didn\u2019t catch that. Sorry.' }] });
  await g.say('maureen', a === 'ok' ? 'Cold Ashing, bless her. I\u2019ll get it sent back, pasty and all.' : 'It\u2019s Cold Ashing, love. She rang me as well. That\u2019s what your notebook\u2019s for.');
  const b = await g.decide({ id: 'fault', kind: 'big', pure: true, prompt: '\u201cAnd what was the matter with the 13:14?\u201d', options: [{ id: 'ok', s: 'It had a door fault. There was an umbrella in it.' }, { id: 'sig', s: 'It had a signal fault.' }, { id: 'drv', s: 'It had no driver.' }] }); off();
  await g.say('maureen', b === 'ok' ? 'An umbrella? In this weather? Right, I\u2019ve got that.' : 'Graham\u2019s got it down as a door fault. I\u2019ll go with Graham, if it\u2019s all the same to you.');
  await g.say('maureen', 'And that\u2019s all a handover is. You say it, I say it back, and you go home. You don\u2019t go till I\u2019ve said it back.');
  await g.say('maureen', 'It\u2019s me you\u2019ll be taking over from on your first night, so ten o\u2019clock, and don\u2019t be late. I\u2019ve got a train to catch.');
  await g.pass(at('14:00')); io.sync(g); await g.say('priya', 'Four days! Is anybody else going to run? I\u2019m going to run.'); await g.say('graham', 'See you on nights.'); await g.say('callum', 'Bye! Bye, everyone. Bye.', { auto: 'quip' }); await io.wait(500);
  return { off: f.off || 'nothing', peg: !!f.peg };
}
async function umbrella(g) {
  const s = g.s, f = s.flags, r = await g.decide({ id: 'brolly', kind: 'big', pure: true, prompt: 'There\u2019s an umbrella in the door of the 13:14, and Tom Vane\u2019s driving it.', options: [{ id: 'out', s: 'Tom, take the umbrella out, test the door, and then you can carry on.' }, { id: 'leave', s: 'Leave it there. Somebody might want it.' }] });
  if (r === 'leave') await g.say('graham', 'The train won\u2019t go anywhere with that door open. Tom\u2019s going to have to pull the umbrella out.');
  await g.pass(s.t + 3); await g.say('tom', 'It\u2019s out, and the door\u2019s shut. It\u2019s a good umbrella, this. It\u2019s dark blue, with a wooden handle, and somebody\u2019s scratched two letters into it. I, C. It seems a shame to just leave it.', P);
  const k = await g.decide({ id: 'peg', pure: true, prompt: 'Tom\u2019s got the umbrella under his arm.', options: [{ id: 'keep', s: 'Keep it, Tom. It might rain.' }, { id: 'lost', s: 'Hand it in at lost property.' }, { id: 'peg', s: 'Send it up here. We\u2019ll hang it on the end peg until somebody asks for it.' }] });
  f.peg = k === 'peg'; await g.say('tom', { keep: 'Oh, it never rains on my days off. Go on, then. Thank you. Thank you very much.', lost: 'Will do. They\u2019ve got about four hundred of them down there.', peg: 'I\u2019ll put it on the next train up. You might be waiting a while for somebody to ask, mind.' }[k], P);
}
// How Maureen feels about it, ten minutes into your first night.
export async function aboutEarly(g) {
  const e = g.s.early; if (!e) return;
  if (e.done) { await g.say('maureen', { nothing: 'How was your nothing? Did you get it all done?', sea: 'How was the seaside? I don\u2019t see any rock.', shed: 'Did you get that shed up? No, don\u2019t tell me. I can see it in your face.' }[e.off] || 'Did you have a nice four days?'); if (e.peg) await g.say('maureen', 'Nobody\u2019s come for that umbrella, by the way. It\u2019s still on the end peg.'); return; }
  await g.say('maureen', e.left ? 'I\u2019ve got a bone to pick with you, mind. You walked out of your last early turn. I came in at two, and your tea was still hot.' : 'I\u2019ve got a bone to pick with you, mind. You weren\u2019t in for your last early turn. I came in at two, and there was nobody here to take over from.', { mood: 'cold' });
  await g.say('maureen', 'Were you ill? You could have rung, you know. I was worried about you.', { mood: 'cold' });
  const r = await g.decide({ id: 'where', pure: true, prompt: 'Maureen\u2019s got her arms folded.', options: [{ id: 'ill', s: 'I was ill. I\u2019m sorry, Maureen.' }, { id: 'forgot', s: 'I forgot. I got my days mixed up.' }, { id: 'rang', s: 'I did ring. Didn\u2019t anybody tell you?' }] }); e.why = r;
  await g.say('maureen', { ill: 'Oh, love. Then you ring in, and somebody says \u201cget well soon\u201d, and that\u2019s that. Are you better now? You don\u2019t look it.', forgot: 'You forgot. Three of them sat here all morning looking at your empty chair, and you forgot. Priya did your handover for you. It was all questions.', rang: 'Did you? Who did you speak to? Because nobody told me. So somebody\u2019s picked that phone up, and never said a word.' }[r], { mood: 'cold' });
  g.trustAll({ ill: -1, forgot: -4, rang: -2 }[r] || 0); await g.say('maureen', 'Well, you\u2019re here now. Just don\u2019t do it to Joan. She\u2019s not as nice as me.');
}
