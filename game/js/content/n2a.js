// NIGHT TWO, CHAPTER 7. 21:46 THE GATE
import { at } from '../core/game.js';
import { nextTurn } from './endings.js';
import { PEOPLE, TEAM } from './people.js';
import { bag, catTo } from './cat.js';
import { G, gate, say, signIn, signOut, comeUp, goOut, guestTo, sendDown, whoDown, count, book, upHere } from './gate.js';
const P = { style: 'phone' }, MET = { graham: 'Graham Tull. Fleet. Don\u2019t think we\u2019ve met.', priya: 'Priya Raman, crew. Are you new? You\u2019re looking at me like you know me.', callum: 'Hi, I\u2019m Callum. It\u2019s my first night. They said you\u2019d be nice.' };
const DESK = ['The signing-in book\u2019s open at tonight. It\u2019s the only page there is.', 'Somebody\u2019s left a line at the bottom of the rota, for a name. There\u2019s always a line at the bottom.', 'I can see Mr Catt\u2019s car from this window, with the light on inside. He\u2019s writing.', 'There\u2019s my pen, and my other pen, and one that isn\u2019t my pen.', 'Under the desk, there\u2019s plugs, and dust, and a dry footprint. I didn\u2019t know you could have a dry footprint.'];
export const hush = g => { g.canDiagnose = () => 'Nothing\u2019s broken. Yet'; g.canTalk = () => 'Nobody needs talking through anything'; g.canSwap = () => 'The depot\u2019s quiet'; g.canTaxi ??= () => 'Nobody to send home'; g.canCover ??= () => 'Every train\u2019s covered'; g.search = async (u, room) => look(g, u, room); g.places = () => []; };
async function look(g, u, room) {
  const f = g.s.flags, L = { stairs: 'There are fourteen stairs, and they\u2019re all wet. Somebody\u2019s dripped all the way up.', corridor: 'There\u2019s my coat, and Graham\u2019s, and Priya\u2019s, and Callum\u2019s. Four pegs, four coats.', kitchen: 'There\u2019s five mugs. They\u2019ve not washed the odd one. Nobody wants to.', equip: 'There\u2019s fluff behind the racks, and there\u2019s a draught, and it\u2019s coming out of a wall.', control: 'The signing-in book\u2019s open at tonight. It\u2019s the only page there is.', roof: 'Nothing. Rain.' };
  await g.say(u.id, u.id === 'you' ? (room === 'control' ? DESK[(f.desk = (f.desk || 0) + 1) - 1] || g.vary('desk', ['There\u2019s nothing here that I haven\u2019t looked at already.', 'It\u2019s the same desk, with the same things on it.', 'I’m only looking so that I don’t have to sit still.']) : L[room]) : { graham: 'I\u2019ve had a look. There\u2019s nothing you\u2019d write down.', priya: 'I found a biscuit. What did you think I was going to find?', callum: 'I had a look, and it\u2019s just a room. I kept the light on, though.' }[u.id]); if (u.id === 'you') g.conf(1.5); f.looked = (f.looked || 0) + 1;
}

