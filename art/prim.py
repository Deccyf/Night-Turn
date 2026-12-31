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

