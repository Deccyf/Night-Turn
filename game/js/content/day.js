// THE DAY IN BETWEEN. Two minutes at home, trying to sleep. What you do here is how tired you start.
// Nothing in here is ever a number on the screen: a tired night swaps words round, loses a minute, and tells you it's been asked already.
export async function dayTwo(g) {
  const s = g.s, io = g.io, b = s.before || {}; let tired = 1; if (!io.day) { s.tired = 1; return; }
  await io.day({ on: true, time: '08:40', light: 0.35, text: 'You draw the curtains. They don\u2019t quite meet.' }); await io.day({ text: { nextturn: 'There\u2019s a coat on the hook that you don\u2019t remember buying. It fits.', nobody: 'You don\u2019t remember the drive home. You\u2019re home, so you must have done it.', senthome: 'You\u2019ve been here since five. You\u2019ve been lying here waiting for somebody to say it was a mistake.', memory: 'You go through it all again with your eyes shut, in order, so that you don\u2019t lose any.' }[b.end] || 'It\u2019s the first of four. You\u2019ve always been bad at the first one.' });
  const a = await io.day({ time: '11:17', light: 0.8, text: 'Somebody\u2019s knocking. It isn\u2019t loud. It\u2019s just not stopping.', options: [{ id: 'lie', text: 'Lie still until they go.' }, { id: 'go', text: 'Go down and see.' }] });
  if (a === 'go') { tired++; await io.day({ text: 'It\u2019s next door, with a parcel. They say, \u201cSorry, were you asleep?\u201d They say it every time.' }); await io.day({ text: 'The parcel\u2019s for the last people. You put it with the others.' }); s.flags.parcel = true; }
  else { await io.day({ text: 'It stops. Then you listen, for an hour, to make sure it\u2019s stopped.' }); }
  const c = await io.day({ time: '14:03', light: 1, text: 'Your phone\u2019s ringing. It\u2019s a number you nearly know.', options: [{ id: 'off', text: 'Turn it off.' }, { id: 'ans', text: 'Answer it.' }] });
  if (c === 'ans') { tired++; await io.day({ text: 'It\u2019s work. It\u2019s Maureen. She says, \u201cOh, good, you\u2019re there. I only wanted to check which one of you I\u2019d got.\u201d' }); await io.day({ text: 'When you ask what she means, she says she never rang.' }); s.flags.maureenRang = true; }
  else { await io.day({ text: 'You turn it off, and you sleep. You dream about stairs. You don\u2019t get to the top of them.' }); tired--; }
  await io.day({ time: '20:55', light: 0, text: 'It\u2019s dark again. It feels like the same dark.' }); await io.day({ off: true }); s.tired = Math.max(0, Math.min(3, tired));
}
