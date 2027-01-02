// NIGHT TWO, CHAPTER 8. 00:30 GOOD REASONS
import { at } from '../core/game.js';
import { nextTurn } from './endings.js';
import { TEAM } from './people.js';
import { G, gate, signIn, comeUp, goOut, guestTo, sendDown, whoDown, count, roam, upHere } from './gate.js';
import { hush } from './n2a.js';
const P = { style: 'phone' }, HOME = { graham: 'fleet', priya: 'crew', callum: 'info' };

export async function goodReasons(g) {
  const s = g.s, io = g.io, f = s.flags; s.chapter = 3; s.part = 8; s.t = Math.max(at('00:31'), s.t); s.power = 'main'; s.timers = []; s.visitors = []; s.atGate = null; s.phantoms = []; s.todo = []; g.clearHooks(); hush(g);
  g.place('you', 'duty'); for (const id of TEAM) if (s.units[id].active) { g.place(id, HOME[id], [0, -1]); s.units[id].ready = 0; s.units[id].busy = 0; } s.units.you.ready = 0;
  s.line.trains = [{ id: '2P98', unit: '006', at: 1.4, to: 1, state: 'off' }]; s.todo = [{ id: 'book', text: 'Keep the book straight' }]; io.sync(g);
  await io.card({ time: '00:31', title: 'Good reasons', n: 8, night: 2 }, g); await g.goal('Decide who comes up, and who doesn\u2019t'); io.music('calm'); g.reliefGap && (s.relief.on = false);

  await lisle(g);
  f.late = g.rnd() < 0.5 ? 'joel' : 'bea'; // one of these two tonight, and the other another time. Both of them, and it's a very long night
  if (f.late === 'joel') g.when('00:56', '', joel);
  g.when('01:16', '', echo);
  g.when('01:34', '', robin);
  if (f.eleven) g.when('01:46', '', eleven);
  g.when('02:00', '', catt2, { sharp: true });
  if (f.late === 'bea') g.when('02:11', '', bea);
  const loop = g => { g.after(8, '', async g => { await roam(g); loop(g); }, { tick: true, hidden: true }); }; loop(g);
  await g.phase({ until: at('02:31'), quiet: true }); if (s.over) return nextTurn(g); s.timers = []; if (f.late === 'bea' && !s.gate?.bea) await bea(g);
  for (const v of [...s.visitors]) if (!v.false && !['robin', 'dunmore'].includes(v.id)) await goOut(g, v.id); s.todo = [];
  await g.pass(at('02:33')); io.music('none'); await g.say('wendy', 'Saltry panel. I have been trying to ring you for ten minutes. A woman answered. She told me you were with somebody.', P);
  await g.say('priya', 'A woman answered? It wasn\u2019t me. Don\u2019t look at me. I never touched it.'); g.fearAll(8); io.fx('flicker1'); await io.wait(1000);
}