export async function theGate(g) {
  const s = g.s, io = g.io, f = s.flags, b = s.before || {}, done = id => { const t = s.todo.find(t => t.id === id); if (t) t.done = true; io.sync(g); };
  s.night = 2; s.chapter = 2; s.part = 7; s.t = -14; s.power = 'main'; s.timers = []; s.visitors = []; s.phantoms = []; s.relief.on = false; s.todo = []; g.clearHooks(); hush(g); f.old = true;
  for (const id of TEAM) { const u = s.units[id], t = b.trust?.[id]; u.met = (b.lost || []).includes(id) || b.left === id; u.trust = u.met ? 34 : t != null ? Math.round(50 + (t - 50) * 0.55) : 50; u.fear = 8; }
  s.line.trains = [{ id: '2M91', unit: '014', at: 1.2, to: 2, state: 'run' }, { id: '2P92', unit: '020', at: 4.2, to: 3, state: 'run' }];
  s.units.you.active = false; s.atGate = { id: 'you', false: false }; g.place('graham', 'fleet', [0, -1]); g.place('priya', 'crew', [0, -1]); g.place('callum', 'info', [0, -1]); io.sync(g);
  await io.card({ time: '21:46', title: 'The gate', n: 7, night: 2, sub: 'Night two of four' }, g); await g.goal('Get in out of the rain'); io.music('calm'); await io.yard?.(true, g); io.caption('rain. a gate. one button, with no name on it', 'dark'); await io.wait(1200);

  // What you say here comes back at half past five.
  const mine = async (id, prompt, l) => { const lv = { steady: 's', unsure: 'u', shaken: 'k' }[g.level], r = await g.decide({ id, prompt, pure: true, options: l }), o = l.find(x => x.id === r); const t = (o[lv] ?? o.s).replaceAll('{you}', g.first); await g.say('you', t, G); return t; };
  f.gateWho = await mine('n2who', 'The gate\u2019s shut. There\u2019s a button.', [{ id: 'name', s: 'It\u2019s {you}. Duty controller. I\u2019m on at ten.', u: 'Hello? It\u2019s {you}. I\u2019m on at ten.' }, { id: 'open', s: 'Night turn. Open up, it\u2019s pouring.', u: 'Night turn. Could you open up? It\u2019s pouring.' }, { id: 'only', s: 'It\u2019s only me.' }]);
  await g.say('maureen', 'Is that you? It doesn\u2019t sound like you. It\u2019s this thing, it makes everybody sound drowned.', G);
  await g.say('maureen', 'Only I\u2019ve got to ask. It\u2019s the new rule. What\u2019s your reason for visiting?', G);
  f.gateWhy = await mine('n2why', 'She\u2019s waiting for a reason.', [{ id: 'work', s: 'I\u2019m not visiting. I work here.', u: 'I\u2019m not visiting. I work here. Don\u2019t I?' }, { id: 'night', s: 'I\u2019m here for the night turn.' }, { id: 'body', s: 'Somebody\u2019s got to do it.' }]);
  await g.say('maureen', 'That\u2019ll do. I\u2019ve put that down. Come on up, it\u2019s open.', G);
  io.fx('gateopen'); io.caption('the gate, opening by itself', 'dark'); await io.wait(1300); s.atGate = null; await io.yard?.(false, g);

  s.units.you.active = true; g.place('you', 'landing'); s.visitors = [{ id: 'maureen', pos: [21, 9], face: [-1, 0] }]; io.sync(g); await g.walkTo('you', [18, 9]); await g.pass(0);
  await g.say('maureen', { nextturn: 'Are you the new one? Come in, come in. Nobody\u2019s told me your name. I\u2019ve left a gap for it.', nobody: 'You look like you never went home. Sit, sit, it\u2019s still warm.', word: 'I\u2019ve read your log from last night, and it was lovely. It was like being there.', senthome: 'They\u2019ve let you back, then. She rang, you know. Verity. She asked what you were like, and I said, wet.' }[b.end] || 'There you are. Sit, sit, it\u2019s still warm.');
  s.units.you.pos = [20, 9]; io.sync(g);
  await g.say('maureen', 'Did you hear? Somebody got in here last night, and nobody can say who. There was a mug out that wasn\u2019t anybody\u2019s.');
  { const z = b.bosses?.z19; if (z) await g.say('maureen', { rest: 'And there\u2019s a train been crossed off the sheet, properly, with a ruler. It\u2019s been on there as long as I have. I\u2019d stopped seeing it.', in: 'And they\u2019ve found a train on road three with its doors wide open, and nobody\u2019ll own up to it. They\u2019ve put a sheet over the number.', held: 'And there\u2019s a dry patch on the rails out past the junction, the exact length of a train. In all that rain, love. You explain it.' }[z]); }
  await g.say('maureen', 'So now there\u2019s a book. Everybody who comes up gets signed in, and [[everybody]]\u2019s [[signed out]] by [[06:00]]. It\u2019s underlined twice.', { facts: [201], teach: 'notes' });
  await g.say('maureen', 'And [[visitors]] aren\u2019t to be [[left alone]]. One of you goes with them, the whole time. They\u2019re not to wander.', { facts: [202] });
  await g.say('maureen', 'You\u2019re line one. I\u2019ve put you [[signed in]] at [[21:52]].', { facts: [203] });
  signIn(g, 'you', s.name, { t: -8 }); const e0 = book(g)[0]; e0.t = -8;
  await g.say('maureen', 'You\u2019re expecting one visitor. That\u2019s [[Lionel Catt]], from fire safety, at [[23:30]]. He\u2019s coming to count you. That\u2019s all he does, love. He counts people.', { facts: [204] });
  await g.say('maureen', 'And then it\u2019s [[Joan]] at six. The gate sticks for her, so she rings [[twice]]. She always rings twice.', { facts: [205] });
  await g.decide({ id: 'mau2', prompt: 'She\u2019s got her coat on already.', options: [
    { id: 'who', s: 'Who else is likely to come?', u: 'Is anyone else likely to come?', run: async g => { await g.say('maureen', 'At this time of night? Nobody with any sense. That\u2019s who you want to watch for, people with no sense, and a good reason.'); g.conf(2); } },
    { id: 'saw', s: 'Did you see him, the one who got in?', run: async g => { await g.say('maureen', 'I only saw his back. He was ever so polite. He held the door, and waited for me to go first. So I went first.'); g.fearAll(4); f.polite = true; } },
    { id: 'home', s: 'Go home, Maureen. It\u2019s filthy out there.', run: async g => { await g.say('maureen', 'I am going, I\u2019m going. You are good to me.'); g.conf(3); } }] });
  await g.say('maureen', 'I\u2019m not in the book myself, you know. I was here before it was. Isn\u2019t that funny? Night-night.');
  await io.leave('maureen', g); s.visitors = []; io.sync(g); await g.pass(6);

  for (const id of TEAM) signIn(g, id, PEOPLE[id].full, { t: id === 'graham' ? -5 : id === 'priya' ? -3 : -2 }); { const l = book(g); l[1].t = -5; l[2].t = -3; l[3].t = -2; }
  const met = TEAM.filter(id => s.units[id].met);
  for (const id of met) { io.caption(`${PEOPLE[id].first} comes across the room with a hand out`, 'dark'); await g.say(id, MET[id]); }
  if (met.length) { await g.decide({ id: 'met', prompt: met.length > 1 ? 'They\u2019ve never seen you before.' : `${PEOPLE[met[0]].first}\u2019s never seen you before.`, pure: true, options: [
    { id: 'play', s: 'Nice to meet you.', run: g => { for (const id of met) g.trust(id, 6); } },
    { id: 'tell', s: 'We\u2019ve met. We all worked together last night.', run: async g => { for (const id of met) g.trust(id, -5); await g.say(met[0], { graham: 'Can\u2019t have done. I was off last night. It\u2019s on the sheet.', priya: 'Did we? I was at home last night. Who did you work with, then?', callum: 'Did we? Sorry, only, I\u2019d have remembered. I think I\u2019d have remembered.' }[met[0]], { mood: 'cold' }); g.conf(-4); f.toldMet = true; } }] }); }
  await g.say('callum', 'I\u2019ve checked the book. [[Graham Tull]], [[Priya Raman]], [[Callum Reeve]], and you. That\u2019s all of us.'); await g.chat(['graham'], [['graham', 'It was all of us before you checked.', '~']]);
  await g.say('callum', 'I\u2019ve ruled a [[line]] [[under]] each of us in the [[book]], so nobody can squeeze one in between. Is that silly?', { facts: [218] });
  await g.say('priya', 'Do I have to sign out if I go to the loo?'); if (g.here('callum')) await g.say('callum', 'I think so, yeah. I\u2019ve left you a line.');
  await g.say('graham', 'That\u2019s my ruler.');

  await g.goal('Look after whoever comes to the gate'); s.todo = []; f.pizza = 0; io.sync(g);
  g.when('22:04', '', bag);
  g.when('22:12', '', g => { s.todo.push({ id: 'flood', text: 'Do something about Vennor Road' }); return flood(g, done); });
  g.when('22:26', '', kit);
  g.when('22:52', '', hanne);
  g.when('23:30', '', catt, { sharp: true });
  g.when('23:44', '', async g => { if (f.flood === 'slow') { const t = s.line.trains.find(t => t.id === '2P92'); if (t) Object.assign(t, { at: 3.6, to: 3.6, state: 'fault' }); io.sync(g); await g.say('wendy', 'Saltry panel. Two Papa Nine Two went into the water at walking pace, as you asked. It has stopped in it.', P); await g.say('priya', 'Nobody\u2019s hurt, but nobody\u2019s dry, either. The driver\u2019s walking them back to the platform.'); f.eleven = true; g.setback(5, 'flood'); g.trust('graham', -5); } else if (f.flood === 'bus') { await g.say('callum', 'The first bus has gone from Vennor Road, and the second one hasn\u2019t come. They\u2019re saying it was never booked. I booked it! I wrote down that I booked it!'); await g.decide({ id: 'bus', prompt: 'There are people stood at Vennor Road in the rain.', options: [{ id: 'taxi', s: 'Priya, get them taxis. I\u2019ll sign for it.', u: 'Priya, could you get them taxis?', run: async g => { g.unit('priya').ready = s.t + 7; await g.say('priya', 'Taxis? At this time, in this weather? I\u2019ll find them. I\u2019ll find them if I have to go and drive one.'); g.trust('priya', 3); f.eleven = false; } }, { id: 'wait', s: 'Tell them it\u2019s on its way.', lie: true, run: async g => { await g.say('callum', 'Okay. I\u2019ve told them the bus is on its way. It\u2019s just, I don\u2019t think it is.'); f.eleven = true; } }] }); } });
  await g.phase({ until: at('00:06'), quiet: true }); if (s.over) return nextTurn(g); s.timers = []; if (!f.flood) await flood(g, done);
  for (const v of [...s.visitors]) if (!v.false) await goOut(g, v.id); for (const u of g.team()) u.busy = 0;
  await supper(g); s.todo = [];
}

