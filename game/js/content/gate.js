// THE GATE. Night Two's own rules: who's at the button, who comes up, who goes with them, and the signing-in book.
// Fairness: a real visitor is wet, has a shadow, blinks, and says new things.
// Anything else is dry, has no shadow, never blinks, and only says what somebody has already said tonight.
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
export const G = { style: 'gate' };
const key = l => ({ steady: 's', unsure: 'u', shaken: 'k' })[l];
export const say = async (g, who, lines, o = {}) => { for (const l of [].concat(lines)) typeof l === 'string' ? await g.say(who, l, o) : await g.say(l.who || who, l.text, { ...(l.who ? {} : o), facts: l.facts, mood: l.mood, ...l.o }); };

// ---------- the book on the desk ----------
export const book = g => (g.s.visit ||= []);
export function signIn(g, id, name, o = {}) { const e = { id, name, t: g.s.t, out: null, n: book(g).length + 1, ...o }; book(g).push(e); g.io.fx('sign'); g.io.sync(g); return e; }
export function signOut(g, id) { const e = book(g).find(x => x.id === id && x.out == null && !x.blank); if (e) { e.out = g.s.t; e.gone = true; } g.io.fx('sign'); g.io.sync(g); return e; }
// People. Not things that look like people.
export const heads = g => 1 + g.team().filter(u => !u.outside).length + book(g).filter(e => e.guest && !e.false && !e.gone).reduce((n, e) => n + (e.many || 1), 0);
export const falseIn = g => book(g).filter(e => e.false && !e.gone && !e.blank);

// ---------- the button ----------
// v: { id, key, name, hello:[], look, asks:[{id,s,u,k,reply:[]}], check:{by,lines,then}, down:{s,u}, up, away, prompt, false }
export async function gate(g, v) {
  const s = g.s, io = g.io, o = { ...G, wrong: !!v.false, quiet: !!v.false }; s.atGate = { id: v.id, false: !!v.false, noShadow: !!v.noShadow, group: v.many }; io.sync(g); io.fx('buzz', v.rings || 1); await io.gate?.(v, g); io.hint?.('gate'); await io.wait(700);
  await say(g, v.id, v.hello, o); let asked = 0, looked = !v.look, checked = !v.check; v.asked = [];
  const spend = async m => { if (g.phaseOn) g.you.ready = Math.max(g.you.ready, s.t) + m; await g.pass(s.t + m); };
  for (let i = 0; i < 9; i++) {
    const asks = asked < 2 ? v.asks.filter(a => !v.asked.includes(a.id) && (!a.if || a.if(g, v))) : [], by = v.look && (g.unit(v.look.by)?.active && !g.unit(v.look.by).outside ? v.look.by : null), opts = [];
    for (const a of asks.slice(0, 2)) opts.push({ id: 'ask_' + a.id, s: a.s, u: a.u, k: a.k, run: async g => { asked++; v.asked.push(a.id); await spend(1); await say(g, v.id, a.reply, o); } });
    if (!looked && by) opts.push({ id: 'look', s: `${PEOPLE[by].first}, what\u2019s on the camera?`, u: `What can you see, ${PEOPLE[by].first}?`, run: async g => { looked = true; await spend(1); await say(g, by, v.look.lines); } });
    if (!checked) opts.push({ id: 'check', s: 'Wait there. I\u2019m going to check.', u: 'Can you wait there a minute? I\u2019ll check.', k: 'Wait. Just wait. I need to ask somebody.', run: async g => { checked = true; v.checked = true; await spend(3); await v.check(g, v); } });
    if (v.down) opts.push({ id: 'down', ...v.down });
    opts.push({ id: 'up', ...(v.up || { s: 'Come up.', u: 'You can come up.', k: 'Come up. It\u2019s fine. Come up.' }) }, { id: 'away', ...(v.away || { s: 'Not tonight. Sorry.', u: 'I\u2019m sorry. I can\u2019t.', k: 'No. Go away. Please.' }) });
    const r = await g.decide({ id: v.key || v.id, kind: v.kind || 'small', prompt: v.prompt || 'They\u2019re waiting at the gate.', options: opts });
    if (['up', 'down', 'away'].includes(r)) { v.did = r; (s.gate ||= {})[v.key || v.id] = { asks: [...v.asked], did: r, false: !!v.false, checked: !!v.checked, asked: v.asked.length }; if (r === 'away' && !v.false) s.flags.refused = (s.flags.refused || 0) + 1; if (r === 'up') io.fx('gateopen'); s.atGate = null; await io.gateEnd?.(r, g); io.sync(g); return r; }
  }
  s.atGate = null; await io.gateEnd?.('away', g); return v.did = 'away';
}

