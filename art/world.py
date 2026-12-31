"""THE WORLD ROUND THE CONTROL BUILDING. Built small with The Line's own kit (one unit = nine metres), then written out full size.
Written in metres from the middle of the building: x right, z towards you. The yard is x -16.5..16.5, z -11.1..12.1, and its gate is at x -9."""
import ast, math, numpy as np, prim
from prim import *
src = open('line.py').read(); tree_ = ast.parse(src); want = {'G', 'hexs', 'smooth', 'n2', 'Frame', 'track', 'lamp', 'road', 'terrace', 'block', 'shed', 'hedge', 'tree'}
rng = np.random.default_rng(41); LAMPS = []; SPOTS = []; WIN = [0]; K = 1 / 9.
def H(x, z): X, Z = x * 9, z * 9; return -.05 + (smooth(-40, -62, Z) * 7 + smooth(36, 62, Z) * 3.5 + (smooth(46, 70, abs(X)) * 2.5 if not -34 < Z < -12 else 0) + .16 * n2(x * 3, z * 3) * (smooth(30, 44, Z) + smooth(-34, -44, Z))) * K
for n in tree_.body:
    if isinstance(n, (ast.FunctionDef, ast.ClassDef)) and n.name in want: exec(ast.get_source_segment(src, n))
    if isinstance(n, ast.Assign) and src[n.col_offset:] and ast.get_source_segment(src, n).startswith('BR ='): exec(ast.get_source_segment(src, n))
RF = ['#34343c', '#2d3038', '#3d3532', '#45362f']; G('base')
def B(mat, x, y, z, w, h, d, col, ry=0, bev=0, **k): box(mat, x * K, -.05 + y * K, z * K, w * K, h * K, d * K, col, ry, bev * K, k.pop('scale', 1.7), **k)
def C(mat, x, y, z, r, h, col, n=8, r2=None, **k): cyl(mat, x * K, -.05 + y * K, z * K, r * K, h * K, col, n, None if r2 is None else r2 * K, **k)
def W(pts, r=.03, col='#17161a', mat='plastic'): cable([(x * K, -.05 + y * K, z * K) for x, y, z in pts], r * K, col, mat)
def Q(mat, P, col, s=1.7, uv=None): quad(mat, [(x * K, -.05 + y * K, z * K) for x, y, z in P], hexc(col) if isinstance(col, str) else col, s, uv)
def flat(mat, x0, z0, x1, z1, y, col, s=1.7): Q(mat, [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)], col, s)
def L(x, z, h=6.4, col='s'): lamp(x * K, z * K, h * K, col)
# ---- the ground ----
S = 3.
for i in range(int(168 / S)):
    for j in range(int(138 / S)):
        x, z = -84 + i * S, -69 + j * S; cx, cz = x + S / 2, z + S / 2
        a = .5 + .5 * n2(cx * .19, cz * .15); g = hexs('#3f4d36', .72 + .4 * rng.random()); f = hexs('#554d36', .75 + .35 * rng.random()); t = hexs('#46464a', .85 + .25 * rng.random()); b = hexs('#4b443e', .8 + .3 * rng.random())
        c = [g[k] * (1 - a * .5) + f[k] * a * .5 for k in range(3)]; rail = smooth(-13.0, -14.6, cz) * (1 - smooth(-32, -34, cz)); tar = max(smooth(17.4, 20, cx) * (1 - smooth(50, 53, cx)) * smooth(-12.6, -11, cz) * (1 - smooth(13, 14, cz)), smooth(12.4, 13.6, cz) * (1 - smooth(22, 23, cz)), (1 - smooth(16, 17.5, abs(cx))) * smooth(-12.2, -11, cz) * (1 - smooth(12, 13.4, cz)))
        c = [c[k] * (1 - rail) + b[k] * rail for k in range(3)]; c = [c[k] * (1 - tar) + t[k] * tar for k in range(3)]
        quad('carpet' if rail + tar < .5 else 'concrete', [(px * K, H(px * K, pz * K), pz * K) for px, pz in ((x, z + S), (x + S, z + S), (x + S, z), (x, z))], c, 1.6)
