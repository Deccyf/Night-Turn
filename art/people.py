"""Draws the cast in Blender from human.py. Usage: python3 people.py test graham | sprites <id> | portrait <id>"""
import bpy, sys, os, math, numpy as np, human as H, dress as D
from mathutils import Vector
V0, FACES, GROUP = H.base(); K, WT, ORDER = H.rig()
HEADW = H.bone_weight(['head', 'jaw', 'eye', 'oculi', 'levator', 'oris', 'risorius', 'temporalis', 'tongue', 'orbicularis', 'special']); LEGW = H.bone_weight(['upperleg', 'lowerleg', 'foot', 'toe']); FOOTW = H.bone_weight(['foot', 'toe']); ARMW = H.bone_weight(['upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal']); HANDW = H.bone_weight(['wrist', 'finger', 'metacarpal']); LOWARM = H.bone_weight(['lowerarm', 'wrist', 'finger', 'metacarpal']); NECKW = H.bone_weight(['neck']); PELW = H.bone_weight(['pelvis', 'root'])
E = 'expression/units/caucasian/'
MOOD = {
 'calm': [(E + 'eye-left-opened-up', .22), (E + 'eye-right-opened-up', .22)], 'talk': [(E + 'mouth-open', .28), (E + 'eyebrows-left-up', .2), (E + 'eyebrows-right-up', .2)],
 'unsure': [(E + 'eyebrows-left-inner-up', .8), (E + 'eyebrows-right-inner-up', .8), (E + 'mouth-compression', .5), (E + 'mouth-depression', .4)],
 'scared': [(E + 'eyebrows-left-inner-up', 1), (E + 'eyebrows-right-inner-up', 1), (E + 'eyebrows-left-up', .6), (E + 'eyebrows-right-up', .6), (E + 'eye-left-opened-up', 1), (E + 'eye-right-opened-up', 1), (E + 'mouth-open', .62), (E + 'mouth-depression', .75)],
 'wrong': [(E + 'mouth-open', .5), (E + 'mouth-depression', .6), (E + 'eye-left-opened-up', .8), (E + 'eye-right-opened-up', .8)],
 'cold': [(E + 'eyebrows-left-down', .9), (E + 'eyebrows-right-down', .9), (E + 'eye-left-slit', .45), (E + 'eye-right-slit', .45), (E + 'mouth-compression', .7), (E + 'mouth-depression', .5)],
}
for m_ in ('calm', 'unsure', 'scared', 'cold'):   # the same face with its eyes shut, and the same face looking straight at you
    MOOD[m_ + 'blink'] = [x for x in MOOD[m_] if 'eye-left-' not in x[0] and 'eye-right-' not in x[0]] + [(E + 'eye-left-closure', 1), (E + 'eye-right-closure', 1)]; MOOD[m_ + 'look'] = MOOD[m_]