// ---------- the piano ----------
async function lisle(g) {
  const s = g.s, f = s.flags;
  const r = await gate(g, { id: 'lisle', name: 'Ambrose Lisle', key: 'lisle', first: 'Mr Lisle', prompt: 'There\u2019s an old man at the gate with a small black case.', hello: ['Good evening. My name\u2019s Lisle. I\u2019ve come to see to the piano.'],
    asks: [{ id: 'none', s: 'We haven\u2019t got a piano.', reply: ['No. People do say that. I come every year, on this night, and I\u2019ve never been sent away.'] }, { id: 'pays', s: 'Who\u2019s paying you?', reply: ['There\u2019s a standing order. The railway social club. I believe they\u2019ve all passed on, but nobody\u2019s told the bank.'] }],
    look: { by: 'callum', lines: ['He\u2019s got an umbrella, but he\u2019s holding it over the case. He\u2019s soaked. He looks about a hundred.'] },
    check: async (g, v) => { if (g.unit('graham').active) await g.say('graham', 'There was a club here, before the [[racks]] went in, and it had a [[piano]]. I never saw it come out.', { facts: [212] }); else await g.say('priya', 'There\u2019s a drawing of a [[piano]] on the fire plan. It\u2019s [[behind]] the [[racks]]. It\u2019s behind the wall that\u2019s behind the racks.', { facts: [212] }); },
    away: { s: 'I think you\u2019ve got the wrong building.', u: 'I\u2019m sorry. I think you\u2019ve got the wrong building.' } });
  if (r === 'away') { await g.say('lisle', 'Then I\u2019ll do it from here. It\u2019s only a matter of listening.', G); f.piano = 'flat'; g.io.caption('a tuning fork, at the gate. then nothing. then the same note, from inside the building', 'dark'); g.io.fx('piano', 1); g.fearAll(8); return; }
  const e = await comeUp(g, { id: 'lisle', name: 'Ambrose Lisle', key: 'lisle', first: 'Mr Lisle' }, { spot: [8, 10], mins: 12 });
  g.after(5, '', async g => { if (!upHere(g, 'lisle')) return; g.io.caption('one note, behind the wall. then the same note, a little higher', 'dark'); g.io.fx('piano', 0); if (!e.alone) await g.say(e.with, { you: 'He\u2019s got his ear against the plaster. He\u2019s smiling.', graham: 'He\u2019s got his ear to the wall, and it\u2019s answering him.', priya: 'He\u2019s not touching anything. If he\u2019s not playing it, who is?', callum: 'He\u2019s just stood there with his eyes shut. He hums, and it hums back.' }[e.with], { mood: 'unsure' }); });
  g.after(12, '', async g => { if (!upHere(g, 'lisle')) { f.piano = 'flat'; return; } f.piano = 'tuned'; await g.say('lisle', 'There. She was very flat. Somebody\u2019s been playing her, you know, quite recently, and quite hard.'); if (e.alone) { await g.say('lisle', 'I\u2019m afraid I lost my way coming back, and a gentleman took my arm. His hand was like a cold tap. He asked me who was on tonight, and I said I was sure I didn\u2019t know.'); g.fearAll(9); s.relief.told = true; }
    await g.say('lisle', 'I\u2019ll see you on the same night next year, then. Will it be you? It\u2019s usually somebody else.'); await goOut(g, 'lisle'); });
}

// ---------- the rabbit ----------
async function joel(g) {
  const s = g.s, f = s.flags;
  const r = await gate(g, { id: 'joel', name: 'Joel Adair', key: 'joel', prompt: 'There\u2019s a man at the gate, and a car behind him with its lights on.', hello: ['Hi, sorry, I know what time it is. I was on that train last night, the one at Cold Ashing, with my lad.', 'He left his rabbit on it, and he won\u2019t sleep without it. I\u2019ve tried everything. I\u2019ve tried a sock.'],
    asks: [{ id: 'name', s: 'What\u2019s the rabbit called?', reply: [{ text: '[[Button]]. He\u2019s got [[one ear]]. The [[rabbit]]. Not my son.', facts: [213] }] }, { id: 'lad', s: 'Is your son with you?', reply: ['He\u2019s in the car. He\u2019s waving at your roof. There\u2019s nobody on your roof, is there? Only, he says there is.'] }],
    look: { by: 'callum', lines: ['He\u2019s in a wet coat and pyjama bottoms. There\u2019s a little hand waving from the car window. It\u2019s not waving at him.'] },
    check: async (g, v) => { await g.say('callum', 'Lost property\u2019s under my desk. There\u2019s an umbrella, and another umbrella, and a teapot, and there\u2019s a [[rabbit]]. It\u2019s got [[one ear]], and it\u2019s wet. I don\u2019t know why it\u2019s wet.', { facts: [213] }); },
    down: { s: 'Stay there. We\u2019ll bring it down.', u: 'Can you hang on? One of us will bring it down.' }, away: { s: 'Ring lost property in the morning.', u: 'Could you ring lost property in the morning?' } });
  if (r === 'away') { await g.say('joel', 'Right. No, you\u2019re right. It\u2019s only a rabbit.', G); await g.say('callum', 'But it\u2019s right here. It\u2019s under my desk. I could have thrown it to him.', { mood: 'cold' }); g.trust('callum', -9); g.conf(-4); f.rabbit = 'here'; return; }
  f.rabbit = 'home'; const thanks = async g => { await g.say('joel', 'He says thank you. He says to thank the other one as well.', r === 'down' ? G : {}); await g.say('joel', 'The one with no coat on.', r === 'down' ? G : {}); g.fearAll(7); };
  if (r === 'down') { const who = await whoDown(g); if (who) { await sendDown(g, who, 7); g.after(5, '', async g => { await thanks(g); g.trust(who, 3); await g.walkTo(who, HOME[who]); }); } return; }
  await comeUp(g, { id: 'joel', name: 'Joel Adair', key: 'joel' }, { spot: [22, 6], mins: 5 });
  g.after(5, '', async g => { if (!upHere(g, 'joel')) return; await thanks(g); g.trust('callum', 5); await goOut(g, 'joel'); });
}

