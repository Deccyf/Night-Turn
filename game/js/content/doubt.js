// THREE ENDINGS THAT MIGHT NOT HAVE HAPPENED. One each for Nights One, Three and Four, and longer than the others, with things to decide in them.
// The game never says which version was true, in here or afterwards. Every one of them leaves something that fits your side of it, and something that doesn't.
import { at, clock } from '../core/game.js';
const P = { style: 'phone' };
const mates = g => [...g.team()].sort((a, b) => b.trust - a.trust);
// Somebody says it. Whoever it suits best, or whoever's left.
const one = (g, pref, lines, o) => { const id = g.unit(pref)?.active ? pref : mates(g)[0]?.id; return id ? g.say(id, lines[id], o) : null; };
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const words = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');

// ---------- NIGHT ONE: WORD FOR WORD ----------
// There was a line in your notebook that you never wrote, and you let it stand. So now the notebook has its own version of the night.
// id: [what it says now, the bit of it people repeat, what you remember]
const SAYS = {
  6: ['Fifteen stairs', 'Fifteen stairs', 'fourteen stairs'], 2: ['Thirteen roads at Eastmere, all full', 'Thirteen roads', 'twelve roads'], 9: ['Unit twelve failed at Cold Ashing', 'Unit twelve', 'unit eleven'],
  27: ['Unit sixteen is on road five', 'Road five', 'road three'], 14: ['Tom Vane has done twelve days in a row', 'Twelve days', 'thirteen days'], 10: ['39 people on the train at Cold Ashing', 'Thirty-nine people', 'forty people'],
  11: ['Points at Saltry Junction secured until 05:30', 'Half past five', 'half past four'], 12: ['Ellen Sharrock has to finish by 02:15', 'Quarter past two', 'quarter past one'], 24: ['The kitchen has two doors', 'Two doors', 'one door'], 22: ['Breaker nine for the control room lights', 'Breaker nine', 'breaker six'],
};
const BACKS = { graham: v => `${v}. That\u2019s right. I was sat here when you wrote it down.`, priya: v => `${v}. Is that not what you\u2019ve got? It\u2019s what I\u2019ve got. It\u2019s what we\u2019ve all got.`, callum: v => `Sorry. ${v}. You said it out loud while you were writing it. I heard you.` };
export async function wordForWord(g) {
  const s = g.s, io = g.io, real = s.book.filter(n => !n.struck && !n.forged && n.text), page = real.map(n => ({ t: n.t, text: n.text }));
  const ids = Object.keys(SAYS).map(Number).filter(id => g.noted(id)).map(id => [id === 6 ? 2 : g.rnd(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pick = (ids.length ? ids : [2]).slice(-2);
  const swap = id => { const l = g.linesFor(id), i = l.length ? real.indexOf(l[0]) : -1; if (i >= 0) page[i].text = SAYS[id][0]; else page.push({ t: at('22:04'), text: SAYS[id][0] }); return page[i >= 0 ? i : page.length - 1]; };
  const used = pick.flatMap(id => g.linesFor(id)), first = real.find(n => n.ink && !used.includes(n)) || real[0], show = mark => io.paper?.({ kind: 'note', title: 'Notebook', lines: page.map(n => ({ time: clock(n.t), text: n.text, on: n === mark })), button: 'Give it back' });
  io.music('none'); await g.say('joan', 'Sit down a minute. I\u2019ll read it back to you, and you tell me if I\u2019ve got it right, and then you can go home. Where\u2019s your notebook?'); io.caption('she holds her hand out for it', 'soft'); await io.wait(1200);
  await g.say('joan', `\u201c${first.text.replace(/[.\s]+$/, '')}.\u201d Is that right?`);
  await g.decide({ id: 'word1', pure: true, prompt: 'Joan\u2019s reading your notebook out loud.', options: [{ id: 'yes', s: 'That\u2019s right.' }, { id: 'when', s: `That\u2019s right. I wrote that at ${clock(first.t)}.` }] });
  let no = 0;
  for (const [k, id] of pick.entries()) {
    const [says, bit, mine] = SAYS[id], n = swap(id); await g.say('joan', k ? `The next bit says, \u201c${says}.\u201d` : `Good. Then it says, \u201c${says}.\u201d`);
    const r = await g.decide({ id: 'word' + (k + 2), pure: true, prompt: 'That isn\u2019t how you remember it.', options: [{ id: 'yes', s: 'Yes. That\u2019s right.' }, { id: 'no', s: `No. I wrote ${mine}.` }] });
    if (r === 'yes') { await g.say('joan', k ? 'Lovely. I wish they were all like this.' : 'Lovely. I do like a tidy notebook.'); continue; }
    no++; await g.say('joan', no > 1 ? 'That\u2019s twice you\u2019ve said that. Have another look.' : 'Well, it\u2019s what it says here. That\u2019s your writing, isn\u2019t it?'); await show(n);
    const u = mates(g)[k % Math.max(1, mates(g).length)]; if (u) await g.say(u.id, BACKS[u.id](bit)); else io.caption('it\u2019s your writing. it\u2019s even your pen', 'dark');
  }
  // And then it catches up with itself.
  await g.pass(s.t + 2); const now = clock(s.t), line = no ? 'She reads it back to me, and I tell her it isn\u2019t what I wrote' : 'She reads it back to me, and I tell her it\u2019s right', a = { t: s.t, text: line }, b = { t: s.t + 1, text: 'Joan stops reading' }, c = { t: s.t + 3, text: 'Goes home' }; page.push(a, b);
  await g.say('joan', `\u201c${now}. ${line}.\u201d`, { mood: 'unsure' }); await g.say('joan', `You\u2019ve put the time next to it and everything. It\u2019s only just gone ${now}.`, { mood: 'unsure' });
  await g.say('joan', `\u201c${clock(b.t)}. Joan stops reading.\u201d`, { mood: 'scared' }); io.caption('she stops reading', 'dark'); await io.wait(2600); await g.pass(b.t);
  for (let asked = false; ;) {
    const r = await g.decide({ id: 'wordlast', pure: true, prompt: 'There\u2019s one more line at the bottom of the page. She\u2019s got her thumb over it.', options: [{ id: 'read', s: 'Read it to me.' }, { id: 'dont', s: 'Don\u2019t read it to me.' }, ...(!asked && mates(g).length ? [{ id: 'ask', s: 'What do the rest of you remember?' }] : [])] });
    if (r === 'ask') { asked = true; await one(g, mates(g)[0].id, { graham: 'Quiet night. It\u2019s all in your notebook.', priya: 'I remember what\u2019s in the notebook. Is there anything that isn\u2019t in the notebook?', callum: 'I remember everything that\u2019s in the notebook. I can\u2019t think of anything that isn\u2019t.' }); continue; }
    page.push(c); await g.say('joan', r === 'read' ? `\u201c${clock(c.t)}. Goes home.\u201d It doesn\u2019t say who.` : 'All right, I won\u2019t. It does say you\u2019d say that.', { mood: 'unsure' }); break;
  }
  await g.pass(c.t - 1); await g.say('joan', 'There\u2019s a space at the bottom for your name. Sign it, and the day\u2019s mine.');
  const r = await g.decide({ id: 'wordsign', pure: true, prompt: 'It\u2019s a good log. It\u2019s neat, and it\u2019s clear, and everybody in it did their best.', options: [{ id: 'sign', s: 'Sign it.' }, { id: 'no', s: 'I\u2019m not signing that. That isn\u2019t my night.' }] });
  if (r === 'sign') { io.fx('sign'); await io.wait(700); await g.say('joan', 'There. Then that\u2019s what happened. Go home, love.'); if (!s.altered.includes(6)) s.altered.push(6); io.sync(g); }
  else { await g.say('joan', 'You\u2019ve signed it already. Look.', { mood: 'unsure' }); await io.paper?.({ kind: 'note', title: 'Notebook', lines: page.map(n => ({ time: clock(n.t), text: n.text })), foot: s.name, button: 'Put it down' }); }
  await g.pass(c.t); await g.walkTo('you', 'landing'); await g.say('you', 'Twelve. Thirteen. Fourteen.', { quiet: true }); if (r === 'sign') io.caption('fifteen', 'dark'); else io.caption('the ink on your fingers is still wet', 'dark'); await io.wait(1900);
  s.units.you.active = false; io.goDown?.('you'); io.sync(g); await io.wait(1500); return { book: page.map(n => ({ ...n, ink: true })), time: clock(c.t) };
}

// ---------- NIGHT THREE: NOBODY RANG ----------
// You sent people out to jobs that weren't there. What if none of them were?
export async function nobodyRang(g) {
  const s = g.s, io = g.io, f = s.flags, ring = l => ['phone', 'radio'].includes(l?.style) && l.who !== 'you', n = Math.max(12, Math.min(99, s.said.filter((l, i, a) => ring(l) && !a.slice(Math.max(0, i - 2), i).some(x => ring(x) && x.who === l.who)).length)), N = words(n); // calls, not lines
  io.music('none'); s.board = []; s.todo = []; f.fifth = false; io.sync(g); await io.map('room', g); g.place('you', 'duty'); io.caption('it\u2019s very quiet. the first train ought to be going about now', 'dark'); await io.wait(1900);
  await g.say('you', 'Saltry panel, this is Control. Has the first train gone yet?', P); io.caption('there\u2019s nobody on the line. there isn\u2019t even a tone', 'dark'); await io.wait(2300);
  await one(g, 'priya', { priya: 'Are you ringing Wendy again? You\u2019ve been ringing her all night.', graham: 'Who are you ringing this time? You\u2019ve been on that phone since ten o\u2019clock.', callum: 'Sorry, but who are you ringing? You\u2019ve been on the phone all night.' });
  await one(g, 'callum', { callum: 'I\u2019ve printed the phone log out, for the morning. It\u2019s only one page. There\u2019s nothing on it.', graham: 'I\u2019ve printed the phone log out. It\u2019s one page. There\u2019s nothing on it.', priya: 'Have you seen the phone log? It\u2019s only one page, and there\u2019s nothing on it.' }, { mood: 'unsure' });
  await io.paper?.({ kind: 'slip', title: 'Phone log', sub: `Control room, 22:00 to ${clock(s.t)}`, rows: [['Calls in', '0'], ['Calls out', '0'], ['Missed', '0'], ['Minutes on the line', String(Math.round(s.t))]], button: 'Put it down' });
  const tried = new Set(), opt = [
    { id: 'wendy', s: 'Then ring Saltry panel yourselves. Ask Wendy.', says: ['graham', { graham: 'Ring her on that? It isn\u2019t plugged in. Look, the wire goes behind the desk, and it stops.', priya: 'Ring her on what? On this? It isn\u2019t plugged in. Look at the wire.', callum: 'I did try. That phone isn\u2019t plugged in. I don\u2019t think that it\u2019s ever been plugged in.' }] },
    { id: 'board', s: 'Look at the board. Look at everything we cleared tonight.', says: ['priya', { priya: 'Which board? Do you mean that? That\u2019s the telly. It\u2019s had the weather on all night.', graham: 'What board? That\u2019s the telly. It\u2019s had the weather on since ten o\u2019clock.', callum: 'Sorry, which board? That\u2019s just the telly. It\u2019s had the weather on all night.' }] },
    { id: 'ellen', if: () => f.ellen === 'safe', s: 'I talked Ellen Sharrock out of a tunnel. There were sixty-three people with her.', says: ['callum', { callum: 'Ellen\u2019s on holiday. She sent us a postcard. It\u2019s on the fridge.', priya: 'Isn\u2019t Ellen on holiday? She sent us a postcard. It\u2019s on the fridge.', graham: 'Ellen Sharrock\u2019s on holiday. She sent us a postcard. It\u2019s on the fridge.' }] },
    { id: 'book', if: () => s.book.some(x => x.ink && !x.struck), s: 'It\u2019s all in my notebook. Read it.', says: ['callum', { callum: 'I have read it. It\u2019s only what they said. There\u2019s nothing in it that you said back.', priya: 'I\u2019ve read it. It\u2019s what they said to you. Where\u2019s what you said to them?', graham: 'I\u2019ve read it. It\u2019s only what they said. You never wrote down a thing you said back.' }] },
    { id: 'jobs', s: 'Then who\u2019s been doing all those jobs?', says: ['graham', { graham: 'We have. We\u2019ve done them off the sheet, same as every night. You were on the phone, so we left you to it.', priya: 'Well, we have. You were on the phone. Should we have asked you to get off the phone?', callum: 'We\u2019ve been doing them. They\u2019re on the sheet. You were on the phone, so we didn\u2019t like to ask.' }] }];
  for (let i = 0; i < 3; i++) {
    const r = await g.decide({ id: 'rang' + (i ? i + 1 : ''), pure: true, prompt: ['They\u2019re all looking at you.', 'They\u2019re all being very kind about it. That\u2019s the worst part.', 'Somebody\u2019s put a hand on your arm. Nobody\u2019s in a hurry.'][i] || 'They\u2019re still waiting. They\u2019d wait all morning.', options: [...opt.filter(o => !tried.has(o.id) && (!o.if || o.if())).map(({ id, s }) => ({ id, s })), { id: 'give', s: 'Maybe you\u2019re right.' }] });
    if (r === 'give') { f.gaveIn = true; break; } tried.add(r); await g.pass(s.t + 2); const [who, l] = opt.find(o => o.id === r).says; await one(g, who, l);
  }
  await one(g, 'priya', { priya: 'Should we have said something? We didn\u2019t like to. You were being so kind to them all.', callum: 'We didn\u2019t like to say anything. You were being so kind to them all.', graham: 'We ought to have said something, but we didn\u2019t like to. You were being very kind to them.' }, { mood: 'unsure' }); await io.wait(900);
  // Nobody else looks up.
  io.fx('ring', 'desk'); await io.wait(500); io.caption('your desk phone\u2019s ringing. nobody\u2019s looking at it', 'dark'); await io.wait(1500);
  const r = await g.decide({ id: 'rangring', pure: true, prompt: 'It\u2019s still ringing. They\u2019re still looking at you.', options: [{ id: 'up', s: 'Answer it.' }, { id: 'leave', s: 'Leave it.' }] });
  if (r === 'up') {
    await g.say('wendy', `Saltry panel. At last. I have rung you ${N} times tonight, Control, and nobody has picked up. I have been running this railway by myself.`, P);
    await one(g, 'graham', { graham: 'Well? Is there anybody on it?', priya: 'Is there somebody there? What are they saying?', callum: 'Is there somebody on it? What do they want?' });
    const w = await g.decide({ id: 'rangwho', pure: true, prompt: 'They\u2019re waiting for you to say something. So is she.', options: [{ id: 'wendy', s: 'It\u2019s Wendy. She says she\u2019s been ringing us all night.' }, { id: 'none', s: 'No. There\u2019s nobody there.' }] });
    if (w === 'wendy') await one(g, 'priya', { priya: 'Who\u2019s Wendy? I don\u2019t think we know a Wendy.', graham: 'Who\u2019s Wendy?', callum: 'Sorry. Who\u2019s Wendy?' }, { mood: 'unsure' }); else await g.say('wendy', 'I heard that, Control.', P);
  } else { io.fx('ring', 'desk'); await io.wait(1900); await one(g, 'callum', { callum: 'Is somebody going to get that?', priya: 'Is nobody going to answer that?', graham: 'Somebody answer that phone.' }); io.caption('it stops just as you reach for it', 'dark'); await io.wait(1700); }
  s.visitors = []; io.fx('doorsteps'); await g.comeIn('joan'); await g.pass(Math.max(s.t, at('06:00'))); s.dawn = 1; io.sync(g); await io.wait(500);
  await g.say('joan', 'Morning, all. I rang you at four o\u2019clock, to see if anybody wanted a bacon roll, and it was engaged. It\u2019s been engaged all night.'); await io.wait(900);
  return { text: `The phone log says nobody rang. You remember ${N} calls.` };
}

// ---------- NIGHT FOUR: DAYS OFF ----------
// You got the nights muddled, and you still said no to a fifth. So you get your four days. Probably.
export async function daysOff(g) {
  const s = g.s, io = g.io, off = s.early?.off, T = mates(g)[0]?.id || 'you'; if (!io.day) return { time: '08:40' };
  await io.day({ on: true, time: 'Day one', light: 0.7, text: 'You sleep for eleven hours. Nobody knocks, and nobody rings.' });
  await io.day({ text: 'You put the kettle on. It takes eight minutes. You\u2019d have said it usually takes three.' });
  const a = await io.day({ light: 1, text: 'It\u2019s a nice afternoon, and there\u2019s nothing you have to do. You\u2019d forgotten what that was like.', options: [{ id: 'walk', text: 'Go out for a walk.' }, { id: 'sit', text: 'Sit in the garden.' }] });
  await io.day({ text: a === 'walk' ? 'You walk as far as the station, and you watch a train go out. It\u2019s on time. It\u2019s nothing to do with you.' : 'You sit out until it gets cold. Somebody\u2019s got a radio on, a few gardens down. You can\u2019t make out the words, but you keep trying.' });
  await io.day({ time: 'Day two', light: 0.85, text: { sea: 'You go to the seaside, like you said you would. You count the stations on the way home. There are six.', shed: 'You start on the shed, like you said you would. You mark it out on the grass with string. Then you stand back, and you\u2019ve marked out four desks.', nothing: 'You do nothing, very slowly, like you said you would. At ten to five, you look up, because it\u2019s gone quiet.' }[off] || 'You tidy the house. It\u2019s tidy already. You do it again, and you write down what time you finished.' });
  await io.day({ text: 'In the supermarket, somebody asks over the speakers for whoever\u2019s on the stairs to please go home. Nobody else looks up. There aren\u2019t any stairs in the supermarket.' });
  const b = await io.day({ light: 0.1, text: 'You go up to bed, and you count the stairs, because you always do now. Thirteen. There have always been thirteen in your house.', options: [{ id: 'again', text: 'Go down and count them again.' }, { id: 'bed', text: 'Go to sleep.' }] });
  await io.day({ text: b === 'again' ? 'Thirteen. You\u2019re more pleased about that than you ought to be.' : 'You sleep straight through. In the morning, you\u2019ve got one hand on the bedside table, as if there was a phone on it.' });
  await io.day({ time: 'Day three', light: 0.5, look: 'three', text: 'There\u2019s a coat on the end hook in your hall, and it\u2019s soaking wet. You haven\u2019t been out today.', });
  const c = await io.day({ text: 'It isn\u2019t yours, and it isn\u2019t anybody\u2019s that you know. It\u2019s dripping on the mat.', options: [{ id: 'pockets', text: 'Look in the pockets.' }, { id: 'leave', text: 'Leave it where it is.' }] });
  await io.day({ text: c === 'pockets' ? 'There\u2019s nothing in them but a pen. The pen\u2019s warm.' : 'You leave it where it is. Later on, you hang your own coat up next to it, so that it isn\u2019t on its own.' });
  await io.day({ text: 'You write a list for the shops. When you read it back, it says twelve roads, eleven units, and one fault, on the doors. At the bottom it says bread. You\u2019ve ticked off the bread.' });
  const d = await io.day({ light: 0.25, text: 'Your phone\u2019s ringing.', options: [{ id: 'up', text: 'Answer it.' }, { id: 'ring', text: 'Let it ring.' }] });
  await io.day({ text: d === 'up' ? 'You say, \u201cControl.\u201d There\u2019s a long gap. Then somebody who loves you says, \u201cIt\u2019s only me.\u201d' : 'It rings twice, and it stops. Then it rings twice again.' });
  const e = await io.day({ time: 'Day four', light: 0.15, look: 'four', text: 'You go up to bed, and you count the stairs. Fourteen.', options: [{ id: 'again', text: 'Go down and count them again.' }, { id: 'bed', text: 'Go to bed.' }] });
  await io.day({ text: e === 'again' ? 'Fourteen. You stand at the bottom in the dark for a long time. Then you go up again, because that\u2019s where the light is.' : 'There\u2019s a light on in the bedroom, and it\u2019s green. You don\u2019t remember ever buying a green light.' });
  await io.day({ light: 0, text: 'You lie there with your eyes shut. There are people in the room, and they\u2019re trying not to make a noise.' });
  await io.day({ text: { graham: 'Somebody says, \u201cLeave them be. It\u2019s been a long night.\u201d It sounds like Graham.', priya: 'Somebody says, \u201cShould we wake them? I wouldn\u2019t want to be woken.\u201d It sounds like Priya.', callum: 'Somebody says, \u201cSorry, do I wake them up, or is it kinder if I don\u2019t?\u201d It sounds like Callum.', you: 'A long way off, on a phone that somebody\u2019s left off the hook, a voice says, \u201cControl? Are you still there, Control?\u201d' }[T] });
  const r = await io.day({ text: 'You could open your eyes.', options: [{ id: 'open', text: 'Open your eyes.' }, { id: 'shut', text: 'Keep them shut.' }] });
  if (r !== 'open') {
    await io.day({ text: 'You keep them shut. After a while it goes quiet, and then it gets light.' });
    await io.day({ time: '08:40', light: 0.9, look: '', text: 'You go downstairs. There are thirteen stairs. Your coat\u2019s on the end hook, on its own, and it\u2019s dry.' });
    await io.day({ text: 'In the kitchen, there\u2019s a mug on the side. It\u2019s still warm, and it isn\u2019t one of yours.' }); await io.day({ off: true }); return { time: '08:40' };
  }
  // Where were you?
  s.dawn = 0; s.power = 'main'; s.emOut = {}; s.visitors = []; s.t = at('03:15'); for (const u of Object.values(s.units)) u.active = u.id === 'you' || u.id === T || mates4(s, u.id); for (const [id, spot] of [['you', 'duty'], ['graham', 'fleet'], ['priya', 'crew'], ['callum', 'info']]) if (s.units[id].active) g.place(id, spot, [0, -1]);
  io.sync(g); await io.map('room', g); await io.day({ off: true }); await io.wait(1500);
  if (T === 'you') await g.say('you', 'I only shut my eyes for a minute. Where\u2019s this bread come from?');
  else await g.say(T, { graham: 'You dropped off. You were only gone a minute. Where\u2019s that bread come from?', priya: 'Are you awake? You were only gone for a minute. Where did that bread come from?', callum: 'You dropped off. It was only for a minute. Sorry, did you go out for bread?' }[T]);
  io.caption('there\u2019s a loaf of bread on your desk, in a paper bag. it\u2019s still warm', 'dark'); await io.wait(2600); return { time: '03:15' };
}
const mates4 = (s, id) => !(s.flags.lost || []).includes(id) && s.flags.leftId !== id;