async function flood(g, done) {
  const s = g.s, f = s.flags; if (f.flood) return; await g.io.map('line', g, 3.6);
  await g.say('wendy', 'Saltry panel. There is water over the rails at [[Vennor Road]]. My man on the ground says it will not go down before [[03:15]].', { ...P, facts: [206] });
  await g.io.map('room', g);
  await g.decide({ id: 'flood', kind: 'big', prompt: 'There\u2019s water over the rails, and trains on both sides of it.', options: [
    { id: 'slow', s: 'Run them through at walking pace.', u: 'Could we take them through at walking pace?', k: 'Slowly. Just. Really slowly.', run: async g => { f.flood = 'slow'; await g.say('graham', 'The motors are underneath, you know. That\u2019s where the water is. I\u2019m only saying.'); g.trust('graham', -4); g.trust('callum', 2); } },
    { id: 'bus', s: 'Turn them back at Cold Ashing, and get buses for everybody past it.', u: 'I think we turn them back at Cold Ashing, and get buses?', k: 'Turn them round. Get a bus. Two buses.', run: async g => { f.flood = 'bus'; g.unit('callum').ready = s.t + 5; await g.say('callum', 'Okay, two buses. I\u2019ll book two, and I\u2019ll write down that I booked two.'); g.trust('graham', 4); } },
    { id: 'stop', s: 'Stop everything until it goes down.', u: 'I think we stop everything. Till it goes down.', k: 'Stop them. Stop all of them.', run: async g => { f.flood = 'stop'; for (const t of s.line.trains) t.state = 'held'; g.fear('callum', 14); await g.say('callum', 'Stop every train. Right. There\u2019s a lot of people who are going to want to know why.'); await g.say('priya', 'Well, it\u2019s safe. I\u2019ll give you that. Listen to those phones.'); g.trust('callum', -5); g.trust('priya', 3); } }] });
  done?.('flood');
}