// ---------- somebody who's been here before ----------
async function echo(g) {
  const s = g.s, f = s.flags, pick = (id, re) => s.said.find(l => l.who === id && re.test(l.text))?.text;
  const first = pick('kit', /pizzas for the night turn/) || 'Hiya.', r = await gate(g, { id: 'kit', false: true, name: 'Kit, pizza', first: 'Kit', key: 'echo', kind: 'big', prompt: 'It\u2019s the girl with the pizzas. She hasn\u2019t got any pizzas.', hello: [first.replace(' It\u2019s tipping it down out here.', ''), pick('catt', /expected/)?.split('. ')[2]?.replace(/\.?$/, '.') || 'I\u2019m expected.'],
    asks: [{ id: 'left', s: 'Did you leave something behind?', reply: [pick('joel', /left his rabbit/)?.split('. ')[0]?.replace(/\.?$/, '.') || pick('lisle', /see to the piano/)?.split('. ').at(-1) || 'I\u2019m expected.'] }, { id: 'name', s: 'What\u2019s your name?', reply: ['Hanne Quill.'] }],
    look: { by: 'callum', lines: ['She\u2019s dry. It\u2019s been raining since teatime, and she\u2019s dry.', 'Sorry. I keep looking for her shadow. I think it\u2019s the angle. Is it the angle?'] },
    check: async (g, v) => { await g.say('callum', 'I rang the shop again. They shut at midnight, and Kit went home at half past eleven. They said, who\u2019s asking?', { mood: 'scared' }); } });
  if (r === 'up') { f.echo = 'in'; signIn(g, 'kit', 'Kit, pizza', { guest: true, false: true }); s.visitors.push({ id: 'kit', pos: [3, 7], face: [1, 0], noShadow: true, false: true, guest: true }); g.io.sync(g); await g.io.wait(900); await g.say('priya', 'Did you hear her come up the stairs? I didn\u2019t hear anybody come up the stairs.', { mood: 'unsure' }); g.fearAll(6); g.trustAll(-2); }
  else { f.echo = 'out'; g.io.caption('she stays where she is. she doesn\u2019t ring again. she doesn\u2019t go, either', 'dark'); g.conf(4); g.fearAll(5); }
}

// ---------- your cover ----------
async function robin(g) {
  const s = g.s, f = s.flags, sent = s.before?.warned || s.before?.dismissed;
  const r = await gate(g, { id: 'robin', name: 'Robin Ash', key: 'robin', kind: 'big', prompt: 'There\u2019s somebody at the gate with an overnight bag.', hello: ['I\u2019m Robin Ash, from the agency. I\u2019m here to cover.'],
    asks: [{ id: 'who', s: 'Cover who?', reply: ['For you. It just says duty controller. I\u2019m sorry, I thought they\u2019d have told you.'] }, { id: 'when', s: 'When were you booked?', reply: ['It came through tonight. I\u2019d only just got in. I hadn\u2019t even taken my shoes off.'] }],
    look: { by: 'callum', lines: ['They\u2019re wet, and they\u2019ve got a bag. I looked away to write it down, and now I can\u2019t tell you what they look like. Sort of medium. Sorry. They\u2019re just medium.'] },
    check: async (g, v) => { await g.say('priya', sent ? 'I\u2019ve rung the agency, and [[Robin Ash]] is real. [[Verity Marl]] booked it. Is that good? I don\u2019t know if that\u2019s good.' : 'I\u2019ve rung the agency about [[Robin Ash]]. They say you booked it, at [[21:52]], from that [[phone]], the one by your hand. You didn\u2019t, did you?', { facts: [214], mood: 'unsure' }); g.fearAll(4); },
    away: { s: 'I don\u2019t need covering. Go home.', u: 'I think there\u2019s been a mistake. You can go home.' } });
  if (r === 'away') { await g.say('robin', 'That\u2019s all right. I get that a lot.', G); g.conf(2); f.robin = 'away'; return; }
  f.robin = 'in'; await comeUp(g, { id: 'robin', name: 'Robin Ash', key: 'robin' }, { spot: [23, 8], mins: 0, stay: true });
  await g.say('robin', 'I won\u2019t touch anything. I\u2019ll just sit here till I\u2019m needed.'); await g.say('graham', 'Needed for what?', { mood: 'cold' }); g.conf(-3); g.trust('graham', -2);
}