# ---- the railway, right behind the building ----
for z in (-16.5, -20.5, -25.5, -29.5): track(-84 * K, z * K, 84 * K, z * K, step=.105)
flat('concrete', -84, -14.0, 84, -13.5, .12, '#6a665e')
for x in np.arange(-82, 83, 3.4): C('metal', x, 0, -12.9, .04, 1.5, '#5b5e5c', 5)
for y in (.5, .95, 1.4): W([(-83, y, -12.9), (0, y, -12.9), (83, y, -12.9)], .014, '#77756f', 'metal')
def signal(x, z, face, red=True):   # a colour-light signal, held at red
    C('metal', x, 0, z, .08, 4.6, '#4a4d4b'); B('metal', x, 3.7, z, .5, 1.5, .3, '#17181a'); B('metal', x, 1.4, z, .7, .06, .7, '#4a4d4b'); [B('metal', x, .3 + i * .33, z + .17, .4, .03, .03, '#5a5d5b') for i in range(11)]
    for i, c in enumerate(((.98, .10, .05) if red else (.10, .02, .02), (.03, .08, .04), (.09, .06, .02))): Q('led' if i == 0 and red else 'glass', [(x + face * .27, 3.92 + i * .42, z + .11 * face), (x + face * .27, 3.92 + i * .42, z - .11 * face), (x + face * .27, 4.14 + i * .42, z - .11 * face), (x + face * .27, 4.14 + i * .42, z + .11 * face)], c, 1, [(3.3, 9.1)] * 4)
signal(23, -14.6, 1); signal(-12, -22.9, -1); signal(-41, -14.6, 1)
for x, w in ((19.4, 1.2), (21, .8), (-19, 1.4), (-20.6, .9), (-47, 1.1)): B('metal', x, .1, -14.5, w, 1.5, .55, '#8d9088', bev=.03); B('concrete', x, 0, -14.5, w + .3, .12, .8, '#5c5850')
B('metal', 6, 0, -23, .5, .4, .5, '#c9b43a'); B('metal', -4, 0, -23.1, 1.6, .35, .6, '#6a6d6a')
for x in (-70, -28, 14, 56): B('metal', x, 0, -31.9, .3, 1.0, .06, '#e8e2d2')
# the old signal box, one lamp still on in it
f = Frame(25.6 * K, -.05, -11.2 * K, 0); u = K; f.box('brick', 0, 0, 0, 5.4 * u, 2.5 * u, 3.5 * u, '#6b4438', scale=2); f.box('wood', 0, 2.5 * u, 0, 5.8 * u, .9 * u, 3.9 * u, '#8b8468', scale=2); f.box('wood', 0, 4.7 * u, 0, 5.8 * u, .35 * u, 3.9 * u, '#8b8468', scale=2); f.gable(5.8 * u, 3.9 * u, 5.05 * u, 1.3 * u, '#33353b', ov=.35 * u, wall='#8b8468')
f.box('dark', 0, 3.4 * u, 0, 5.3 * u, 1.3 * u, 3.4 * u, '#0c0b0e')
for s, d_, m in (('s', 1.95, 7), ('n', -1.95, 7)):
    for i in range(m): X = (i - (m - 1) / 2) * .78; f.win(X * u, 3.45 * u, d_ * u, .68 * u, 1.2 * u, s, i == 4 and s == 's', (.95, .62, .28)); f.box('wood', (X + .39) * u, 3.4 * u, d_ * u, .07 * u, 1.3 * u, .08 * u, '#c9c2a8')