import faces; PLAIN = bool(os.environ.get('PLAIN'))
CAST = {
 'graham': dict(sex='male', old=.92, weight=.62, muscle=.45, extra=[('head/head-square', .5), ('nose/nose-scale-horiz-incr', .5), ('nose/nose-hump-incr', .4), ('ears/l-ear-scale-incr', .5), ('ears/r-ear-scale-incr', .5)], skin='#c98f72', red=.5, hair='#8f8a80', style='bald', brow='#8d877d', brw=1.35, stubble=.5, top='#a8763a', inner='#cfc7b2', legs='#3b3d46', shoe='#2a2220', eye='#5b6f78', lanyard='#2c4a6e', open=1, neck='shirt'),
 'priya': dict(sex='female', old=.32, weight=.46, muscle=.4, eth={'asian': .3, 'caucasian': .5, 'african': .2}, extra=[('head/head-oval', .7), ('mouth/mouth-lowerlip-volume-incr', .5), ('mouth/mouth-upperlip-volume-incr', .4), ('cheek/l-cheek-bones-incr', .4), ('cheek/r-cheek-bones-incr', .4), ('chin/chin-width-decr', .5), ('eyes/l-eye-scale-incr', .35), ('eyes/r-eye-scale-incr', .35)], skin='#9c6243', red=.25, hair='#1d1614', style='bun', brow='#1d1614', brw=.72, stubble=0, top='#8c2f42', inner='#d9cfbf', legs='#2b2a33', shoe='#1f1a1c', eye='#3a241a', lanyard='#c9a24d', open=1, neck='crew'),
 'callum': dict(sex='male', old=.03, weight=.36, muscle=.38, extra=[('head/head-oval', .6), ('head/head-scale-vert-incr', .2), ('nose/nose-point-up', .4)], skin='#d9a287', red=.6, hair='#8a4a24', style='mop', brow='#7a4322', brw=1.0, stubble=0, top='#2f7672', inner='#e2ddd2', legs='#3f3a36', shoe='#d8d2c4', eye='#4e7a5a', lanyard='#d9d2c4', open=0, neck='hood'),
 'you': dict(sex='male', old=.3, weight=.5, muscle=.48, extra=[('head/head-oval', .3)], skin='#c08c6c', red=.35, hair='#33241c', style='short', brow='#33241c', brw=1.1, stubble=.25, top='#27406e', inner='#c9cdd2', legs='#33343c', shoe='#221d1d', eye='#4a3b2c', lanyard='#b5453a', open=0, neck='fleece'),
 'maureen': dict(sex='female', old=.78, weight=.72, muscle=.35, extra=[('head/head-round', .6)], skin='#d29f86', red=.55, hair='#c49a5a', style='bob', brow='#8d6a3c', brw=.9, stubble=0, top='#5f4a80', inner='#ddd0c4', legs='#3a3540', shoe='#2a2226', eye='#4f6b7a', lanyard='#7a8f6a', open=1, neck='shirt'),
}
CAST['wendy'] = dict(sex='female', old=.85, weight=.4, muscle=.35, extra=[('head/head-rectangular', .6)], skin='#cda18a', red=.3, hair='#a7a9ad', style='lowbun', neck='shirt', brow='#7c7d80', brw=.8, stubble=0, top='#46566e', inner='#d8d4c8', legs='#33343c', shoe='#2a2220', eye='#6d8794', lanyard='#46566e', open=1)
CAST['dez'] = dict(sex='male', old=.5, weight=.72, muscle=.62, eth='african', extra=[('head/head-round', .5)], skin='#6f452f', red=.15, hair='#1b1614', style='shaved', neck='fleece', brow='#1b1614', brw=1.5, stubble=.7, top='#c4662a', inner='#33343c', legs='#33343c', shoe='#2a2220', eye='#2e1c14', lanyard='#e0c040', open=1)
CAST['joan'] = dict(sex='female', old=.6, weight=.55, muscle=.45, extra=[('head/head-oval', .4), ('chin/chin-width-decr', .3)], skin='#c79a80', red=.45, hair='#6e6a68', style='bob', brow='#5a5450', brw=.9, stubble=0, top='#8a3a34', inner='#dcd6c8', legs='#2f3440', shoe='#2a2220', eye='#5a6a5a', lanyard='#2f6b69', open=1, neck='shirt')
CAST['tom'] = dict(sex='male', old=.55, weight=.4, muscle=.5, eth={'asian': .1, 'caucasian': .55, 'african': .35}, extra=[('head/head-rectangular', .5)], skin='#a87a5c', red=.25, hair='#3a342f', style='short', brow='#3a342f', brw=1.2, stubble=1.45, beard='#2b231e', top='#3a4658', inner='#c9cdd2', legs='#2f3440', shoe='#221d1d', eye='#4a3626', lanyard='#d8d2c4', open=1, neck='shirt')
CAST['gordon'] = dict(sex='male', old=.7, weight=.78, muscle=.4, extra=[('head/head-round', .7), ('nose/nose-scale-horiz-incr', .4)], skin='#d8a890', red=.75, hair='#b4aea6', style='shaved', brow='#8d877d', brw=1.2, stubble=.35, top='#6a6f7a', inner='#d9d4c8', legs='#33343c', shoe='#2a2220', eye='#5d7480', lanyard='#8a8c90', open=1, neck='crew')
CAST['keith'] = dict(sex='male', old=.66, weight=.45, muscle=.42, extra=[('head/head-oval', .5), ('ears/l-ear-scale-incr', .4), ('ears/r-ear-scale-incr', .4)], skin='#b9a596', red=.05, hair='#57524d', style='short', brow='#4a4541', brw=1.1, stubble=.8, top='#3b3d42', inner='#b9b5a8', legs='#2b2c30', shoe='#1c1a1b', eye='#59636a', lanyard='#4a4c50', open=1, neck='shirt', glasses='#8d8f92')
CAST['verity'] = dict(sex='female', old=.62, weight=.44, muscle=.42, eth='african', extra=[('head/head-oval', .5), ('cheek/l-cheek-bones-incr', .7), ('cheek/r-cheek-bones-incr', .7), ('chin/chin-width-decr', .3)], skin='#5f3b2a', red=.1, hair='#3a3432', style='lowbun', neck='shirt', brow='#2a2220', brw=.9, stubble=0, top='#1f2a3c', inner='#e4ded0', legs='#1f2230', shoe='#1a1718', eye='#2e1c14', lanyard='#1f2a3c', open=1, glasses='#a88a4a')
CAST['ellen'] = dict(sex='female', old=.45, weight=.45, muscle=.5, extra=[('head/head-square', .35)], skin='#cf9f85', red=.35, hair='#5a3826', style='bob', brow='#4a2e20', brw=1.0, stubble=0, top='#3f5d46', inner='#c9cdd2', legs='#33343c', shoe='#2a2220', eye='#4f6a4a', lanyard='#d8d2c4', open=0, neck='fleece')
# ---- the visitors, Night Two ----
CAST['hanne'] = dict(sex='female', old=.86, weight=.5, muscle=.5, extra=[('head/head-square', .5), ('nose/nose-scale-horiz-incr', .3)], skin='#c98c6e', red=.85, hair='#cfcac0', style='bun', brow='#a7a198', brw=1.1, stubble=0, top='#4a5334', inner='#8a6a4a', legs='#3d3a30', shoe='#3a2f22', eye='#5d7f86', lanyard='#4a5334', open=1, neck='crew')
CAST['lisle'] = dict(sex='male', old=1.0, weight=.18, muscle=.25, extra=[('head/head-rectangular', .8), ('nose/nose-hump-incr', .7), ('ears/l-ear-scale-incr', .7), ('ears/r-ear-scale-incr', .7), ('cheek/l-cheek-bones-incr', .8), ('cheek/r-cheek-bones-incr', .8)], skin='#cdb5a4', red=.15, hair='#e4e0d8', style='bald', brow='#cfcac2', brw=1.7, stubble=.15, top='#26242c', inner='#e6e0d0', legs='#26242c', shoe='#15131a', eye='#9fb0b4', lanyard='#26242c', open=1, neck='shirt', glasses='#3a3634')
CAST['kit'] = dict(sex='female', old=.04, weight=.4, muscle=.45, eth={'asian': .75, 'caucasian': .25, 'african': 0}, extra=[('head/head-round', .4), ('nose/nose-point-up', .3)], skin='#d0a07c', red=.5, hair='#1c1a20', style='bob', brow='#1c1a20', brw=1.0, stubble=0, top='#c23a2c', inner='#e8d9b0', legs='#22222a', shoe='#e0dcd2', eye='#33241c', lanyard='#c23a2c', open=0, neck='hood')
CAST['bea'] = dict(sex='female', old=.6, weight=.66, muscle=.4, eth={'asian': .1, 'caucasian': .5, 'african': .4}, extra=[('head/head-round', .5), ('mouth/mouth-lowerlip-volume-incr', .3)], skin='#a3714f', red=.3, hair='#2d2522', style='lowbun', brow='#2d2522', brw=1.0, stubble=0, top='#8f7a9a', inner='#e2d3c8', legs='#4a4452', shoe='#5a4a44', eye='#4a3626', lanyard='#8f7a9a', open=1, neck='crew')
CAST['catt'] = dict(sex='male', old=.7, weight=.42, muscle=.4, extra=[('head/head-oval', .6), ('chin/chin-width-decr', .5), ('nose/nose-point-up', .2)], skin='#d6ac96', red=.35, hair='#6d5a44', style='short', brow='#5e4c3a', brw=.9, stubble=.1, top='#c9b23a', inner='#dfe3e4', legs='#2c3340', shoe='#1c1a1b', eye='#5a7488', lanyard='#a8322a', open=1, neck='shirt', glasses='#c9c9cc')
CAST['joel'] = dict(sex='male', old=.35, weight=.55, muscle=.5, eth={'asian': 0, 'caucasian': .3, 'african': .7}, extra=[('head/head-oval', .5)], skin='#7d5138', red=.2, hair='#1b1614', style='shaved', brow='#1b1614', brw=1.2, stubble=1.1, top='#5a6a78', inner='#d5cfc2', legs='#33343c', shoe='#2a2220', eye='#33211a', lanyard='#5a6a78', open=1, neck='hood')
CAST['robin'] = dict(sex='female', old=.4, weight=.5, muscle=.5, extra=[], skin='#c8a694', red=.1, hair='#6f675e', style='short', brow='#746b62', brw=.6, stubble=0, top='#77777c', inner='#b9b9ba', legs='#4a4a50', shoe='#2c2a2c', eye='#8a9298', lanyard='#9a9a9e', open=1, neck='shirt')
CAST['dunmore'] = dict(sex='female', old=.55, weight=.8, muscle=.7, extra=[('head/head-square', .6)], skin='#d8a48c', red=.65, hair='#8a3f24', style='bun', brow='#7a3a22', brw=1.2, stubble=0, top='#2d5a9a', inner='#33343c', legs='#2d3a56', shoe='#3a2a1a', eye='#4f7a5a', lanyard='#e0c040', open=1, neck='fleece')
# ---- Nights Three and Four ----
CAST['len'] = dict(sex='male', old=.72, weight=.6, muscle=.62, extra=[('head/head-square', .6), ('nose/nose-hump-incr', .5), ('ears/l-ear-scale-incr', .3), ('ears/r-ear-scale-incr', .3)], skin='#c48a6c', red=.85, hair='#9a948a', style='short', brow='#8a8276', brw=1.5, stubble=1.3, beard='#8f897e', top='#d8722a', inner='#3a3c44', legs='#33343c', shoe='#2a2220', eye='#5f7f8a', lanyard='#e0c040', open=1, neck='hood')
CAST['ivy'] = dict(sex='female', old=.5, weight=.42, muscle=.42, extra=[('head/head-oval', .6), ('cheek/l-cheek-bones-incr', .5), ('cheek/r-cheek-bones-incr', .5), ('eyes/l-eye-scale-incr', .25), ('eyes/r-eye-scale-incr', .25)], skin='#c9a08a', red=.12, hair='#2e2a2c', style='bob', brow='#2e2a2c', brw=.95, stubble=0, top='#35506a', inner='#d8d2c4', legs='#2b2e38', shoe='#1c1a1c', eye='#6a8a86', lanyard='#8a8c90', open=1, neck='fleece')
def srgb(h, a=1): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [a]
def faces_of(g): return [f for f, q in zip(FACES, GROUP) if q == g]
TIGHTS, BODY = faces_of('helper-tights'), faces_of('body')
def pick(fs, w, lo=None, hi=None): return [f for f in fs if (lo is None or w[f].mean() > lo) and (hi is None or w[f].mean() <= hi)]
def tomask(names, sgn=None):
    m = np.zeros(len(V0))
    for n in names:
        try: i, d = H.target(n); m[i] = np.maximum(m[i], np.linalg.norm(d, axis=1))
        except FileNotFoundError: pass
    return m / max(m.max(), 1e-6)
