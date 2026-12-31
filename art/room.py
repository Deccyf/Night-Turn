"""THE ROOM, built properly. Makes the geometry, bakes three lighting states in Cycles, writes a compact file for the game.
Game axes: x right, z towards you, y up, one unit = one square. Blender: X=x, Y=-z, Z=y."""
import numpy as np, math, sys, os, json, time
W, D = 26, 14
gx = lambda x: x - W / 2 + .5
gz = lambda z: z - D / 2 + .5
rng = np.random.default_rng(11)
MATS = ['carpet', 'lino', 'concrete', 'plaster', 'wood', 'metal', 'plastic', 'paper', 'brick', 'fabric', 'glass', 'screen', 'led', 'tile', 'dark']

class Part:
    """One bag of triangles: a room, a material, and (for walls) which way it faces."""
    def __init__(s): s.p, s.n, s.uv, s.c, s.f = [], [], [], [], []
parts = {}
ctx = {'room': 'control', 'grp': 'base'}
def bag(mat): return parts.setdefault((ctx['room'], mat, ctx['grp']), Part())
def hexc(h): return [((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)]
def quad(mat, P, col, scale=.5, uv=None):
    b = bag(mat); P = np.array(P, float); n = np.cross(P[1] - P[0], P[2] - P[0]); L = np.linalg.norm(n)
    if L < 1e-9: return
    n /= L; i = len(b.p); a = np.abs(n)
    for k, p in enumerate(P):
        b.p.append(p); b.n.append(n); b.c.append(col)
        b.uv.append(uv[k] if uv else ((p[2], p[1]) if a[0] > .7 else (p[0], p[2]) if a[1] > .7 else (p[0], p[1])) if scale is None else np.array(((p[2], p[1]) if a[0] > .7 else (p[0], p[2]) if a[1] > .7 else (p[0], p[1]))) * scale)
    b.f.append((i, i + 1, i + 2)); 
    if len(P) == 4: b.f.append((i, i + 2, i + 3))
def box(mat, cx, y0, cz, w, h, d, col, ry=0, bev=.012, scale=.5, skip=''):
    """A box sitting at height y0, with a small bevel so edges catch the light."""
    col = hexc(col) if isinstance(col, str) else col; X, Y, Z = w / 2, h, d / 2; e = min(bev, X * .4, Y * .3, Z * .4); c, s = math.cos(ry), math.sin(ry)
    T = lambda x, y, z: (cx + x * c + z * s, y0 + y, cz - x * s + z * c)
    if 't' not in skip: quad(mat, [T(-X + e, Y, Z - e), T(X - e, Y, Z - e), T(X - e, Y, -Z + e), T(-X + e, Y, -Z + e)], col, scale)
    for sx, sz in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        if sz: a = [T(-X * sz + e * sz, 0, Z * sz), T(X * sz - e * sz, 0, Z * sz), T(X * sz - e * sz, Y - e, Z * sz), T(-X * sz + e * sz, Y - e, Z * sz)]; b = [T(-X * sz + e * sz, Y - e, Z * sz), T(X * sz - e * sz, Y - e, Z * sz), T(X * sz - e * sz, Y, (Z - e) * sz), T(-X * sz + e * sz, Y, (Z - e) * sz)]
        else: a = [T(X * sx, 0, Z * sx - e * sx), T(X * sx, 0, -Z * sx + e * sx), T(X * sx, Y - e, -Z * sx + e * sx), T(X * sx, Y - e, Z * sx - e * sx)]; b = [T(X * sx, Y - e, Z * sx - e * sx), T(X * sx, Y - e, -Z * sx + e * sx), T((X - e) * sx, Y, -Z * sx + e * sx), T((X - e) * sx, Y, Z * sx - e * sx)]
        quad(mat, a, col, scale)
        if e > .004: quad(mat, b, col, scale)
    if e > .004:
        for sx in (1, -1):
            for sz in (1, -1):
                q = [T(X * sx, 0, (Z - e) * sz), T((X - e) * sx, 0, Z * sz), T((X - e) * sx, Y - e, Z * sz), T(X * sx, Y - e, (Z - e) * sz)]; quad(mat, q if sx * sz < 0 else q[::-1], col, scale)
def cyl(mat, cx, y0, cz, r, h, col, n=12, r2=None, axis='y', cap=True):
    col = hexc(col) if isinstance(col, str) else col; r2 = r if r2 is None else r2
    def T(a, y, q):
        u, v = q * math.cos(a), q * math.sin(a); return {'y': (cx + u, y0 + y, cz + v), 'x': (cx + y, y0 + u, cz + v), 'z': (cx + u, y0 + v, cz + y)}[axis]
    for i in range(n):
        a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; q = [T(b, 0, r), T(a, 0, r), T(a, h, r2), T(b, h, r2)]; quad(mat, q if axis != 'z' else q[::-1], col, 1)
        if cap: q = [T(a, h, r2), T(0, h, 0), T(b, h, r2)]; quad(mat, q if axis != 'z' else q[::-1], col, 1)
def cable(pts, r=.018, col='#17161a', mat='plastic'):
    pts = [np.array(p, float) for p in pts]; P = []
    for i in range(len(pts) - 1):
        a, b, p0, p3 = pts[i], pts[i + 1], pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 2)]
        for t in np.linspace(0, 1, 5, endpoint=False): P.append(.5 * ((2 * a) + (b - p0) * t + (2 * p0 - 5 * a + 4 * b - p3) * t * t + (-p0 + 3 * a - 3 * b + p3) * t ** 3))
    P.append(pts[-1]); c = hexc(col); ring = []
    for i, p in enumerate(P):
        d = P[min(i + 1, len(P) - 1)] - P[max(0, i - 1)]; d /= np.linalg.norm(d) + 1e-9; u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u); ring.append([p + r * (u * math.cos(a) + v * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 5, endpoint=False)])
    for A, B in zip(ring, ring[1:]):
        for k in range(5): quad(mat, [A[k], B[k], B[(k + 1) % 5], A[(k + 1) % 5]], c, 1)
def paper(cx, y, cz, w, d, ry, col='#e2d9c4', uv=None):
    c, s = math.cos(ry), math.sin(ry); T = lambda x, z: (cx + x * c + z * s, y, cz - x * s + z * c); quad('paper', [T(-w / 2, d / 2), T(w / 2, d / 2), T(w / 2, -d / 2), T(-w / 2, -d / 2)], hexc(col), uv=uv or [(0, 0), (1, 0), (1, 1), (0, 1)])
