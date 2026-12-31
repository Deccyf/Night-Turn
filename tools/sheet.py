# Lays test pictures out side by side. python3 tools/sheet.py 'n2a-*.png' 9 [start]
import sys, glob, os
from PIL import Image
pat, n, start = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 0
f = sorted(glob.glob('shots/' + pat))[start:start + n]; W = Image.new('RGB', (1920, 360 * ((len(f) + 2) // 3)))
for i, p in enumerate(f): W.paste(Image.open(p).convert('RGB').resize((640, 360)), ((i % 3) * 640, (i // 3) * 360))
W.save('shots/sheet.png'); print([os.path.basename(x) for x in f])