// ---------- eleven people ----------
async function eleven(g) {
  const s = g.s, f = s.flags;
  const r = await gate(g, { id: 'dunmore', name: 'Pat Dunmore, and ten others', first: 'Pat', key: 'eleven', many: 11, kind: 'big', prompt: 'There\u2019s a crowd at the gate. One of them\u2019s got a cello.', hello: [{ text: 'Right. There\u2019s [[eleven]] of us. We’ve [[walked]] from [[Vennor Road]]. ' + (f.flood === 'slow' ? 'Your train’s still sat in the water.' : 'Your bus never came.'), facts: [215] }, 'I\u2019ve a man here with a cello, and a lady who\u2019s eighty-one.'],
    asks: [{ id: 'hurt', s: 'Is anybody hurt?', reply: ['We\u2019re wet, and we\u2019re cross. That\u2019s better than wet and quiet. We had a quiet one. I\u2019ve lost track of which one it was.'] }, { id: 'want', s: 'What do you need?', reply: ['A floor to sit on, and a kettle, and somebody to say sorry and mean it.'] }],
    look: { by: 'callum', lines: ['I can count them from here. There\u2019s eleven. No, hang on, they keep moving. Twelve. No, it\u2019s eleven.'] },
    down: { s: 'Stay in the shelter by the gate. We\u2019ll get you taxis.', u: 'There\u2019s a shelter by the gate. Can you wait there, and we\u2019ll get you taxis?' }, up: { s: 'Come up, all of you. Bring the cello.', u: 'You\u2019d better all come up.' }, away: { s: 'I can\u2019t have eleven people in here.', u: 'I\u2019m so sorry. I can\u2019t have eleven people in here.' } });
  if (r === 'away') { await g.say('dunmore', 'No. I don\u2019t suppose you can. I\u2019ll want your name.', { ...G, mood: 'cold' }); await g.say('priya', 'One of them\u2019s eighty-one. Did you hear that bit?', { mood: 'cold' }); g.trustAll(-11); g.setback(6, 'eleven'); f.eleven = 'out'; return; }
  if (r === 'down') { f.eleven = 'taxi'; const u = g.unit('priya'); if (u.active) { u.ready = s.t + 9; await g.say('priya', 'That\u2019s taxis for eleven, and a cello. Does a cello need a seat?'); if (g.here('graham')) await g.say('graham', 'It does if you don\u2019t want it on your lap.', { auto: 'quip' }); await g.say('priya', 'Twelve, then.', { auto: 'quip' }); } g.trustAll(2); return; }
  f.eleven = 'in'; const e = signIn(g, 'dunmore', 'Pat Dunmore, and ten others', { guest: true, many: 11 }); g.io.fx('crowd'); await g.comeIn('dunmore', [11, 7], { guest: true });
  await g.say('dunmore', 'We\u2019ll sit along the corridor, don\u2019t mind us. Is there really a pizza?'); g.trustAll(4); g.fearAll(-6); f.crowd = true; e.with = 'crowd';
}