// ---------- 22:26 nine pizzas ----------
async function kit(g) {
  const s = g.s, f = s.flags, nice = !s.before || s.before.honest !== false;
  const r = await gate(g, { id: 'kit', name: 'Kit, pizza', first: 'Kit', key: 'kit', prompt: 'There\u2019s a girl at the gate with a stack of boxes.', hello: [{ text: 'Hiya. [[Nine]] [[pizzas]] for the night turn? It\u2019s tipping it down out here.', facts: [207] }],
    asks: [{ id: 'who', s: 'Who ordered them?', reply: [`The order just says ${g.first}. It\u2019s all paid for. There\u2019s a message. Do you want the message?`, nice ? 'It says, \u201cFor all nine of you, from all forty of us. Thank you for getting us home.\u201d' : 'It says, \u201cKeep my slice warm.\u201d That\u2019s it. No name.'] }, { id: 'nine', s: 'There\u2019s only four of us.', reply: ['The order says nine. They don\u2019t let me argue with the order. I\u2019d get told off.'] }],
    look: { by: 'callum', lines: ['She\u2019s soaked. She\u2019s got the boxes under her coat, so they\u2019re dry, and she isn\u2019t. Her shadow\u2019s hopping from foot to foot.'] },
    check: async (g, v) => { await g.say('callum', 'I\u2019ve rung the shop, and they\u2019ve got a Kit. They said she\u2019s got a red jacket and no patience, and can we hurry up.'); },
    down: { s: 'Stay there. One of us\u2019ll come down.', u: 'Hang on. Can one of us come down to you?' }, away: { s: 'We didn\u2019t order anything. Sorry.', u: 'I don\u2019t think that\u2019s us. I\u2019m sorry.' } });
  if (r === 'away') { await g.say('kit', 'Are you serious? They\u2019re paid for. I\u2019ll leave them on the wall, then. They\u2019ll be soup.', G); await g.say('priya', 'Did you just send away nine pizzas?', { mood: 'cold' }); if (g.here('graham')) await g.say('graham', 'They did.', { auto: 'quip' }); await g.say('priya', 'I watched you do it. Nine.', { mood: 'cold' }); g.trustAll(-4); f.pizza = 0; return; }
  f.pizza = 9;
  if (r === 'down') { const who = await whoDown(g); if (who) { await sendDown(g, who, 7); g.after(7, '', async g => { await g.walkTo(who, { graham: 'fleet', priya: 'crew', callum: 'info' }[who]); await g.say(who, { graham: 'Nine boxes. She says there\u2019s a [[lad]] on the [[stairs]] who wouldn\u2019t take a [[slice]]. I\u2019ve just come up them. There\u2019s nobody.', priya: 'That\u2019s nine boxes. And she asked me about the [[lad]] on the [[stairs]], who wouldn\u2019t take a [[slice]]. What lad? I\u2019ve just walked up them.', callum: 'I\u2019ve got the pizzas. She said there was a [[lad]] on the [[stairs]], and he wouldn\u2019t take a [[slice]]. Only, I came up the same stairs. I held the rail the whole way.' }[who], { facts: [208], mood: 'unsure' }); g.fear(who, 9); f.lad = true; }); } return; }
  const e = await comeUp(g, { id: 'kit', name: 'Kit, pizza', key: 'kit' }, { spot: [12, 10], mins: 6 });
  g.after(6, '', async g => { if (!upHere(g, 'kit')) return; await g.say('kit', e.alone ? 'I put them in the kitchen. Nobody showed me, so I guessed. It\u2019s a funny kitchen. It goes back a lot further than you\u2019d think.' : 'There you go. Nine boxes. Eat them while they\u2019re hot. Nobody ever does.'); await g.say('kit', 'Who\u2019s the [[lad]] on the [[stairs]]? I offered him a [[slice]], and he never even said no.', { facts: [208] }); g.fearAll(5); f.lad = true; await goOut(g, 'kit'); });
}

