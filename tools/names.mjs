// Everything on the screen object shares one set of names, across several files. Two things with the same name quietly break each other, so this finds them. node tools/names.mjs
import { readFileSync } from 'fs'; const V = new URL('../game/js/view/', import.meta.url).pathname, rd = f => readFileSync(V + f, 'utf8'); let bad = 0;
const SETS = { screen: ['ui.js', 'gate.js:GateUI', 'day.js:DayUI', 'nights.js:NightUI', 'coach.js:CoachUI', 'awake.js:AwakeUI', 'settings.js:SettingsUI', 'inset.js:InsetUI', 'pass.js:TimeUI', 'crew.js:CrewUI', 'log.js:LogUI', 'showdown.js:ShowdownUI', 'places.js:PlaceUI', 'cat.js:CatUI', 'building.js:Building', 'now.js:NowUI'], scene: ['scene.js', 'extras.js', 'gate.js:GateScene', 'nights.js:NightScene', 'places.js:PlaceScene', 'inset.js:InsetScene', 'pass.js:PassScene', 'cat.js:CatScene', 'world.js', 'traffic.js'] };
for (const [set, files] of Object.entries(SETS)) {
  const seen = new Map(), vals = new Map();
  for (const F of files) {
    const [f, part] = F.split(':'); let t = rd(f); if (part) { const i = t.indexOf(`export const ${part} = {`); if (i < 0) { console.log('cannot find', F); bad++; continue; } t = t.slice(i, t.indexOf('\n};', i)); } else if (['world.js', 'traffic.js', 'extras.js'].includes(f)) continue; else if (f === 'scene.js') t = t.slice(t.indexOf('export class'));
    for (const m of t.matchAll(/^  (?:async |get )?([a-zA-Z_]+)\([^\n]*\) \{|(?<=\}, |^  )(?:async )?([a-zA-Z_]+)\([^()\n]*\) \{ /gm)) { const n = m[1] || m[2]; if (['if', 'for', 'while', 'switch', 'catch', 'constructor', 'function'].includes(n)) continue; if (seen.has(n) && seen.get(n) !== F) { console.log(`${set}: "${n}" is in both ${seen.get(n)} and ${F}`); bad++; } seen.set(n, F); }
    for (const m of t.matchAll(/\bthis\.([a-zA-Z_]+) = (?!=)/g)) vals.set(m[1], F);
  }
  if (set === 'screen') for (const m of readFileSync(V + '../main.js', 'utf8').matchAll(/\bui\.([a-zA-Z_]+) = (?=\(|\w+ =>|async)/g)) { if (vals.has(m[1])) { console.log(`${set}: main.js hands it "${m[1]}", and ${vals.get(m[1])} uses that name for something else`); bad++; } }
  for (const [n, f] of vals) if (seen.has(n)) { console.log(`${set}: "${n}" is something it does in ${seen.get(n)}, and something it remembers in ${f}`); bad++; }
  console.log(set, seen.size, 'names');
}
console.log(bad ? `${bad} to look at` : 'All fine.'); process.exit(bad ? 1 : 0);
