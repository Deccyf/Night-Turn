// ODDITIES. A train that isn't booked, and passengers who aren't anything. They turn up, they make no sense, and they go.
// The rule: nothing in here ever matters. No choices, nothing underlined to write down, no trust, no fear, no clock. If it needs an answer, it doesn't belong in this file.
// They can say new things, unlike everything else that isn't real, because nobody is ever asked to tell them apart from anybody.
import { PEOPLE } from './people.js';
const P = { style: 'phone' }, X = { style: 'help', wrong: true, quiet: true, odd: true };
const by = (g, l) => { const u = Object.keys(l).filter(id => g.unit(id)?.active && !g.unit(id).outside && !g.unit(id).fading); return u.length ? u[Math.floor(g.rnd() * u.length)] : null; };
const back = async (g, l) => { const id = by(g, l); if (id) await g.say(id, l[id], { odd: true }); };
const pax = (id, n, where, lines, l) => async g => { g.io.fx('help', where); await g.io.wait(700); for (const t of lines) await g.say('pax' + n, t, { ...X, via: where }); g.io.fx('helpoff'); await g.io.wait(350); await back(g, l); };

export const ODD = {
  // ---------- passengers, on the help points ----------
  under: pax('under', 1, 'help point, Cold Ashing', ['Is this the platform for underneath?'], { callum: 'I told it platform one. I don\u2019t know why. It said thank you.', priya: 'We haven\u2019t got an underneath. I\u2019m quite relieved that we haven\u2019t.' }),
  eleven: pax('eleven', 2, 'help point, Thornholt', ['There are eleven of me, and only the one seat.', 'We\u2019ll take turns.'], { graham: 'Is that a group booking?', callum: 'Should I ask them for eleven tickets? I\u2019m going to leave it.' }),
  ticket: pax('ticket', 3, 'help point, Vennor Road', ['I\u2019ve got a return ticket, and I\u2019ve already come back.', 'So I\u2019d like to go again, please. For the first time.'], { priya: 'Is that ticket valid? How would you even check?', graham: 'Tell him to see the guard.' }),
  mouth: pax('mouth', 4, 'help point, Saltry Junction', ['My face got off a stop early. Could you have it sent on?'], { callum: 'I\u2019ve put it down as lost property. There\u2019s a box for \u201cother\u201d.', graham: 'They\u2019ll have it at Pell Street. They\u2019ve got everything at Pell Street.' }),
  sea: pax('sea', 1, 'help point, Merrowby', ['Does the next one stop at the bottom of the sea?'], { priya: 'It doesn\u2019t stop there. It\u2019d probably be quicker if it did.', callum: 'I said it was a bus tonight. It said, \u201cAll the way down?\u201d' }),
  born: pax('born', 3, 'help point, Pell Street', ['I\u2019ve been on hold since before there was a telephone.', 'I don\u2019t mind. I like the music.'], { graham: 'He\u2019s the only one who does.', callum: 'We haven\u2019t got any music.' }),
  report: pax('report', 2, 'help point, Cold Ashing', ['I\u2019d like to report a passenger. It\u2019s behaving strangely.', 'It\u2019s me. I\u2019ll hold.'], { priya: 'It did leave a name. It left a lot of names.', graham: 'At least it\u2019s honest.' }),
  dog: pax('dog', 4, 'help point, Thornholt', ['Can I bring my dog?', 'He\u2019s very old, and he\u2019s mostly outside.'], { callum: 'I said dogs go free. I could hear it. I don\u2019t think that it was a dog.', priya: 'What kind of dog was it? Never mind. I don\u2019t want to know what kind of dog.' }),
  knees: pax('knees', 1, 'help point, Vennor Road', ['Your train was lovely. I had all of it.'], { graham: 'All of it?', priya: 'What does that mean? No, leave it. I think it was a compliment.' }),
  hat: pax('hat', 3, 'help point, Merrowby', ['Somebody\u2019s sitting in my seat. They\u2019ve been there since the wood was a tree.'], { callum: 'I said we\u2019d look into it. I\u2019m not going to look into it.', graham: 'Should\u2019ve reserved it.' }),
  // ---------- the train ----------
  pass: async g => { g.io.fx('phantom', 'room'); g.io.caption('a train, going past outside. there\u2019s nothing booked', 'dark'); await g.io.wait(6500); await back(g, { graham: 'Nothing due till the morning. I\u2019ve got it in front of me. Nothing due.', priya: 'How long was that train? I never saw the back of it. Did it have a back?', callum: 'They were all stood up, did you see that? There were seats, and they were all stood up, facing this way.' }); },
  forty: async g => { await g.say('wendy', 'Saltry panel. A train has passed me that I did not signal. I counted forty coaches. I counted them again, and there were forty-one. It has gone now, Control. I only mention it.', { ...P, odd: true }); },
  roof: async g => { await g.say('dez', 'Boss, there was a train on the shed roof, with its lights on. It\u2019s gone now, and there\u2019s no mark or anything. I just thought somebody else should have to know.', { ...P, odd: true }); },
  minus: async g => { if (!g.unit('callum')?.active) return; g.io.fx('phantom', 'line'); await g.say('callum', 'There\u2019s a train on my screen for platform minus three. It\u2019s calling at nowhere, nowhere, and nowhere. It\u2019s on time.', { odd: true }); await back(g, { graham: 'First train on time all week.', priya: 'Is that one of mine? Has it got a driver? Don\u2019t answer that.' }); },
  field: async g => { await g.say('tom', 'It\u2019s Tom Vane. I\u2019m at home, and a train\u2019s just gone through my garden. It sounded its horn at the greenhouse. I\u2019m going back to bed.', { ...P, odd: true }); },
  smell: async g => { await g.say('ellen', 'I\u2019ve just had a train overtake me. There\u2019s only the one track here. The driver waved. He had too many hands to do it with, but it was friendly enough.', { ...P, odd: true }); },
};
const LATER = new Set(['pass', 'minus']);
// Asked at the start of every turn of yours. Mostly the answer's no.
export async function oddity(g) {
  const s = g.s, f = s.flags; if (f.early || g.only || s.over || s.relief.on && ['control', 'desk'].includes(s.relief.room) || s.power === 'off' || (s.night || 1) === 1 && s.chapter < 2 || !s.phones) return;
  const o = s.odd ||= { n: 0, next: s.t + 14 + g.rnd() * 26, seen: [] }; if (s.t < o.next || o.n >= 4 || g.team().some(u => u.fading) || s.atGate) return;
  if (s.timers.some(t => !t.tick && t.t - s.t < 1.5)) return; // something real is about to happen
  let past = [], b = s.before; while (b) { past.push(...(b.odd || [])); b = b.before; }
  let l = Object.keys(ODD).filter(k => !o.seen.includes(k)); const fresh = l.filter(k => !past.includes(k)); if (fresh.length) l = fresh; if (!l.length) return;
  const train = o.seen.some(k => ['pass', 'forty', 'roof', 'minus', 'field', 'smell'].includes(k)), t = l.filter(k => !['under', 'eleven', 'ticket', 'mouth', 'sea', 'born', 'report', 'dog', 'knees', 'hat'].includes(k)); if (o.n >= 1 && !train && t.length) l = t; // at least one train a night
  const k = l[Math.floor(g.rnd() * l.length)]; o.n++; o.seen.push(k); o.next = s.t + 34 + g.rnd() * 30; await ODD[k](g);
}