// ---------- 22:52 the owl ----------
async function hanne(g) {
  const s = g.s, f = s.flags;
  const r = await gate(g, { id: 'hanne', name: 'Hanne Quill', key: 'hanne', prompt: 'There\u2019s a woman at the gate with a net and a cardboard box.', hello: ['Merrowby Wildlife Rescue. Hanne Quill. You\u2019ve an owl in your equipment room.'],
    asks: [{ id: 'rang', s: 'Who rang you?', reply: ['You did. Well, somebody did. They never said a word. They just held the phone up, so I could hear the scratching.'] }, { id: 'hand', if: (g, v) => v.checked, s: 'Hold your left hand up to the camera.', u: 'Could you hold your left hand up to the camera?', reply: ['There you go. That was a badger. It wasn\u2019t his fault, I\u2019d got hold of the wrong end.'] }, { id: 'how', s: 'How do you know it\u2019s an owl?', reply: ['I don\u2019t, love. But it\u2019s always an owl, this time of year. And if it isn\u2019t, you\u2019ll want somebody with a net.'] }],
    look: { by: 'callum', lines: ['She\u2019s wet through, and there\u2019s leaves on her. She\u2019s just waved at me, and I waved back. She can\u2019t see me, can she?'] },
    check: async (g, v) => { await g.say('priya', 'There is a Merrowby Wildlife Rescue, and there is a [[Hanne Quill]]. You\u2019ll know her by her [[left hand]], because it\u2019s [[bandaged]]. I didn\u2019t ask. I wanted to.', { facts: [209] }); },
    away: { s: 'There\u2019s no owl in here. Goodnight.', u: 'I don\u2019t think there\u2019s an owl. Sorry.' } });
  if (r === 'away') { await g.say('hanne', 'Then it\u2019ll be in there all night, and so will you. I\u2019d sooner be me.', G); f.owl = 'in'; await g.say('graham', 'You\u2019ve sent the owl lady home? Only, there\u2019s something in the equipment room. I heard it scratching at ten o\u2019clock.'); g.fearAll(4); return; }
  const e = await comeUp(g, { id: 'hanne', name: 'Hanne Quill', key: 'hanne' }, { spot: [8, 10], mins: 9 });
  g.after(4, '', async g => { if (!upHere(g, 'hanne')) return; g.io.fx('owl'); if (s.cat) catTo(g, 'equip', 26); await g.say('hanne', 'Hush, now. Hush. There she is, look. Up in the cables, with a face like a plate.'); if (s.cat) await g.say('hanne', 'And somebody keep hold of that cat.', { auto: 'quip' }); if (!e.alone) await g.say(e.with === 'you' ? 'you' : e.with, { you: 'It\u2019s an owl. It\u2019s actually an owl.', graham: 'So that\u2019s what\u2019s been tripping the cables. I\u2019ve been looking for that for a month.', priya: 'That\u2019s an owl. That\u2019s a real owl. Who do I ring about an owl? Oh. She\u2019s already here.', callum: 'It\u2019s looking at me. It\u2019s got its whole head turned round to look at me. Hello.' }[e.with], {}); g.fearAll(-6); });
  g.after(9, '', async g => { if (!upHere(g, 'hanne')) { f.owl = 'in'; return; } f.owl = 'out'; await g.say('hanne', 'There\u2019s only the [[one owl]], and she\u2019s been [[asleep]] since Tuesday. So that\u2019s not your [[scratching]]. Owls don\u2019t scratch. They sit.', { facts: [210] }); if (e.alone) { await g.say('hanne', 'I went the wrong way first. I\u2019ve been standing in your corridor, talking to a gentleman. He was no help at all.'); g.fearAll(8); g.conf(-3); } else if (s.cat?.at === 'equip') await g.say('hanne', 'That cat hasn\u2019t looked at my owl once. She\u2019s been looking at your wall. If I were you, I\u2019d take more notice of her than of me.'); else await g.say('hanne', 'If you hear it again, don\u2019t ring me.'); await goOut(g, 'hanne'); });
  g.after(26, '', async g => { g.io.caption('scratching. behind the racks', 'dark'); g.io.fx('scratch'); if (g.unit('graham').active) await g.say('graham', f.owl === 'in' ? 'Whatever that is, it\u2019s still in there.' : 'That’s not an owl.'); g.fearAll(6); });
}

