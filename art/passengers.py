"""The passengers who ring the help points and mean nothing. Made by twisting our own portraits, so there's nothing new to license."""
import cv2, numpy as np
F = '../game/art/faces/'; L = lambda n: cv2.resize(cv2.imread(F + n + '_calm.webp'), (512, 512), interpolation=cv2.INTER_CUBIC); k = 512 / 400
def ell(c, a, soft=0): m = np.zeros((512, 512), np.uint8); cv2.ellipse(m, tuple(int(v * k) for v in c), tuple(int(v * k) for v in a), 0, 0, 360, 255, -1); return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def warp(im, f): y, x = np.mgrid[0:512, 0:512].astype(np.float32); mx, my = f(x, y); return cv2.remap(im, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def skin(im, masks, src, to=None):
    # cover features over with plain cheek
    for m in masks: im = cv2.inpaint(im, cv2.dilate(m, np.ones((5, 5))), 9, cv2.INPAINT_TELEA)
    b = cv2.GaussianBlur(im, (0, 0), 7); a = sum(cv2.GaussianBlur(m, (0, 0), 6).astype(np.float32) for m in masks).clip(0, 255)[..., None] / 255; n = np.random.default_rng(3).normal(0, 2.6, im.shape); return (im * (1 - a) + (b + n) * a).clip(0, 255).astype(np.uint8)
def look(im, seed, green=0.8):
    # a help point's own camera: bulging, green and dirty
    r = np.random.default_rng(seed); cx, cy = 235, 220
    def bulge(x, y): dx, dy = (x - cx) / 300, (y - cy) / 300; d = np.sqrt(dx * dx + dy * dy); s = 0.80 + 0.20 * np.clip(d, 0, 1.4) ** 1.6; return cx + (x - cx) * s, cy + (y - cy) * s
    im = warp(im, bulge).astype(np.float32); g = im @ np.array([0.2, 0.55, 0.25], np.float32); g = (np.clip(g / 170, 0, 1.25) ** 1.25) * 205; t = np.stack([g * 0.62, g * 0.98, g * 0.72], -1); im = im * (1 - green) + t * green
    y, x = np.mgrid[0:512, 0:512]; im *= (0.86 + 0.14 * np.sin(y * 1.55))[..., None]; im += cv2.GaussianBlur(r.normal(0, 26, (512, 512)).astype(np.float32), (0, 0), 0.8)[..., None]; v = np.clip(1.25 - (((x - 256) / 330) ** 2 + ((y - 250) / 330) ** 2), 0.05, 1)[..., None]; im *= v
    for _ in range(3): yy = r.integers(40, 470); h = r.integers(3, 12); im[yy:yy + h] = np.roll(im[yy:yy + h], int(r.integers(-26, 26)), 1)
    return im.clip(0, 255).astype(np.uint8)
def save(n, im): 
    for m in ('calm', 'wrong'): cv2.imwrite(F + f'{n}_{m}.webp', cv2.resize(im, (384, 384), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
# 1. Nothing on the front of it.
a = L('robin'); a = skin(a, [ell((148, 168), (30, 24)), ell((228, 168), (32, 24)), ell((186, 212), (24, 36)), ell((186, 256), (36, 16)), ell((190, 180), (62, 18))], None); save('pax1', look(a, 1))
# 2. Too much on the front of it.
b = L('bea'); eye = lambda im, c, to, s=1.0: cv2.seamlessClone(im0 := cv2.resize(im[int((c[1] - 19) * k):int((c[1] + 17) * k), int((c[0] - 30) * k):int((c[0] + 28) * k)], None, fx=s, fy=s), OUT[0], np.full(im0.shape[:2], 255, np.uint8), tuple(int(v * k) for v in to), cv2.NORMAL_CLONE)
OUT = [b.copy()]
for c, to, s in [((153, 166), (150, 118), .92), ((225, 166), (226, 116), .92), ((153, 166), (148, 212), .84), ((225, 166), (232, 212), .9), ((153, 166), (160, 252), .7), ((225, 166), (222, 254), .74), ((225, 166), (188, 92), .7)]: OUT[0] = eye(b, c, to, s)
save('pax2', look(OUT[0], 2, 0.72))
# 3. Too long.
c = L('lisle'); c = warp(c, lambda x, y: (235 + (x - 235) * (1 + 0.22 * np.exp(-((y - 300) / 90) ** 2)), np.where(y < 190, y * 0.94, np.where(y < 430, 178.6 + (y - 190) * 0.52, 303.4 + (y - 430) * 1.6))))
for e in ((150, 238), (221, 238)): m = ell(e, (19, 23), 4).astype(np.float32)[..., None] / 255; c = (c * (1 - m * 0.97)).astype(np.uint8)
save('pax3', look(c, 3))
# 4. The right way up, with its face on the wrong way.
d = L('dunmore'); x0, x1, y0, y1 = [int(v * k) for v in (112, 252, 128, 276)]; f = d[y0:y1, x0:x1][::-1].copy(); m = np.zeros(f.shape[:2], np.uint8); cv2.ellipse(m, (f.shape[1] // 2, f.shape[0] // 2), (int(f.shape[1] * .47), int(f.shape[0] * .47)), 0, 0, 360, 255, -1); d = cv2.seamlessClone(f, d, m, ((x0 + x1) // 2, (y0 + y1) // 2), cv2.NORMAL_CLONE); save('pax4', look(d, 4, 0.75))
print('four of them')
