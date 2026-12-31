"""Hair, brows, lashes, collars and lanyards, all fitted to the real surface of the body."""
import numpy as np, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import human as H
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
class Surf:
    """A piece of the resting body. Finds a spot on it, then says where that spot is once the person is posed."""
    def __init__(s, V0, faces):
        s.tri = np.array([t for f in faces for t in ([[f[0], f[1], f[2]]] + ([[f[0], f[2], f[3]]] if len(f) > 3 else []))]); s.V0 = V0; s.b = BVHTree.FromPolygons(V0.tolist(), s.tri.tolist())
    def at(s, o, d, P, N=None):
        h, n, i, _ = s.b.ray_cast(Vector(o), Vector(d))
        if h is None: h, n, i, _ = s.b.find_nearest(Vector(np.asarray(o) + unit(np.asarray(d, float)) * 1.2))
        t = s.tri[i]; a, b, c = s.V0[t]; m = np.c_[b - a, c - a]; w = np.linalg.lstsq(m, np.array(h) - a, rcond=None)[0]; w = np.clip([1 - w.sum(), *w], 0, 1); w /= w.sum(); p = w @ P[t]
        return p if N is None else (p, unit(w @ N[t]))
def smooth(p, k=2, closed=False):
    p = np.array(p, float)
    for _ in range(k):
        q = p.copy(); q[1:-1] = p[1:-1] * .5 + (p[:-2] + p[2:]) * .25
        if closed: q[0] = p[0] * .5 + (p[-1] + p[1]) * .25; q[-1] = p[-1] * .5 + (p[-2] + p[0]) * .25
        p = q
    return p
def grid(rows):
    """Rows of matching points become a sheet of cloth."""
    r, c = len(rows), len(rows[0]); return np.concatenate(rows), [[i * c + j, i * c + j + 1, (i + 1) * c + j + 1, (i + 1) * c + j] for i in range(r - 1) for j in range(c - 1)]
def ribbon(P, N, w, crown=.0):
    """A flat strap lying on a surface."""
    P = np.asarray(P); T = unit(np.gradient(P, axis=0)); W = unit(np.cross(T, unit(np.asarray(N)))); w = np.broadcast_to(np.asarray(w, float), (len(P),))[:, None]
    return grid([P + W * w * k + unit(N) * crown * (1 - abs(k) * 2) for k in (-.5, -.25, 0, .25, .5)])

# --- hair -------------------------------------------------------------
class Skull:
    """Distance from the middle of the head to the scalp, in every direction, with the ears ignored."""
    NA, NE = 96, 64
    def __init__(s, V, faces, ctr, ax, hs):
        s.c = ctr + ax @ np.array([0, .05, -.37]) * hs; s.ax, s.hs = ax, hs; q = s.loc(V); fs = [f for f in faces]; b = BVHTree.FromPolygons(q.tolist(), fs); R = np.full((s.NE, s.NA), np.nan)
        for i in range(s.NE):
            e = -math.pi / 2 + math.pi * (i + .5) / s.NE
            for j in range(s.NA):
                a = 2 * math.pi * j / s.NA; h = b.ray_cast(Vector((0, 0, 0)), Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))))[0]; R[i, j] = h.length if h else np.nan
        m = np.nanmedian(R); R = np.where(np.isnan(R), m, R); import cv2
        T = np.hstack([R, R, R]).astype(np.float32); T = cv2.GaussianBlur(cv2.medianBlur(T, 5), (0, 0), 1.6); s.R = T[:, s.NA:2 * s.NA]
    def loc(s, P): return ((P - s.c) @ s.ax) / s.hs
    def out(s, q): return s.c + (q @ s.ax.T) * s.hs
    def r(s, d):
        e = np.arcsin(np.clip(d[..., 1], -1, 1)); a = np.arctan2(d[..., 0], d[..., 2]) % (2 * np.pi); y = np.clip((e + np.pi / 2) / np.pi * s.NE - .5, 0, s.NE - 1.001); x = a / (2 * np.pi) * s.NA; i = y.astype(int); j = x.astype(int); fy, fx = y - i, x - j; j0, j1 = j % s.NA, (j + 1) % s.NA
        return (s.R[i, j0] * (1 - fx) + s.R[i, j1] * fx) * (1 - fy) + (s.R[i + 1, j0] * (1 - fx) + s.R[i + 1, j1] * fx) * fy
LINE = {  # how low the hair starts, going round from the forehead (0) to the nape (180)
 'std': [(0, .43), (20, .455), (38, .40), (52, .17), (62, -.05), (72, -.3), (80, -.34), (88, -.12), (104, -.12), (116, -.36), (132, -.68), (180, -.82)],
 'bald': [(0, 2), (66, 2), (72, -.16), (82, -.02), (92, .10), (120, .20), (180, .16)],
 'boy': [(0, .4), (25, .42), (42, .36), (54, .1), (64, -.12), (74, -.28), (80, -.3), (88, -.12), (104, -.12), (116, -.4), (132, -.78), (180, -.9)]}
