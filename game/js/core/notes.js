// The note checker. It looks for key facts, never exact wording.
const WORDS = { zero:0,nought:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90 };
export function lev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
export function read(text) {
  let s = ' ' + String(text).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '') + ' ';
  const times = new Set(), nums = new Set();
  const addT = (h, m) => { h = +h; m = +m; if (h < 24 && m < 60) times.add(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')); };
  s = s.replace(/\b(\d{1,2})[:.]?(\d{2})\s*(am|pm)\b/g, (_, h, m, p) => { addT(p === 'pm' ? (+h % 12) + 12 : +h % 12, m); return ' '; });
  s = s.replace(/\b(\d{1,2})\s*[:.]\s*(\d{2})\b/g, (_, h, m) => { addT(h, m); return ' '; });
  s = s.replace(/\b(\d{1,2})\s*(am|pm)\b/g, (_, h, p) => { addT(p === 'pm' ? (+h % 12) + 12 : +h % 12, 0); return ' '; });
  s = s.replace(/\b(\d{1,2})\s*o\s*clock\b/g, (_, h) => { addT(h, 0); return ' ' + h + ' '; });
  s = s.replace(/\b368[\s-]?0(\d\d)\b/g, (_, u) => ' ' + u + ' ');
  const words = s.replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  for (const w of words) {
    if (/^\d+$/.test(w)) { nums.add(+w); if (w.length === 4) addT(w.slice(0, 2), w.slice(2)); else if (w.length === 3 && w[0] !== '0') addT(w[0], w.slice(1)); }
    else if (w in WORDS) nums.add(WORDS[w]);
  }
  // spoken digits: "one nine" is 19, "oh oh four" is 4
  for (let i = 0, run = ''; i <= words.length; i++) { const w = words[i], d = w === 'oh' ? 0 : w in WORDS && WORDS[w] < 10 ? WORDS[w] : null; if (d !== null && w !== undefined) run += d; else { if (run.length > 1) nums.add(+run); run = ''; } }
  for (let i = 0; i < words.length - 1; i++) if (WORDS[words[i]] >= 20 && WORDS[words[i + 1]] < 10) nums.add(WORDS[words[i]] + WORDS[words[i + 1]]);
  for (let i = 1; i < words.length; i++) if (words[i] === 'hundred') { const w = words[i - 1], d = /^\d$/.test(w) ? +w : w === 'a' ? 1 : WORDS[w]; if (d > 0 && d < 10) nums.add(d * 100); }
  // times said out loud: half past four, half four, quarter to six, twenty past five, eight minutes to ten
  { const num = w => w == null ? null : w === 'midnight' ? 12 : /^\d{1,2}$/.test(w) ? +w : w in WORDS ? WORDS[w] : null, both = (h, m) => { h = ((h % 12) + 12) % 12; addT(h, m); addT(h + 12, m); };
    words.forEach((w, i) => {
      if (w === 'half') { const h = num(words[i + 1] === 'past' ? words[i + 2] : words[i + 1]); if (h > 0 && h < 13) both(h, 30); return; }
      if (w !== 'past' && w !== 'to') return; const h = num(words[i + 1]); if (!(h > 0 && h < 13)) return; let j = i - 1; if (/^min(ute)?s?$/.test(words[j])) j--;
      let m = words[j] === 'quarter' ? 15 : num(words[j]); if (m == null) return; if (WORDS[words[j - 1]] === 20 && m < 10) m += 20; if (m > 0 && m < 60) w === 'past' ? both(h, m) : both(h - 1, 60 - m);
    }); }
  return { words, nums, times };
}
const hasWord = (n, w) => n.words.some(x => x === w || (w.length >= 5 && lev(x, w) <= (w.length >= 8 ? 2 : 1)) || (w.length >= 4 && x.length > w.length && x.length <= w.length + 2 && x.startsWith(w)));
// key forms: 'word word' all words · 'n:14' a number · 't:06:00' a time · 'p:Joan Pellow' either name · 'pp:Joan Pellow' both names
export function has(n, key) {
  if (key.startsWith('n:')) return n.nums.has(+key.slice(2));
  if (key.startsWith('t:')) { const t = key.slice(2); return n.times.has(t) || (t.endsWith(':00') && n.nums.has(+t.slice(0, 2))); }
  if (key.startsWith('pp:')) return key.slice(3).toLowerCase().split(' ').every(w => hasWord(n, w));
  if (key.startsWith('p:')) return key.slice(2).toLowerCase().split(' ').some(w => hasWord(n, w));
  return key.toLowerCase().split(' ').every(w => hasWord(n, w));
}
export function matches(fact, text) {
  const n = typeof text === 'string' ? read(text) : text;
  const groups = fact.keys.filter(g => g.some(k => has(n, k))).length;
  return groups >= (fact.need || fact.keys.length);
}
// Two lines that say it between them: "lunch box", and then "Cold Ashing" underneath.
export function together(fact, a, b) {
  const x = read(a), y = read(b), g = (...l) => fact.keys.filter(g => g.some(k => l.some(n => has(n, k)))).length;
  return g(x, y) >= (fact.need || fact.keys.length);
}
// A note that names the subject but gives a different time or number. Protects nothing.
export function contradicts(fact, text) {
  const n = typeof text === 'string' ? read(text) : text;
  if (matches(fact, n) || !fact.keys[0].some(k => has(n, k))) return false;
  const val = fact.keys[1]?.[0] || '';
  const others = new Set([...n.nums]); for (const k of fact.keys[0]) if (k.startsWith('n:')) others.delete(+k.slice(2));
  if (val.startsWith('t:')) return n.times.size > 0;
  if (val.startsWith('n:')) return others.size > 0;
  return false;
}
// Somebody's whole name, and one true thing they told you. Anything they've really said counts, as long as there's a proper word of it in there: `said` is every word they've used.
const COMMON = new Set('graham priya callum about after again all also always another anybody anything anyway are around asked back because been before being both bring came cant come could crew dont does doing done down each else even ever every everybody everything fleet from gave getting give goes going gone good have having hello here hers herself himself information into isnt just keep kept knew know last leave left like little long look made make many maybe mean might mind more most much must myself name named need never next night nobody nothing okay once only other ours over person please probably quite really right said same says send shall should some somebody something somewhere sorry still sure take tell than thank thanks that thats their them then there theres these they theyre thing things think this those though thought time told tonight took tried turn twice under until very wait want wanted well went were what when where which while whole will with without wont work works would year years your youre yours'.split(' '));
export const named = (p, text) => has(read(text), 'pp:' + p.full);
export const wordsIn = l => [...new Set(l.flatMap(t => { const n = read(t); return [...n.words.filter(w => w.length > 3 && !COMMON.has(w)), ...[...n.nums].map(x => '#' + x)]; }))];
export function trueOf(p, text, said) {
  const n = read(text); if (p.truths.some(t => t.some(k => has(n, k)))) return true; if (!said?.size) return false;
  const own = p.full.toLowerCase().split(' '); return n.words.some(w => w.length > 3 && !COMMON.has(w) && !own.includes(w) && (said.has(w) || said.has(w + 's') || w.endsWith('s') && said.has(w.slice(0, -1)) || w.length > 5 && [...said].some(x => x.length > 5 && lev(x, w) < 2))) || [...n.nums].some(x => said.has('#' + x));
}
export const savesPerson = (p, text, said) => named(p, text) && trueOf(p, text, said);