LIPS = tomask(['mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-upperlip-volume-incr']) ; CHEEK = tomask(['cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr']); NOSE = tomask(['nose/nose-volume-incr'])

def normals(V, fs):
    N = np.zeros_like(V)
    for f in fs:
        p = V[f]; n = np.cross(p[1] - p[0], p[2] - p[0]) + (np.cross(p[2] - p[0], p[3] - p[0]) if len(f) > 3 else 0); N[f] += n
    l = np.linalg.norm(N, axis=1); l[l == 0] = 1; return N / l[:, None]

MATS = {}
def mat(name, col=None, rough=.8, vcol=False, noise=0, nscale=8, sheen=0, sss=0, bump=0, metal=0, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = .3
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .05
    src = None
    if vcol: a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; src = a.outputs['Color']
    elif col: b.inputs['Base Color'].default_value = srgb(col)
    if noise:
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = nscale; t.inputs['Detail'].default_value = 6; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = noise
        rmp = nt.nodes.new('ShaderNodeValToRGB'); rmp.color_ramp.elements[0].position = .3; rmp.color_ramp.elements[0].color = (.35, .33, .38, 1); rmp.color_ramp.elements[1].position = .68; rmp.color_ramp.elements[1].color = (1.25, 1.2, 1.1, 1)
        nt.links.new(t.outputs['Fac'], rmp.inputs[0]); nt.links.new(rmp.outputs[0], mx.inputs[7])
        if src: nt.links.new(src, mx.inputs[6])
        else: mx.inputs[6].default_value = srgb(col)
        src = mx.outputs[2]
        if bump: bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; nt.links.new(t.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if src: nt.links.new(src, b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = srgb(emit); b.inputs['Emission Strength'].default_value = 1
    MATS[name] = m; return m
def skinmat(c):
    m = mat('skin', vcol=True, rough=.5, sss=.10, noise=.30, nscale=9); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if FINE == 2 and 'pores' not in nt.nodes:
        g = nt.nodes.new('ShaderNodeNewGeometry'); a = nt.nodes.new('ShaderNodeTexNoise'); a.name = 'pores'; a.inputs['Scale'].default_value = 190; a.inputs['Detail'].default_value = 3; v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 420; w = nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 34; w.inputs['Detail'].default_value = 5
        ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .6; ad2 = nt.nodes.new('ShaderNodeMath'); ad2.operation = 'MULTIPLY_ADD'; ad2.inputs[1].default_value = 1.2 + c['old'] * 2.2; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .14 + .22 * c['old']; bp.inputs['Distance'].default_value = .0011
        for x in (a, v, w): nt.links.new(g.outputs['Position'], x.inputs['Vector'])
        nt.links.new(v.outputs['Distance'], ad.inputs[0]); nt.links.new(a.outputs['Fac'], ad.inputs[2]); nt.links.new(w.outputs['Fac'], ad2.inputs[0]); nt.links.new(ad.outputs[0], ad2.inputs[2]); nt.links.new(ad2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .34; rr.inputs[4].default_value = .62; nt.links.new(w.outputs['Fac'], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    return m
S = .1  # decimetres to metres
def cv(v): return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) * S   # model y-up to Blender z-up
def mesh(name, V, fs, m, sub=1, col=None, solid=0):
    used = np.unique(np.concatenate(fs)); remap = -np.ones(len(V), int); remap[used] = np.arange(len(used)); me = bpy.data.meshes.new(name); me.from_pydata(cv(V[used]).tolist(), [], [[int(remap[i]) for i in f] for f in fs]); me.update()
    if col is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col[used], np.ones(len(used))].ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if solid: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = solid; s.offset = -1
    if sub: s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def curves(name, strands, m, res=2, bev=2):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = bev; c.resolution_u = res; c.use_fill_caps = True
    for pts, rad in strands:
        s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); q = cv(np.asarray(pts)); s.points.foreach_set('co', np.c_[q, np.ones(len(q))].ravel()); s.points.foreach_set('radius', np.asarray(rad) * S); s.use_endpoint_u = True; s.order_u = 4
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); c.materials.append(m); return o

POSES = {
 'stand': dict(P={'upperarm01.L': [('z', -36), ('x', 4)], 'upperarm01.R': [('z', 36), ('x', 4)], 'lowerarm01.L': [('x', 12)], 'lowerarm01.R': [('x', 12)], 'upperleg01.L': [('z', -5)], 'upperleg01.R': [('z', 5)]}),
 'talk': dict(P={'upperarm01.L': [('z', -34), ('x', 4)], 'upperarm01.R': [('z', 30), ('x', -22)], 'lowerarm01.L': [('x', 10)], 'lowerarm01.R': [('x', -62), ('z', -16)], 'head': [('x', -3), ('z', 4)], 'upperleg01.L': [('z', -5)], 'upperleg01.R': [('z', 5)]}, mood='talk'),
 'scared': dict(P={'spine03': [('x', 13)], 'spine01': [('x', 9)], 'neck01': [('x', 6)], 'head': [('x', -16), ('y', 10)], 'clavicle.L': [('z', 9)], 'clavicle.R': [('z', -9)], 'upperarm01.L': [('z', -30), ('x', -38)], 'upperarm01.R': [('z', 30), ('x', -34)], 'lowerarm01.L': [('x', -78), ('z', 26)], 'lowerarm01.R': [('x', -80), ('z', -26)], 'upperleg01.L': [('z', -4), ('x', -8)], 'upperleg01.R': [('z', 4), ('x', -8)], 'lowerleg01.L': [('x', 14)], 'lowerleg01.R': [('x', 14)]}, mood='scared'),
 'sit': dict(P={'spine03': [('x', 5)], 'upperarm01.L': [('z', -34), ('x', -30)], 'upperarm01.R': [('z', 34), ('x', -30)], 'lowerarm01.L': [('x', -42), ('z', 8)], 'lowerarm01.R': [('x', -42), ('z', -8)], 'upperleg01.L': [('z', -2), ('x', -84)], 'upperleg01.R': [('z', 2), ('x', -84)], 'lowerleg01.L': [('x', 82)], 'lowerleg01.R': [('x', 82)], 'head': [('x', 6)]}, drop=3.6),
}
for i, (a, b) in enumerate([(26, 4), (6, 40), (-22, 16), (-4, 4)]):
    c, d = [(-22, 16), (-4, 4), (26, 4), (6, 40)][i]; sw = a * .8
    POSES[f'walk{i}'] = dict(P={'upperleg01.L': [('z', -5), ('x', -a)], 'lowerleg01.L': [('x', b)], 'upperleg01.R': [('z', 5), ('x', -c)], 'lowerleg01.R': [('x', d)], 'upperarm01.L': [('z', -36), ('x', sw)], 'upperarm01.R': [('z', 36), ('x', -sw)], 'lowerarm01.L': [('x', -16)], 'lowerarm01.R': [('x', -16)], 'spine03': [('x', 4)]}, lift=[0, .22, 0, .22][i])

FINE = 1
def strands(name, guides, m, kids, thin=.0052, seed=1, spread=1.0, frizz=.02):
    """Real hair: every painted clump becomes a lock of fine strands."""
    g = np.random.default_rng(seed); P = []; R = []
    for pts, rad in guides:
        p = np.asarray(pts, float); r = np.asarray(rad, float); n = len(p); t = np.linspace(0, n - 1, 11); i = np.minimum(t.astype(int), n - 2); f = (t - i)[:, None]; a = p[np.maximum(i - 1, 0)]; b_ = p[i]; c_ = p[i + 1]; d = p[np.minimum(i + 2, n - 1)]; q = .5 * (2 * b_ + (c_ - a) * f + (2 * a - 5 * b_ + 4 * c_ - d) * f ** 2 + (3 * b_ - a - 3 * c_ + d) * f ** 3); rr = np.interp(t, np.arange(n), r); tan = np.gradient(q, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None] + 1e-9; u = np.cross(tan, [.31, .2, .93]); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9; v = np.cross(tan, u)
        for _ in range(kids):
            an, ra = g.random() * 6.283, math.sqrt(g.random()) * spread; tw = an + np.linspace(0, g.normal(0, .5), 11); o = (u * np.cos(tw)[:, None] + v * np.sin(tw)[:, None]) * (np.maximum(rr, rr.max() * .55) * ra)[:, None]; o += g.normal(0, frizz, 3) * np.linspace(0, 1, 11)[:, None] ** 2 * HS; w = q + o; e = .72 + .28 * g.random(); w = w[0] + (w - w[0]) * e; P.append(w); R.append(thin * (.7 + .6 * g.random()) * np.array([1, 1, 1, 1, 1, .95, .9, .8, .65, .45, .12]))
    P = cv(np.array(P)).reshape(-1, 3); h = bpy.data.hair_curves.new(name); h.add_curves([11] * (len(P) // 11)); h.position_data.foreach_set('vector', P.astype(np.float32).ravel()); a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', (np.array(R) * S).astype(np.float32).ravel()); o = bpy.data.objects.new(name, h); bpy.context.collection.objects.link(o); h.materials.append(m); return o
def hairs(name, P, m, thin, taper=(1, 1, 1, 1, 1, 1, .95, .9, .75, .55, .2)):
    n, k, _ = P.shape; q = cv(P).reshape(-1, 3); h = bpy.data.hair_curves.new(name); h.add_curves([k] * n); h.position_data.foreach_set('vector', q.astype(np.float32).ravel()); a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); r = thin * np.random.default_rng(1).uniform(.7, 1.3, (n, 1)) * np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(taper)), taper)[None]; a.data.foreach_set('value', (r * S).astype(np.float32).ravel()); o = bpy.data.objects.new(name, h); bpy.context.collection.objects.link(o); h.materials.append(m); return o