LOW = [(0, 9), (68, 9), (72, -.3), (80, -.34), (88, -.12), (104, -.12), (116, -.36), (132, -.68), (180, -.82)]
def hairline(q, kind):
    az = np.degrees(np.arctan2(np.abs(q[:, 0]), q[:, 2])); L = np.interp(az, *zip(*LINE['std' if kind not in LINE else kind]))
    if kind != 'bald': return q[:, 1] - L
    lo = np.interp(az, *zip(*LINE['std'])); return np.minimum(q[:, 1] - np.where(az < 66, 9, lo), np.where(az < 66, -9, L + .06 - q[:, 1]))
def noise3(p, seed, scale):
    g = np.random.default_rng(seed); G = g.normal(0, 1, (17, 17, 17, 3)); x = (p * scale) % 16; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + G[(i[:, 0] + a) % len(G), (i[:, 1] + b) % len(G), (i[:, 2] + c) % len(G)] * ((f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2]))[:, None]
    return o
def roots(sk, V, faces, kind, n, rng, soft=.035):
    q = sk.loc(V); t = np.array([x for f in faces for x in ([[f[0], f[1], f[2]]] + ([[f[0], f[2], f[3]]] if len(f) > 3 else []))]); A = q[t]; c = A.mean(1); hl = hairline(c, kind); ear = (np.abs(c[:, 0]) > .74) & (c[:, 1] < -.1) & (c[:, 2] < .1) & (c[:, 2] > -.32); ok = (hl > -.12) & ~ear; t, A = t[ok], A[ok]
    ar = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); k = rng.choice(len(t), n * 2, p=ar / ar.sum()); u, v = rng.random(n * 2), rng.random(n * 2); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]; p = A[k, 0] + (A[k, 1] - A[k, 0]) * u[:, None] + (A[k, 2] - A[k, 0]) * v[:, None]
    h = hairline(p, kind) + noise3(p, 4, 9)[:, 0] * .012; p = p[h + rng.normal(0, soft * (1.9 if kind == 'bald' else 1), len(p)) > 0]; return p[:n]
