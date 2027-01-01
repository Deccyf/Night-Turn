// THE DAY IN BETWEEN. Two minutes at home, trying to sleep. What you do here is how tired you start.
// Nothing in here is ever a number on the screen: a tired night swaps words round, loses a minute, and tells you it's been asked already.
export async function dayTwo(g) {
  const s = g.s, io = g.io, b = s.before || {}; let tired = 1; if (!io.day) { s.tired = 1; return; }
  await io.day({ on: true, time: '08:40', light: 0.35, text: 'You draw the curtains. They don\u2019t quite meet.' }); await io.day({ text: { nextturn: 'There\u2019s a coat on the hook that you don\u2019t remember buying. It fits.', nobody: 'You don\u2019t remember the drive home. You\u2019re home, so you must have done it.', senthome: 'You\u2019ve been here since five. You\u2019ve been lying here waiting for somebody to say it was a mistake.', word: 'You\u2019ve read your notebook three times since you got in. It\u2019s all very clear. You only wish that you remembered it.', memory: 'You go through it all again with your eyes shut, in order, so that you don\u2019t lose any.' }[b.end] || 'It\u2019s the first of four. You\u2019ve always been bad at the first one.' });
  const a = await io.day({ time: '11:17', light: 0.8, text: 'Somebody\u2019s knocking. It isn\u2019t loud. It\u2019s just not stopping.', options: [{ id: 'lie', text: 'Lie still until they go.' }, { id: 'go', text: 'Go down and see.' }] });
  if (a === 'go') { tired++; await io.day({ text: 'It\u2019s next door, with a parcel. They say, \u201cSorry, were you asleep?\u201d They say it every time.' }); await io.day({ text: 'The parcel\u2019s for the last people. You put it with the others.' }); s.flags.parcel = true; }
  else { await io.day({ text: 'It stops. Then you listen, for an hour, to make sure it\u2019s stopped.' }); }
  const c = await io.day({ time: '14:03', light: 1, text: 'Your phone\u2019s ringing. It\u2019s a number you nearly know.', options: [{ id: 'off', text: 'Turn it off.' }, { id: 'ans', text: 'Answer it.' }] });
  if (c === 'ans') { tired++; await io.day({ text: 'It\u2019s work. It\u2019s Maureen. She says, \u201cOh, good, you\u2019re there. I only wanted to check which one of you I\u2019d got.\u201d' }); await io.day({ text: 'When you ask what she means, she says she never rang.' }); s.flags.maureenRang = true; }
  else { await io.day({ text: 'You turn it off, and you sleep. You dream about stairs. You don\u2019t get to the top of them.' }); tired--; }
  await io.day({ time: '20:55', light: 0, text: 'It\u2019s dark again. It feels like the same dark.' }); await io.day({ off: true }); s.tired = Math.max(0, Math.min(3, tired));
}
// Before Night Three. The curtains still don't meet.
export async function dayThree(g) {
  const s = g.s, io = g.io, b = s.before || {}; let tired = 1; if (!io.day) { s.tired = 1; return; }
  await io.day({ on: true, time: '09:05', light: 0.4, text: 'You\u2019ve pinned the curtains together with a clothes peg. There\u2019s still a line of light, right down the middle.' });
  await io.day({ text: { signedout: 'You count the stairs up to bed. You don\u2019t know why you did that. There are thirteen in your house.', oneover: 'You lay two places at the table, and then you put one back.', line: 'You sleep for an hour without dreaming, and it feels like somebody\u2019s given you a present.', wrongside: 'Your coat\u2019s already on the hook when you go to hang it up.', notexpected: 'You keep thinking about Joan, sitting on a wall in the rain.' }[b.end] || 'Two down, two to go. That\u2019s what you always say at this point.' });
  const a = await io.day({ time: '12:30', light: 1, text: 'Somebody\u2019s having their drive dug up. It stops whenever you stop listening to it.', options: [{ id: 'plug', text: 'Put your earplugs in.' }, { id: 'up', text: 'Give up, and make some toast.' }] });
  if (a === 'up') { tired++; await io.day({ text: 'You put four slices in, and five come up. You stand and look at them for a while.' }); await io.day({ text: 'Then you eat all five. It\u2019s the best thing that\u2019s happened all week.' }); }
  else { await io.day({ text: 'With the earplugs in, you can hear your own heart, and somebody else\u2019s radio.' }); }
  const c = await io.day({ time: '16:10', light: 0.6, text: 'The wind\u2019s getting up. Something in the garden\u2019s banging, over and over.', options: [{ id: 'leave', text: 'Let it bang.' }, { id: 'out', text: 'Go out and see to it.' }] });
  if (c === 'out') { tired++; await io.day({ text: 'It\u2019s the gate. You haven\u2019t got a gate.' }); await io.day({ text: 'You go back in, and you don\u2019t look out of that window again.' }); s.flags.noGate = true; }
  else { await io.day({ text: 'After a while it\u2019s nearly a rhythm. You sleep on it, like sleeping on a train.' }); tired--; }
  await io.day({ time: '20:40', light: 0, text: 'The forecast says to stay indoors unless your journey\u2019s essential. You put your coat on.' }); await io.day({ off: true }); s.tired = Math.max(0, Math.min(3, tired));
}
// Before Night Four. The last sleep before the last one.
export async function dayFour(g) {
  const s = g.s, io = g.io, b = s.before || {}; let tired = 2; if (!io.day) { s.tired = 2; return; }
  await io.day({ on: true, time: '08:55', light: 0.4, text: { pair: 'You feel fine. You feel better than you\u2019ve felt all week. That\u2019s what\u2019s bothering you.', halt: 'On the way home, the bus stops at a place you don\u2019t know. Nobody gets on. Nobody seems surprised.', nobodyrang: 'You unplug the phone in the hall before you go up to bed. Then you pick it up, just to check.', allstop: 'It\u2019s very quiet outside. You stopped the trains. You didn\u2019t think you\u2019d stopped everything else.' }[b.end] || 'Three down. You draw the curtains, and this time they meet.' });
  await io.day({ text: 'You put your three notebooks on the bedside table, one on top of the other. You don\u2019t want to lose them now.' });
  const a = await io.day({ time: '11:46', light: 0.9, text: 'You wake up, and you can\u2019t think which day it is. You lie there and try to work it out.', options: [{ id: 'count', text: 'Count the nights on your fingers.' }, { id: 'look', text: 'Look at the calendar.' }] });
  if (a === 'count') { await io.day({ text: 'One, two, three. Tonight\u2019s four. You hold on to your little finger until you\u2019re asleep.' }); tired--; s.flags.counted = true; }
  else { await io.day({ text: 'Somebody\u2019s crossed out today already. It\u2019s your pen.' }); tired++; }
  const c = await io.day({ time: '14:20', light: 1, text: 'You dream that you\u2019re at work, and it\u2019s quiet, and somebody\u2019s standing at the end of your desk with his coat on.', options: [{ id: 'ask', text: 'Ask him what he\u2019s waiting for.' }, { id: 'wake', text: 'Wake up.' }] });
  if (c === 'ask') { await io.day({ text: 'He says, \u201cShe\u2019ll have rung.\u201d Then he looks at you as if you might know something about it.' }); s.flags.dreamt = true; } else { await io.day({ text: 'You wake up at your own kitchen table, with your coat on.' }); tired++; }
  await io.day({ time: '20:50', light: 0, text: 'The three notebooks aren\u2019t on the bedside table. You\u2019ll look for them tomorrow. You\u2019ve got four days off tomorrow.' }); await io.day({ off: true }); s.tired = Math.max(0, Math.min(3, tired));
}
