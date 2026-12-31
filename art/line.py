"""THE LINE as a night-time model railway. Same axes as the room: x right, z towards you, y up."""
import numpy as np, math
from prim import *
import prim
rng = np.random.default_rng(23); sx = lambda i: (i - 2.5) * 6.4; rz = lambda i: 2.35 + (i - 1) * .52
def G(grp): prim.ctx['room'] = 'control'; prim.ctx['grp'] = grp
G('base'); LAMPS = []; SPOTS = []; WIN = [0]
def hexs(h, k=1): return [c * k for c in hexc(h)]
def smooth(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def n2(x, z): return math.sin(x * .7 + z * .3) * .5 + math.sin(x * .31 - z * .9 + 2) * .5
def H(x, z):
    back = smooth(-5.2, -7.6, z) * (1.0 + .5 * n2(x, z)); front = smooth(3.0, 9.5, z) * smooth(3, 7, x) * (.35 + .35 * n2(x + 5, z)); tun = smooth(-17.4, -18.6, x) * (1 - smooth(2.4, 3.8, abs(z + .25))) * 1.5; shore = smooth(15.2, 17.4, x) * (.42 + .1 * n2(x, z)); flat = -.05
    return flat + max(back, 0) * (1 - smooth(14, 17, x)) + max(front, 0) * (1 - smooth(14, 17, x)) + tun - shore * (1 if abs(z + .25) > 1.3 or x > 18.6 else .0)
class Frame:
    """Build something facing any way, in its own space."""
    def __init__(s, x, y, z, ry=0): s.o = np.array([x, y, z]); s.c, s.s = math.cos(ry), math.sin(ry); s.ry = ry
    def p(s, x, y, z): return (s.o[0] + x * s.c + z * s.s, s.o[1] + y, s.o[2] - x * s.s + z * s.c)
    def q(s, mat, P, col, scale=.9, uv=None): quad(mat, [s.p(*a) for a in P], hexc(col) if isinstance(col, str) else col, scale, uv)
    def box(s, mat, x, y, z, w, h, d, col, bev=0, **k): a = s.p(x, y, z); box(mat, a[0], a[1], a[2], w, h, d, col, s.ry, bev, k.pop('scale', .9), **k)
    def win(s, x, y, z, w, h, face='s', lit=None, col=None):
        lit = rng.random() < .34 if lit is None else lit; WIN[0] += 1; i = (WIN[0] * .137 % 97, WIN[0] * .291 % 89); d = {'s': (1, 0, 0, 1), 'n': (-1, 0, 0, -1), 'e': (0, -1, 1, 0), 'w': (0, 1, -1, 0)}[face]; a, b = d[0] * w / 2, d[1] * w / 2; ox, oz = d[2] * .006, d[3] * .006
        P = [(x - a + ox, y, z - b + oz), (x + a + ox, y, z + b + oz), (x + a + ox, y + h, z + b + oz), (x - a + ox, y + h, z - b + oz)]
        if lit: s.q('led', P, col or [(.95, .52, .2), (.9, .62, .32), (.75, .66, .45), (.42, .55, .7)][int(rng.choice(4, p=[.45, .3, .17, .08]))], .9, [i] * 4)
        else: s.q('glass', P, (.02, .025, .03))
    def gable(s, w, d, y, r, col, ov=.05, mat='tile', wall='#6b4a3e', ridge='x'):
        W_, D_ = w / 2 + (0 if ridge == 'x' else ov), d / 2 + (ov if ridge == 'x' else 0); t = .025
        if ridge == 'x':
            for k in (1, -1): s.q(mat, [(-W_ * k, y - .02, D_ * k), (W_ * k, y - .02, D_ * k), (W_ * k, y + r, 0), (-W_ * k, y + r, 0)], col, 1.6)
            for k in (1, -1): s.q('brick', [(w / 2 * k, y, d / 2 * k), (w / 2 * k, y, -d / 2 * k), (w / 2 * k, y + r - .015, 0)], wall, 1.6)
        else:
            for k in (1, -1): s.q(mat, [(W_ * k, y - .02, D_ * k), (W_ * k, y - .02, -D_ * k), (0, y + r, -D_ * k), (0, y + r, D_ * k)], col, 1.6)
            for k in (1, -1): s.q('brick', [(-w / 2 * k, y, d / 2 * k), (w / 2 * k, y, d / 2 * k), (0, y + r - .015, d / 2 * k)], wall, 1.6)
BR = ['#7a4c3c', '#6b4438', '#83604a', '#5e4a44', '#8a7560']; RF = ['#34343c', '#2d3038', '#3d3532', '#45362f']
# --- ground -----------------------------------------------------------
st = .5
for i in range(int(42 / st)):
    for j in range(int(17 / st)):
        x, z = -21 + i * st, -7 + j * st; m = (x + st / 2, z + st / 2); P = [(x, H(x, z + st), z + st), (x + st, H(x + st, z + st), z + st), (x + st, H(x + st, z), z), (x, H(x, z), z)]
        town = smooth(-7, -11, m[0]) * (1 - smooth(-5.6, -7, m[1])); g = hexs('#46553a', .75 + .35 * rng.random()); f = hexs('#5a5236', .8 + .3 * rng.random()); t = hexs('#4a4a4a', .85 + .25 * rng.random()); a = .5 + .5 * n2(m[0] * 1.7, m[1] * 1.3); c = [(g[k] * (1 - a * .5) + f[k] * a * .5) * (1 - town) + t[k] * town for k in range(3)]
        sand = smooth(15.6, 16.8, m[0]); s_ = hexs('#7d6f55'); c = [c[k] * (1 - sand) + s_[k] * sand for k in range(3)]; quad('carpet', P, c, .8)
quad('glass', [(15.4, -.27, 10), (21, -.27, 10), (21, -.27, -7), (15.4, -.27, -7)], (.03, .05, .07), .5)
# the cut edge of the model, and the table it stands on
for i in range(84):
    x = -21 + i * .5
    for z, k in ((10, 1), (-7, -1)): a, b = (x, x + .5) if k > 0 else (x + .5, x); quad('concrete', [(a, -.62, z), (b, -.62, z), (b, H(b, z), z), (a, H(a, z), z)], hexs('#4a3a2c', .8 + .3 * rng.random()), 1)
for j in range(34):
    z = -7 + j * .5
    for x, k in ((21, 1), (-21, -1)): a, b = (z + .5, z) if k > 0 else (z, z + .5); quad('concrete', [(x, -.62, a), (x, -.62, b), (x, H(x, b), b), (x, H(x, a), a)], hexs('#4a3a2c', .8 + .3 * rng.random()), 1)
for x, z, w, d in ((0, 10.22, 42.9, .44), (0, -7.22, 42.9, .44), (21.22, 1.5, .44, 17), (-21.22, 1.5, .44, 17)): box('wood', x, -1.0, z, w, .5, d, '#4a2f20', bev=.04, scale=.5)
box('dark', 0, -1.35, 1.5, 41, .4, 16, '#141216', bev=.02)
# --- railway ----------------------------------------------------------
def track(x0, z0, x1, z1, bal=True, step=.2):
    L = math.hypot(x1 - x0, z1 - z0); f = Frame((x0 + x1) / 2, -.045, (z0 + z1) / 2, -math.atan2(z1 - z0, x1 - x0))
    if bal: a, b = L / 2, .34; f.q('concrete', [(-a, .035, .27), (a, .035, .27), (a, .035, -.27), (-a, .035, -.27)], '#57504a', 1.7); [f.q('concrete', [(-a * k, 0, b * k), (a * k, 0, b * k), (a * k, .035, .27 * k), (-a * k, .035, .27 * k)], '#4a443f', 1.7) for k in (1, -1)]
    for i in range(int(L / step)): f.box('wood', -L / 2 + (i + .5) * step, .034, 0, .075, .018, .36, hexs('#4b3f36', .8 + .35 * rng.random()))
    for k in (1, -1): f.box('metal', 0, .05, .1 * k, L, .026, .018, '#b0a79c')
    f.box('metal', 0, .06, .19, L, .014, .014, '#7c6a58')
track(-19.4, 0, sx(5) + 1.4, 0); track(-19.4, -.5, sx(5) + 1.4, -.5)
for z in (0, -.5): box('wood', sx(5) + 1.45, 0, z, .07, .16, .32, '#7a2a22', bev=.008)
# tunnel in the west
f = Frame(-17.75, -.05, -.25, 0); f.box('brick', 0, .72, 0, .16, .62, 1.7, '#5c4338'); [f.box('brick', 0, 0, k * .68, .16, .75, .34, '#5c4338') for k in (1, -1)]; f.box('concrete', .02, 1.32, 0, .24, .07, 1.86, '#6d655a', bev=.01); quad('dark', [(-17.95, -.04, .27), (-17.95, -.04, -.77), (-17.95, .74, -.77), (-17.95, .74, .27)], hexc('#050507'))
def lamp(x, z, h=.8, col='s', y=None, arm=0): y = H(x, z) if y is None else y; cyl('metal', x, y, z, .013, h, '#2c2e30', 5, .009); box('metal', x + arm / 2, y + h, z, .05 + abs(arm), .02, .05, '#2c2e30', bev=0); c = (.98, .55, .2) if col == 's' else (.92, .9, .78); quad('led', [(x + arm - .035, y + h - .003, z - .028), (x + arm + .035, y + h - .003, z - .028), (x + arm + .035, y + h - .003, z + .028), (x + arm - .035, y + h - .003, z + .028)], c, .5, [(3.3, 9.1)] * 4); cyl("led", x + arm, y + h - .03, z, .032, .026, c, 8); LAMPS.append((x + arm, y + h - .06, z, col))
def road(x0, z0, x1, z1, w=.42):
    n = max(1, int(math.hypot(x1 - x0, z1 - z0) / .5)); dx, dz = x1 - x0, z1 - z0; l = math.hypot(dx, dz); u = (-dz / l * w / 2, dx / l * w / 2)
    for i in range(n):
        a, b = i / n, (i + 1) / n; A, B = (x0 + dx * a, z0 + dz * a), (x0 + dx * b, z0 + dz * b); e = .012; P = [(A[0] + u[0], max(H(*A), H(A[0] + u[0], A[1] + u[1])) + e, A[1] + u[1]), (B[0] + u[0], max(H(*B), H(B[0] + u[0], B[1] + u[1])) + e, B[1] + u[1]), (B[0] - u[0], max(H(*B), H(B[0] - u[0], B[1] - u[1])) + e, B[1] - u[1]), (A[0] - u[0], max(H(*A), H(A[0] - u[0], A[1] - u[1])) + e, A[1] - u[1])]
        if np.cross(np.subtract(P[1], P[0]), np.subtract(P[2], P[0]))[1] < 0: P = P[::-1]
        quad('concrete', P, hexs('#2c2d31', .9 + .2 * rng.random()), 1.4)
road(-17.2, -1.75, 14.6, -1.75); road(-17.2, -4.35, 14.2, -4.35); [road(x, -1.75, x, -4.35, .36) for x in (-14.2, -7.6, -.4, 6.4, 12.4)]; road(6.4, -1.75, 6.4, 9.6, .38); road(-19.8, 2.0, -8.4, 2.0); road(-13.2, 2.0, -13.2, 9.4, .38); road(6.4, 2.6, 15, 3.2, .34)
for x in np.arange(-16.4, 14.4, 2.15): lamp(x, -2.02 if int(x * 3) % 2 else -1.5, arm=0, h=.62)
for x in np.arange(-15.6, 13.8, 2.9): lamp(x, -4.08, h=.6)
for z in (3.1, 5.2, 7.6): lamp(6.66, z, h=.62); lamp(-12.94, z, h=.62)
for x in (-18.4, -16.2, -11, -9): lamp(x, 1.76, h=.62)
# level crossing
for z, k in ((.62, 1), (-1.12, -1)): cyl('metal', 6.4 + .26 * k, -.04, z, .015, .2, '#ddd6c8', 6); f = Frame(6.4 + .26 * k, .13, z, 0 if k < 0 else math.pi); [f.box('plastic', .05 + i * .085, 0, 0, .085, .018, .018, '#c83a30' if i % 2 else '#e8e2d2') for i in range(6)]
quad('concrete', [(6.2, .024, .36), (6.6, .024, .36), (6.6, .024, -.86), (6.2, .024, -.86)], hexc('#37373b'))
# --- buildings --------------------------------------------------------
def terrace(x, z, n, ry=0, w=.56, d=.6, h=.56):
    wall = BR[rng.integers(5)]; roof = RF[rng.integers(4)]; y = min(H(x, z), H(x + n * w * math.cos(ry), z - n * w * math.sin(ry))) - .02
    base = Frame(x, y, z, ry)
    for i in range(n):
        c = base.p((i + .5) * w, 0, 0); f = Frame(c[0], y, c[2], ry); col = hexs(wall, .85 + .3 * rng.random()); f.box('brick', 0, 0, 0, w, h, d, col, scale=1.7, skip='t'); f.gable(w, d, h, .27, hexs(roof, .85 + .3 * rng.random()), wall=wall); f.box('brick', w / 2 - .05, h + .1, -.02, .09, .26, .13, wall, scale=2); cyl('brick', *f.p(w / 2 - .05, h + .36, -.02), .02, .05, '#8a5a40', 6)
        for k, s in ((1, 's'), (-1, 'n')): z_ = d / 2 * k; f.win(-.13, .34, z_, .11, .13, s); f.win(.12, .34, z_, .11, .13, s); f.win(.1, .08, z_, .15, .15, s); f.q('wood', [(-.17 - .05 * k, .0, z_ + .005 * k), (-.17 + .05 * k, 0, z_ + .005 * k), (-.17 + .05 * k, .21, z_ + .005 * k), (-.17 - .05 * k, .21, z_ + .005 * k)], ['#5a2a2a', '#2a3a4a', '#2f4a34', '#3a3a3a'][rng.integers(4)])
        f.box('brick', 0, 0, d / 2 + .16, w, .08, .025, wall, scale=2)
for x, n in ((-9.2, 6), (-5.4, 0), (.4, 7), (4.75, 2), (7.2, 7), (12.9, 3)):
    if n: terrace(x, -2.55, n)
for x, n in ((-7.1, 5), (-3.8, 5), (.3, 8), (7.0, 6), (10.7, 3)): terrace(x, -3.72, n)
for x, n in ((-6.9, 7), (-1.9, 5), (1.7, 7), (6.9, 7), (11.4, 4)): terrace(x, -4.98, n)
for x, z, n in ((-19.6, 2.75, 6), (-16.0, 2.75, 4), (-19.2, 4.3, 9), (-12.5, 9.0, 5), (-12.5, 7.4, 5)): terrace(x, z, n)
def block(x, z, w, d, h, col, fl=.24, p=.3):
    f = Frame(x, H(x, z) - .03, z); f.box('concrete' if rng.random() < .6 else 'brick', 0, 0, 0, w, h, d, col, bev=.01, scale=1.2); f.box('concrete', 0, h, 0, w + .03, .04, d + .03, '#55534f', bev=0); f.box('metal', w * .2, h + .04, -d * .1, w * .3, .14, d * .3, '#6a6d70', bev=.01); nx, nz = int(w / .2), int(d / .2)
    for i in range(int((h - .12) / fl)):
        for j in range(nx): xx = (j - (nx - 1) / 2) * .2; f.win(xx, .12 + i * fl, d / 2, .12, .13, 's', rng.random() < p); f.win(xx, .12 + i * fl, -d / 2, .12, .13, 'n', rng.random() < p)
        for j in range(nz): zz = (j - (nz - 1) / 2) * .2; f.win(w / 2, .12 + i * fl, zz, .12, .13, 'e', rng.random() < p); f.win(-w / 2, .12 + i * fl, zz, .12, .13, 'w', rng.random() < p)
for x, z, w, d, h, c in ((-16.4, -2.75, 1.1, .9, 1.9, '#6e6a66'), (-15.1, -2.8, .9, 1.0, 1.3, '#7a5a4a'), (-13.3, -2.8, 1.0, 1.0, 2.7, '#5d6268'), (-11.9, -2.7, 1.1, .8, 1.5, '#76685a'), (-10.5, -2.8, .9, .9, 1.05, '#6a4a40'), (-16.2, -5.2, 1.2, .9, 2.3, '#66605c'), (-14.6, -5.3, 1.1, 1.0, 1.6, '#5a5f66'), (-13.1, -5.25, .9, .9, 3.1, '#6f6a62'), (-11.7, -5.2, 1.2, .9, 1.2, '#7a5a4a'), (-10.2, -5.1, 1.0, .8, 1.75, '#62605c'), (-8.8, -5.1, 1.0, .7, .95, '#6b4438'), (-17.9, -5.0, .8, .8, 1.4, '#5a5450'), (-12.6, -6.4, 1.3, .7, 2.0, '#575b60')): block(x, z, w, d, h, c)
def shed(x, z, w, d, h, col, ry=0): f = Frame(x, H(x, z) - .03, z, ry); f.box('metal', 0, 0, 0, w, h, d, col, scale=.7, skip='t'); f.gable(w, d, h, .28, '#4a4e50', mat='metal', wall='#5c5a56'); f.box('metal', 0, 0, d / 2 + .005, .5, h * .75, .02, '#2f3338'); f.win(w * .32, h * .5, d / 2 + .004, .3, .1, 's', True, (.8, .8, .62)); return f
shed(-17.6, 6.4, 2.6, 1.5, .8, '#59636a'); shed(-17.4, 8.5, 2.9, 1.3, .7, '#6a5a4e'); shed(-14.7, 6.2, 1.4, 1.7, .6, '#4f5a50')
# gasholder
for i in range(12): a = i * math.pi / 6; cyl('metal', -10.6 + 1.0 * math.cos(a), -.05, 4.6 + 1.0 * math.sin(a), .022, 1.75, '#5e5248', 5)
cyl('metal', -10.6, -.05, 4.6, .92, 1.05, '#6b5a4c', 28); 
for y in (.6, 1.2, 1.7): cable([(-10.6 + 1.0 * math.cos(a), y, 4.6 + 1.0 * math.sin(a)) for a in np.linspace(0, 6.283, 13)], .016, '#5e5248', 'metal')
# church and its yard
f = Frame(9.0, H(9.0, 5.4) - .04, 5.4, .3); f.box('concrete', 0, 0, 0, 1.5, .6, .66, '#6f6a5e', scale=1.4, skip='t'); f.gable(1.5, .66, .6, .42, '#33353b', wall='#6f6a5e'); f.box('concrete', -.98, 0, 0, .5, 1.25, .5, '#6a6559', scale=1.4); T = [(-1.23, 1.25, .25), (-.73, 1.25, .25), (-.73, 1.25, -.25), (-1.23, 1.25, -.25)]
for i in range(4): f.q('tile', [T[i], T[(i + 1) % 4], (-.98, 2.3, 0)], '#2f3138', 1.6)
for i in range(4): f.win(-.5 + i * .35, .16, .33, .1, .3, 's', i == 2, (.8, .4, .5))
f.win(-.98, .85, .25, .12, .2, 's', False)
for i in range(26): x, z = 8.1 + rng.random() * 2.6, 6.2 + rng.random() * 1.2; box('concrete', x, H(x, z) - .02, z, .07, .13, .025, hexs('#77736a', .7 + .5 * rng.random()), .3 + rng.normal(0, .15), 0)
# farm, hedges
f = Frame(12.6, H(12.6, 6.6) - .03, 6.6, -.4); f.box('brick', 0, 0, 0, 1.0, .55, .6, '#6f5444', scale=1.7, skip='t'); f.gable(1.0, .6, .55, .32, '#3d3532'); f.win(-.2, .3, .3, .13, .14, 's', True); f.win(.2, .08, .3, .13, .16, 's', False); shed(14.1, 7.3, 1.5, .8, .5, '#4a3a34', -.4)
def hedge(x0, z0, x1, z1):
    n = int(math.hypot(x1 - x0, z1 - z0) / .22)
    for i in range(n): t = (i + .5) / n; x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t; h = .12 + .1 * rng.random(); box('fabric', x + rng.normal(0, .02), H(x, z) - .03, z + rng.normal(0, .02), .24, h, .15 + .06 * rng.random(), hexs('#2c3a26', .7 + .5 * rng.random()), -math.atan2(z1 - z0, x1 - x0) + rng.normal(0, .15), .03)
hedge(1.6, 4.4, 6.0, 4.6); hedge(1.6, 7.0, 6.0, 7.2); hedge(7.0, 8.4, 15, 8.2); hedge(10.6, 3.6, 10.9, 8.2); hedge(1.6, 2.4, 1.6, 9.6); hedge(3.9, 4.5, 3.7, 9.7); hedge(-1, -6.1, 14, -6.3)
def tree(x, z, s=1):
    y = H(x, z) - .04; h = (.5 + .4 * rng.random()) * s; cyl('wood', x, y, z, .03 * s, h * .5, '#3a2c22', 5, .02 * s); k = rng.random()
    if k < .45:   # fir
        for i in range(3): cyl('fabric', x + rng.normal(0, .01), y + h * (.25 + .27 * i), z, h * (.34 - .08 * i), h * .42, hexs('#22342a', .7 + .5 * rng.random()), 7, .01, cap=False)
    else:         # a round one, in leaf
        g_ = hexs(['#33472c', '#3c4a2a', '#2c4030'][int(rng.integers(3))], .7 + .5 * rng.random()); r = h * (.30 + .08 * rng.random()); q = rng.random() * 3
        for a_, b_, ya, yb in ((.55, 1.0, .34, .52), (1.0, .92, .52, .80), (.92, .45, .80, 1.02), (.45, .05, 1.02, 1.12)): cyl('fabric', x, y + h * ya, z, r * a_, h * (yb - ya), [c * (.7 + .4 * ya) for c in g_], 8, r * b_, cap=False)
        for k_ in range(2): a_ = q + k_ * 2.4; cyl('fabric', x + math.cos(a_) * r * .6, y + h * .5, z + math.sin(a_) * r * .6, r * .55, h * .16, g_, 7, r * .6, cap=False); cyl('fabric', x + math.cos(a_) * r * .6, y + h * .66, z + math.sin(a_) * r * .6, r * .6, h * .16, g_, 7, r * .1, cap=False)
for i in range(84):
    x, z = -20 + rng.random() * 35, (-6.7 + rng.random() * .95) if i % 2 else 2.4 + rng.random() * 7.2
    if z > 1 and (-21 < x < 1.4 or 5.9 < x < 6.9 or 7.8 < x < 10.7 and 4.6 < z < 7.6): continue
    tree(x, z, 1 + .4 * rng.random())
for x, z in ((-4.4, -1.3), (.9, -1.15), (4.9, 1.7), (7.3, 1.2), (12.3, 1.4), (12.8, -1.15), (-12.2, 1.35), (-7.2, -1.15), (1.0, 1.9), (13.4, 1.8)): tree(x, z, .95)
for x in np.arange(-19.2, -8.6, .52): pass
# --- stations ---------------------------------------------------------
def station(i):
    X = sx(i); big = i == 0; small = i in (1, 3, 5); L = 3.0 if big else 2.7
    for z, d in ((.66, .62), (-1.13, .5)): box('concrete', X, -.05, z, L, .21, d, '#777065', bev=.01, scale=1.2); s = -1 if z > 0 else 1; box('paper', X, .161, z + s * (d / 2 - .045), L, .002, .035, '#d8b93a', bev=0); [quad('concrete', [(X + k * (L / 2 + .32), -.045, z + .5 * d * k), (X + k * (L / 2 + .32), -.045, z - .5 * d * k), (X + k * L / 2, .16, z - .5 * d * k), (X + k * L / 2, .16, z + .5 * d * k)], hexc('#6a645a'), 1.2) for k in (1, -1)]
    f = Frame(X, -.05, 1.3); w, h, d = (1.9, .95, .62) if big else (1.25, .62, .5) if not small else (.9, .5, .4); wall = ['#7a4c3c', '#83604a', '#6b4438', '#7d6a58', '#76503f', '#8a8070'][i]
    f.box('brick', 0, 0, 0, w, h, d, wall, scale=1.7, skip='t'); f.gable(w, d, h, .3, '#34363e', wall=wall); [f.box('brick', k * w * .36, h + .1, 0, .1, .32, .12, wall, scale=2) for k in (1, -1)]
    n = int(w / .26)
    for j in range(n): xx = (j - (n - 1) / 2) * .26; f.win(xx, .27, -d / 2, .12, .2, 'n', rng.random() < .75, (.95, .68, .32)); f.win(xx, .12, d / 2, .13, .2, 's', rng.random() < .6, (.95, .62, .28)); big and (f.win(xx, .62, d / 2, .1, .15, 's'), f.win(xx, .62, -d / 2, .1, .15, 'n'))
    # canopy
    cw = L * .62; f2 = Frame(X, 0, .72); f2.box('metal', 0, .62, .02, cw, .02, .56, '#4a5358'); f2.box('wood', 0, .57, -.26, cw, .06, .012, '#d8d2c0'); [cyl('metal', X + (j - 1.5) * cw / 3.4, .16, .55, .014, .46, '#3a5a4a', 6) for j in range(4)]
    for k in (-1, 0, 1): quad('led', [(X + k * cw / 3 - .12, .612, .6), (X + k * cw / 3 + .12, .612, .6), (X + k * cw / 3 + .12, .612, .64), (X + k * cw / 3 - .12, .612, .64)], (.9, .92, .8), .5, [(3.3, 9.1)] * 4); LAMPS.append((X + k * cw / 3, .58, .62, 'w'))
    for k in (-1, 1): lamp(X + k * (L / 2 - .15), .86, .5, 'w', .16); lamp(X + k * (L / 2 - .5), -1.28, .5, 'w', .16)
    for z, y in ((.90, .16), (-1.32, .16)): [cyl('metal', X - .95 + k * .3, y, z, .008, .24, '#ddd6c8', 5) for k in (-1, 1)]; box('plastic', X - .95, y + .15, z, .66, .11, .015, '#28406a', bev=0); box('paper', X - .95, y + .18, z + .009, .5, .035, .002, '#e8e2d2', bev=0); box('paper', X - .95, y + .18, z - .009, .5, .035, .002, '#e8e2d2', bev=0)
    box('wood', X + .55, .16, -1.28, .5, .1, .1, '#5a3d2a', bev=.005); box('glass', X - .2, .16, -1.24, .8, .42, .22, (.03, .05, .06), bev=.01); box('metal', X - .2, .58, -1.22, .88, .02, .3, '#3a4a44', bev=0)
    if not small or i == 1:   # footbridge
        bx = X + L / 2 - .45
        for z in (.98, -1.42): box('metal', bx, .16, z, .2, .84, .2, '#44564e', bev=.008)
        box('metal', bx, .92, -.22, .22, .03, 2.5, '#44564e', bev=0); [box('metal', bx + k * .11, .95, -.22, .012, .17, 2.5, '#5a7064', bev=0) for k in (1, -1)]
        for z, k in ((.98, 1), (-1.42, 1)):
            for j in range(8): box('metal', bx - .14 - j * .075, .16 + .76 * (1 - (j + 1) / 9), z, .08, .025, .18, '#55665c', bev=0)
    if big: f = Frame(X + .72, -.05, 1.3); f.box('brick', 0, 0, 0, .42, 1.75, .42, '#7a4c3c', bev=.01, scale=1.7); f.box('concrete', 0, 1.75, 0, .5, .06, .5, '#8a8272', bev=.01); [f.q('tile', [((-.23, .23, .23, -.23)[a], 1.81, (.23, .23, -.23, -.23)[a]), ((.23, .23, -.23, -.23)[a], 1.81, (.23, -.23, -.23, .23)[a]), (0, 2.25, 0)], '#33453e', 1.6) for a in range(4)]; [f.win(x, 1.36, z, .24, .24, s, True, (.85, .82, .6)) for x, z, s in ((0, .211, 's'), (0, -.211, 'n'), (.211, 0, 'e'), (-.211, 0, 'w'))]
    # signal post
    px = X + 1.5; cyl('metal', px, -.05, -.95, .02, .95, '#2c2e30', 6); box('metal', px, .78, -.95, .13, .36, .07, '#17181a', bev=.01); box('metal', px, .74, -.95, .2, .02, .16, '#3a3c3e', bev=0)
for i in range(6): station(i)
# Saltry signal box, always awake
f = Frame(-5.55, -.05, -1.42); f.box('brick', 0, 0, 0, .9, .5, .5, '#6b4438', scale=1.7); f.box('wood', 0, .5, 0, .96, .07, .56, '#cfc6b0', bev=.005); f.box('wood', 0, .57, 0, .86, .34, .46, '#3a4a40'); f.box('wood', 0, .9, 0, .98, .05, .58, '#cfc6b0', bev=.005)
for j in range(5): [f.win(-.33 + j * .165, .6, z, .13, .27, s, True, (.95, .66, .34)) for z, s in ((.235, 's'), (-.235, 'n'))]
for zz in (-.11, .11): f.win(.435, .6, zz, .15, .27, 'e', True, (.95, .66, .34)); f.win(-.435, .6, zz, .15, .27, 'w', True, (.95, .66, .34))
for a in range(4): f.q('tile', [((-.5, .5, .5, -.5)[a], .95, (.3, .3, -.3, -.3)[a]), ((.5, .5, -.5, -.5)[a], .95, (.3, -.3, -.3, .3)[a]), ((.22, .22, -.22, -.22)[a], 1.2, 0), ((-.22, .22, .22, -.22)[a], 1.2, 0)], '#33363c', 1.6)
for j in range(7): f.box('wood', -.5 - j * .075, .5 - (j + 1) * .066, .32, .08, .02, .16, '#8a8272')
LAMPS.append((-5.55, .45, -1.0, 'w'))
# --- depot ------------------------------------------------------------
quad('concrete', [(-7.7, -.03, 9.3), (.3, -.03, 9.3), (.3, -.03, 1.9), (-7.7, -.03, 1.9)], hexc('#4a4642'), 1.5)
for i in range(1, 13):
    track(-6.75, rz(i), -.95, rz(i), False, .22); box('wood', -6.8, -.03, rz(i), .08, .15, .28, '#8a2f26', bev=.01); box('concrete', -3.7, -.03, rz(i) + .26, 5.6, .035, .1, '#7c766c', bev=0)
    track(-.95, rz(i), -.35, rz(i) - .28, False, .22)
track(sx(2) + .5, .1, -.35, 2.0, False); track(-.35, 2.0, -.35, 8.6, False)
for x, z in ((-7.35, 2.1), (-7.35, 5.5), (-7.35, 9.0), (.12, 9.0), (.12, 5.4), (.12, 2.7)):
    cyl('metal', x, -.03, z, .035, 1.9, '#6d7276', 6, .02); box('metal', x, 1.87, z, .34, .07, .12, '#4a4e52', bev=.01); s = 1 if x < -3 else -1
    for k in (-1, 0, 1): quad('led', [(x + s * .05 + k * .1 - .04, 1.862, z - .05), (x + s * .05 + k * .1 + .04, 1.862, z - .05), (x + s * .05 + k * .1 + .04, 1.862, z + .05), (x + s * .05 + k * .1 - .04, 1.862, z + .05)], (.93, .92, .8), .5, [(3.3, 9.1)] * 4)
    SPOTS.append((x, 1.84, z))
f = Frame(-8.35, -.05, 5.6, math.pi / 2); f.box('metal', 0, 0, 0, 5.2, 1.05, 1.1, '#59646a', scale=.7, skip='t'); f.gable(5.2, 1.1, 1.05, .34, '#454a50', mat='metal', wall='#5a646a'); [f.box('metal', -2 + j * 1.0, 0, .555, .62, .72, .02, '#2f3a42' if j != 2 else '#c9a24d') for j in range(5)]; [f.win(-2.4 + j * .5, .82, .555, .34, .13, 's', j in (2, 3, 4, 7), (.85, .88, .72)) for j in range(10)]
for j, x in enumerate((-6.6, -5.5, -4.4)): f = Frame(x, -.03, 9.5); f.box('metal', 0, 0, 0, .9, .4, .38, ['#7d8a8e', '#8a7a5a', '#6a7a6a'][j], bev=.01, scale=.7); f.win(-.2, .16, .19, .2, .14, 's', j == 1); f.box('wood', .22, .0, .195, .13, .3, .01, '#3a3d42')
for x in np.arange(-7.6, .3, .4): cyl('metal', x, -.04, 9.85, .008, .3, '#6a6d70', 4)
for y in (.1, .2, .26): box('metal', -3.65, y, 9.85, 7.9, .008, .008, '#6a6d70', bev=0)
for i in range(24): x, z = -7.4 + rng.random() * .5, 2.4 + rng.random() * 6; box(['wood', 'metal', 'plastic'][i % 3], x, -.03, z, .1 + .1 * rng.random(), .06 + .1 * rng.random(), .1 + .1 * rng.random(), ['#6a4a30', '#5a6266', '#2c5a7a'][i % 3], rng.random() * 3, .006)
# --- the coast --------------------------------------------------------
for i in range(34): z = -6.8 + i * .5; box('concrete', 16.9 + rng.normal(0, .12), -.4, z, .4 + .2 * rng.random(), .22 + .12 * rng.random(), .42, hexs('#5a564e', .7 + .5 * rng.random()), rng.random(), .04)
for i in range(16): box('wood', 17.4 + i * .19, -.02, 4.6, .17, .025, .5, hexs('#5a4634', .8 + .4 * rng.random()), 0, 0); i % 3 or [cyl('wood', 17.4 + i * .19, -.5, 4.6 + k * .2, .025, .5, '#3a2e24', 6) for k in (1, -1)]
cyl('plaster', 20.1, -.35, -4.9, .3, 1.75, '#b9b2a4', 14, .2); cyl('plaster', 20.1, .15, -4.9, .287, .3, '#8a3a30', 14, .27); cyl('metal', 20.1, 1.4, -4.9, .26, .03, '#3a3c3e', 14); cyl('led', 20.1, 1.45, -4.9, .1, .18, (.95, .85, .55), 8); cyl('metal', 20.1, 1.63, -4.9, .16, .14, '#33353a', 12, .01); [box('concrete', 20.1 + rng.normal(0, .3), -.45, -4.9 + rng.normal(0, .3), .5, .25, .5, hexs('#4a4640', .7 + .5 * rng.random()), rng.random() * 3, .05) for _ in range(9)]
if __name__ == '__main__': print(len(parts), 'groups', sum(len(p.p) for p in parts.values()), 'verts', sum(len(p.f) for p in parts.values()), 'tris', len(LAMPS), 'lamps', WIN)
