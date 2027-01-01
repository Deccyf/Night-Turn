// What goes past in the quiet bits, when the clock runs on. One line under the picture. None of it matters, and none of it's a clue.
const ANY = ['the rain eases off, and then thinks better of it', 'somebody\u2019s chair squeaks every time they breathe', 'the heating comes on, clanks twice, and goes off again', 'nobody says anything for a bit, and nobody minds', 'a pen rolls off a desk. nobody goes after it', 'the clock on the wall ticks a bit louder than it needs to'];
const WHO = {
  graham: ['Graham turns over a page of his paper, and sighs at it', 'Graham winds his watch, and holds it up to his ear', 'Graham hums half a tune, and stops when he notices'],
  priya: ['Priya eats a whole packet of crisps, one crisp at a time', 'Priya clicks her pen, looks at it, and puts it away from her', 'Priya writes something on a sticky note, and sticks it to her own sleeve'],
  callum: ['Callum opens a biscuit as quietly as anybody can', 'Callum tidies his desk. then he tidies it back', 'Callum tests his microphone by breathing at it'],
};
const LATE = { 3: ['the wind tries the windows, one after another', 'something blows across the car park and doesn\u2019t stop'], 4: ['Graham looks round the room as if he\u2019s counting it', 'Priya looks over at Graham\u2019s desk, and looks away again'] };
export const quietLine = g => { const s = g.s, l = [...ANY]; for (const id of Object.keys(WHO)) if (g.here(id) && !s.units[id].fading) l.push(...WHO[id]); for (const t of LATE[s.night] || []) if (!/Graham/.test(t) || g.here('graham') && g.here('priya')) l.push(t); return l; };
