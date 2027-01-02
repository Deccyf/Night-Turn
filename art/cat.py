"""Tannoy, Callum's cat. Built from rounded lumps, given a coat of fur, and drawn from eight sides like everybody else.
python3 cat.py test sit | sprites | portrait | pack"""
import bpy, sys, os, math, numpy as np, cv2, shutil
from mathutils import Vector
from skimage.measure import marching_cubes
from paint import paint
ELEV = math.radians(31); BLACK, WHITE, PINK = (.022, .019, .026), (.80, .76, .70), (.42, .22, .20)
P = lambda *a: np.array(a, float)
def bez(pts, n=14):
    """A smooth line through a few points (for tails and spines)."""
    p = [P(*q) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=i == len(p) - 3): a, b, c, d = p[i - 1:i + 3]; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)
# ---- what each pose is made of: (kind, where, how big, which bit of her it is) ----
def parts(pose):
    L = []; cone = lambda a, b, r0, r1, tag, k=.022: L.append(('cone', P(*a), P(*b), r0, r1, tag, k)); egg = lambda c, r, tag, k=.022, tilt=0: L.append(('egg', P(*c), P(*r), tilt, tag, k))
    def leg(pts, r, tag):
        for i in range(len(pts) - 1): cone(pts[i], pts[i + 1], r[i], r[i + 1], tag, .016)
        x, y, z = pts[-1]; egg((x, y - .010, max(.014, z)), (.0185, .027, .015), 'paw' if z < .06 else 'paw', .012)
    def tail(pts, r0, r1):
        q = bez(pts, 6)
        for i in range(len(q) - 1): t = i / (len(q) - 1); cone(q[i], q[i + 1], r0 + (r1 - r0) * t, r0 + (r1 - r0) * (t + 1 / len(q)), 'tailtip' if t > .88 else 'tail', .008)
    H = dict(pos=P(0, -.27, .315), pitch=0, yaw=0, eyes=1, ears=1, mouth=0)
    if pose.startswith('walk') or pose == 'stand':
        ph = (int(pose[4]) if pose != 'stand' else 0) * math.pi / 2; A = .055 if pose != 'stand' else 0; bob = .006 * math.cos(2 * ph)
        egg((0, .145, .222 + bob), (.064, .088, .074), 'body', .04); egg((0, .02, .205 + bob), (.062, .13, .064), 'belly', .04); egg((0, -.105, .212 + bob), (.061, .085, .078), 'chest', .04); cone((0, -.15, .245 + bob), (0, -.235, .300 + bob), .052, .046, 'neck', .03)
        for s, o in ((-1, 0), (1, math.pi)):
            a = A * math.sin(ph + o); up = .022 * max(0, math.cos(ph + o)) if A else 0; leg([(s * .040, -.115, .185), (s * .042, -.100 + a * .2, .115), (s * .038, -.118 + a * .8, .055 + up), (s * .037, -.122 + a * 1.15, .016 + up)], [.033, .022, .0165, .015], 'leg')
            a = A * math.sin(ph + o + math.pi * .55); up = .022 * max(0, math.cos(ph + o + math.pi * .55)) if A else 0; leg([(s * .042, .160, .200), (s * .052, .115 + a * .35, .130), (s * .045, .200 + a * .8, .078 + up * .6), (s * .043, .178 + a * 1.1, .016 + up)], [.050, .031, .017, .015], 'leg')
        sw = .03 * math.sin(ph); tail([(0, .215, .255), (sw * .3, .285, .300), (sw, .315, .400), (sw * 1.5, .290, .485), (sw * 1.8, .235, .520)], .0185, .0135); H['pos'] = P(0, -.275, .325 + bob * 1.5)
    elif pose in ('sit', 'wash'):
        egg((0, .065, .105), (.082, .098, .098), 'body', .05); egg((0, -.005, .190), (.066, .070, .105), 'belly', .05, -.35); egg((0, -.045, .225), (.060, .058, .078), 'chest', .04); cone((0, -.055, .275), (0, -.080, .340), .050, .045, 'neck', .03)
        for s in (-1, 1):
            egg((s * .066, .035, .078), (.040, .078, .070), 'body', .03); egg((s * .070, -.048, .018), (.021, .046, .017), 'paw', .014)
            if pose == 'wash' and s == 1: leg([(s * .038, -.070, .205), (s * .060, -.120, .195), (s * .040, -.155, .268), (s * .026, -.160, .300)], [.030, .021, .017, .015], 'leg')
            else: leg([(s * .034, -.065, .200), (s * .036, -.082, .120), (s * .032, -.094, .055), (s * .031, -.098, .015)], [.031, .022, .0165, .015], 'leg')
        tail([(0, .150, .035), (.085, .170, .022), (.150, .090, .019), (.145, -.010, .018), (.085, -.085, .018)], .0195, .0140); H['pos'] = P(0, -.095, .385)
        if pose == 'wash': H.update(pitch=-.42, yaw=.25, eyes=0, pos=P(.006, -.110, .372))
    elif pose == 'loaf':
        egg((0, .050, .088), (.090, .150, .086), 'body', .05); egg((0, -.065, .098), (.076, .090, .080), 'chest', .05); cone((0, -.115, .120), (0, -.155, .165), .052, .047, 'neck', .035)
        for s in (-1, 1): egg((s * .060, .095, .070), (.045, .078, .062), 'body', .03); egg((s * .032, -.140, .022), (.026, .042, .020), 'paw', .018)
        tail([(0, .190, .030), (.085, .165, .022), (.130, .060, .020), (.125, -.050, .019), (.070, -.135, .018)], .0200, .0140); H.update(pos=P(0, -.175, .190), pitch=-.30, eyes=0)
    elif pose == 'arch':
        q = bez([(0, .165, .255), (0, .090, .345), (0, .010, .372), (0, -.065, .340), (0, -.130, .262)], 4); r = np.interp(np.linspace(0, 1, len(q)), [0, .25, .5, .75, 1], [.064, .060, .056, .058, .058])
        for i in range(len(q) - 1): cone(q[i], q[i + 1], r[i], r[i + 1], 'chest' if i > len(q) * .78 else 'body', .03)
        cone((0, -.140, .262), (0, -.205, .262), .050, .044, 'neck', .03)
        for s in (-1, 1): leg([(s * .038, -.105, .235), (s * .040, -.092, .150), (s * .037, -.082, .070), (s * .036, -.080, .016)], [.034, .023, .017, .015], 'leg'); leg([(s * .040, .140, .235), (s * .046, .108, .155), (s * .043, .132, .080), (s * .042, .108, .016)], [.048, .029, .017, .015], 'leg')
        tail([(0, .205, .290), (.010, .262, .365), (.018, .268, .470), (.010, .232, .560), (0, .190, .600)], .031, .029); H.update(pos=P(0, -.245, .262), ears=-1, mouth=1, pitch=.05)
    return L, H