for s, X in (('e', 2.9), ('w', -2.9)): [f.win(X * u, 3.45 * u, (i - 1.5) * .8 * u, .7 * u, 1.2 * u, s, False) for i in range(4)]
for i in range(10): f.box('wood', (-3.4 - i * .28) * u, (2.5 - i * .25) * u, 1.2 * u, .3 * u, .06 * u, .9 * u, '#5a4a3a')
f.box('wood', -3.1 * u, 2.5 * u, 1.2 * u, .6 * u, .08 * u, 1.1 * u, '#5a4a3a'); f.box('brick', 1.9 * u, 5.6 * u, -.6 * u, .5 * u, 1.5 * u, .5 * u, '#6b4438'); LAMPS.append((26.4 * K, 4.0 * K - .05, -9.0 * K, 's'))
# footbridge over the lines
bx = -30
for z in (-12.4, -34.4): B('metal', bx, 0, z, 1.9, 5.2, 1.9, '#44564e', bev=.05)
B('metal', bx, 5.2, -23.4, 2.0, .25, 23.8, '#44564e'); [B('metal', bx + k * 1.0, 5.45, -23.4, .08, 1.3, 23.8, '#5a7064') for k in (1, -1)]; C('metal', bx, 0, -23, .14, 5.2, '#44564e')
for z, k in ((-12.4, 1), (-34.4, -1)): [B('metal', bx - 1.2 - j * .36, 5.1 * (1 - (j + 1) / 16), z, .4, .1, 1.7, '#55665c') for j in range(15)]; Q('metal', [(bx - 1, 6.3, z + .85 * k), (bx - 6.6, 1.2, z + .85 * k), (bx - 6.6, .1, z + .85 * k), (bx - 1, 5.2, z + .85 * k)][::k], '#5a7064')
L(bx + 1.5, -12.6, 7.4, 'w'); L(bx + 1.5, -34.6, 7.4, 'w')
# ---- the yard: tarmac, bays, two cars, two lamps, a fence with the gate left out ----
flat('concrete', -16.6, -11.2, 16.6, 12.2, .02, '#38373b', 2.4)
for i in range(8): X = -6 + i * 2.3; flat('paper', X - .04, 8.9, X + .04, 11.7, .035, '#8d8b86')
for x, z in ((-8.3, 8.5), (8.5, 8.1)): C('metal', x, 0, z, .06, 3.6, '#4a4d4b', 8, .04); B('metal', x + .3, 3.58, z, .75, .08, .2, '#4a4d4b'); Q('led', [(x + .08, 3.57, z - .09), (x + .64, 3.57, z - .09), (x + .64, 3.57, z + .09), (x + .08, 3.57, z + .09)], (.98, .55, .2), 1, [(3.3, 9.1)] * 4)
YF = [((-16.5, -11.1), (16.5, -11.1)), ((-16.5, -11.1), (-16.5, 12.1)), ((-16.5, 12.1), (-10.5, 12.1)), ((-7.5, 12.1), (16.5, 12.1)), ((16.5, -11.1), (16.5, 12.1))]
for (x0, z0), (x1, z1) in YF:
    n = int(max(abs(x1 - x0), abs(z1 - z0)) / 2.2) + 1; [C('metal', x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, .04, 1.6, '#5b5e5c', 5) for i in range(n + 1)]; [W([(x0, y, z0), (x1, y, z1)], .016, '#77756f', 'metal') for y in (.45, .9, 1.5)]
