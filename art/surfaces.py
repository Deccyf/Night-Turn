"""Paints every surface twice, clean and rotten, as tiles that repeat without a seam."""
import numpy as np, cv2
from paint import kuwahara
S = 512; MATS = ['carpet', 'lino', 'concrete', 'plaster', 'wood', 'metal', 'plastic', 'paper', 'brick', 'fabric', 'glass', 'screen', 'led', 'tile', 'dark']
fx, fy = np.meshgrid(np.fft.fftfreq(S) * S, np.fft.fftfreq(S) * S)
def noise(seed, beta=1.8, lo=1, hi=256, ax=1, ay=1):
    """Repeating noise; ax/ay stretch it so it can run like water or wood grain."""
    r = np.random.default_rng(seed); f = np.hypot(fx * ax, fy * ay); a = np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1) ** (beta / 1), 0); n = np.fft.ifft2(a * np.exp(2j * np.pi * r.random((S, S)))).real; n -= n.mean(); return (n / (n.std() * 2.5)).clip(-1, 1)
def wrap(f, img, p=24): return f(np.pad(img, ((p, p), (p, p), (0, 0)), 'wrap'))[p:-p, p:-p]
def brush(img, r=4): return wrap(lambda i: kuwahara(i.astype(np.float32), r), img)
def grey(v): return np.repeat((.5 + v)[..., None], 3, 2)
def blend(a, b, m): m = np.clip(m, 0, 1)[..., None]; return a * (1 - m) + b * m
C = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
Y, X = np.mgrid[0:S, 0:S] / S
def spots(seed, thr, soft=.08, lo=6, hi=60, beta=1.2): return np.clip((noise(seed, beta, lo, hi) - thr) / soft, 0, 1)
def streaks(seed, thr=.15): return np.clip((noise(seed, 1.1, 2, 90, ax=1, ay=9) - thr) / .5, 0, 1) * (.5 + .5 * noise(seed + 1, 1.6, 1, 12))
MOULD, RUST, DAMP, SOOT = C('#23291c'), C('#7a3a18'), C('#4a3a24'), C('#17131a')
def make(m):
    k = MATS.index(m) * 10 + 3; n1, n2, n3 = noise(k), noise(k + 1, 1.2, 8, 256), noise(k + 2, .6, 40, 256)
    if m == 'carpet':
        cl = grey(.05 * n1 + .16 * n3 + .05 * n2); r = cl * .72; r = blend(r, r * C('#8a7452') * 1.3, .5 + n1); r = blend(r, C('#1d1d18'), spots(k + 4, .1, .7, 1, 14) * .9); r = blend(r, C('#4a2216'), spots(k + 5, .4, .4, 2, 24) * .7)
    elif m == 'lino':
        cl = grey(.05 * n1 + .05 * n2 + .1 * spots(k + 3, .55, .05, 60, 200) - .1 * spots(k + 6, .6, .05, 60, 200)); sc = np.clip(noise(k + 7, .4, 3, 200, 14, 1) - .55, 0, 1); cl += grey(sc * .3) - .5; r = blend(cl * C('#a08a62') * 1.1, SOOT, spots(k + 4, .15, .7, 1, 18)); cr = np.abs(noise(k + 8, 1.0, 3, 80)) < .022; r = blend(r, SOOT * .6, cr * .9); r = blend(r, C('#5c5a54'), spots(k + 9, .48, .03, 2, 14))
    elif m == 'concrete':
        cl = grey(.1 * n1 + .08 * n2 + .05 * n3); r = blend(cl * .75, DAMP * .8, .45 + n1); r = blend(r, SOOT, (np.abs(noise(k + 4, 1.1, 2, 60)) < .025) * .9); r = blend(r, MOULD, spots(k + 5, .3, .25, 3, 50))
    elif m == 'plaster':
        cl = grey(.06 * n1 + .04 * n2 + .03 * n3); r = blend(cl * C('#c0ad82') * 1.12, DAMP, streaks(k + 3) * .9); p = spots(k + 4, .36, .025, 2, 22); e = np.clip(cv2.dilate(p, np.ones((7, 7))) - p, 0, 1); r = blend(r, C('#6a4a3a') * (.8 + .3 * n2[..., None]), p); r = blend(r, C('#e2d4b4') * .9, np.roll(e, (-2, -2), (0, 1)) * .7); r = blend(r, SOOT, np.roll(e, (3, 3), (0, 1)) * .6); r = blend(r, C('#2a2a20') * .8, spots(k + 6, .3, .55, 2, 26) * .85); r = blend(r, C('#4a1c12'), streaks(k + 8, .22) * .95); r = blend(r, SOOT, spots(k + 9, .5, .3, 8, 140) * .7)
    elif m == 'wood':
        g = noise(k + 3, 1.0, 1, 200, 1, 11) * .13 + np.sin((Y * 9 + noise(k + 4, 1.8, 1, 8) * .7) * 2 * np.pi) * .035; cl = grey(g + .03 * n1); r = blend(cl * .62, DAMP * .7, .4 + n1); r = blend(r, SOOT, np.clip(noise(k + 5, .8, 2, 120, 1, 16) - .4, 0, 1) * 1.6); r = blend(r, MOULD, spots(k + 6, .42, .2, 4, 50) * .8)
    elif m == 'metal':
        cl = grey(.04 * n1 + .05 * noise(k + 3, .5, 4, 256, 1, 14)); p = spots(k + 4, .02, .35, 2, 60); r = blend(cl * .8, RUST * (.8 + .5 * n2[..., None]), p); r = blend(r, C('#3a1c10'), spots(k + 5, .32, .18, 4, 80)); r = blend(r, C('#b0622a'), spots(k + 6, .5, .1, 10, 120) * .7); r = blend(r, C('#5a2a14'), streaks(k + 7, .2) * .7)
    elif m == 'plastic': cl = grey(.03 * n1 + .025 * n3); r = blend(cl * C('#b8a070') * 1.1, SOOT, spots(k + 3, .28, .35, 2, 60) * .85); r = blend(r, C('#6a4a2a') * .9, streaks(k + 4, .3) * .6)
    elif m == 'paper':
        cl = grey(.04 * n1 + .02 * n3); L = ((Y * 22) % 1 < .3) & (Y > .12) & (Y < .92) & (X > .1) & (X < .55 + .35 * (np.sin(np.floor(Y * 22) * 7.3) * .5 + .5)) & (noise(k + 3, .2, 30, 90, 1, 5) > -.55); cl = blend(cl, C('#3a3844') * .75, L * .62); ring = np.exp(-((np.hypot(X - .62, Y - .4) - .19) / .012) ** 2); r = blend(cl * C('#b89a68') * 1.15, C('#5a3818'), ring * .7 + spots(k + 4, .2, .3, 2, 20) * .7); r = blend(r, SOOT, spots(k + 5, .48, .1, 3, 50) * .9)
    elif m == 'brick':
        ry = Y * 16; row = np.floor(ry); rx = X * 6 + (row % 2) * .5; mortar = (ry % 1 < .13) | (rx % 1 < .05); t = np.sin(row * 12.9 + np.floor(rx) % 6 * 78.2) * .09; cl = grey(t + .08 * n2 + .05 * n1); cl = blend(cl, C('#8a857c') * .7, mortar * 1.); r = blend(cl * .55, MOULD * .7, spots(k + 3, .05, .4, 2, 40))
    elif m == 'fabric': cl = grey(.07 * np.sin(X * 2 * np.pi * 96) * np.sin(Y * 2 * np.pi * 96) + .05 * n1 + .05 * n3); r = blend(cl * .6, DAMP * .7, spots(k + 3, .0, .5, 2, 30)); r = blend(r, SOOT, spots(k + 4, .35, .15, 3, 40))
    elif m == 'tile':
        gx_, gy_ = (X * 4) % 1, (Y * 4) % 1; g = (gx_ < .03) | (gy_ < .03); t = np.sin(np.floor(X * 4) * 31.7 + np.floor(Y * 4) * 11.3) * .03; cl = grey(t + .02 * n1); cl = blend(cl, C('#5f5a50') * .8, g * .55); r = blend(cl * C('#b8a67c') * 1.05, SOOT, cv2.GaussianBlur(g.astype(np.float64), (0, 0), 5) * 1.7 * (.6 + n1)); r = blend(r, C('#4a2a16'), spots(k + 3, .3, .3, 2, 40) * .85); r = blend(r, SOOT * .5, (np.abs(noise(k + 4, 1.1, 2, 50)) < .02) * .95)
    else: cl = grey(.02 * n1); r = blend(cl * .7, SOOT, spots(k + 3, .2, .4, 2, 40) * .6)
    q = {'carpet': 2, 'fabric': 2, 'paper': 1, 'tile': 2, 'brick': 3}.get(m, 4); cl = np.clip(cl, 0, 1); r = np.clip(r, 0, 1); return (brush(cl, q) if q > 1 else cl) * .75 + cl * .25, (brush(r, max(2, q)) * .7 + r * .3)
if __name__ == '__main__':
  sheet = np.zeros((S * 4, S * 8, 3), np.float32); prev = []
  for i, m in enumerate(MATS):
      a, b = make(m); 
      for j, t in enumerate((a, b)): n = i * 2 + j; sheet[(n // 8) * S:(n // 8 + 1) * S, (n % 8) * S:(n % 8 + 1) * S] = t
  # last two cells: mask noise that decides where the rot comes through first, and spare
  n = np.clip(.5 + .5 * noise(900, 1.7, 1, 60) + .12 * noise(901, .8, 20, 200), 0, 1); v = 1 - np.clip(np.abs(noise(902, 1.1, 2, 40)) * 6, 0, 1); sheet[3 * S:, 6 * S:7 * S] = np.dstack([n, v, noise(903, 1.2, 4, 90) * .5 + .5])
  im = cv2.cvtColor((np.clip(sheet, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR); cv2.imwrite('../game/art/surfaces.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88]); cv2.imwrite('out/surfaces.jpg', cv2.resize(im, (2048, 1024), interpolation=cv2.INTER_AREA))