def hairmat(name, col, rough=.48, vary=.45):
    m = mat(name, col, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if 'hi' not in nt.nodes:
        i = nt.nodes.new('ShaderNodeHairInfo'); i.name = 'hi'; r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = [x * (1 - vary) for x in srgb(col)[:3]] + [1]; r.color_ramp.elements[1].color = [min(1, x * (1 + vary * 1.3) + .004) for x in srgb(col)[:3]] + [1]; nt.links.new(i.outputs['Random'], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    return m
def hair(c, V, sk):
    if c['style'] == 'shaved': return
    fs = pick(BODY, HEADW, .6); n = {'bald': 9000, 'short': 26000, 'mop': 26000, 'bob': 24000, 'bun': 26000, 'lowbun': 26000}[c['style']]; n = n if FINE == 2 else n // 5; hairs('hair', D.comb(sk, V, fs, c['style'], n, fine=FINE == 2), hairmat('hair', c['hair']), .0045 if FINE == 2 else .011)

def _bun(m): pass
SURF = {}; OC = {1: .15, 0: .13}
def neckline(f, up=0):
    m = V0[f].mean(0); th = math.atan2(m[0], -(m[2] - .1)); return 6.0 - .40 * (.5 - .5 * math.cos(th)) + up if m[1] > 5 and abs(m[0]) < .85 else 99
def trim(c, fs, G, Nt, arm):
    from collections import Counter
    e = Counter(tuple(sorted(x)) for f in fs for x in zip(f, f[1:] + f[:1])); nx = {}
    for (a, b), k in e.items():
        if k == 1 and arm[a] < .55 and arm[b] < .55 and V0[a, 1] > -.5: nx.setdefault(a, []).append(b); nx.setdefault(b, []).append(a)
    seen = set()
    for st in sorted(nx, key=lambda a: len(nx[a])):
        if st in seen: continue
        ch = [st]; seen.add(st)
        while True:
            n = [b for b in nx[ch[-1]] if b not in seen]
            if not n: break
            ch.append(n[0]); seen.add(n[0])
        if len(ch) > 14: P = D.smooth(G[ch], 7); N = D.unit(D.smooth(Nt[ch], 7)); A, F = D.ribbon(P, N, .26, .02); mesh('trim', A, F, cloth('trim', '#%02x%02x%02x' % tuple(int(int(c['top'][i:i + 2], 16) * .82) for i in (1, 3, 5)), .95), sub=1, solid=.004)
def neckwear(c, V, Vt, Nt, fold):
    """Collar, lanyard and pass. Everything is placed on the resting body, then carried along with the pose."""
    if 'body' not in SURF: SURF['body'] = D.Surf(V0m_base(), BODY); SURF['cloth'] = D.Surf(V0m_base(), TIGHTS)
    B, C = SURF['body'], SURF['cloth']; Nb = normals(V, BODY); kind = c['neck']; det = 2 if FINE == 2 else 1; oc = OC[c['open']]; hang = Vt + Nt * (oc + fold[:, None] * .07); inn = Vt + Nt * (.09 + fold[:, None] * .02)
    zc = lambda y: np.interp(y, [5.4, 5.8, 6.2, 6.6], [.02, .1, .22, .34])
    def neck(th, y, off):   # th: 0 at the back, +-180 at the throat
        a = math.radians(th); p, n = B.at((0, y, zc(y)), (math.sin(a), 0, -math.cos(a)), V, Nb); return p + n * off, n
    lean = lambda th: .5 - .5 * math.cos(math.radians(th))      # 0 at the back, 1 at the throat
    ths = np.linspace(-172, 172, 57); yb = lambda th: 6.02 - .30 * lean(th)
    up = np.array([0, 1., 0])
    def over(t, y, off):   # outermost thing at this height, plus a gap
        a = math.radians(t); o, d = (0, y, zc(y)), (math.sin(a), 0, -math.cos(a)); p, n = B.at(o, d, V, Nb); p = p + n * .1; q, m2 = C.at(o, d, hang, Nt); q = q + m2 * .05; ax = (neck(t, y, 0)[0] + neck(t + 180, y, 0)[0]) / 2; w = [1, 0, 1]; r = q if y < 5.95 and np.linalg.norm((q - ax) * w) > np.linalg.norm((p - ax) * w) else p; return r + D.unit(n * w + m2 * .5) * off, D.unit(n * [1, .3, 1] + m2 * .6)
    def crew(col, lo=0, grow_=0):
        ts = np.linspace(128, 232, 31); yy = lambda t: 5.90 - .42 * lean(t) + lo; r = [np.array([neck(t, yy(t) + dy, of + grow_)[0] for t in ts]) for dy, of in ((-.16, .15), (-.10, .20), (-.01, .20), (.05, .15), (.045, .02))]; V1, F1 = D.grid([D.smooth(x, 2) for x in r]); mesh('crew', V1, F1, cloth('rib', col, .8), sub=1)
    if kind == 'shirt':
        ths = np.linspace(-160, 160, 53); cm = cloth('collar', c['inner'], .8); st = [np.array([neck(t, yb(t) + dy, of)[0] for t in ths]) for dy, of in ((-.14, .10), (.05, .085), (.2, .075), (.31, .085))]; V1, F1 = D.grid(st); mesh('stand', V1, F1, cm, sub=1, solid=.004)
        rows = []
        for f in (0, .2, .45, .7, 1):
            r = []
            for t in ths:
                k = lean(t); tip = max(0, (abs(t) - 118) / 42) ** 1.5; p, n = neck(t, yb(t) + .31, .085); lowp, _ = over(t, yb(t) - .06 - .10 * tip, .09); lowp = lowp - up * (.02 + .34 * tip) ; mid = p + D.unit(n * [1, 0, 1]) * .1 + up * .03; r.append((1 - f) ** 2 * p + 2 * f * (1 - f) * mid + f * f * lowp)
            rows.append(np.array(r))
        V2, F2 = D.grid(rows); mesh('leaf', V2, F2, cm, sub=1, solid=.004)
        zp = [C.at((0, y, 5), (0, 0, -1), inn, Nt) for y in np.linspace(5.5, 2.4, 24)]; V4, F4 = D.ribbon(D.smooth([p + n * .025 for p, n in zp], 3), [n for _, n in zp], .24, .0); mesh('placket', V4, F4, cm, sub=1, solid=.002)
        for y in (5.25, 4.75, 4.25, 3.75): p, n = C.at((0, y, 5), (0, 0, -1), inn, Nt); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.0055, location=cv(p + n * .045)); bpy.context.object.data.materials.append(mat('button', '#b9b0a0', .35))
    elif kind == 'crew':
        crew(c['inner'], .07, .02)
    elif kind == 'hood':
        crew(c['inner'], .06, -.03); ths = np.linspace(-168, 168, 57); yy = lambda t: 5.98 - .32 * lean(t); b_ = lambda t: 1 - lean(t); r = [np.array([neck(t, yy(t) + dy, of + ex * b_(t))[0] for t in ths]) for dy, of, ex in ((-.22, .15, .12), (-.12, .26, .28), (.04, .31, .34), (.17, .25, .24), (.2, .15, .1), (.06, .09, .02))]; V1, F1 = D.grid([D.smooth(x, 3) for x in r]); mesh('hood', V1, F1, cloth('top', c['top']), sub=2, solid=.006)
        for s in (1, -1):
            pts = []; 
            for x, y in ((.2, 5.5), (.21, 5.2), (.2, 4.85), (.215, 4.55)): p, n = C.at((x * s, y, 5), (0, 0, -1), hang, Nt); pts.append(p + n * .06)
            curves(f'cord{s}', [(pts, [.022] * 4)], mat('cord', '#e8e2d2', .8))
    else:
        crew(c['inner'], .08, -.03); ths = np.linspace(-163, 163, 57); r = [np.array([neck(t, yb(t) + dy - (.0), of)[0] for t in ths]) for dy, of in ((-.22, .17), (-.05, .18), (.12, .17), (.27, .18), (.34, .165), (.32, .12), (.1, .09))]; V1, F1 = D.grid([D.smooth(x, 2) for x in r]); mesh('stand', V1, F1, cloth('top', c['top']), sub=1, solid=.004)
        zp = [C.at((0, y, 5), (0, 0, -1), hang, Nt) for y in np.linspace(5.62, 4.3, 14)]; V2, F2 = D.ribbon(D.smooth([p + n * .03 for p, n in zp], 2), [n for _, n in zp], .06, .02); mesh('zip', V2, F2, mat('zip', '#8a8c90', .35, metal=.6), sub=1)
    # the lanyard: one unbroken strap, round the back of the neck and down to the clip
    P, N = [], []; low = 3.25; side = {'shirt': .13, 'crew': .22, 'hood': .16, 'fleece': .24}[kind]; surf = inn if c['open'] and kind != 'crew' else hang
    def strap(t):   # drop a plumb line beside the neck and rest the strap where it lands
        a = math.radians(t); y = 6.0 - .18 * lean(t); h = B.b.ray_cast(Vector((0, y, zc(y))), Vector((math.sin(a), 0, -math.cos(a))))[0]; rr = math.hypot(h[0], h[2] - zc(y)) + {'shirt': .19, 'crew': .22, 'hood': .22, 'fleece': .31}[kind]; o = (math.sin(a) * rr, 6.6, zc(y) - math.cos(a) * rr); p, n = C.at(o, (0, -1, 0), hang, Nt); return p + n * (.085 if c['open'] else .075), n
    for t in np.linspace(0, 122, 14): p, n = strap(t); P.append(p); N.append(n)
    x0_ = .50; 
    for f in np.linspace(0, 1, 26):
        x, y = x0_ * (1 - f) ** .9 + .045, 5.52 - (5.52 - low) * f; p, n = C.at((x, y, 5), (0, 0, -1), hang, Nt); pi, _ = C.at((x, y, 5), (0, 0, -1), surf, Nt); w_ = np.clip((abs(x) - .2) / .14, 0, 1) if c['open'] else 1; p = (p + n * .05 * c['open']) * w_ + pi * (1 - w_); P.append(p + n * (.045 if f < .95 else .06)); N.append(n)
    P, N = np.array(P), np.array(N); mir = np.array([-1., 1, 1])
    # the other half is measured on the other side, so it follows a twisted body too
    P2, N2 = [], []
    for t in np.linspace(0, -122, 14): p, n = strap(t); P2.append(p); N2.append(n)
    for f in np.linspace(0, 1, 26):
        x, y = -(x0_ * (1 - f) ** .9 + .045), 5.52 - (5.52 - low) * f; p, n = C.at((x, y, 5), (0, 0, -1), hang, Nt); pi, _ = C.at((x, y, 5), (0, 0, -1), surf, Nt); w_ = np.clip((abs(x) - .2) / .14, 0, 1) if c['open'] else 1; p = (p + n * .05 * c['open']) * w_ + pi * (1 - w_); P2.append(p + n * (.045 if f < .95 else .06)); N2.append(n)
    P = np.concatenate([P[::-1], np.array(P2)[1:]]); N = np.concatenate([N[::-1], np.array(N2)[1:]]); P = D.smooth(P, 5); N = D.unit(D.smooth(N, 8)); V3, F3 = D.ribbon(P, N, .12 if FINE == 2 else .15, .004); mesh('lanyard', V3, F3, cloth('lan', c['lanyard'], .55, weave=1), sub=1, solid=.0016)
    m_, n_ = (P[0] + P[-1]) / 2, D.unit(N[0] + N[-1]); dn = D.unit(-up + n_ * (up @ n_)); sd = np.cross(dn, n_); m_ = m_ + n_ * .04
    def box(ctr, w, h, t, m): q = [ctr + sd * a * w / 2 + dn * b * h / 2 + n_ * e * t / 2 for a in (-1, 1) for b in (-1, 1) for e in (-1, 1)]; mesh('box', np.array(q), [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], m, sub=0)
    metal = mat('clip', '#b9bcc2', .28, metal=.9); box(m_ + dn * .02, .16, .09, .05, metal); box(m_ + dn * .13, .06, .16, .04, metal); q = m_ + dn * .62; box(q, .62, .86, .035, mat('pass', '#e9e4d6', .35)); box(q - dn * .30 + n_ * .021, .62, .2, .01, mat('band', c['lanyard'], .5)); box(q + dn * .06 - sd * .12 + n_ * .021, .26, .34, .01, mat('photo', '#6b5a50', .6)); box(q + dn * .3 + n_ * .021, .44, .035, .01, mat('ink', '#3a3a40', .7))
def V0m_base(): return V0
def cloth(name, col, rough=.9, rib=0, weave=0):
    """Cloth with a real knit or weave instead of lumps."""
    m = mat(name, col, rough, noise=.3, nscale=14); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if FINE == 2 and 'knit' not in nt.nodes:
        g = nt.nodes.new('ShaderNodeNewGeometry'); a = nt.nodes.new('ShaderNodeTexNoise'); a.name = 'knit'; a.inputs['Scale'].default_value = 1100 if not weave else 2200; a.inputs['Detail'].default_value = 2; w = nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 7; w.inputs['Detail'].default_value = 3; w.inputs['Distortion'].default_value = 1.2
        b1 = nt.nodes.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .35; b1.inputs['Distance'].default_value = .0012; b2 = nt.nodes.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .5 if not weave else 0; b2.inputs['Distance'].default_value = .045
        for x in (a, w): nt.links.new(g.outputs['Position'], x.inputs['Vector'])
        nt.links.new(a.outputs['Fac'], b1.inputs['Height']); nt.links.new(w.outputs['Fac'], b2.inputs['Height']); nt.links.new(b2.outputs[0], b1.inputs['Normal']); nt.links.new(b1.outputs[0], b.inputs['Normal']); b.inputs['Sheen Weight'].default_value = .25
    return m
def inner_mouth():
    if 'mouth' not in SURF:
        b = D.Surf(V0, BODY).b; m = np.zeros(len(V0), bool)
        for i in np.where((HEADW > .6) & (np.abs(V0[:, 0]) < .4) & (V0[:, 1] > 6.2) & (V0[:, 1] < 7.1) & (V0[:, 2] > .3))[0]: m[i] = b.ray_cast(Vector(V0[i] + [0, 0, .012]), Vector((0, 0, 1)))[0] is not None
        SURF['mouth'] = m
    return SURF['mouth']
def build(cid, pose='stand', mood=None, big=1.42, detail=1, gaze=(0, 0)):
    global V0m, HEADC, HEADAX, HS, FINE
    FINE = 2 if detail >= 2 else 1
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'CURVE', 'CURVES'): bpy.data.objects.remove(o, do_unlink=True)
    for d in (bpy.data.meshes, bpy.data.curves, bpy.data.hair_curves):
        for x in list(d): d.remove(x)
    MATS.clear(); [bpy.data.materials.remove(x) for x in list(bpy.data.materials)]
    c = CAST[cid]; ps = POSES[pose]; mood = mood or ps.get('mood', 'calm')
    V0m = H.shape(c['sex'], c['old'], c['weight'], c['muscle'], c.get('eth', 'caucasian'), extra=(tuple(c['extra']) if PLAIN else tuple(x for x in c['extra'] if x[0].startswith('head/')) + tuple(faces.face(cid))) + tuple(MOOD[mood])); HS = big
    P_ = {k: list(v) for k, v in ps['P'].items()}; lift_ = -7 if detail < 2 else 1; P_['neck01'] = [('x', lift_)] + P_.get('neck01', []); P_['head'] = [('x', lift_)] + P_.get('head', [])
    for a, z in (('upperarm01.L', -7), ('upperarm01.R', 7)): P_[a] = [('z', z)] + P_.get(a, [])
    V, T, J = H.pose(V0m, P_, {'head': big, 'wrist.L': 1.12, 'wrist.R': 1.12, 'upperleg01.L': .89, 'upperleg01.R': .89}); V[:, 1] += ps.get('lift', 0)
    HEADAX = T['head'][:3, :3] / big; l, r = [np.unique(np.concatenate(faces_of(f'helper-{s}-eye'))) for s in 'lr']; eyes = [V[l].mean(0), V[r].mean(0)]
    HEADC = (T['head'] @ np.r_[(J['head____head'] * .56 + J['head____tail'] * .44) + [0, -.05, .45], 1])[:3]; HEADC[1] += ps.get('lift', 0)
    global HEADTOP; HEADTOP = V[HEADW > .6][:, 1].max() * S
    # skin
    sk = np.array(srgb(c['skin'])[:3]); col = np.tile(sk, (len(V), 1)); rng = np.random.default_rng(3)
    red = np.clip(CHEEK * .8 + NOSE * 1.0, 0, 1)[:, None] * c['red']; col = col * (1 - red * .55) + np.array(srgb('#b5523f')[:3]) * red * .55
    lp = np.clip(LIPS * 1.6 - .25, 0, 1)[:, None] * (.8 if c['sex'] == 'female' else .5); col = col * (1 - lp) + np.array(srgb('#8f4038' if c['skin'] > '#a' else '#6f2f2c')[:3]) * lp
    mc = V0m[LIPS > .5].mean(0); mz = V0m[LIPS > .5][:, 2].max(); ins = (HEADW > .6) & (np.abs(V0m[:, 0]) < .34) & (np.abs(V0m[:, 1] - mc[1]) < .34) & (V0m[:, 2] < mz - .17) & (V0m[:, 2] > mz - 1.1); ins = ins if mood == 'wrong' else ins & inner_mouth(); col[ins] = srgb('#160707')[:3]
    if c['stubble']:
        y, z = V0m[:, 1], V0m[:, 2]; a = np.clip((7.05 - y) / .3, 0, 1) * np.clip((z - .25) / .5, 0, 1) * np.clip((y - 6.1) / .3, 0, 1) * (LIPS < .2); col = col * (1 - a[:, None] * c['stubble'] * .6) + np.array(srgb(c.get('beard', '#6c6460'))[:3]) * a[:, None] * c['stubble'] * .6
    SK = D.Skull(V, pick(BODY, HEADW, .6), HEADC, HEADAX, big); ql = SK.loc(V); hd = HEADW > .6; kind = {'bald': 'bald', 'mop': 'boy', 'short': 'boy', 'shaved': 'boy'}.get(c['style'], 'std'); earv = (np.abs(ql[:, 0]) > .74) & (ql[:, 1] < -.1) & (ql[:, 2] < .1) & (ql[:, 2] > -.4); sc = np.clip(D.hairline(ql, kind) / .1 + .35, 0, 1) * hd * ~earv * (.62 if c['style'] != 'shaved' else .55); col = col * (1 - sc[:, None]) + np.array(srgb(c['hair'])[:3]) * sc[:, None]
    tone = D.noise3(V, 11, 1.7)[:, 0] * .5 + D.noise3(V, 12, 5)[:, 0] * .35; col = col * (1 + np.clip(tone, -1, 1)[:, None] * np.array([.10, .15, .17]))
    for e in eyes:
        dv = (V - e) @ HEADAX / big; under = np.exp(-(dv[:, 0] / .2) ** 2 - ((dv[:, 1] + .13) / .085) ** 2) * hd; sock = np.exp(-(dv[:, 0] / .24) ** 2 - ((dv[:, 1] - .02) / .17) ** 2) * hd; a = np.clip(under * (.34 + .3 * c['old']) + sock * .26, 0, .7)[:, None]; col = col * (1 - a) + sk * np.array([.42, .26, .30]) * a
    skinf = [f for f in BODY if HEADW[f].mean() + NECKW[f].mean() > .35 or HANDW[f].mean() > .4 or V0m[f, 1].mean() > 5.55 and abs(V0m[f, 0].mean()) < .95]
    mesh('skin', V, skinf, skinmat(c), sub=detail + 1, col=col)
    # clothes, grown out from the clothing layer
    Nt = normals(V, TIGHTS); x0, y0, z0 = V0[:, 0], V0[:, 1], V0[:, 2]; fold = np.sin(y0 * 5.1 + x0 * 3 + np.sin(z0 * 4)) * .5 + np.sin(y0 * 11.3 - x0 * 6.7) * .3
    # let cloth hang: smooth the clothing layer over the hips and give the legs some room
    Vt = V.copy(); nb = [[] for _ in range(len(V))]
    for f in TIGHTS:
        for a, b in zip(f, f[1:] + f[:1]): nb[a].append(b); nb[b].append(a)
    hang = [i for i in np.unique(np.concatenate(TIGHTS)) if -1.6 < y0[i] < 2.6 and ARMW[i] < .3 and nb[i]]
    for _ in range(14): Vt[hang] = Vt[hang] * .4 + np.array([Vt[nb[i]].mean(0) for i in hang]) * .6
    Nt = normals(Vt, TIGHTS); room = np.clip((-1.5 - y0) / 5, 0, 1) * (LEGW > .3)
    def grow(d, amt=.05): return Vt + Nt * (np.asarray(d) + fold[:, None] * amt)
    up_ = [f for f in TIGHTS if y0[f].min() > -.62 and HANDW[f].mean() < .55 ]
    low = [f for f in TIGHTS if y0[f].min() > -7.75 and y0[f].mean() < 1.4 and FOOTW[f].mean() < .55 and ARMW[f].mean() < .2]
    mesh('legs', grow((.1 + .2 * room)[:, None], .07), low, cloth('legs', c['legs'], .92), sub=detail)
    ft = [f for f in TIGHTS if FOOTW[f].mean() > .35]; Vs = grow(.13, 0); lo = V[np.unique(np.concatenate(ft)), 1].min(); mesh('shoes', Vs, ft, mat('shoe', c['shoe'], .45), sub=detail)
    front = (np.abs(x0) < .34 + np.clip(5.4 - y0, 0, 9) * .02) & (z0 > .1); outer = up_
    if c['open']:
        mesh('inner', grow(.09, .02), [f for f in up_ if ARMW[f].mean() < .5 and y0[f].min() > .55 and y0[f].mean() < neckline(f, {'shirt': .02, 'crew': .06}.get(c['neck'], .1))], cloth('inner', c['inner'], .85), sub=detail)
        outer = [f for f in up_ if not front[f].any() and y0[f].mean() < neckline(f, .1)]
    else: outer = [f for f in up_ if y0[f].max() < neckline(f, .0)]
    mesh('top', Vt + Nt * (OC[c['open']] + np.maximum(fold, -.45)[:, None] * .07), outer, cloth('top', c['top'], .95), sub=detail, solid=.006)
    if c['open']: trim(c, outer, grow(OC[1] + .03, .07), Nt, ARMW)
    neckwear(c, V, Vt, Nt, fold); Nb = normals(V, BODY)
    # eyes
    for e, idx in zip(eyes, (l, r)):
        rad = (V[idx] - e); rad = np.linalg.norm(rad, axis=1).mean() * 1.0; bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=rad * S, location=cv(e)); o = bpy.context.object; me = o.data; co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) / (rad * S)
        gz = HEADAX @ (H.rot('y', gaze[0]) @ H.rot('x', gaze[1]) @ np.array([0, 0, 1.])); gz = cv(gz) / S; a = np.degrees(np.arccos(np.clip(co @ gz, -1, 1))); cc = np.tile(srgb('#e6ddd0')[:3], (len(co), 1)); cc[a < 31] = srgb(c['eye'])[:3]; cc[(a >= 26) & (a < 31)] = np.array(srgb(c['eye'])[:3]) * .35; cc[a < (13 if mood != 'wrong' else 200)] = [.004, .004, .005]
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[cc, np.ones(len(cc))].ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat('eye', vcol=True, rough=.12))
    if c.get('glasses'):
        for sd, e in zip((1, -1), eyes):
            a = np.linspace(0, 2 * np.pi, 41); sq = lambda v: np.sign(v) * np.abs(v) ** .72; L_ = np.stack([sq(np.cos(a)) * .285 + sd * .02, sq(np.sin(a)) * .215 - .045, np.full(41, .43) - np.abs(np.cos(a) * .285 + sd * .02) ** 2 * .6], 1); W_ = e + (L_ * big) @ HEADAX.T
            curves(f'rim{sd}', [(list(W_), [.0145 * big] * 41)], mat('rim', c['glasses'], .28, metal=.85))
            t = np.linspace(0, 1, 9)[:, None]; A_ = np.array([sd * .30, .05, .36]); B_ = np.array([sd * .47, .06, -.75]); arm = A_ + (B_ - A_) * t + np.array([sd * .10, 0, 0]) * np.sin(t * np.pi); curves(f'arm{sd}', [(list(e + (arm * big) @ HEADAX.T), [.013 * big] * 9)], mat('rim', c['glasses'], .28, metal=.85))
        m_ = (eyes[0] + eyes[1]) / 2; h_ = np.linalg.norm(eyes[0] - eyes[1]) / 2 / big - .26; t = np.linspace(-1, 1, 9); br = np.stack([t * h_, .03 + (1 - t ** 2) * .035, np.full(9, .47)], 1); curves('bridge', [(list(m_ + (br * big) @ HEADAX.T), [.014 * big] * 9)], mat('rim', c['glasses'], .28, metal=.85))
    # brows
    hb = np.unique(np.concatenate(pick(BODY, HEADW, .6)));
    for s in (1, -1):
        ex = abs((V0m[l] if s > 0 else V0m[r]).mean(0)); pt = [(ex[0] * f * s, ex[1] + dy, ex[2] + .25) for f, dy in ((.48, .165), (.85, .19), (1.25, .185), (1.68, .115))]; pts = []
        for q in pt: i = hb[np.argmin(np.linalg.norm((V0m[hb] - q) * [1, 1, .4], axis=1))]; pts.append(V[i] + Nb[i] * .035 * big)
        if FINE == 1: curves(f'brow{s}', [(pts, [.036 * c['brw'] * big, .046 * c['brw'] * big, .038 * c['brw'] * big, .012 * big])], mat('brow', c['brow'], .9))
        else:
            q_ = np.array(pts); rg = np.random.default_rng(5 + s); n_ = int(300 * c['brw'] ** .5); t = rg.random(n_) ** .85 * 2.98; pf = [np.polyfit([0, 1, 2, 3], q_[:, a], 2) for a in range(3)]; b_ = np.stack([np.polyval(x, t) for x in pf], 1); upv, out_, fw = HEADAX[:, 1], HEADAX[:, 0] * s, HEADAX[:, 2]; wd = np.interp(t, [0, .5, 1.6, 3], [.048, .058, .044, .012]) * c['brw'] * big; o_ = rg.normal(0, .5, n_).clip(-1, 1); r0 = b_ + upv * (o_ * wd)[:, None] - fw * .016; dr = D.unit(out_ * (.55 + .2 * t)[:, None] + upv * (.26 - .16 * t - .35 * o_)[:, None] + rg.normal(0, .08, (n_, 3))); L_ = (.05 + .04 * rg.random(n_))[:, None] * big; u_ = np.linspace(0, 1, 5); hairs(f'brow{s}', r0[:, None] + dr[:, None] * L_[:, None] * u_[None, :, None] + (fw * .012)[None, None] * np.sin(u_ * 2.4)[None, :, None], hairmat('brow', c['brow'], .8, .35), .0021, (1, 1, .9, .7, .2))
    if FINE == 2:
        rg = np.random.default_rng(9); A = []
        for sd, e in zip('lr', eyes):
            for up_l in (1, 2):
                for f in faces_of(f'helper-{sd}-eyelashes-{up_l}'):
                    q = V[f]; ds = np.linalg.norm(q - e, axis=1); o = np.argsort(ds); i0, i1 = q[o[:2]]; o0, o1 = q[o[2:]]
                    if np.dot(i1 - i0, o1 - o0) < 0: o0, o1 = o1, o0
                    for _ in range((7 if up_l == 2 else 3) if c['sex'] == 'female' else (4 if up_l == 2 else 1)): w = rg.random(); a, b = i0 + (i1 - i0) * w, o0 + (o1 - o0) * w; A.append(a + (b - a) * np.linspace(0, rg.uniform(.5, .95) * (1 if c['sex'] == 'female' else .7), 5)[:, None])
        hairs('lash', np.array(A), hairmat('lash', '#17110f', .7, .2), .0040, (1, .9, .7, .4, .1))
    if FINE == 2 and cid in faces.WHISK and not PLAIN: whiskers(c, V, V0m, Nb, *faces.WHISK[cid])
    hair(c, V, SK)
    return V, lo