def comb(sk, V, faces, style, n, seed=7, k=11, fine=True):
    """Every strand, as points. Style decides which way it is combed and how far it stands off the head."""
    g = np.random.default_rng(seed); kind = {'bald': 'bald', 'mop': 'boy', 'short': 'boy'}.get(style, 'std'); p0 = roots(sk, V, faces, kind, n, g); n = len(p0); x, y, z = p0.T; az = np.degrees(np.arctan2(np.abs(x), z)); u0 = unit(p0); nz = noise3(p0, 2, 2.6); fz = noise3(p0, 3, 7); rnd = g.random(n)
    if style in ('bun', 'lowbun'):
        # swept straight back off the face and gathered
        B = unit(np.array([0, .62, -.72] if style == 'bun' else [0, -.12, -1.])); P = np.zeros((n, k, 3)); t = np.linspace(0, 1, k); w = np.arccos(np.clip(u0 @ B, -1, 1))[:, None]
        side = unit(np.cross(B, u0)); bow = (nz[:, :1] * .05 + fz[:, :1] * .02) * np.sin(np.pi * t)[None]
        d = (np.sin((1 - t)[None] * w) / np.sin(w))[..., None] * u0[:, None] + (np.sin(t[None] * w) / np.sin(w))[..., None] * B; d = unit(d + side[:, None] * bow[..., None])
        lift = .012 + (.055 + .02 * nz[:, 1:2]) * np.sin(np.pi * np.clip(t[None] * 1.02, 0, 1)) ** .7 + rnd[:, None] * .03; P = d * (sk.r(d) + lift)[..., None]; P[:, 0] = p0 * .995
        m = n // 3; bx = B * (sk.r(B[None])[0] + .17); e1 = unit(np.cross(B, [1, .1, 0])); e2 = np.cross(B, e1); Q = []; R = .3 if style == 'bun' else .27
        for _ in range(m):   # the coil itself
            a0 = g.random() * 6.283; r_ = R * (.35 + .62 * g.random() ** .6); a = a0 + np.linspace(0, 2.2 + g.random(), k); h_ = math.sqrt(max(0, 1 - (r_ / R) ** 2)) * R * .85 * (1 if g.random() < .8 else -.4); wob = .02 * np.sin(a * 3 + r_ * 40); Q.append(bx + (np.cos(a) * (r_ + wob))[:, None] * e1 + (np.sin(a) * (r_ + wob))[:, None] * e2 + B * h_)
        wn = 14 if fine else 4; W = []   # a few hairs that got away
        for i in range(wn):
            s = 1 if i % 2 else -1; a_ = math.radians(g.uniform(56, 68)); d_ = unit(np.array([s * math.sin(a_), g.uniform(-.1, .12), math.cos(a_)])); q = d_ * (sk.r(d_[None])[0] + .01); L = .25 + .3 * g.random(); c = g.normal(0, .025); W.append(q + np.outer(np.linspace(0, 1, k), [s * (.03 + c), -L, .0]) + np.outer(np.sin(np.linspace(0, 2.6, k)), [s * .03, 0, .03 + c]))
        return sk.out(np.concatenate([P, np.array(Q), np.array(W)]))
    part = {'short': .28, 'mop': .1, 'bob': .2, 'bald': 0}[style]; s = np.where(x > part, 1., -1.); top = np.clip((y - .3) / .4, 0, 1); front = np.clip((z - .1) / .5, 0, 1)
    if style == 'bald': L = .13 + .1 * rnd; lift = np.full(n, .010) + rnd * .018
    elif style == 'short': L = (.13 + .34 * top) * (.75 + .5 * rnd); lift = .02 + .12 * top * (.5 + rnd * .5) + .015 * rnd
    elif style == 'mop': L = (.36 + .30 * top + .10 * front) * (.7 + .6 * rnd) * np.clip(1 + .3 * nz[:, 1], .5, 1.5); lift = .05 + .14 * top * (.4 + .6 * rnd) + .05 * rnd + .04 * nz[:, 0]
    else: L = (1.18 + .42 * top) * (.93 + .14 * rnd); lift = .05 + .14 * np.clip(.6 + .4 * top, 0, 1) * (.35 + .65 * rnd)
    P = [p0 * .99]; q = p0.copy()
    for i in range(1, k):
        t = i / (k - 1); u = unit(q)
        if style == 'bald': d = np.c_[np.zeros(n), -np.ones(n) * .9, -np.ones(n) * .8] + nz * .1
        elif style == 'short': d = np.c_[s * (.7 * top + .1), -.55 + .5 * top * (1 - t), .5 * front * top * (1 - t) - .5 * (1 - front) - .15] + nz * .18 + fz * .06
        elif style == 'mop': d = np.c_[s * .45 * top, -.5 * np.ones(n) - .3 * t, .75 * top * front - .55 * (1 - front) * (1 - top * .5)] + nz * .72 + fz * .2
        else: d = np.c_[s * (.9 * top * (1 - t)), -.5 - 1.2 * t * np.ones(n), -.3 * front * (1 - t) - .1] + nz * .1 + fz * .03; d[:, 0] -= s * .5 * np.clip(t - .72, 0, 1)
        d = unit(d); d -= u * np.sum(d * u, 1, keepdims=True) * (.9 if style != 'bob' else np.clip(1.1 - t * 1.6, 0, .9)); q = q + unit(d) * (L / (k - 1))[:, None]
        r = np.linalg.norm(q, axis=1); u = q / r[:, None]; low = q[:, 1] < -.62; lo = sk.r(u) + lift * math.sin(math.pi * min(.62, t * .9 + .1)); lo = np.where(low, np.minimum(lo, .78 + lift), lo); q = np.where((r < lo)[:, None], u * lo[:, None], q)
        if style == 'bob':
            f = (q[:, 2] > .18) & (q[:, 1] < .42); want = np.interp(q[:, 1], [-1, -.2, .1, .42], [.62, .68, .60, .22]); mv = f & (np.abs(q[:, 0]) < want); q[mv, 0] = (s * want)[mv]; u2 = unit(q); lo2 = sk.r(u2) + lift; rr = np.linalg.norm(q, axis=1); fx = mv & (rr < lo2) & (q[:, 1] > -.6); q[fx] = (u2 * lo2[:, None])[fx]
        if style in ('bald', 'short', 'mop'): hi = lo + (.02 if style != 'mop' else .05); q = np.where((r > hi)[:, None], u * hi[:, None], q)
        P.append(q.copy())
    P = np.stack(P, 1)
    # locks: strands lean towards a neighbour as they reach their ends
    M = {'bald': 260, 'short': 420, 'mop': 170, 'bob': 150}[style]; gi = g.choice(n, M, replace=False)
    from scipy.spatial import cKDTree
    j = cKDTree(p0[gi]).query(p0)[1]; c = {'bald': .25, 'short': .45, 'mop': .72, 'bob': .45}[style] * (.5 + .5 * g.random(n)); t = np.linspace(0, 1, k); P += (P[gi][j] - P) * (c[:, None] * t[None] ** 1.6)[..., None]; P += g.normal(0, .012, (n, 1, 3)) * (t ** 2)[None, :, None]
    if style in ('mop', 'bob', 'short'): f = g.random(n) < .05; P[f] += g.normal(0, .05 if style != 'short' else .02, (f.sum(), 1, 3)) * (t ** 1.5)[None, :, None]
    return sk.out(P)