# ---- the ground floor, which nobody uses ----
B('brick', 2.5, 0, .7, 20.2, 1.42, 11.2, '#5e443a', scale=2.6); B('concrete', 2.5, 0, .7, 20.5, .22, 11.5, '#5a5752', scale=2.6)
for x in (-5.4, -2.2, 1.0, 7.4, 10.6): Q('glass', [(x - .55, .55, 6.32), (x + .55, .55, 6.32), (x + .55, 1.18, 6.32), (x - .55, 1.18, 6.32)], (.03, .035, .04)); B('wood', x, .47, 6.33, 1.3, .07, .1, '#77756c'); [B('metal', x + (i - 2) * .22, .55, 6.36, .025, .63, .025, '#3a3c3e') for i in range(5)]
Q('led', [(3.65, .55, 6.32), (4.75, .55, 6.32), (4.75, 1.18, 6.32), (3.65, 1.18, 6.32)], (.60, .42, .18), 1, [(17.3, 4.1)] * 4); [B('metal', 4.2 + (i - 2) * .22, .55, 6.36, .025, .63, .025, '#3a3c3e') for i in range(5)]
for z in (-3.2, 0, 3.4): Q('glass', [(12.62, .55, z + .55), (12.62, .55, z - .55), (12.62, 1.18, z - .55), (12.62, 1.18, z + .55)], (.03, .035, .04)); B('wood', 12.63, .47, z, .1, .07, 1.3, '#77756c')
# ---- the street outside the gate ----
road(-84 * K, 17.3 * K, 84 * K, 17.3 * K, 6.6 * K); road(12 * K, 20.4 * K, 12 * K, 68 * K, 5.4 * K); road(-84 * K, -40.5 * K, 84 * K, -40.5 * K, 6 * K)
for z, w in ((13.35, 1.3), (21.5, 1.8)): B('concrete', 0, 0, z, 168, .16, w, '#6a676a', scale=2.4) if z < 20 else [B('concrete', c_, 0, z, w_, .16, w, '#6a676a', scale=2.4) for c_, w_ in ((-37.4, 93.2), (49.4, 69.2))]
flat('concrete', -11.8, 11.9, -6.2, 14.4, .17, '#3a3a3e', 2.4)
for x in np.arange(-82, 83, 5.2): flat('paper', x, 17.24, x + 2.2, 17.36, .13, '#a7a49a')
for i, x in enumerate(np.arange(-76, 80, 17.0)): L(x, 13.2 if i % 2 else 21.9)
for z in (30, 45, 59): L(9.0, z)
for x in np.arange(-70, 80, 20.): L(x, -37.2, 6.0)
# bus shelter, by the gate
B('metal', -2.6, .16, 12.95, 3.6, .05, .1, '#3a4a44'); B('glass', -2.6, .3, 12.9, 3.5, 1.9, .05, (.05, .07, .08)); [B('glass', -2.6 + k * 1.75, .3, 13.45, .05, 1.9, 1.1, (.05, .07, .08)) for k in (1, -1)]; B('metal', -2.6, 2.3, 13.4, 3.9, .12, 1.6, '#3a4a44', bev=.03); B('wood', -2.6, .55, 13.1, 2.6, .07, .35, '#5a3d2a')
Q('led', [(-.80, .5, 13.95), (-.80, .5, 13.0), (-.80, 2.1, 13.0), (-.80, 2.1, 13.95)], (.62, .66, .60), 1, [(3.3, 9.1)] * 4); LAMPS.append((-2.4 * K, 2.0 * K - .05, 13.5 * K, 'w')); C('metal', -5.2, 0, 13.6, .05, 2.7, '#4a4d4b'); B('plastic', -5.2, 2.3, 13.6, .5, .5, .05, '#b03a30'); B('paper', -5.2, 1.2, 13.6, .36, .6, .04, '#e2dccb')
# a phone box, a post box, bins
B('metal', 5.2, .16, 13.3, .95, 2.4, .95, '#8f2a24', bev=.04); [Q('led', [(5.2 - .34, .7, 13.3 + .49), (5.2 + .34, .7, 13.3 + .49), (5.2 + .34, 2.05, 13.3 + .49), (5.2 - .34, 2.05, 13.3 + .49)], (.70, .62, .42), 1, [(3.3, 9.1)] * 4)]; LAMPS.append((5.2 * K, 1.9 * K - .05, 14.3 * K, 'w')); C('metal', 7.4, .16, 13.3, .24, 1.35, '#9a2d26', 12); [B('plastic', x, .16, 22.1, .55, 1.0, .6, c) for x, c in ((-14, '#2f3a34'), (-13.3, '#5a3a2a'), (-27, '#2f3a34'), (22, '#2f3a34'), (31, '#3a3a44'), (-46, '#5a3a2a'))]
def car(x, z, col, ry=0.):
    c, s = math.cos(ry), math.sin(ry); T = lambda a, b: (x + a * c + b * s, z - a * s + b * c); B('metal', x, .28, z, 3.9, .62, 1.65, col, ry, .14); q = T(-.15, 0); B('glass', q[0], .86, q[1], 2.1, .5, 1.45, (.025, .03, .035), ry, .16); B('metal', q[0], 1.32, q[1], 1.6, .06, 1.25, col, ry)
    for a in (-1.25, 1.25):
        for b in (-.75, .75): q = T(a, b); B('plastic', q[0], 0, q[1], .6, .58, .2, '#141317', ry, .1)
