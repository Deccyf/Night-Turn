# Is everybody there? Every person the game loads needs a face (and a figure, if they ever stand anywhere), and none of them can be blank.
import re, os, sys, numpy as np
from PIL import Image
G = os.path.join(os.path.dirname(__file__), '..', 'game'); s = open(G + '/js/view/look.js').read(); bad = []
def look(p):
    if not os.path.exists(p): return bad.append('missing ' + os.path.relpath(p, G))
    a = np.array(Image.open(p).convert('RGBA')); (a[..., 3].mean() < 5 or a[..., :3].std() < 4) and bad.append('blank ' + os.path.relpath(p, G))
for l in re.findall(r"(?:PPL|GUESTS) = \[([^\]]+)\]", s): [look(f'{G}/art/people/{n}.webp') for n in re.findall(r"'(\w+)'", l)]
for n, k in re.findall(r"(\w+): (\d)", re.search(r"Object\.entries\(\{ (graham: 5.*?) \}\)", s)[1]):
    for m in {5: ['calm', 'unsure', 'scared', 'cold', 'talk', 'wrong', 'calmblink', 'calmlook', 'unsureblink', 'scaredblink', 'coldblink', 'scaredlook', 'coldlook'], 3: ['calm', 'cold', 'scared', 'wrong', 'calmblink', 'calmlook'], 2: ['calm', 'cold', 'scared', 'calmblink', 'calmlook'], 1: ['calm', 'cold', 'wrong', 'calmblink', 'calmlook'], 0: ['calm', 'wrong']}[int(k)]: look(f'{G}/art/faces/{n}_{m}.webp')
print('\n'.join(bad) or 'Everybody is there.'); sys.exit(bool(bad))