SCALE = 1.16   # a slightly big head, like everybody else has
def rot(v, H):
    cp, sp, cy, sy = math.cos(H['pitch']), math.sin(H['pitch']), math.cos(H['yaw']), math.sin(H['yaw']); v = np.asarray(v, float); x, y, z = v[..., 0], v[..., 1], v[..., 2]
    y, z = y * cp - z * sp, y * sp + z * cp; x, y = x * cy - y * sy, x * sy + y * cy; return np.stack([x, y, z], -1)
def unrot(v, H):
    cp, sp, cy, sy = math.cos(H['pitch']), math.sin(H['pitch']), math.cos(H['yaw']), math.sin(H['yaw']); x, y, z = v[..., 0], v[..., 1], v[..., 2]
    x, y = x * cy + y * sy, -x * sy + y * cy; y, z = y * cp + z * sp, -y * sp + z * cp; return np.stack([x, y, z], -1)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def dcone(p, a, b, r0, r1): d = b - a; t = np.clip(((p - a) @ d) / max(1e-9, d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t)
def degg(p, c, r, tilt=0):
    q = p - c
    if tilt: cs, sn = math.cos(tilt), math.sin(tilt); q = np.stack([q[..., 0], q[..., 1] * cs - q[..., 2] * sn, q[..., 1] * sn + q[..., 2] * cs], -1)
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def dhead(p, H):
    q = unrot(p - H['pos'], H) / SCALE; d = degg(q, P(0, 0, 0), P(.0475, .0480, .0430)); d = smin(d, degg(q, P(0, .014, -.006), P(.050, .038, .038)), .02)
    for s in (-1, 1): d = smin(d, degg(q, P(s * .0118, -.0475, -.0150), P(.0140, .0150, .0110)), .008); d = smin(d, degg(q, P(s * .030, -.020, -.010), P(.021, .023, .019)), .016)
    d = smin(d, degg(q, P(0, -.041, .003), P(.0100, .0170, .0105)), .014); d = smin(d, degg(q, P(0, -.039, -.0275 - .006 * H['mouth']), P(.0130, .0130, .0085)), .008)
    for s in (-1, 1): d = np.minimum(d, 9) ; d = smin(d, degg(q, P(s * .019, -.0385, .0075), P(.0125, .0080, .0105)) + .004, .006)
    for s in (-1, 1):   # ears: a flat cone, pulled back when she's cross
        base, tip = (P(s * .0265, -.004, .034), P(s * .0395, .000, .0790)) if H['ears'] > 0 else (P(s * .034, .010, .026), P(s * .068, .034, .0420)); m = np.array([1, 1.85, 1]); d = smin(d, dcone(q * m, base * m, tip * m, .0205, .0022) * .62, .008)
    return d * SCALE
def solid(pose, res):
    L, H = parts(pose); lo, hi = P(-.20, -.40, -.005), P(.22, .36, .66); n = np.ceil((hi - lo) / res).astype(int); g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * res for i in range(3)], indexing='ij'), -1).astype(np.float32); D = np.full(g.shape[:3], 9., np.float32)
    f = lambda x, l: dcone(x, l[1], l[2], l[3], l[4]) if l[0] == 'cone' else degg(x, l[1], l[2], l[3])
    for l in L: D = smin(D, f(g, l).astype(np.float32), l[-1])
    D = smin(D, dhead(g, H).astype(np.float32), .018); V, F, N, _ = marching_cubes(D, 0, spacing=(res,) * 3); V = V + lo; N = -N if (N * (V - V.mean(0))).sum() < 0 else N
    # ---- what colour each bit is ----
    C = np.tile(P(*BLACK), (len(V), 1)); tags = [l[5] if l[0] == 'cone' else l[4] for l in L]; dd = np.stack([f(V, l) for l in L], -1); near = np.array(tags)[dd.argmin(-1)]; dh = dhead(V, H); head = dh < dd.min(-1) + .004; r = np.random.default_rng(3); wob = lambda s: s * (np.sin(V[:, 0] * 130 + V[:, 2] * 60) + np.sin(V[:, 1] * 110 - V[:, 2] * 90)) * .5
    white = np.zeros(len(V)); ss = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    white = np.maximum(white, (near == 'paw') * 1.); white = np.maximum(white, (near == 'leg') * ss(.066, .046, V[:, 2] + wob(.006)) * (1 if pose != 'wash' else 1)); white = np.maximum(white, (near == 'tailtip') * 1.)
    if pose == 'wash': white = np.maximum(white, (near == 'leg') * ss(-.140, -.150, V[:, 1]))
    bib = np.isin(near, ['chest', 'neck', 'belly']); up = {'sit': 1, 'wash': 1, 'loaf': .8}.get(pose, 0); front = N @ (P(0, -1, -.35) if up else P(0, -.75, -.66)); white = np.maximum(white, bib * ss(.20, .55, front + wob(.10)) * ss(.062, .030, np.abs(V[:, 0]) + wob(.006)) * (1 if up else ss(.02, -.06, V[:, 1])))
    q = unrot(V - H['pos'], H) / SCALE; m = np.zeros(len(V)); m = np.maximum(m, ss(-.004, -.012, q[:, 2] + wob(.003)) * ss(.014, -.020, q[:, 1]) * ss(.040, .024, np.abs(q[:, 0]))); m = np.maximum(m, ss(.0085, .0045, np.abs(q[:, 0]) + .0045 * ss(.0, .035, q[:, 2])) * ss(.030, .016, q[:, 2]) * ss(0, -.02, q[:, 1])); m = np.maximum(m, ss(-.02, -.032, q[:, 2]) * ss(.006, -.012, q[:, 1])); white = np.where(head, m, white)
    C = C * (1 - white[:, None]) + P(*WHITE) * white[:, None]; ear = head & (q[:, 2] > .047) & (np.abs(q[:, 0]) > .021) & (N @ rot(P(0, -1, .1), H) > .55) & (H['ears'] > 0); C[ear] = C[ear] * .35 + P(*PINK) * .65 * .8
    return V, F[:, ::-1], N, C, H, head, q