// ---------- coming up the stairs ----------
const beside = (g, spot, u) => { const gr = g.grid(), taken = new Set([...Object.values(g.s.units).filter(x => x.active && x !== u).map(x => x.pos.join()), ...g.s.visitors.map(v => v.pos.join())]); return [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].map(d => [spot[0] + d[0], spot[1] + d[1]]).find(p => gr.get(p.join())?.walk && !taken.has(p.join())) || spot; };
export async function guestTo(g, id, to) {
  const v = g.s.visitors.find(v => v.id === id); if (!v) return; const p = M.path(g.grid(), v.pos, to); if (!p || p.length < 2) return;
  await g.io.guest?.(id, p, g); const a = p[p.length - 2]; v.pos = [...to]; v.face = [to[0] - a[0], to[1] - a[1]]; g.io.sync(g);
}
// Somebody has to go with them. Whoever does is away from their desk until it's done.
export async function comeUp(g, v, o) {
  const s = g.s, io = g.io, first = v.first || PEOPLE[v.id].first, free = g.team().filter(u => !g.frozen(u) && !u.fading && !u.outside);
  const e = signIn(g, v.id, v.name, { guest: true, false: !!v.false, many: v.many, why: v.why });
  io.fx('doorsteps', v.false ? 'dry' : 'up'); s.visitors.push({ id: v.id, pos: [...M.SPOTS.landing], face: [1, 0], noShadow: !!v.false, false: !!v.false, guest: true }); io.sync(g); await io.climb?.(v.id);
  const who = o.stay ? 'stay' : await g.decide({ id: 'with_' + (v.key || v.id), prompt: `Who goes with ${first}?`, options: [...free.map(u => ({ id: u.id, s: ASK[u.id][0], u: ASK[u.id][1] })), { id: 'you', s: 'I\u2019ll go with them.' }, { id: 'alone', s: 'It\u2019s only down the corridor. They\u2019ll find it.' }] });
  e.with = who; e.room = M.roomAt(g.grid(), ...o.spot); await guestTo(g, v.id, o.spot); const u = TEAM.includes(who) || who === 'you' ? g.unit(who) : null;
  if (u) { const p = M.path(g.grid(), u.pos, beside(g, o.spot, u), g.blocker(u)); if (p && p.length > 1) await g.walk(u, p); u.ready = s.t + o.mins; u.busy = s.t + o.mins; }
  e.alone = who === 'alone'; if (e.alone) { s.flags.alone = (s.flags.alone || 0) + 1; g.trustAll(-2); }
  return e;
}
const ASK = { graham: ['Graham, you\u2019re with them.', 'Graham, would you mind?'], priya: ['Priya, go with them.', 'Priya, could you?'], callum: ['Callum, stay with them.', 'Callum, is that all right?'] };
// Still up here? You can show a real visitor out before they've finished, and then whatever they'd come for doesn't happen.
export const upHere = (g, id) => g.s.visitors.some(v => v.id === id && !v.false);
export async function goOut(g, id, unseen) {
  const s = g.s, e = book(g).find(x => x.id === id && !x.gone); await guestTo(g, id, M.SPOTS.landing); s.visitors = s.visitors.filter(v => v.id !== id); if (e) e.gone = true; g.io.fx('doorsteps', 'down'); g.io.goDown?.(id); { const u = TEAM.includes(e?.with) && g.unit(e.with); if (u && u.active && !u.outside && !u.lured && !u.fading && !g.frozen(u) && e.room !== 'control' && g.roomOf(u) === e.room) g.place(u.id, PEOPLE[u.id].spot, [0, -1]); } /* and whoever was with them goes back to their desk */ g.io.sync(g);
  if (e && !unseen) signOut2(g, e); else if (e) e.unseen = true;
}
function signOut2(g, e) { e.out = g.s.t; g.io.fx('sign'); g.io.sync(g); }
// Send somebody down instead. They're out of the room for a few minutes, and nothing goes in the book.
export async function sendDown(g, id, mins = 8) { const u = g.unit(id); if (!u?.active) return false; const p = M.path(g.grid(), u.pos, M.SPOTS.landing, g.blocker(u)); if (p && p.length > 1) await g.walk(u, p); u.ready = g.s.t + mins; u.busy = g.s.t + mins; return true; }
export async function whoDown(g, q = 'Who goes down?') { const l = g.team().filter(u => !g.frozen(u) && !u.outside && !u.fading); if (!l.length) return null; return g.decide({ id: 'down_' + g.s.t, prompt: q, options: l.map(u => ({ id: u.id, s: DOWN[u.id][0], u: DOWN[u.id][1] })) }); }
const DOWN = { graham: ['Graham, would you go down?', 'Graham, could you go down?'], priya: ['Priya, would you go down?', 'Priya, could you pop down?'], callum: ['Callum, would you run down?', 'Callum, do you mind running down?'] };

// ---------- how many people are in the building ----------
export async function count(g, id, prompt = 'How many people are in the building?') {
  const n = heads(g), lo = Math.max(1, n - 1 - Math.floor(g.rnd() * 2)); g.s.flags.countTrue = n;
  const list = [0, 1, 2, 3].map(i => lo + i), W = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two'];
  const r = await g.decide({ id, kind: 'big', pure: true, prompt, options: list.map(k => ({ id: String(k), s: `${W[k]}.`, u: `${W[k]}, I think.`, k: `${W[k]}? ${W[k]}.` })) });
  const ok = +r === n; g.s.flags[id] = ok; if (ok) { g.conf(6); g.trustAll(2); } else { g.because(`You told Mr Catt that there were ${W[+r].toLowerCase()} people in the building`, null, `There were ${W[n].toLowerCase()}.`); g.setback(5, id); } return { ok, n, said: +r };
}

