"""Paper for the speech bubbles: one sheet, spotless and rotten. Plus the phone glass and the speaker plate."""
import numpy as np, cv2, os
import surfaces as Q
os.makedirs('../game/art/ui', exist_ok=True); S = 512; n = Q.noise; C = Q.C; b = Q.blend; W, H = 900, 420
def out(name, im, q=86): cv2.imwrite(f'../game/art/ui/{name}.webp', cv2.cvtColor((np.clip(im, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, q])
def big(a): return cv2.resize(np.tile(a, (1, 2, 1) if a.ndim == 3 else (1, 2))[:512, :1024], (W, H), interpolation=cv2.INTER_AREA)
y, x = np.mgrid[0:H, 0:W]; e = np.minimum(np.minimum(x, W - x) / 70, np.minimum(y, H - y) / 60).clip(0, 1)
cl = C('#ece6d6') * (1 + .035 * big(n(1))[..., None] + .02 * big(n(2, .5, 40))[..., None]); out('paper', cl * (.94 + .06 * e[..., None]))
g = C('#c3ab7c') * (1 + .12 * big(n(3))[..., None]); g = b(g, C('#7a5426'), big(np.clip(n(4, 1.5, 1, 30) * 1.3, 0, 1)) * .8); ring = sum(np.exp(-((np.hypot(x - cx, (y - cy)) - r) / 5) ** 2) for cx, cy, r in ((700, 120, 92), (180, 330, 70))); g = b(g, C('#4f2c12'), ring * .6 * (.5 + big(n(5)).clip(-.5, .5)))
edge = (1 - e)[..., None][..., 0]; g = b(g, C('#5b2114'), big(Q.streaks(40, .12)) * (.30 + .6 * edge)); g = b(g, C('#2c2a1c'), big(Q.spots(41, .18, .6, 2, 30)) * (.12 + .85 * edge)); g = b(g, C('#17110f'), (1 - e) ** 1.6 * (.75 + .6 * big(n(6, 1.2, 3, 80)))); g = b(g, C('#0f0b0b'), big(Q.spots(42, .6, .08, 6, 90)) * (.25 + .7 * edge)); fold = np.exp(-((x - W * .52 + big(n(7)) * 6) / 2.2) ** 2) + np.exp(-((y - H * .49 + big(n(8)) * 5) / 2.0) ** 2); g = b(g, C('#5a4426'), fold * .5); out('rot', g)
p = C('#0d1f17') * (1 + .3 * big(n(9))[..., None]) * (1.25 - .7 * np.hypot((x - W / 2) / W, (y - H / 2) / H))[..., None] * 1.5; out('glass', p)
t = C('#24443f') * (1 + .08 * big(n(10))[..., None]); r = big(Q.spots(43, .18, .35, 2, 50)) * (.35 + .9 * (1 - e)); t = b(t, C('#7a3a18') * (.8 + .5 * big(n(11))[..., None]), r); 
for cx, cy in ((26, 26), (W - 26, 26), (26, H - 26), (W - 26, H - 26)): d = np.hypot(x - cx, y - cy); t = b(t, C('#b9a98a'), (d < 9) * 1.); t = b(t, C('#241a16'), ((d > 9) & (d < 12)) * .9)
out('plate', t)
