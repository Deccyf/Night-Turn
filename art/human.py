"""Builds a clothed, posed person from the CC0 MakeHuman base model. Pure numpy; Blender only draws it."""
import json, os, numpy as np
from functools import lru_cache
MH = os.environ.get('MH_DATA') or next((p for p in (os.path.join(os.path.dirname(os.path.abspath(__file__)), 'makehuman/data'), '/home/claude/assets/mh/makehuman/data') if os.path.isdir(p)), 'makehuman/data')

@lru_cache(None)
def base():
    V, F, G, UV, g = [], [], [], [], None
    for l in open(f'{MH}/3dobjs/base.obj'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f': F.append([int(x.split('/')[0]) - 1 for x in p[1:]]); G.append(g)
    return np.array(V), F, np.array(G)

@lru_cache(None)
def target(name):
    i, d = [], []
    for l in open(f'{MH}/targets/{name}.target'):
        if l[0] in '#\n': continue
        p = l.split()
        if len(p) == 4: i.append(int(p[0])); d.append([float(x) for x in p[1:]])
    return np.array(i, int), np.array(d).reshape(-1, 3)

@lru_cache(None)
def rig():
    k = json.load(open(f'{MH}/rigs/default.mhskel')); w = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
    order, seen = [], set()
    def add(b):
        if b in seen or b is None: return
        add(k['bones'][b]['parent']); seen.add(b); order.append(b)
    for b in k['bones']: add(b)
    return k, w, order

def shape(sex, old, weight=0.5, muscle=0.5, eth='caucasian', height=0.0, extra=()):
    """old 0..1 blends young to old; weight/muscle 0..1"""
    V = base()[0].copy()
    def ap(n, w):
        if w <= 0: return
        i, d = target(n); V[i] += d * w
    ages = [('young', 1 - old), ('old', old)]
    for a, wa in ages:
        for e, we in (eth.items() if isinstance(eth, dict) else [(eth, 1)]): ap(f'macrodetails/{e}-{sex}-{a}', wa * we)
        for m, wm in (('minmuscle', max(0, 1 - muscle * 2)), ('averagemuscle', 1 - abs(muscle * 2 - 1)), ('maxmuscle', max(0, muscle * 2 - 1))):
            for g, wg in (('minweight', max(0, 1 - weight * 2)), ('averageweight', 1 - abs(weight * 2 - 1)), ('maxweight', max(0, weight * 2 - 1))):
                ap(f'macrodetails/universal-{sex}-{a}-{m}-{g}', wa * wm * wg)
    for n, w in extra: ap(n, w)
    return V

def rot(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[axis]

def pose(V, P, scale=None):
    """P: bone -> [(axis, degrees)...] in the model's own axes (x: person's left, y up, z forward). scale: bone -> factor (children inherit)."""
    k, W, order = rig(); J = {n: V[i].mean(0) for n, i in k['joints'].items()}; T = {}; scale = scale or {}
    for b in order:
        B = k['bones'][b]; h = J[B['head']]; R = np.eye(3) * scale.get(b, 1.0)
        for ax, d in P.get(b, []): R = R @ rot(ax, d)
        M = np.eye(4); M[:3, :3] = R; M[:3, 3] = h - R @ h
        T[b] = (T[B['parent']] @ M) if B['parent'] else M
    H = np.c_[V, np.ones(len(V))]; O = np.zeros_like(H); S = np.zeros(len(V))
    for b, iw in W.items():
        if b not in T or not iw: continue
        a = np.array(iw); i = a[:, 0].astype(int); w = a[:, 1]; O[i] += w[:, None] * (H[i] @ T[b].T); S[i] += w
    ok = S > 1e-6; O[ok] /= S[ok][:, None]; O[~ok] = H[~ok]
    return O[:, :3], T, J

def bone_weight(names, n=19158):
    _, W, _ = rig(); o = np.zeros(n)
    for b, iw in W.items():
        if any(b.startswith(x) for x in names) and iw: a = np.array(iw); o[a[:, 0].astype(int)] += a[:, 1]
    return o
