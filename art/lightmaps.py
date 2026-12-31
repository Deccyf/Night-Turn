import numpy as np, cv2, json
o = {}
for st in ('main', 'emer', 'dark', 'dawn'):
    a = np.load(f'out/lm_{st}.npy').astype(np.float32); a = np.nan_to_num(np.clip(a, 0, 60)); s = float(np.percentile(a[a > 0], 99.7)); e = np.sqrt(np.clip(a / s, 0, 1)); b = (e * 255).astype(np.uint8)
    b = cv2.medianBlur(b, 3); d = cv2.fastNlMeansDenoisingColored(cv2.cvtColor(b, cv2.COLOR_RGB2BGR), None, 5, 8, 5, 13); cv2.imwrite(f'../game/art/light_{st}.webp', d, [cv2.IMWRITE_WEBP_QUALITY, 90]); o[st] = s
json.dump(o, open('../game/art/light.json', 'w')); print(o)