def vmat(name, attr='Col', rough=.62, sheen=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Specular IOR Level'].default_value = .35; return m
def flat(name, col, rough=.3, emit=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
def add(name, V, F, m, C=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if C is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def ball(c, r, m, H, flatten=(1, 1, 1), n=24):
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, n * 2), np.linspace(0, np.pi, n), indexing='ij'); S = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3) * r * P(*flatten) + c; i = np.arange(n * 2 * n).reshape(n * 2, n); F = [(i[a, b], i[a + 1, b], i[a + 1, b + 1], i[a, b + 1]) for a in range(n * 2 - 1) for b in range(n - 1)]; add('ball', rot(S * SCALE, H) + H['pos'], F, m)
def fur(V, F, N, C, head, q, pose, n, L0, thick, seg=4):
    r = np.random.default_rng(1); A, B, D = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; ar = np.linalg.norm(np.cross(B - A, D - A), axis=1); i = r.choice(len(F), n, p=ar / ar.sum()); u, v = r.random(n), r.random(n); w = u + v > 1; u[w], v[w] = 1 - u[w], 1 - v[w]; mix = lambda X: X[F[i, 0]] * (1 - u - v)[:, None] + X[F[i, 1]] * u[:, None] + X[F[i, 2]] * v[:, None]
    p, nn, c, hq = mix(V), mix(N), mix(C), mix(q); nn /= np.linalg.norm(nn, axis=1, keepdims=True); hd = head[F[i, 0]]; flow = np.where(hd[:, None], p - p[hd].mean(0) + P(0, .06, 0) if hd.any() else 0, P(0, .8, -.55)); flow = flow / np.maximum(np.linalg.norm(flow, axis=1, keepdims=True), 1e-6); flow = flow - nn * (flow * nn).sum(1, keepdims=True); stick = {'arch': 1.25}.get(pose, .42)
    d = nn * stick + flow * .9 + r.normal(0, .22, p.shape); d /= np.linalg.norm(d, axis=1, keepdims=True); eye = np.minimum(np.hypot(hq[:, 0] - .019, hq[:, 2] - .0075), np.hypot(hq[:, 0] + .019, hq[:, 2] - .0075)); ln = L0 * r.uniform(.6, 1.2, n) * np.where(hd, .55, 1) * (1.5 if pose == 'arch' else 1); ln = np.where(hd & (hq[:, 1] < -.02), ln * np.clip((eye - .008) / .012, .12, 1), ln); ln = np.where(hd & (hq[:, 1] < -.045), ln * .45, ln)
    t = np.linspace(0, 1, seg); pts = p[:, None] + d[:, None] * ln[:, None, None] * t[None, :, None] + P(0, 0, -1) * (t ** 2)[None, :, None] * ln[:, None, None] * .18; c = np.clip(c * r.uniform(.75, 1.3, (n, 1)), 0, 1)
    h = bpy.data.hair_curves.new('fur'); h.add_curves([seg] * n); h.position_data.foreach_set('vector', pts.astype(np.float32).ravel()); rad = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); rad.data.foreach_set('value', np.tile(thick * np.array([1, .9, .6, .12])[:seg], n).astype(np.float32)); a = h.attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.repeat(np.c_[c, np.ones(n)], seg, 0).astype(np.float32).ravel())
    h.materials.append(vmat('furm', rough=.5)); o = bpy.data.objects.new('fur', h); bpy.context.collection.objects.link(o)