def whiskers(c, V, W, N, kind, n, long):
    """A beard, a moustache or a bit of stubble, one hair at a time. W is the face before it was posed."""
    rg = np.random.default_rng(21); m = W[LIPS > .5]; top, bot, mx = m[:, 1].max(), m[:, 1].min(), np.abs(m[:, 0]).max(); y, z, x = W[:, 1], W[:, 2], np.abs(W[:, 0]); k = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1); nose = W[NOSE > .4][:, 1].min()
    jaw = k(-y, -7.05, -6.80) * k(z, .15, .5) * k(y, 6.02, 6.2) * (LIPS < .12); tash = k(-x, -(mx + .16), -(mx - .02)) * k(-y, -(nose + .02), -(nose - .05)) * k(y, (top + bot) / 2 - .02, (top + bot) / 2 + .03) * k(z, .6, .8) * (LIPS < .35)
    a = {'full': np.maximum(jaw * np.clip(1 - .9 * k(-x, -.45, -.1) * k(y, bot - .02, top), 0, 1), tash), 'tash': tash, 'goat': np.maximum(jaw * k(-x, -.5, -.36), tash * .8), 'stub': np.maximum(jaw, tash) * .9}[kind]
    fs = [f for f in BODY if HEADW[f].mean() > .5 and a[f].max() > .15]; T = np.array([[f[0], f[1], f[2]] for f in fs] + [[f[0], f[2], f[3]] for f in fs if len(f) > 3]); A, B, C = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; w = np.linalg.norm(np.cross(B - A, C - A), axis=1) * a[T].mean(1); i = rg.choice(len(T), n, p=w / w.sum()); u = rg.random((n, 2)); s = u.sum(1) > 1; u[s] = 1 - u[s]; b = np.c_[1 - u.sum(1), u]; ok = (b * a[T[i]]).sum(1) > rg.random(n) * .8; i, b = i[ok], b[ok]; n = len(i)
    mixs = lambda Q: np.einsum('ij,ijk->ik', b, Q[T[i]]); p, nn, x0 = mixs(V), D.unit(mixs(N)), mixs(W)[:, 0]; up, side = HEADAX[:, 1], HEADAX[:, 0]; big = HS; d = D.unit(nn * (.55 if kind != 'tash' else .42) - up * .8 + side * (np.clip(x0 * (1.5 if kind == 'tash' else .5), -.9, .9))[:, None] + rg.normal(0, .16, (n, 3))); L = long * big * rg.uniform(.55, 1.25, n); t = np.linspace(0, 1, 6); P = p[:, None] - nn[:, None] * .01 + d[:, None] * L[:, None, None] * t[None, :, None] - up[None, None] * (L[:, None] * .35)[:, :, None] * (t ** 2)[None, :, None]
    hairs('whisk', P, hairmat('whisk', c.get('beard', c['hair']) if kind != 'tash' else c['hair'], .75, .5), .0026 if kind != 'stub' else .0018, (1, 1, .9, .75, .4, .15))