// ---------- 23:30 the man who counts ----------
async function catt(g) {
  const s = g.s, f = s.flags; s.atGate = { id: 'catt' }; g.io.sync(g); g.io.fx('buzz', 1); await g.io.gate?.({ id: 'catt' }, g);
  await g.say('catt', 'Catt. Fire safety. I\u2019m expected. I shan\u2019t come up, I don\u2019t care for stairs. I only need to know how many of you there are.', G);
  await g.say('catt', 'How many people are in the building at this moment? Not roughly.', G);
  if (s.cat) await g.chat(['callum', 'graham'], [['callum', 'Do I count Tannoy?'], ['graham', 'He said people.', '~']]);
  const c = await count(g, 'count1', 'He\u2019s got a pen out. How many people are in the building?'); f.said1 = c.said;
  await g.say('catt', c.ok ? 'Thank you. That\u2019s what I make it.' : 'Is it. I make it something else. I\u2019ve been watching your windows since ten.', { ...G, mood: c.ok ? 'calm' : 'cold' });
  await g.say('catt', 'I\u2019ll be in my car until six. I\u2019ll [[ask again]] at [[02:00]]. People come and go, you see. They think it doesn\u2019t matter.', { ...G, facts: [211] });
  await g.say('catt', 'There was a man stood here when I pulled up, by the way. I said good evening. I looked down to lock the car, and he\u2019d gone in.', { ...G, mood: 'unsure' });
  s.atGate = null; await g.io.gateEnd?.('away', g); g.io.sync(g); await g.say('priya', 'Gone in where? In here? That gate hasn\u2019t opened. I\u2019d have heard it.'); if (g.here('callum')) await g.say('callum', 'I\u2019d have seen it.', { auto: 'quip' }); g.fearAll(6);
}