def whiskers(H, big):
    r = np.random.default_rng(4); S = []
    for s in (-1, 1):
        for k in range(7): a = P(s * .016, -.055, -.014 + (k % 3) * .003); d = P(s * 1, -.28 + .12 * r.random(), -.12 + .13 * (k % 4) - .1 * r.random()); l = .058 * r.uniform(.8, 1.15); t = np.linspace(0, 1, 6); S.append(a + d * l * t[:, None] + P(0, .012, -.016) * (t ** 2)[:, None])
        for k in range(2 if big else 0): a = P(s * .020, -.036, .024); d = P(s * .5 + .1 * k * s, -.25, 1); l = .032; t = np.linspace(0, 1, 6); S.append(a + d * l * t[:, None] + P(s * .004, .010, 0) * (t ** 2)[:, None])
    S = rot(np.array(S) * SCALE, H) + H['pos']; h = bpy.data.hair_curves.new('wh'); h.add_curves([6] * len(S)); h.position_data.foreach_set('vector', S.astype(np.float32).ravel()); rad = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); rad.data.foreach_set('value', np.tile(np.linspace(1, .2, 6) * (.00042 if big else .0008), len(S)).astype(np.float32)); h.materials.append(flat('wh', (.85, .84, .80), .4)); o = bpy.data.objects.new('wh', h); bpy.context.collection.objects.link(o)