def studio(portrait=False):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'; s.cycles.max_bounces = 4; s.render.use_persistent_data = False; s.render.threads_mode = 'AUTO'
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o, do_unlink=True)
    if not s.world: s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.36, .4, .55, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .55
def light(kind, loc, tgt, e, col, size=1.5):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(loc, tgt, ortho=None, lens=70):
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if ortho: d.type = 'ORTHO'; d.ortho_scale = ortho
    else: d.lens = lens
    return o
ELEV = math.radians(31)
def sprite_view(k, ground, res=(384, 512), H_=2.02):
    """Camera and lights go round the person together: direction k of 8, k=0 is the front."""
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o, do_unlink=True)
    a = k * math.pi / 4; f = Vector((math.sin(a), -math.cos(a), 0)); rgt = Vector((math.cos(a), math.sin(a), 0)); c = Vector((0, 0, ground + .80)); d = f * math.cos(ELEV) + Vector((0, 0, math.sin(ELEV)))
    camera(c + d * 8, c, ortho=H_); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = res
    light('AREA', c + f * 2.4 - rgt * 2.6 + Vector((0, 0, 3)), c, 210, (1, .86, .68), 1.2); light('AREA', c - f * 2.2 + rgt * 2.4 + Vector((0, 0, 1.6)), c, 120, (.5, .66, 1), 1.0); light('AREA', c + f * 3 + rgt * 2 + Vector((0, 0, .2)), c, 26, (.8, .8, 1), 2)