// ---------- the ones that shouldn't be in here ----------
// They never cross a room while you're looking. Each time nobody's with them, they're somewhere else, and something's been touched.
const ROUTE = { stairs: 'corridor', corridor: 'kitchen', kitchen: 'equip', equip: 'control', control: 'control' }, STAND = { stairs: [3, 7], corridor: [10, 7], kitchen: [12, 10], equip: [8, 10], control: [23, 9] };
export async function roam(g) {
  const s = g.s, io = g.io;
  for (const v of s.visitors.filter(v => v.false)) {
    if (v.double) { const n = v.n = (v.n || 0) + 1, nm = PEOPLE[v.id].first; g.fearAll(3); s.relief.next = Math.max(s.t + 1, s.relief.next - 2); if (g.decay()) io.fx('strike'); io.caption([`${nm} hasn\u2019t typed anything`, `${nm}\u2019s screen is off. ${nm}\u2019s still looking at it`, `${nm} has turned the chair round to face you`, `you can\u2019t remember when ${nm} last blinked`][Math.min(n - 1, 3)], 'dark'); if (n === 2) io.hint?.('showout'); continue; }
    const room = g.roomOf(v), to = ROUTE[room] || 'corridor'; if (g.inRoom(room).length && g.lit(room) && room !== 'control') continue; // somebody's watching: it waits
    v.pos = beside(g, STAND[to], null); v.face = [0, 1]; s.flags.moved = (s.flags.moved || 0) + 1; io.sync(g);
    if (to === 'control') { const n = v.n = (v.n || 0) + 1; g.fearAll(n > 2 ? 3 : 7); g.conf(-3); io.caption(['somebody is standing by the cabinet. You didn\u2019t see them come in', 'she\u2019s nearer the desks than she was', 'she\u2019s reading over somebody\u2019s shoulder', 'she smiles when you look. she\u2019d already started'][(n - 1) % 4], 'dark'); if (n === 1) io.hint?.('showout'); if (g.decay()) io.fx('strike'); s.relief.next = Math.max(s.t + 1, s.relief.next - 3); }
    else { if (s.power === 'half' && !s.lights[to]) { s.emOut[to] = true; io.caption(`the light in ${ROOMS[to]} goes off`, 'dark'); } else io.caption(`a visitor, stood in ${ROOMS[to]}. Not doing anything`, 'dark'); g.decay(); }
  }
}
const ROOMS = { stairs: 'the stairwell', corridor: 'the corridor', control: 'the control room', equip: 'the equipment room', kitchen: 'the kitchen' };
export async function showOut(g, u) {
  const s = g.s, v = s.visitors.filter(v => v.guest).sort((a, b) => M.dist(a.pos, u.pos) - M.dist(b.pos, u.pos))[0]; if (!v) return false; const nm = PEOPLE[v.id].first;
  if (v.false) {
    await g.say(u.id, { you: { s: 'It\u2019s been raining all night, and you\u2019re dry. Out.', u: 'You\u2019re not wet. Why aren\u2019t you wet? You need to go.', k: 'Please go. Please, will you go?' }, graham: 'Out you go. It\u2019s that way. Mind the step.', priya: 'You\u2019re not on my sheet, so I know where you\u2019re going. You\u2019re going down there.', callum: 'I\u2019m going to have to ask you to leave. I\u2019m sorry. I\u2019m not actually sorry.' }[u.id]);
    const ok = u.id === 'you' ? g.level !== 'shaken' || g.rnd() < 0.5 : u.trust >= 40 || g.rnd() < 0.5; if (!ok) { await g.say(v.id, said(g), { wrong: true, quiet: true }); g.fear(u, 14); g.conf(-3); return true; }
    const e = book(g).find(x => x.id === v.id && x.false && !x.gone); if (e) { e.gone = true; e.out = s.t; } s.visitors = s.visitors.filter(x => x !== v); g.io.fx('unguest'); g.io.sync(g); g.conf(6); g.trustAll(3); s.flags.shown = (s.flags.shown || 0) + 1; return true;
  }
  await g.say(u.id, { you: `Sorry, ${nm}. I need you to go now.`, graham: 'Time to go.', priya: `Have you got everything? Then let\u2019s get you out, ${nm}.`, callum: `Sorry, ${nm}. They want the room back.` }[u.id]); if (v.id === 'robin') s.flags.robin = 'gone'; await goOut(g, v.id); return true;
}
// Something somebody has already said tonight. It hasn't got anything else.
export const said = (g, f = () => true) => { const l = g.s.said.filter(x => !['you', 'relief', 'z19', null, undefined].includes(x.who) && x.text.length > 8 && x.text.length < 74 && f(x)); return l.length ? g.pick(l).text : 'It\u2019s only me.'; };