for x, z, c in ((-27, 14.9, '#5a6068'), (-21, 14.9, '#7a3a30'), (18, 14.9, '#3a4a5a'), (24.5, 14.9, '#8a8a86'), (47, 14.9, '#4a5a4a'), (-38, 19.8, '#2f3a4a'), (-32.5, 19.8, '#8f8c84'), (-17, 19.8, '#6a2f2c'), (-4, 19.8, '#4c5560'), (3.4, 19.8, '#3f4a3f'), (22, 19.8, '#5f5a66'), (36, 19.8, '#2c3038'), (54, 19.8, '#7d6a4a')): car(x, z + rng.normal(0, .08), c, rng.normal(0, .02) + (math.pi if z > 17 else 0))
car(-2.55, 10.2, '#4c5560', math.pi / 2 + .04); car(4.35, 10.4, '#6b2f2c', math.pi / 2 - .05)
for z, c in ((26, '#4a5560'), (33, '#6b3a34'), (47, '#77756f')): car(14.1, z, c, math.pi / 2)
# ---- houses ----
def T(x, z, n, ry=0): terrace(x * K, z * K, n, ry)
T(8.6, 27.4, 12, math.pi); T(66, 27.4, 10, math.pi); T(-52, 41, 11); T(16, 41, 9); T(8.6, 54, 11, math.pi); T(66, 54, 10, math.pi)
T(-62, -46.4, 5); T(-34, -46.4, 7); T(4, -46.4, 4); T(-70, -57.5, 9); T(-22, -57.5, 6); T(14, -58, 8)
# the shop on the corner, shut
f = Frame(17.9 * K, -.05, 24.35 * K, math.pi); f.box('wood', 0, .5 * K, 0, 4.6 * K, 2.2 * K, .14 * K, '#2f4a44'); f.q('glass', [(-1.9 * K, .8 * K, .08 * K), (1.0 * K, .8 * K, .08 * K), (1.0 * K, 2.2 * K, .08 * K), (-1.9 * K, 2.2 * K, .08 * K)], (.05, .06, .06)); f.box('fabric', 0, 2.75 * K, .5 * K, 4.7 * K, .1 * K, 1.1 * K, '#7a3a34')
block(34 * K, -47 * K, 26 * K, 9 * K, 19 * K, '#625e5a', p=.16); block(60 * K, -46 * K, 12 * K, 11 * K, 27 * K, '#575b60', p=.16)
# ---- the works, next door ----
def big(x, z, w, d, h, col, ry, roof='#3f4346'):
    f = Frame(x * K, -.05, z * K, ry); f.box('metal', 0, 0, 0, w * K, h * K, d * K, col, scale=3, skip='t'); n = max(1, round(w / 11))
    for i in range(n): X = (i - (n - 1) / 2) * w / n; g_ = Frame(*f.p(X * K, 0, 0), ry); g_.gable(w / n * K, d * K, h * K, 2.1 * K, roof, ov=.1 * K, mat='metal', wall='#5c5a56', ridge='z'); f.box('metal', X * K, 0, (d / 2 + .05) * K, 4.4 * K, 4.6 * K, .1 * K, '#2c3034', scale=3); [f.box('metal', X * K, (.4 + j * .46) * K, (d / 2 + .11) * K, 4.3 * K, .05 * K, .04 * K, '#454a4e') for j in range(9)]
    for i in range(int(w / 3.2)): X = (i - (int(w / 3.2) - 1) / 2) * 3.2; f.win(X * K, (h - 1.5) * K, (d / 2 + .02) * K, 2.2 * K, .8 * K, 's', rng.random() < .12, (.42, .55, .7))
    f.box('metal', (-w / 2 + 1.6) * K, 0, (d / 2 + .06) * K, 1.0 * K, 2.1 * K, .1 * K, '#6a4a34'); p = f.p((-w / 2 + 1.6) * K, 3.0 * K, (d / 2 + .5) * K); LAMPS.append((p[0], p[1], p[2], 'w')); f.box('metal', (-w / 2 + 1.6) * K, 3.0 * K, (d / 2 + .2) * K, .5 * K, .16 * K, .4 * K, '#2c2e30'); return f