def poster(cx, y0, cz, w, h, face, col, mat='paper', off=.012):
    """Flat thing on a wall; face is the way it looks out: n e s w"""
    o = {'s': (0, 1), 'n': (0, -1), 'e': (1, 0), 'w': (-1, 0)}[face]; cx += o[0] * off; cz += o[1] * off; t = {'s': (1, 0), 'n': (-1, 0), 'e': (0, -1), 'w': (0, 1)}[face]; a = lambda s, y: (cx + t[0] * w / 2 * s, y0 + y, cz + t[1] * w / 2 * s); quad(mat, [a(-1, 0), a(1, 0), a(1, h), a(-1, h)], hexc(col) if isinstance(col, str) else col, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])

# ---------- rooms ----------
ROOMS = {'stairs': (1, 4, 4, 9), 'corridor': (6, 6, 13, 7), 'control': (15, 2, 24, 11), 'equip': (6, 9, 9, 12), 'kitchen': (11, 9, 13, 12)}
DOORS = {(5, 6): 'corridor', (14, 6): 'corridor', (7, 8): 'equip', (12, 8): 'kitchen'}
cell = {}
for r, (a, b, c, d) in ROOMS.items():
    for x in range(a, c + 1):
        for z in range(b, d + 1): cell[x, z] = r
for k, r in DOORS.items(): cell[k] = r
H = 2.15
def R(room, grp='base'): ctx['room'] = room; ctx['grp'] = grp
FL = {'control': ('carpet', '#5f6a70'), 'corridor': ('lino', '#8a8468'), 'equip': ('concrete', '#7b7872'), 'kitchen': ('tile', '#b9b096'), 'stairs': ('concrete', '#86847e')}
WC = {'control': ('#8f9a92', '#6d7a74'), 'corridor': ('#a8a284', '#6f7a62'), 'equip': ('#8d8b84', '#6f6d68'), 'kitchen': ('#b8b18f', '#7f8a72'), 'stairs': ('#96938a', '#75726a')}
for (x, z), r in cell.items():
    R(r); m, c = FL[r]; c = np.array(hexc(c))
    if r == 'stairs' and x <= 2: continue
    n = 2 if r in ('control', 'kitchen') else 1
    for i in range(n):
        for j in range(n):
            s = 1 / n; X, Z = gx(x) - .5 + s * (i + .5), gz(z) - .5 + s * (j + .5); v = 1 + rng.normal(0, .035) + (.05 if (i + j + x + z) % 2 else 0) * (r == 'kitchen') * 2 - (.05 if (x * n + i + z * n + j) % 2 else 0) * (r == 'control'); e = s / 2 - .006
            quad(m, [(X - e, 0, Z + e), (X + e, 0, Z + e), (X + e, 0, Z - e), (X - e, 0, Z - e)], list(c * v), .5)
    quad('dark', [(gx(x) - .5, -.012, gz(z) + .5), (gx(x) + .5, -.012, gz(z) + .5), (gx(x) + .5, -.012, gz(z) - .5), (gx(x) - .5, -.012, gz(z) - .5)], hexc('#26242a'))
    for nx, nz, g in ((1, 0, 'E'), (-1, 0, 'W'), (0, 1, 'S'), (0, -1, 'N')):
        if (x + nx, z + nz) in cell: continue
        if r == 'stairs' and x <= 2 and nz == 1: continue
        fake = (r, x, z, g) in (('kitchen', 13, 10, 'E'), ('control', 15, 10, 'W')); R(r, 'wall' + g + ('_off' if fake else ''))
        cx, cz = gx(x) + nx * .57, gz(z) + nz * .57; top, bot = WC[r]; y0 = -.02 if not (r == 'stairs' and x <= 2) else -2.4; w = 1.0 if (x - nz, z + nx) in cell and (x + nz, z - nx) in cell else 1.0
        # dado: darker below, lighter above, a rail between
        for a, b, col in ((y0, .8, bot), (.8, H, top)): box('plaster', cx, a, cz, .14 if nx else 1.0, b - a, 1.0 if nx else .14, col, bev=0)
        box('wood', cx - nx * .075, .78, cz - nz * .075, .025 if nx else 1.0, .05, 1.0 if nx else .025, '#4d4238', bev=.006); box('wood', cx - nx * .08, 0, cz - nz * .08, .03 if nx else 1.0, .11, 1.0 if nx else .03, '#3b342f', bev=.006)
# corners
for r, (a, b, c, d) in ROOMS.items():
    for x, sx, gA in ((a, -1, 'W'), (c, 1, 'E')):
        for z, sz, gB in ((b, -1, 'N'), (d, 1, 'S')):
            for g in (gA + gB,): R(r, 'corner' + g); box('plaster', gx(x) + sx * .57, -.02, gz(z) + sz * .57, .14, H + .02, .14, WC[r][0], bev=0)

def frame(x, z, axis, room, grp):
    """door frame round a door square; axis is the way you walk through it"""
    R(room, grp); X, Z = gx(x), gz(z)
    for s in (-.46, .46): box('wood', X + (0 if axis == 'x' else s), 0, Z + (s if axis == 'x' else 0), .3 if axis == 'x' else .09, 1.95, .09 if axis == 'x' else .3, '#5b4a3a')
    box('wood', X, 1.9, Z, .3 if axis == 'x' else 1.01, .1, 1.01 if axis == 'x' else .3, '#5b4a3a')
    box('plaster', X, 2.0, Z, 1.0 if axis == 'x' else 1.0, .15, 1.0, WC[room][0], bev=0)
frame(5, 6, 'x', 'corridor', 'lintel'); frame(14, 6, 'x', 'corridor', 'lintel'); frame(7, 8, 'z', 'equip', 'lintel'); frame(12, 8, 'z', 'kitchen', 'lintel')
# the door that was never there
frame(14, 10, 'x', 'kitchen', 'false_on'); m, c = FL['kitchen']; quad(m, [(gx(14) - .5, .002, gz(10) + .5), (gx(14) + .5, .002, gz(10) + .5), (gx(14) + .5, .002, gz(10) - .5), (gx(14) - .5, .002, gz(10) - .5)], hexc('#6f6a5a')); box('wood', gx(14) + .5, 0, gz(10) + .42, .85, 1.88, .05, '#33483f', ry=.35)