EYE = (.62, .70, .10)
def surf(x, z, H):   # how far forward her face comes at this point
    lo, hi = -.10, 0.
    for _ in range(26):
        m = (lo + hi) / 2
        if dhead(rot(P(x, m, z) * SCALE, H) + H['pos'], H) > 0: lo = m
        else: hi = m
    return lo
def lid(c, H, m, s, drop):
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 33), np.linspace(0, math.pi * .5, 14), indexing='ij'); S = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3) * .0149; a = -drop; y, z = S[:, 1] * math.cos(a) - S[:, 2] * math.sin(a), S[:, 1] * math.sin(a) + S[:, 2] * math.cos(a); b = s * .16; x = S[:, 0]; S = np.c_[x * math.cos(b) + z * math.sin(b), y, -x * math.sin(b) + z * math.cos(b)] + c; i = np.arange(33 * 14).reshape(33, 14); add('lid', rot(S * SCALE, H) + H['pos'], [(i[p, q], i[p + 1, q], i[p + 1, q + 1], i[p, q + 1]) for p in range(32) for q in range(13)], m)
def collar(pose, H):
    a = rot(P(0, .012, -.030) * SCALE, H) + H['pos']; b = {'sit': P(0, -.050, .255), 'wash': P(0, -.050, .255), 'loaf': P(0, -.105, .105), 'arch': P(0, -.125, .262)}.get(pose, P(0, -.140, .238)); ax = b - a; ax /= np.linalg.norm(ax); c = a + ax * .022; e1 = P(1, 0, 0); e2 = np.cross(ax, e1); R0, r0 = {'loaf': .058, 'arch': .0545}.get(pose, .0555), .0062; u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 41), np.linspace(0, 2 * np.pi, 11), indexing='ij'); X = c + (np.cos(u)[..., None] * e1 + np.sin(u)[..., None] * e2) * (R0 + r0 * np.cos(v))[..., None] + ax * (r0 * 1.3 * np.sin(v))[..., None]; i = np.arange(41 * 11).reshape(41, 11); add('collar', X.reshape(-1, 3), [(i[p, q], i[p + 1, q], i[p + 1, q + 1], i[p, q + 1]) for p in range(40) for q in range(10)], flat('collar', (.46, .05, .045), .5))
    f = -e2 if (-e2)[1] < 0 else e2; ball0(c + f * (R0 + .009) + ax * .010, .0105, flat('tag', (.72, .50, .14), .25))