big(40, 0, 24, 22, 7.6, '#59636a', -math.pi / 2); big(-58, 2, 20, 18, 6.4, '#6a5a4e', math.pi / 2)
for x, z, c, r in ((21.2, -6.4, '#7a4a30', 0), (21.2, -3.6, '#3a5a6a', 0), (21.6, 5.4, '#8a7a3a', .1)): B('metal', x, 0, z, 6.0, 2.5, 2.4, c, math.pi / 2 * (r > 0) + r, .05, scale=3); [B('metal', x + (i - 7) * .4, .15, z + 1.22, .12, 2.2, .05, c) for i in range(15) if r == 0]
B('wood', 25.4, 0, 9.6, 1.2, .9, 1.2, '#6a5238'); B('wood', 26.9, 0, 9.9, 1.2, .45, 1.2, '#6a5238', .2); B('metal', 22, 0, 10.4, 3.6, 1.2, 1.7, '#8a6a2a', .06, .05)
for x, z in ((-8.3, 8.5), (8.5, 8.1)): LAMPS.append((x * K, 3.5 * K - .05, z * K, 's'))   # the yard's own two lamps, modelled with the building
# ---- the substation, humming ----
flat('concrete', -31, -7.6, -19.6, 8.4, .08, '#5a5852')
for x in np.arange(-31, -19.4, 1.9): [C('metal', x, 0, z, .04, 2.3, '#6a6d6a', 5) for z in (-7.8, 8.6)]
for z in np.arange(-7.8, 8.7, 1.82): [C('metal', x, 0, z, .04, 2.3, '#6a6d6a', 5) for x in (-31.2, -19.4)]
for y in (.6, 1.2, 1.8, 2.25): W([(-31.2, y, -7.8), (-19.4, y, -7.8)], .016, '#8a8d88', 'metal'); W([(-31.2, y, 8.6), (-19.4, y, 8.6)], .016, '#8a8d88', 'metal'); W([(-31.2, y, -7.8), (-31.2, y, 8.6)], .016, '#8a8d88', 'metal'); W([(-19.4, y, -7.8), (-19.4, y, 8.6)], .016, '#8a8d88', 'metal')
B('paper', -19.3, 1.2, 1.5, .04, .5, .5, '#c9a53a')
for z in (-4.4, 0, 4.6):
    B('metal', -26, .1, z, 2.6, 2.2, 2.0, '#59645e', bev=.05); [B('metal', -26 + s * 1.5, .4, z + (i - 3) * .27, .3, 1.7, .06, '#4b554f') for s in (1, -1) for i in range(7)]; C('metal', -26, 2.4, z - .75, .28, .9, '#59645e', 10); [C('tile', -26 + (i - 1) * .7, 2.3, z + .3, .11, .75, '#7a4a34', 8, .07) for i in range(3)]