// ---------- 00:06 four people and some pizza ----------
async function supper(g) {
  const s = g.s, f = s.flags, io = g.io, T = g.team().map(u => u.id), on = id => T.includes(id); await g.pass(at('00:22')); s.power = 'main'; io.music('calm');
  for (const id of T) g.place(id, { graham: [18, 10], priya: [21, 11], callum: [22, 10] }[id], { graham: [1, 0], priya: [0, -1], callum: [-1, 0] }[id]); io.sync(g); io.focus?.([20, 12], 19);
  if (f.pizza) {
    await g.say('graham', 'That\u2019s two each, and one left over.'); await g.say('priya', 'So who\u2019s the last one for?'); await g.say('callum', 'We could leave it for whoever\u2019s on the stairs.'); if (g.here('priya')) await g.say('priya', 'Callum.', { auto: 'quip' }); await g.say('callum', 'It was a joke. It was a joke when I started it.');
    await g.decide({ id: 'slice', prompt: 'There\u2019s one box nobody\u2019s opened.', pure: true, options: [
      { id: 'leave', s: 'Leave it out in the corridor, with the light on.', run: async g => { f.slice = 'left'; await g.say('priya', 'Who for? No. Don\u2019t. Don\u2019t tell me who for.'); g.fearAll(3); } },
      { id: 'bin', s: 'Bin it.', run: async g => { f.slice = 'bin'; await g.say('graham', 'What a waste of a pizza.'); g.trust('graham', -2); } },
      { id: 'share', s: 'Share it out. There\u2019s only four of us.', run: async g => { f.slice = 'share'; g.fearAll(-8); g.trustAll(3); await g.say('callum', 'Oh. That\u2019s nice. That\u2019s actually really nice. Thank you.'); } }] });
    if (s.cat) { catTo(g, 'window', 12); await g.chat(['priya', 'graham'], [['priya', 'Who\u2019s been giving that cat pizza?'], ['graham', 'Nobody.', '~'], ['priya', 'Graham, there\u2019s ham on your cuff.']]); }
    g.fearAll(-10);
  } else { await g.say('callum', 'I\u2019ve got half a packet of crackers, if anybody\u2019s sorry about the pizza.'); await g.say('priya', 'I\u2019m sorry about the pizza. I\u2019m so sorry about the pizza.'); }
  if (await g.chat(['callum', 'priya'], [['callum', 'You know the blank line at the bottom of the rota? I wrote on it once. I put, \u201cCallum Reeve is great\u201d.'], ['priya', 'Of course you did.', '~'], ['callum', 'It was gone by the time I\u2019d made a tea. It wasn\u2019t crossed out. It was just gone.']])) await g.chat(['graham'], [['graham', 'It knows its own mind, that rota.', '~']]);
  await g.you_('Is everybody all right? Where\u2019ve you all been tonight?', 'Is everybody all right?', 'Is everybody here? Is everybody still here?');
  // Remember exactly how each of them says it. It matters at three o'clock.
  await g.say('graham', 'I\u2019ve been [[here]] the [[whole time]].', { facts: [219] }); await g.say('priya', 'Where would I go? I\u2019ve been sat here.'); await g.say('callum', 'I\u2019m here. I\u2019m fine. I\u2019m just here.');
  await g.decide({ id: 'worry', prompt: 'It\u2019s quiet, for the first time tonight.', options: [
    { id: 'graham', s: 'What will you do after March, Graham?', run: async g => { await g.say('graham', 'I\u2019m getting the greenhouse. My wife\u2019s cleared it out for me. Thirty-one years of nights. I won\u2019t know what to do with daylight.'); g.trust('graham', 7); } },
    { id: 'priya', s: 'Did you make the concert, Priya?', run: async g => { await g.say('priya', 'I got there for the last song. She saw me come in, and she stopped playing so she could wave. Everybody else just carried on. It was terrible. It was lovely.'); g.trust('priya', 7); } },
    { id: 'callum', s: 'How are you finding nights, Callum?', run: async g => { await g.say('callum', 'I keep waking up at three in the afternoon, thinking I\u2019ve missed something. And I have. I\u2019ve missed the day.'); g.trust('callum', 7); } },
    { id: 'none', s: 'Right. Back to it.', run: g => { g.conf(1); } }] });
  io.fx('buzz', 1); await io.wait(900); io.caption('the gate. again', 'dark'); await g.say('priya', 'Who\u2019s that, at half past midnight? Nobody nice rings at half past midnight.');
}
