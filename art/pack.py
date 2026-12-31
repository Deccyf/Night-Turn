"""Packs the geometry as plain JSON text, so any link to the game can load it."""
import gzip, base64, json, os
for n in [x for x in ('room', 'line', 'world') if os.path.exists(f'bin/{x}.bin')]:
    b = open(f'bin/{n}.bin', 'rb').read(); z = gzip.compress(b, 9); j = json.load(open(f'bin/{n}.json')); j['gz'] = base64.b64encode(z).decode(); json.dump(j, open(f'../game/art/{n}-geo.json', 'w'), separators=(',', ':')); print(n, len(b), '->', os.path.getsize(f'../game/art/{n}-geo.json'))