for x in (-29.4, -22): [B('metal', x, 0, z, .16, 5.4, .16, '#6d706d') for z in (-6, 0, 6)]; B('metal', x, 5.3, 0, .16, .16, 12.4, '#6d706d')
for z in (-4.4, 0, 4.6): [W([(-29.4, 5.2, z + (i - 1) * .6), (-26 + (i - 1) * .7, 3.1, z + .3), (-22, 5.2, z + (i - 1) * .6)], .018) for i in range(3)]
B('brick', -22.2, 0, -5.4, 2.6, 2.5, 2.4, '#6b5146', scale=2); B('concrete', -22.2, 2.5, -5.4, 2.9, .14, 2.7, '#66635c'); L(-20.4, 7.4, 5.0, 'w')
def pylon(x, z, h=26, s=1.):
    def leg(t, q): w = 2.6 * (1 - t) ** 1.35 + .35; return (x + q[0] * w, h * t, z + q[1] * w)
    N = 9
    for q in ((1, 1), (1, -1), (-1, -1), (-1, 1)): W([leg(i / N, q) for i in range(N + 1)], .07, '#6d706d', 'metal')
    for i in range(N):
        for a, b in (((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1)), ((-1, 1), (1, 1))): W([leg(i / N, a), leg((i + 1) / N, b)], .035, '#6d706d', 'metal')
    for t, w in ((.72, 4.4), (.84, 3.6), (.95, 2.6)): B('metal', x, h * t, z, .14, .14, w * 2, '#6d706d'); [C('tile', x, h * t - .9, z + k * w, .08, .9, '#5a4a40', 6) for k in (1, -1)]
pylon(-44, -8); pylon(-46, 66, 26); pylon(-42, -78, 26)
for t, w in ((.72, 4.4), (.84, 3.6), (.95, 2.6)):
    for k in (1, -1): W([(-44, 26 * t - .9, -8 + k * w), (-45, 26 * t - 4.4, 28 + k * w), (-46, 26 * t - .9, 62 + k * w)], .03); W([(-44, 26 * t - .9, -8 + k * w), (-43, 26 * t - 4, -44), (-42, 26 * t - .9, -76 + k * w)], .03)
W([(-44, 18, -8), (-36, 9, -4), (-29.4, 5.4, 0)], .03)
# telegraph poles along the lane, and their wires
for a in range(-5, 6): x = a * 15 + 3; C('wood', x, 0, -36.2, .11, 7.6, '#4a3a2c', 6, .08); B('wood', x, 7.0, -36.2, .1, .1, 1.6, '#4a3a2c'); [W([(x, 7.1, -36.2 + k), (x + 7.5, 6.6, -36.2 + k), (x + 15, 7.1, -36.2 + k)], .014) for k in (-.6, .6)]
# a gasholder and a chimney, for something to look at on the skyline
gx_, gz_ = -50, -31 - 22
for i in range(14): a = i * math.pi / 7; C('metal', gx_ + 9 * math.cos(a), 2, gz_ + 9 * math.sin(a), .16, 15, '#5e5248', 5)
C('metal', gx_, 2, gz_, 8.3, 8, '#6b5a4c', 30); [W([(gx_ + 9 * math.cos(a), y, gz_ + 9 * math.sin(a)) for a in np.linspace(0, 6.283, 15)], .12, '#5e5248', 'metal') for y in (7, 12, 16.8)]
C('brick', 74, 0, -20, 2.0, 30, '#6b4a3e', 14, 1.2); Q('led', [(73.6, 30.1, -19.6), (74.4, 30.1, -19.6), (74.4, 30.1, -20.4), (73.6, 30.1, -20.4)], (.98, .10, .05), 1, [(3.3, 9.1)] * 4)
# allotments between the substation and the street
for i in range(5): B('carpet', -46 + i * 4.4, .02, 9.4, 3.2, .16, 4.6, hexs('#3a2f26', .8 + .4 * rng.random()), scale=2.4)
f = Frame(-36 * K, -.05, 3.2 * K, .2); f.box('wood', 0, 0, 0, 2.4 * K, 1.9 * K, 1.8 * K, '#5a4a38', scale=3); f.gable(2.4 * K, 1.8 * K, 1.9 * K, .6 * K, '#33353b', wall='#5a4a38'); f = Frame(-41 * K, -.05, 3.4 * K, .1); f.box('glass', 0, 0, 0, 3.6 * K, 1.8 * K, 2.4 * K, (.05, .07, .07)); f.gable(3.6 * K, 2.4 * K, 1.8 * K, .9 * K, '#2b3536', mat='glass', wall='#2b3536')
hedge(-50 * K, 12.2 * K, -18.4 * K, 12.2 * K); hedge(-83 * K, -35.2 * K, 83 * K, -35.0 * K); hedge(-82 * K, 35 * K, 8 * K, 35 * K); hedge(16.4 * K, 35 * K, 82 * K, 35 * K)
# ---- trees ----
def limb(a, b, ra, rb, col):   # one tapering three-sided stick
    a, b = np.array(a), np.array(b); d = b - a; d = d / (np.linalg.norm(d) + 1e-9); u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u); A = [a + ra * (u * math.cos(t) + v * math.sin(t)) for t in (0, 2.094, 4.189)]; B_ = [b + rb * (u * math.cos(t) + v * math.sin(t)) for t in (0, 2.094, 4.189)]
    for k in range(3): Q('wood', [A[k], B_[k], B_[(k + 1) % 3], A[(k + 1) % 3]], col, 1)