PMOOD = {'wrong': (0, 0, 0), 'calm': (0, 0, 0), 'unsure': (4, 3, -4), 'scared': (7, -4, 3), 'cold': (-3, 3, 0), 'talk': (0, 0, 0)}
def portrait_view(mood):
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o, do_unlink=True)
    h = Vector(cv(HEADC)); s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 560; s.cycles.samples = 20; t = h + Vector((0, 0, -.052 - (.0 if mood != 'scared' else -.012))); t.z += max(0, HEADTOP + .026 - (t.z + .160)); camera(h + Vector((.36, -1.5, .02)), t, lens=158 if mood != 'scared' else 146); s.world.node_tree.nodes['Background'].inputs[1].default_value = .16
    sc = mood == 'scared'; light('AREA', h + Vector((-.85, -.34, -.3 if sc else .55)), h, 15 if sc else 19, (1, .86, .62), .13); light('AREA', h + Vector((.8, .42, .35)), h, 17, (.40, .62, .9), .25); light('AREA', h + Vector((.2, -1.2, -.3)), h, .5 if sc else 1.3, (.7, .9, .8), .8)
if __name__ == '__main__':
    import time; bpy.ops.wm.read_factory_settings(use_empty=True); studio(); mode, cid = sys.argv[1:3]; os.makedirs('out', exist_ok=True)
    if mode == 'test':
        t = time.time(); V, lo = build(cid, sys.argv[3] if len(sys.argv) > 3 else 'stand'); print('build', time.time() - t)
        for k in (0, 1, 3): sprite_view(k, lo * S); bpy.context.scene.render.filepath = f'out/t_{cid}_{k}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print('render', time.time() - t)

    if mode == 'sketch':   # quick and rough, to see whether a face is right: python3 people.py sketch graham,priya [mood]
        for cid in cid.split(','):
            m = sys.argv[3] if len(sys.argv) > 3 else 'calm'; build(cid, 'stand', m, big=1.12, detail=2, gaze=(4, 0)); portrait_view(m); s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 300; s.cycles.samples = 7; s.render.filepath = f'out/k_{cid}.png'; bpy.ops.render.render(write_still=True)
    if mode == 'portrait':
        for m in (sys.argv[3].split(',') if len(sys.argv) > 3 else ['calm', 'unsure', 'scared', 'cold', 'talk']):
            b_ = m.replace('blink', '').replace('look', ''); build(cid, 'scared' if b_ == 'scared' else 'stand', m, big=1.12, detail=2, gaze=(15, 1) if m.endswith('look') else (4, 0)); portrait_view(b_); bpy.context.scene.render.filepath = f'out/f_{cid}_{m}.png'; bpy.ops.render.render(write_still=True)
    if mode == 'sprites':
        s = bpy.context.scene; s.cycles.samples = 10; s.cycles.max_bounces = 2; s.render.use_persistent_data = True; ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None; g0 = None
        for ps in ONLY or ["stand", "sit", "talk", "scared", "walk0", "walk1", "walk2", "walk3"]:
            V, lo = build(cid, ps); g0 = lo if g0 is None else g0
            for k in range(8): sprite_view(k, (lo if ps not in ('walk1', 'walk3', 'sit') else g0 - (0 if ps != 'sit' else -POSES['sit']['drop'] * 0)) * S, res=(312, 416)); s.render.filepath = f'out/s_{cid}_{ps}_{k}.png'; bpy.ops.render.render(write_still=True)