# ---------- control room ----------
def monitor(x, y, z, ry, w=.62, h=.36, room=None):
    c, s = math.cos(ry), math.sin(ry); f = lambda u, v: (x + u * c + v * s, z - u * s + v * c)
    a = f(0, -.05); cyl('plastic', a[0], y, a[1], .10, .015, '#1c1c21', 10); a = f(0, -.06); box('plastic', a[0], y, a[1], .05, .24, .04, '#1c1c21', ry); box('plastic', x, y + .16, z, w + .04, h + .04, .035, '#17171b', ry, .008)
    P = [f(-w / 2, .02), f(w / 2, .02)]; quad('screen', [(P[0][0], y + .18, P[0][1]), (P[1][0], y + .18, P[1][1]), (P[1][0], y + .18 + h, P[1][1]), (P[0][0], y + .18 + h, P[0][1])], [1, 1, 1], uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def keyboard(x, y, z, ry): box('plastic', x, y, z, .42, .02, .15, '#26252b', ry, .006); [box('plastic', x + math.cos(ry) * (i - 5.5) * .034 + math.sin(ry) * (j - 1.5) * .032, y + .02, z - math.sin(ry) * (i - 5.5) * .034 + math.cos(ry) * (j - 1.5) * .032, .027, .008, .025, '#3a3941', ry, .002) for i in range(12) for j in range(4)]
def mug(x, y, z, col): cyl('tile', x, y, z, .045, .1, col, 10, .05, cap=False); cyl('dark', x, y + .075, z, .044, .002, '#1d120c', 10); cable([(x + .045, y + .08, z), (x + .085, y + .06, z), (x + .045, y + .025, z)], .009, col, 'tile')
def lamp(x, y, z, ry):
    cyl('metal', x, y, z, .07, .02, '#2f3a36', 12); c, s = math.cos(ry), math.sin(ry); cable([(x, y + .02, z), (x - c * .08, y + .2, z + s * .08), (x + c * .06, y + .36, z - s * .06)], .012, '#8c8f8a', 'metal'); cyl('metal', x + c * .1, y + .28, z - s * .1, .1, .1, '#2f4a42', 14, .045); cyl('led', x + c * .1, y + .277, z - s * .1, .07, .004, '#ffd89a', 10); LAMPS.append((x + c * .1, y + .27, z - s * .1))
LAMPS = []
def phone(x, y, z, ry, col='#2a2a30'): box('plastic', x, y, z, .2, .05, .2, col, ry, .012); box('plastic', x - .055 * math.cos(ry), y + .05, z + .055 * math.sin(ry), .055, .035, .21, col, ry, .012); cable([(x - .06, y + .04, z + .1), (x - .12, y + .02, z + .17), (x - .02, y + .015, z + .2), (x + .03, y + .03, z + .1)], .009, col)
def desk(x0, z, w, who):
    x = gx(x0) + (w - 1) / 2; Z = gz(z); R('control'); box('wood', x, .60, Z, w - .06, .045, .9, '#7a5a3e'); box('metal', x, .57, Z, w - .12, .03, .8, '#2e2d33')
    for s in (-1, 1): box('metal', x + s * (w / 2 - .12), 0, Z, .06, .58, .74, '#3a3940')
    box('wood', x, .12, Z - .34, w - .3, .46, .03, '#5d4736'); box('metal', x + w / 2 - .34, .04, Z + .05, .36, .54, .6, '#6a6b66', bev=.01)
    for i in range(3): box('metal', x + w / 2 - .34, .07 + i * .17, Z + .355, .32, .15, .012, '#77786f', bev=.004); box('plastic', x + w / 2 - .34, .15 + i * .17, Z + .368, .1, .015, .015, '#26252b')
    n = {'duty': 3, 'fleet': 2, 'crew': 2, 'info': 2}[who]
    for i in range(n): o = i - (n - 1) / 2; monitor(x + o * .72 - (.1 if who != 'duty' else 0), .645, Z - .2 + abs(o) * .06, -o * .22)
    keyboard(x - .05, .645, Z + .16, .05); box('plastic', x + .27, .645, Z + .18, .06, .025, .1, '#2f2e35', .1, .008); phone(x + w / 2 - .28, .645, Z + .1, .15, '#8e3a32' if who == 'duty' else '#2a2a30'); lamp(x - w / 2 + .2, .645, Z - .22, .3 if who != 'duty' else -.2)
    mug(x - .42, .645, Z + .2, {'duty': '#27406e', 'fleet': '#a8763a', 'crew': '#8c2f42', 'info': '#2f7672'}[who])
    for i in range(6): paper(x - w / 2 + .35 + rng.normal(0, .06), .647 + i * .0025, Z + .2 + rng.normal(0, .04), .21, .29, rng.normal(0, .25))
    for i in range(4): box('paper', x + w / 2 - .55, .645 + i * .035, Z - .27, .24, .033, .3, ['#6b3a34', '#3d5a68', '#8a7a4a', '#4a5a46'][(i + len(who)) % 4], rng.normal(0, .06), .006)
    for i in range(3): poster(x + rng.uniform(-.5, .5), .82 + rng.random() * .15, Z - .355, .08, .08, 'n', ['#d8b84a', '#c98a9a', '#8fb38a'][i])
    cable([(x, .62, Z - .4), (x + .1, .3, Z - .44), (x + .3, .03, Z - .46), (x + .8, .02, Z - .6)], .016)
desk(19, 8, 3, 'duty'); desk(17, 4, 2, 'fleet'); desk(20, 4, 2, 'crew'); desk(23, 4, 2, 'info')
def chair(x, z, who, col):
    R('control', 'chair_' + who); X, Z = gx(x), gz(z) + .05
    for i in range(5): a = i * 2 * math.pi / 5; box('plastic', X + math.cos(a) * .13, .05, Z + math.sin(a) * .13, .26, .035, .05, '#1e1d22', -a, .008); cyl('plastic', X + math.cos(a) * .25, 0, Z + math.sin(a) * .25, .03, .05, '#121115', 8)
    cyl('metal', X, .06, Z, .03, .3, '#4a4950', 8); box('fabric', X, .36, Z, .5, .09, .48, col, bev=.035); box('fabric', X, .52, Z + .24, .46, .52, .07, col, bev=.035); box('plastic', X, .4, Z + .285, .07, .3, .03, '#1e1d22')
    for s in (-1, 1): box('plastic', X + s * .27, .42, Z + .04, .035, .17, .035, '#1e1d22'); box('plastic', X + s * .27, .58, Z + .02, .06, .03, .28, '#26252b', bev=.012)
for w, (x, z), c in (('duty', (20, 9), '#33415c'), ('fleet', (17, 5), '#4a4038'), ('crew', (20, 5), '#4a343c'), ('info', (23, 5), '#33484a')): chair(x, z, w, c)
R('control'); X, Z = gx(24), gz(9.5)
for i in range(2): box('metal', X, 0, Z - .5 + i, .78, 1.05, .96, '#5f6a5e', bev=.012); [box('metal', X - .395, .06 + k * .33, Z - .5 + i, .015, .3, .9, '#6b766a', bev=.006) or box('metal', X - .41, .19 + k * .33, Z - .5 + i, .02, .025, .18, '#a5a596') for k in range(3)]
for i in range(5): box('paper', X + .05, 1.05 + i * .05, Z - .55, .4, .048, .3, ['#5a4a3a', '#7a6a4a', '#4a5a66', '#6a3a34', '#8a8068'][i], rng.normal(0, .12), .006)
cyl('fabric', X + .02, 1.05, Z + .45, .13, .2, '#6a4434', 12, .15); [cable([(X + .02, 1.22, Z + .45), (X + .02 + math.cos(a) * .14, 1.5 + rng.random() * .15, Z + .45 + math.sin(a) * .14), (X + math.cos(a) * .32, 1.38 + rng.random() * .1, Z + .45 + math.sin(a) * .32)], .022, '#4a5c38', 'fabric') for a in np.linspace(0, 6, 11)]
cyl('metal', gx(22) + .2, 0, gz(9) + .3, .14, .36, '#4a4a48', 14, .17, cap=False); cyl('metal', gx(15) - .05, 0, gz(11) + .1, .2, .02, '#2a292e', 12); cyl('wood', gx(15) - .05, 0, gz(11) + .1, .025, 1.65, '#4a3426', 8)
for a, c in ((.4, '#2a3444'), (2.3, '#5a4a34'), (4.2, '#3f2a30')): box('fabric', gx(15) - .05 + math.cos(a) * .12, .75, gz(11) + .1 + math.sin(a) * .12, .3, .8, .13, c, -a + 1.57, .05)
# north wall: big screens, rota, clock
R('control', 'wallN'); zN = gz(2) - .5
for i in range(3): cx = gx(17) + i * 2.35; box('plastic', cx, .92, zN + .04, 2.2, 1.0, .06, '#141418', bev=.012); quad('screen', [(cx - 1.05, .97, zN + .075), (cx + 1.05, .97, zN + .075), (cx + 1.05, 1.87, zN + .075), (cx - 1.05, 1.87, zN + .075)], [1, 1, .5 + i * .1], uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
cx = gx(24) - .02; box('wood', cx, .85, zN + .03, .82, 1.0, .03, '#4d3c2e'); poster(cx, .9, zN + .05, .74, .9, 's', '#e6dcc4'); [poster(cx + .06, 1.62 - i * .12, zN + .053, .46, .016, 's', '#4a4038') for i in range(5)]; [poster(cx - .26, 1.61 - i * .12, zN + .053, .12, .02, 's', '#7a6a58') for i in range(5)]
cyl('plastic', gx(15) + .1, 1.55, zN + .02, .2, .05, '#2a292e', 20, axis='z'); cyl('paper', gx(15) + .1, 1.55, zN + .072, .17, .004, '#e8e2d0', 20, axis='z'); [box('dark', gx(15) + .1 + math.sin(a) * .06, 1.55 + math.cos(a) * .06 - .01, zN + .08, .012, .02, .004, '#17161a') for a in np.linspace(0, 6.28, 5)]
# east wall: windows, blinds, radiators
R('control', 'wallE'); xE = gx(24) + .5
for i, z in enumerate((3, 6, 9.2)):
    Z = gz(z) + .2; box('wood', xE - .02, .82, Z, .07, 1.12, 1.7, '#5b5348'); quad('glass', [(xE - .06, .9, Z - .76), (xE - .06, .9, Z + .76), (xE - .06, 1.86, Z + .76), (xE - .06, 1.86, Z - .76)][::-1], [1, 1, 1], uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); box('wood', xE - .07, .88, Z, .03, 1.0, .04, '#5b5348'); box('wood', xE - .1, .82, Z, .16, .04, 1.72, '#6b6154')
    for k in range(9 if i != 1 else 5): box('plastic', xE - .1, 1.86 - k * .055, Z, .05, .006, 1.5, '#a89f8c', bev=0)
    box('metal', xE - .1, .14, Z, .1, .52, 1.4, '#b3ab98', bev=.01); [box('metal', xE - .155, .17, Z - .62 + k * .104, .02, .46, .05, '#c2baa6', bev=.006) for k in range(13)]
R('control', 'wallW'); xW = gx(15) - .5; box('wood', xW + .02, .95, gz(4), .03, .85, 1.5, '#6a5440'); quad('fabric', [(xW + .038, .99, gz(4) + .7), (xW + .038, .99, gz(4) - .7), (xW + .038, 1.76, gz(4) - .7), (xW + .038, 1.76, gz(4) + .7)], hexc('#7a5a40'))
for i in range(11): poster(xW + .04, 1.02 + (i % 3) * .24 + rng.random() * .05, gz(4) - .55 + (i // 3) * .36 + rng.normal(0, .03), .2, .2 + (i % 2) * .05, 'e', ['#e2d9c4', '#d8cfae', '#b9c6c4', '#d6b9a4', '#c9c27a'][i % 5], off=.002 + i * .001)
cyl('metal', xW + .1, .12, gz(8) - .3, .075, .42, '#a8322a', 12); cyl('metal', xW + .1, .54, gz(8) - .3, .03, .07, '#26252b', 8)
R('control', 'wallS'); zS = gz(11) + .5; box('plastic', gx(19), .9, zS - .02, 2.2, .9, .03, '#d8d6cc'); box('metal', gx(19), .88, zS - .05, 2.2, .03, .07, '#8f8f88'); [poster(gx(19) + rng.uniform(-.8, .8), 1.0 + i * .1, zS - .037, .3 + rng.random() * .5, .014, 'n', '#4a5a78') for i in range(7)]
R('control'); box('plastic', gx(17), 0, gz(11) + .05, .62, .72, .6, '#a39c8c', bev=.02); box('plastic', gx(17), .72, gz(11) + .05, .6, .16, .56, '#8d8678', bev=.02); box('dark', gx(17), .78, gz(11) - .24, .42, .05, .02, '#17161a'); paper(gx(17), .885, gz(11), .21, .29, .1)

# ---------- corridor ----------
R('corridor', 'wallN'); Z = gz(6) - .5; box('wood', gx(9), .95, Z + .05, 7.6, .06, .05, '#6b5a44', bev=.02); poster(gx(8), 1.2, Z + .0, .5, .6, 's', '#c9bf9a'); poster(gx(11.2), 1.2, Z, .4, .55, 's', '#a4b0a0'); box('metal', gx(10), 1.2, Z + .04, .42, .5, .1, '#8c2f28', bev=.01); box('led', gx(6.6), 1.9, Z + .05, .5, .16, .05, '#7fd8a0', bev=.006)
R('corridor', 'wallS'); Z = gz(7) + .5; cyl('metal', gx(9.6), .1, Z - .1, .08, .45, '#a8322a', 12); box('plastic', gx(10.4), 1.15, Z - .02, .5, .62, .03, '#cfc6ae'); poster(gx(10.4), 1.2, Z - .037, .42, .52, 'n', '#d8cfae')
R('corridor'); [box('plastic', gx(13) + .1, .12 + i * .1, gz(7) + .2, .42, .05, .42, '#5a4a3a', .1 * i, .02) for i in range(4)]; [box('metal', gx(13) + .1 + a * .18, 0, gz(7) + .2 + b * .18, .025, .45, .025, '#8a8a84') for a in (-1, 1) for b in (-1, 1)]; quad('glass', [(gx(8.4) + .55 * math.cos(a), .004, gz(6.6) + .42 * math.sin(a)) for a in (0.2, 1.7, 3.3, 4.9)][::-1], [.2, .24, .24])

# ---------- equipment room ----------
R('equip')
for x in (6, 8):
    X, Z = gx(x), gz(11.5); box('metal', X, 0, Z, .82, 1.75, 1.86, '#26282d', bev=.012)
    for side in (-1, 1):
        for i in range(9):
            for j in range(2): zz = Z - .46 + j * .92; box('metal', X + side * .415, .12 + i * .175, zz, .02, .15, .84, '#33363c', bev=.004); [box('led', X + side * .428, .18 + i * .175, zz - .3 + k * .07, .006, .018, .018, ['#6fe08a', '#e0a24a', '#6fe08a', '#d8503a'][int(rng.integers(0, 4))], bev=0) for k in range(int(rng.integers(1, 5)))]
    for i in range(7): cable([(X - .3 + i * .1, 1.75, Z - .8 + i * .2), (X - .2 + i * .08, 2.0, Z - .4), (X + (.9 if x == 6 else -.9), 2.02 + i * .012, Z - .2 + i * .1)], .02, ['#8c2f28', '#27406e', '#17161a', '#a8923a', '#17161a', '#2f6b4a', '#17161a'][i])
R('equip', 'wallN'); Z = gz(9) - .5; X = gx(9); box('metal', X, .62, Z + .05, .72, 1.1, .1, '#5c6660', bev=.012); [box('plastic', X - .2 + (i % 2) * .4, 1.52 - (i // 2) * .15, Z + .11, .24, .1, .03, '#1e1d22', bev=.006) or box('paper', X - .2 + (i % 2) * .4, 1.47 - (i // 2) * .15, Z + .105, .2, .035, .004, '#cfc29a', bev=0) for i in range(12)]; [cable([(X - .2 + i * .1, 1.72, Z + .06), (X - .22 + i * .11, 2.0, Z + .05), (X - .8 + i * .1, 2.1, Z + .05)], .02, '#17161a') for i in range(5)]
R('equip'); box('metal', gx(9) + .12, 0, gz(12) + .1, .5, .7, .6, '#4c4f48', bev=.012); cable([(gx(9), .3, gz(12) - .2), (gx(8.6), .03, gz(11.6)), (gx(7.6), .02, gz(10)), (gx(7.2), .02, gz(9.2))], .025); box('paper', gx(7.1), 0, gz(9.2) + .0, .5, .34, .4, '#8f7550', .3, .01); box('paper', gx(7.1), .34, gz(9.2), .44, .26, .36, '#9c8058', .1, .01)

# ---------- kitchen ----------
R('kitchen'); X, Z = gx(12), gz(12); box('wood', X, .08, Z + .05, 2.96, .72, .86, '#8d9078', bev=.01); box('dark', X, 0, Z + .08, 2.9, .08, .78, '#1c1b20', bev=0); box('tile', X, .8, Z + .03, 3.0, .05, .92, '#b9b2a0', bev=.012)
for i in range(5): box('wood', gx(11) - .2 + i * .6, .14, Z - .385, .56, .6, .02, '#989b82', bev=.008); box('metal', gx(11) + .0 + i * .6, .62, Z - .405, .12, .02, .02, '#c2baa6')
box('metal', gx(13) - .1, .78, Z + .02, .62, .08, .46, '#a9aca8', bev=.02); box('dark', gx(13) - .1, .862, Z + .02, .5, .003, .34, '#3a3c3c', bev=0); cable([(gx(13) - .1, .85, Z + .3), (gx(13) - .1, 1.12, Z + .3), (gx(13) - .1, 1.12, Z + .1), (gx(13) - .1, 1.04, Z + .08)], .02, '#b9bcb8', 'metal')
cyl('metal', gx(11) + .05, .85, Z + .1, .11, .22, '#9a9da0', 14, .08); cable([(gx(11) + .15, .92, Z + .1), (gx(11) + .24, 1.0, Z + .1), (gx(11) + .12, 1.06, Z + .1)], .016, '#1c1b20')
for i, c in enumerate(('#a8763a', '#8c2f42', '#2f7672', '#27406e')): mug(gx(11.7) + i * .16, .85, Z - .05 + (i % 2) * .12, c)
R('kitchen', 'wallS'); Z = gz(12) + .5; box('wood', gx(11.6), 1.35, Z - .16, 1.7, .6, .3, '#8d9078', bev=.01); box('wood', gx(11.18), 1.38, Z - .318, .8, .54, .015, '#989b82'); box('wood', gx(12.02), 1.38, Z - .318, .8, .54, .015, '#989b82')
R('kitchen', 'wallE'); X = gx(13) + .5; box('plastic', X - .05, 1.05, gz(11) + .1, .09, .34, .2, '#c8bfa8', bev=.012); box('plastic', X - .11, 1.08, gz(11) + .1, .05, .28, .07, '#b8ae96', bev=.015); cable([(X - .1, 1.08, gz(11) + .1), (X - .14, .7, gz(11) + .2), (X - .1, .95, gz(11) + .02)], .009, '#b8ae96')
R('kitchen', 'wallW'); X = gx(11) - .5; poster(X, 1.15, gz(10), .5, .6, 'e', '#d8cfae'); R('kitchen'); box('plastic', gx(11) - .18, 0, gz(9) + .02, .56, 1.35, .6, '#c9c4b2', bev=.03); box('metal', gx(11) + .11, .7, gz(9) + .22, .02, .4, .03, '#8f8f88')

# ---------- stairs: 14, and 15 ----------
for n in (14, 15):
    R('stairs', f'stairs{n}'); d = 6 / n
    for i in range(n): y = -(i + 1) * 2.4 / n; zc = gz(4) - .5 + d * (i + .5); box('concrete', gx(1.5), y - .5, zc, 1.98, .5 + 2.4 / n - .015, d, '#8f8c84' if i % 2 else '#86837b', bev=.01); box('metal', gx(1.5), y + 2.4 / n - .018, zc + d / 2 - .03, 1.94, .012, .05, '#b8a24a', bev=0)
R('stairs'); 
for s in (gx(2) + .47,): cable([(s, .95, gz(4) - .4), (s, .3, gz(6)), (s, -1.35, gz(9) + .4)], .028, '#8a3f34', 'metal'); [cable([(s, .95 - k * .4 - .02, gz(4) - .4 + k), (s, .95 - k * .4 - .95, gz(4) - .4 + k)], .016, '#6a6a68', 'metal') for k in range(6)]
R('stairs', 'wallN'); poster(gx(3.5), 1.1, gz(4) - .5, .5, .5, 's', '#c9bf6a'); R('stairs', 'wallE')
# the stair tower: a real building, with its roof on top
R('stairs', 'roof')
box('brick', gx(2.5), -2.7, gz(1.64), 4.3, 5.7, 3.34, '#7d5a4c', bev=.02); [box('concrete', gx(2.5), y, gz(1.64), 4.42, h, 3.46, '#77757a', bev=.02) for y, h in ((-.22, .2), (2.72, .16))]
box('concrete', gx(2.5), 3.0, gz(1.635), 4.5, .22, 3.57, '#5c5a5e', bev=.02)
for x in range(1, 5):
    for z in (0, 1, 2, 3): v = 1 + rng.normal(0, .06); quad('concrete', [(gx(x) - .49, 3.222, gz(z) + (.41 if z == 3 else .49)), (gx(x) + .49, 3.222, gz(z) + (.41 if z == 3 else .49)), (gx(x) + .49, 3.222, gz(z) - .49), (gx(x) - .49, 3.222, gz(z) - .49)], [c * v for c in hexc('#4b4a50')], .5)
for z in (.7, 2.3):   # windows on its two long sides, one of them lit
    for y, lit in ((.95, z > 2), (-1.7, False)):
        for X, f in ((gx(2.5) - 2.15, 'w'), (gx(2.5) + 2.15, 'e')):
            k = -1 if f == 'w' else 1; box('metal', X + k * .02, y - .05, gz(z), .07, 1.0, .72, '#3b3d40', bev=.008); poster(X + k * .06, y, gz(z), .6, .88, f, (.30, .27, .15) if lit else (.012, .014, .02), 'led' if lit else 'glass'); box('concrete', X + k * .05, y - .12, gz(z), .16, .06, .84, '#8a878a', bev=.008); box('metal', X + k * .065, y + .42, gz(z), .02, .035, .6, '#3b3d40', bev=0)
cable([(gx(4.35), 3.0, gz(3.32) + .06), (gx(4.35), 1.6, gz(3.32) + .06), (gx(4.35), -2.6, gz(3.32) + .06)], .05, '#4a4d4b', 'metal'); cable([(gx(.33) - .04, 3.0, gz(.2)), (gx(.33) - .04, 0, gz(.2)), (gx(.33) - .04, -2.6, gz(.2))], .05, '#4a4d4b', 'metal')
box('metal', gx(4.05), 3.22, gz(.95), .8, .85, .9, '#6a6d6a', bev=.02); [box('metal', gx(4.05), 3.3 + i * .1, gz(.95) + .46, .7, .03, .02, '#2a292e', bev=0) for i in range(7)]; cyl('metal', gx(4.05), 4.07, gz(.95), .26, .1, '#4a4d4b', 14)
for a, b in (((.45, -.05), (4.55, -.05)), ((.45, -.05), (.45, 3.3)), ((.45, 3.3), (2.55, 3.3)), ((3.45, 3.3), (4.55, 3.3)), ((4.55, -.05), (4.55, 3.3))):
    for h in (.45, .85): cable([(gx(a[0]), 3.22 + h, gz(a[1])), (gx(b[0]), 3.22 + h, gz(b[1]))], .018, '#77756f', 'metal')
for x, z in ((.45, -.05), (1.8, -.05), (3.2, -.05), (4.55, -.05), (.45, 1.1), (.45, 2.2), (.45, 3.3), (1.5, 3.3), (2.55, 3.3), (3.45, 3.3), (4.55, 3.3), (4.55, 2.2), (4.55, 1.1)): cyl('metal', gx(x), 3.22, gz(z), .02, .87, '#77756f', 6)
box('metal', gx(1.35), 3.22, gz(3.02), 1.5, .13, .3, '#5b5e5c', bev=.015); cyl('metal', gx(4.1), 3.22, gz(2.85), .13, .42, '#6a6d6a', 12); cyl('metal', gx(4.1), 3.64, gz(2.85), .2, .1, '#4a4d4b', 12, .06)
# somebody sat up here once: a folding chair turned to the railway, a flask, a clipboard on a chain
cx, cz = gx(1.35), gz(.7); box('fabric', cx, 3.6, cz, .42, .03, .4, '#4a5a48', bev=.01); box('fabric', cx, 3.74, cz + .2, .42, .3, .03, '#4a5a48', bev=.01); [cable([(cx + k * .2, 3.23, cz - .2), (cx + k * .2, 4.05, cz + .22)], .013, '#8d8b84', 'metal') or cable([(cx + k * .2, 3.23, cz + .22), (cx + k * .2, 3.6, cz - .2)], .013, '#8d8b84', 'metal') for k in (1, -1)]
cyl('metal', cx + .38, 3.22, cz + .05, .045, .24, '#7a3a32', 10); cyl('metal', cx + .38, 3.46, cz + .05, .035, .05, '#c8c2b2', 10)
box('wood', gx(2.4), 3.72, gz(-.05) + .04, .34, .44, .02, '#6a4f36', bev=.004); quad('paper', [(gx(2.4) - .14, 3.75, gz(-.05) + .055), (gx(2.4) + .14, 3.75, gz(-.05) + .055), (gx(2.4) + .14, 4.1, gz(-.05) + .055), (gx(2.4) - .14, 4.1, gz(-.05) + .055)], hexc('#cfc4a2'), uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); cable([(gx(2.4) + .1, 4.16, gz(-.05) + .04), (gx(2.6), 3.98, gz(-.05) + .06), (gx(2.75), 4.06, gz(-.05))], .007, '#8d8b84', 'metal')
cyl('metal', gx(.6), 3.22, gz(3.1), .02, 1.9, '#77756f', 6); cyl('led', gx(.6), 5.12, gz(3.1), .05, .09, (.6, .03, .02), 8)
# the ladder up, bolted to the tower, with hoops you hold as you step off
R('stairs'); [cable([(gx(3) + k * .2, 0, gz(3.62)), (gx(3) + k * .2, 2.0, gz(3.62)), (gx(3) + k * .2, 3.85, gz(3.62)), (gx(3) + k * .22, 4.08, gz(3.4)), (gx(3) + k * .24, 3.24, gz(3.1))], .02, '#8a3f34', 'metal') for k in (1, -1)]; [box('metal', gx(3), .28 + i * .29, gz(3.62), .4, .026, .026, '#8d8b84', bev=0) for i in range(11)]; [box('metal', gx(3) + k * .2, y, gz(3.5), .03, .03, .26, '#8a3f34', bev=0) for k in (1, -1) for y in (.6, 1.6, 2.6)]

# ---------- the outside. Only there while you're on the roof: the building closes up under you ----------
R('stairs', 'lid')
def window(X, y, Z, w, h, f, lit=None):
    ew = f in 'ew'; k = 1 if f in 'es' else -1; o = lambda q: (X + k * q, Z) if ew else (X, Z + k * q)
    a, b = o(.0); box('metal', a, y - .06, b, .08 if ew else w + .14, h + .12, w + .14 if ew else .08, '#34363a', bev=.006); a, b = o(.045); poster(a, y, b, w, h, f, lit or (.012, .014, .02), 'led' if lit else 'glass')
    a, b = o(.05); box('concrete', a, y - .14, b, .18 if ew else w + .26, .07, w + .26 if ew else .18, '#8a878a', bev=.008); n = max(1, round(w / .7))
    for i in range(1, n): q = -w / 2 + w * i / n; a, b = o(.06); box('metal', a + (0 if ew else q), y, b + (q if ew else 0), .02 if ew else .035, h, .035 if ew else .02, '#34363a', bev=0)
def shell(x0, z0, x1, z1, top, sides, felt):
    X, Z, w, d = (gx(x0) + gx(x1)) / 2, (gz(z0) + gz(z1)) / 2, x1 - x0, z1 - z0
    box('brick', X, -2.7, Z, w, top + 2.7, d, '#74544a', bev=.02); box('concrete', X, .02, Z, w + .08, .16, d + .08, '#77757a', bev=0, skip='t'); nx, nz = max(1, round(w / 2.2)), max(1, round(d / 2.2))
    for i in range(nx):
        for j in range(nz): v = 1 + rng.normal(0, .09); a, b = w / nx, d / nz; quad('concrete', [(X - w / 2 + a * i + .015, top + .012, Z - d / 2 + b * (j + 1) - .015), (X - w / 2 + a * (i + 1) - .015, top + .012, Z - d / 2 + b * (j + 1) - .015), (X - w / 2 + a * (i + 1) - .015, top + .012, Z - d / 2 + b * j + .015), (X - w / 2 + a * i + .015, top + .012, Z - d / 2 + b * j + .015)], [c * v for c in hexc(felt)], .4)
    for f in sides:
        if f in 'ns': box('concrete', X, top - .06, Z + (d / 2 if f == 's' else -d / 2), w + .2, .3, .2, '#838086', bev=.02)
        else: box('concrete', X + (w / 2 if f == 'e' else -w / 2), top - .06, Z, .2, .3, d + .2, '#838086', bev=.02)
shell(14.32, 1.3, 24.75, 11.75, 2.32, 'nsew', '#3d3c43'); shell(5.3, 5.28, 14.4, 12.72, 2.2, 'nsw', '#403f45'); shell(.3, 3.42, 5.36, 9.72, 2.26, 'sew', '#3f3e44')
for x in (16.6, 19.5, 22.4): window(gx(x), .85, gz(11.75), 1.9, .95, 's', (.22, .27, .22)); window(gx(x), -1.75, gz(11.75), 1.9, .95, 's')
for z in (3, 6, 9.2): window(gx(24.75), .85, gz(z), 1.7, .95, 'e', (.22, .27, .22)); window(gx(24.75), -1.75, gz(z), 1.7, .95, 'e')
window(gx(12.1), .95, gz(12.72), 1.2, .8, 's', (.34, .26, .12)); window(gx(7.4), .95, gz(12.72), 1.2, .8, 's'); [window(gx(x), -1.7, gz(12.72), 1.2, .8, 's') for x in (7.4, 9.8, 12.1)]; [window(gx(.3), y, gz(z), .8, 1.1, 'w', (.20, .25, .17) if y > 0 and z < 7 else None) for z in (5.2, 8) for y in (.7, -1.8)]
# things on the flat roofs
for x, z, w, d, h in ((17, 4.2, 1.5, 1.0, .75), (21.5, 3.4, 1.1, 1.1, .6), (8.2, 10.8, 1.2, .9, .7)): t = 2.32 if x > 14 else 2.2; box('metal', gx(x), t + .1, gz(z), w, h, d, '#6d706d', bev=.02); cyl('metal', gx(x), t + .1 + h, gz(z), min(w, d) * .34, .08, '#3d403e', 14); [box('metal', gx(x), t + .2 + i * .1, gz(z) + d / 2 + .01, w * .85, .03, .02, '#2a292e', bev=0) for i in range(int(h * 8))]
box('metal', gx(19), 2.42, gz(7.8), 6.4, .3, .34, '#7a7d7a', bev=.02); box('metal', gx(17), 2.42, gz(6), .34, .3, 3.4, '#7a7d7a', bev=.02); [box('concrete', gx(x), 2.32, gz(7.8), .3, .12, .5, '#5a585c') for x in (16.4, 19, 21.6)]
box('metal', gx(21.4), 2.32, gz(9.7), 1.7, .2, 1.1, '#5b5e5c', bev=.02); quad('led', [(gx(20.62), 2.53, gz(10.18)), (gx(22.18), 2.53, gz(10.18)), (gx(22.18), 2.53, gz(9.22)), (gx(20.62), 2.53, gz(9.22))], (.16, .20, .16)); [box('metal', gx(20.62) + i * .52, 2.53, gz(9.7), .03, .02, .96, '#5b5e5c', bev=0) for i in range(4)]
for x, z in ((10.2, 6.6), (12.6, 8.6), (6.4, 7.4), (23.2, 6.2)): t = 2.32 if x > 14 else 2.2; cyl('metal', gx(x), t, gz(z), .09, .5, '#6a6d6a', 10); cyl('metal', gx(x), t + .5, gz(z), .15, .08, '#4a4d4b', 10, .04)
# the hatch over the stairwell, propped open
box('metal', gx(3), 2.26, gz(4.0) - .42, 1.1, .16, .08, '#6a6d6a'); [box('metal', gx(3) + k * .52, 2.26, gz(4.05), .07, .16, .94, '#6a6d6a') for k in (1, -1)]; box('metal', gx(3), 2.26, gz(4.55), 1.1, .16, .07, '#6a6d6a'); quad('dark', [(gx(2.5), 2.285, gz(4.52)), (gx(3.5), 2.285, gz(4.52)), (gx(3.5), 2.285, gz(3.62)), (gx(2.5), 2.285, gz(3.62))], hexc('#0b0a0d')); box('metal', gx(3.62), 2.4, gz(4.05), .05, .92, .96, '#7a7d7a', bev=.012)
# the yard: tarmac, bays, two cars, a lamp and a fence
box('concrete', gx(12.6), -3.1, gz(7), 34, .4, 24, '#38373b', bev=.03); box('brick', gx(12.6), -3.7, gz(7), 33.6, .6, 23.6, '#4a3a34', bev=.03, skip='t')
for i in range(8): X = gx(6.5 + i * 2.3); quad('paper', [(X - .04, -2.694, gz(18.2)), (X + .04, -2.694, gz(18.2)), (X + .04, -2.694, gz(15.4)), (X - .04, -2.694, gz(15.4))], hexc('#8d8b86'))
def car(x, z, col, ry):
    c, s = math.cos(ry), math.sin(ry); X, Z = gx(x), gz(z); T = lambda a, b: (X + a * c + b * s, Z - a * s + b * c)
    box('metal', X, -2.48, Z, 1.55, .5, 3.5, col, ry, .12); q = T(0, .15); box('glass', q[0], -2.0, q[1], 1.36, .46, 1.9, (.02, .025, .03), ry, .16); q = T(0, .15); box('metal', q[0], -1.56, q[1], 1.2, .05, 1.5, col, ry, .02)
    for a in (-.7, .7):
        for b in (-1.1, 1.1): q = T(a, b); box('plastic', q[0], -2.7, q[1], .2, .5, .56, '#17161a', ry, .1)
    for a in (-.55, .55): q = T(a, -1.74); box('led', q[0], -2.24, q[1], .3, .12, .04, (.05, .05, .05), ry, 0); q = T(a, 1.74); box('led', q[0], -2.24, q[1], .3, .12, .04, (.10, .01, .01), ry, 0)
car(9.95, 16.7, '#4c5560', .04); car(16.85, 16.9, '#6b2f2c', -.05)
for x, z in ((4.2, 15), (21, 14.6)): cyl('metal', gx(x), -2.7, gz(z), .05, 3.6, '#4a4d4b', 8, .035); box('metal', gx(x) + .3, .86, gz(z), .75, .07, .2, '#4a4d4b'); quad('led', [(gx(x) + .1, .855, gz(z) - .08), (gx(x) + .62, .855, gz(z) - .08), (gx(x) + .62, .855, gz(z) + .08), (gx(x) + .1, .855, gz(z) + .08)], (.9, .55, .22))
for a, b in (((-4, -4.6), (29, -4.6)), ((-4, -4.6), (-4, 18.6)), ((-4, 18.6), (2, 18.6)), ((5, 18.6), (29, 18.6)), ((29, -4.6), (29, 18.6))):
    n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / 2.2) + 1; [cyl('metal', gx(a[0] + (b[0] - a[0]) * i / n), -2.7, gz(a[1] + (b[1] - a[1]) * i / n), .035, 1.5, '#5b5e5c', 5) for i in range(n + 1)]; [cable([(gx(a[0]), y, gz(a[1])), (gx(b[0]), y, gz(b[1]))], .014, '#77756f', 'metal') for y in (-2.3, -1.85, -1.25)]
# ---------- the slab it all stands on: a cut-away model, with the ground showing ----------
R('stairs', 'slab')
def slab(x0, z0, x1, z1): X, Z, w, d = (gx(x0) + gx(x1)) / 2, (gz(z0) + gz(z1)) / 2, x1 - x0, z1 - z0; box('concrete', X, -.3, Z, w, .27, d, '#6a666a', bev=.02); box('brick', X, -1.1, Z, w - .16, .8, d - .16, '#6b4a42', bev=.02); box('dark', X, -1.32, Z, w + .25, .22, d + .25, '#1e1b20', bev=.03)
slab(4.65, 1.25, 25.35, 13.05)
[cable([(gx(6 + i * 2.7), -.5, gz(13.06)), (gx(6 + i * 2.7) + .1, -.9, gz(13.12)), (gx(6.3 + i * 2.7), -1.25, gz(13.1))], .03, '#17161a') for i in range(7)]

if __name__ == '__main__':
    n = sum(len(p.f) for p in parts.values()); print(len(parts), 'parts', n, 'triangles', sum(len(p.p) for p in parts.values()), 'verts', len(LAMPS), 'lamps')
    area = 0
    for p in parts.values(): P = np.array(p.p); F = np.array(p.f); area += np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1).sum() / 2
    print('area', area); print(sorted({k[2] for k in parts}))