def bare(x, z, h):   # a winter tree: nothing on it, and it's reaching for something
    col = hexs('#4a4038', .75 + .4 * rng.random())
    def grow(p, d, l, r, n):
        q = p + d * l; limb(p, q, r, r * .66, col)
        if n == 0: return
        for k in range(3 if n > 1 else 2): a = rng.random() * 6.283; s = .48 + .32 * rng.random(); e = d + s * np.array([math.cos(a), .12 + .3 * rng.random(), math.sin(a)]); e[1] = max(e[1], .1); e /= np.linalg.norm(e); grow(p + d * l * (.62 + .38 * (k == 0) + .2 * rng.random() * (k > 0)), e, l * (.62 + .16 * rng.random()), r * .60, n - 1)
    grow(np.array([x, 0., z]), np.array([rng.normal(0, .05), 1., rng.normal(0, .05)]), h * .36, h * .021, 4)
for x, z, h in ((-18.9, -10.2, 9), (-18.3, 10.2, 7.5), (18.9, 11.6, 8), (32.4, -11.6, 9), (-35, -10.5, 10), (-38.5, -11, 8), (-51, 11, 9), (-33.4, 10.6, 7), (56, 10, 10), (58, -8, 9), (62, 6, 8), (52, -11.6, 8), (-71, 8, 10), (-74, -6, 9), (-24, 11, 6.5), (2.4, 34.6, 8), (-20, 35, 9), (31, 34.8, 8.5)): bare(x, z, h)
for i in range(150):
    x, z = rng.uniform(-82, 82), rng.choice([rng.uniform(-38.6, -35.6), rng.uniform(-54, -50.4), rng.uniform(-68, -60), rng.uniform(33, 37), rng.uniform(47, 50), rng.uniform(59, 68)])
    if abs(x - 12) < 5.5 and z > 0 or math.hypot(x - gx_, z - gz_) < 12 or 18 < x < 68 and -54 < z < -41: continue
    tree(x * K, z * K, .85 + .6 * rng.random())
for x in range(-7, 8): tree((x * 11 + rng.normal(0, 2)) * K, (-33.6 + rng.normal(0, .4)) * K, .7 + .4 * rng.random())
# ---- written out full size ----
def grow(out):
    for (r, m, g), p in prim.parts.items(): pass