def ball0(c, r, m): u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 25), np.linspace(0, np.pi, 13), indexing='ij'); S = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3) * r + c; i = np.arange(25 * 13).reshape(25, 13); add('tag', S, [(i[a, b], i[a + 1, b], i[a + 1, b + 1], i[a, b + 1]) for a in range(24) for b in range(12)], m)
def build(pose, big=False, wide=1.0, shut=None):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    V, F, N, C, H, head, q = solid(pose, .0022 if big else .0034); add('cat', V, F, vmat('skin'), C); fur(V, F, N, C, head, q, pose, 260000 if big else 70000, .0125 if big else .0120, .00020 if big else .00060, 5 if big and False else 4)
    open_ = H['eyes'] if shut is None else not shut
    for s in (-1, 1):
        c = P(s * .0205, -.0325, .0085)
        if open_ and big:   # a proper eye: a wide pupil pointing where she's looking, and a lid that isn't impressed
            ball(c, .0138, flat('eye', EYE, .10, .05, 1), H); t = math.radians(24); ball(c + P(s * math.sin(t), -math.cos(t), .02) * .0074, .0079 * (1 if wide > .9 else .9), flat('pup', (.003, .003, .004), .05, 0, 1), H, (.92, 1, 1.12) if wide > .9 else (.34, 1, 1.3)); ball(c + P(s * math.sin(t) * .6 - .0042, -.0128, .0052), .0017, flat('glint', (1, 1, 1), .2, 3), H); lid(c, H, flat('lid', (.012, .010, .013), .7), s, .72 if wide > .9 else .30)
        elif open_: ball(c, .0138, flat('eye', EYE, .12, .35 if not big else .06, 1), H, (1, .92, 1)); ball(c + P(s * .0006, -.0066, 0), .0076, flat('pup', (.004, .004, .005), .05, 0, 1), H, ((.95, .92, 1.15) if big else (.62, .92, 1.1)) if wide > .9 else (.34, .92, 1.25)); big and ball(c + P(-.0038, -.0134, .0048), .0014, flat('glint', (1, 1, 1), .2, 2.5), H)
        else: [ball(c + P(s * .0085 * t, -.0098 + .0035 * t * t, -.0016 - .0022 * (1 - t * t)), .0013, flat('lid', (.006, .005, .006), .6), H) for t in np.linspace(-1, 1, 9)]
    ball(P(0, -.0592, -.0080), .0046, flat('nose', (.55, .22, .21), .35), H, (1.15, .7, .8))
    if big: [ball(P(x, surf(x, z, H) - .0004, z), .00105, flat('lip', (.045, .022, .024), .6), H, n=8) for x, z in [(0, -.0125 - .0009 * i) for i in range(6)] + [(s_ * .0115 * t, -.0175 - .0042 * math.sin(t * 2.6)) for s_ in (-1, 1) for t in np.linspace(0, 1, 15)]]
    if H['mouth']: ball(P(0, -.0505, -.0245), .0082, flat('mouth', (.30, .045, .05), .4), H, (1, .8, .95)); [ball(P(s * .0052, -.0568, -.0205), .0016, flat('fang', (.95, .93, .86), .3), H, (.7, .7, 2)) for s in (-1, 1)]
    whiskers(H, big); collar(pose, H)
def studio(samples=14):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'; s.cycles.max_bounces = 3; s.render.use_persistent_data = False
    if not s.world: s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True; b = s.world.node_tree.nodes['Background']; b.inputs[0].default_value = (.36, .4, .55, 1); b.inputs[1].default_value = .8
def light(loc, tgt, e, col, size): d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.color = col; d.size = size; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def camera(loc, tgt, ortho=None, lens=70):
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if ortho: d.type = 'ORTHO'; d.ortho_scale = ortho
    else: d.lens = lens