// ---------- 02:00 the number again ----------
async function catt2(g) {
  const s = g.s, f = s.flags; s.atGate = { id: 'catt' }; g.io.sync(g); g.io.fx('buzz', 1); await g.io.gate?.({ id: 'catt' }, g); await g.say('catt', 'Catt. It\u2019s two o\u2019clock. How many people are in there now?', G);
  const c = await count(g, 'count2', 'How many people are in the building now?'); await g.say('catt', c.ok ? 'Good. We agree. It\u2019s surprising how rarely that happens.' : 'No. I\u2019ve written yours down, and I\u2019ve written mine down underneath.', { ...G, mood: c.ok ? 'calm' : 'cold' });
  await g.say('catt', 'I\u2019ve got one extra window lit. Ground floor. You haven\u2019t got a ground floor, have you? No. Not that anyone uses.', { ...G, mood: 'unsure' }); s.atGate = null; await g.io.gateEnd?.('away', g); g.io.sync(g); g.fearAll(5);
}

// ---------- his sister ----------
async function bea(g) {
  const s = g.s, f = s.flags;
  const r = await gate(g, { id: 'bea', name: 'Bea Vane', key: 'bea', kind: 'big', prompt: 'There\u2019s a woman at the gate in a dressing gown.', hello: ['Is that control? I\u2019m looking for my brother, Tom. Tom Vane. I\u2019m Bea. I\u2019m in my slippers, I\u2019m sorry.', 'He rang me at ten, and said he\u2019d been asked in. He promised me he wasn\u2019t on tonight.'],
    asks: [{ id: 'who', s: 'Who asked him in?', reply: ['He said it was you.'] }, { id: 'tell', if: (g, v) => v.checked, s: 'He\u2019s safe. He\u2019s asleep at Pell Street.', u: 'He\u2019s all right. He\u2019s asleep, at Pell Street.', reply: ['Is he? Is he really? Oh, thank goodness. Tell him his dinner\u2019s in the dog.'] }, { id: 'when', s: 'When did you last speak to him?', reply: ['At ten o\u2019clock. He sounded tired, but he always sounds tired. He sounded like he was reading it out.'] }],
    look: { by: 'callum', lines: ['Her slippers are ruined. She\u2019s got his dinner in a box, and she\u2019s holding it as if it\u2019s hot, and it can\u2019t be, can it, not now.'] },
    check: async (g, v) => { await g.say('priya', '[[Tom Vane]] isn\u2019t on my sheet, so I rang round. He\u2019s at [[Pell Street]], in the mess room, [[asleep]] in the chair with his coat on. He says you rang him up and told him to come in. At eight minutes to ten.', { facts: [216], mood: 'unsure' }); g.fearAll(4); },
    down: { s: 'Priya, go down and sit with her.', u: 'Priya, would you go down to her?' }, away: { s: 'He isn\u2019t here. Go home, Bea.', u: 'He\u2019s not here. I think you should go home.' } });
  if (r === 'away') { if (s.gate.bea.checked) { await g.say('bea', 'I will. I\u2019ll go home. Thank you for looking. Nobody ever looks.', G); g.trust('priya', 6); } else { await g.say('bea', 'Then who rang him?', G); await g.say('priya', 'She walked here in slippers. Would it have killed us to look?', { mood: 'cold' }); g.trust('priya', -12); g.conf(-4); } return; }
  if (r === 'down') { await sendDown(g, 'priya', 10); g.trust('priya', 6); g.after(9, '', async g => { await g.walkTo('priya', 'crew'); await g.say('priya', 'She\u2019s all right, she\u2019s sat in my car with the heater on. [[Tom]]\u2019s at [[Pell Street]], fast [[asleep]]. Somebody rang him and told him to come in. He says it was you.', { facts: [216] }); }); return; }
  const e = await comeUp(g, { id: 'bea', name: 'Bea Vane', key: 'bea' }, { spot: [12, 10], mins: 8 });
  g.after(8, '', async g => { if (!upHere(g, 'bea')) return; await g.say('bea', 'I\u2019ve washed your mugs, I hope that\u2019s all right. There was one I couldn\u2019t shift. It\u2019s got a name on the bottom, but it\u2019s been scratched out.'); if (!s.gate.bea.checked) await g.say('priya', '[[Tom]]\u2019s at [[Pell Street]], [[asleep]]. Somebody rang him and told him to come in, and he says it was you.', { facts: [216], mood: 'unsure' }); await g.say('bea', 'I\u2019ll go and get him. He can be asleep at home.'); g.trust('priya', 5); g.fearAll(-5); await goOut(g, 'bea'); });
}