W_, H_, MID = 1.08, .90, .262   # how much of the world one picture covers, in her own metres
def clear_lights(): [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type in ('LIGHT', 'CAMERA')]
def side(k, path, res=(384, 320)):
    clear_lights(); a = k * math.pi / 4; f = Vector((math.sin(a), -math.cos(a), 0)); g = Vector((math.cos(a), math.sin(a), 0)); c = Vector((0, 0, MID)); d = f * math.cos(ELEV) + Vector((0, 0, math.sin(ELEV))); camera(c + d * 4, c, ortho=W_); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = res
    light(c + f * .9 - g * 1.0 + Vector((0, 0, 1.2)), c, 46, (1, .86, .68), .5); light(c - f * .9 + g * .9 + Vector((0, 0, .7)), c, 40, (.5, .66, 1), .45); light(c + f * 1.1 + g * .8 + Vector((0, 0, .1)), c, 8, (.8, .8, 1), .8); s.render.filepath = path; bpy.ops.render.render(write_still=True)
ROWS = ['sit', 'loaf', 'wash', 'arch', 'walk0', 'walk1', 'walk2', 'walk3']
def face(path, mood):
    build('sit', True, wide=1 if mood != 'cross' else .5, shut=mood == 'blink'); studio(40); h = Vector((0, -.095, .385)); clear_lights(); camera(h + Vector((.20, -.95, .05)), h + Vector((0, 0, -.022)), lens=128); s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 560; s.world.node_tree.nodes['Background'].inputs[1].default_value = .35
    light(h + Vector((-.5, -.25, .35)), h, 6, (1, .86, .62), .1); light(h + Vector((.5, .28, .25)), h, 8, (.4, .62, .9), .18); light(h + Vector((.12, -.8, -.15)), h, .7, (.7, .9, .8), .5); s.render.filepath = path; bpy.ops.render.render(write_still=True)
# Painted the same way as everybody else's portrait: python3 cat.py face
def painted():
    import finish
    for a, b in (('calm', 'calm'), ('blink', 'calmblink'), ('cross', 'cold')): shutil.copy(f'out/c_face_{a}.png', f'out/f_tannoy_{b}.png')
    finish.portraits(['tannoy'])
if __name__ == '__main__':
    if sys.argv[1] == 'face': painted(); sys.exit()
    os.makedirs('out', exist_ok=True); mode = sys.argv[1]; here = os.path.abspath('out')
    if mode == 'test': build(sys.argv[2]); studio(); [side(k, f'{here}/c_test_{k}.png', (480, 400)) for k in ([int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0, 1, 2, 4])]
    if mode == 'sprites':
        for p in (sys.argv[2].split(',') if len(sys.argv) > 2 else ROWS): build(p); studio(); [side(k, f'{here}/c_{p}_{k}.png') for k in range(8)]
    if mode == 'pack':
        w, h = 192, 160; A = np.zeros((h * 8, w * 8, 4), np.uint8); rd = lambda n: cv2.cvtColor(cv2.imread(n, -1), cv2.COLOR_BGRA2RGBA)
        for r, p in enumerate(ROWS):
            for k in range(8): A[r * h:(r + 1) * h, k * w:(k + 1) * w] = cv2.resize(paint(rd(f'{here}/c_{p}_{k}.png'), r=2, ink=.35, seed=k), (w, h), interpolation=cv2.INTER_AREA)
        a = A[..., 3].astype(np.float32); rgb = A[..., :3].astype(np.float32); b = cv2.GaussianBlur(rgb * (a / 255)[..., None], (0, 0), 3) / np.maximum(cv2.GaussianBlur(a / 255, (0, 0), 3)[..., None], .004); A[..., :3] = np.where(a[..., None] > 0, rgb, np.clip(b, 0, 255)).astype(np.uint8); cv2.imwrite('../game/art/people/tannoy.webp', cv2.cvtColor(A, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 90])
    if mode == 'portrait': [face(f'{here}/c_face_{m}.png', m) for m in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['calm', 'blink'])]
