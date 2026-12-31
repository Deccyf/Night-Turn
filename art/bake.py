"""Lights the room in Cycles and bakes it: mains, emergency, and dark. python3 bake.py [size] [samples]"""
import bpy, bmesh, numpy as np, sys, json, time, os, struct, math
import room as Rm
from room import parts, gx, gz, LAMPS
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 1024; SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 48
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 5; sc.cycles.use_adaptive_sampling = False
img = bpy.data.images.new('lm', SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
sw = bpy.data.worlds.new('w'); sc.world = sw; sw.use_nodes = True; bg = sw.node_tree.nodes['Background']
TINT = {'screen': (.05, .07, .07), 'glass': (.04, .05, .06), 'led': (.3, .3, .3)}
mats = {}
def material(m):
    if m in mats: return mats[m]
    x = bpy.data.materials.new(m); x.use_nodes = True; nt = x.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    if m in TINT: b.inputs['Base Color'].default_value = (*TINT[m], 1)
    else: a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t; t.select = True; mats[m] = x; return x
SKIP_BASE = ('stairs15', 'false_on', 'lid')       # these replace other pieces, so they're baked on their own
objs = {}
for key, p in sorted(parts.items()):
    P = np.array(p.p); F = np.array(p.f); me = bpy.data.meshes.new('_'.join(key)); me.from_pydata(np.c_[P[:, 0], -P[:, 2], P[:, 1]].tolist(), [], F.tolist()); me.update()
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.array(p.c), np.ones(len(P))].ravel()); me.uv_layers.new(name='lm'); o = bpy.data.objects.new('_'.join(key), me); sc.collection.objects.link(o); me.materials.append(material(key[1])); objs[key] = o
# one shared light map: every face gets the same amount of detail, tiny ones a little less
t = time.time(); bpy.ops.object.select_all(action='DESELECT')
for o in objs.values(): o.select_set(True)
bpy.context.view_layer.objects.active = next(iter(objs.values())); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0002, use_sharp_edge_from_normals=False); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for k_, o_ in objs.items():     # the outside is big and only seen from the roof, so it gets less detail
    if k_[2] == 'lid': n_ = len(o_.data.loops); u_ = np.zeros(n_ * 2); o_.data.uv_layers['lm'].data.foreach_get('uv', u_); o_.data.uv_layers['lm'].data.foreach_set('uv', u_ * .34)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=1.6 / SIZE, rotate=True, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT'); print('unwrap', time.time() - t)
used = 0
for o in objs.values():
    me = o.data; n = len(me.loops); uv = np.zeros(n * 2); me.uv_layers['lm'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); A_, B_ = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; used += np.abs(A_[:, 0] * B_[:, 1] - A_[:, 1] * B_[:, 0]).sum() / 2
print('map used', round(used, 3))
def light(kind, x, y, z, e, col, w=1, d=1, rot=(0, 0, 0), spot=None):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col
    if kind == 'AREA': l.shape = 'RECTANGLE'; l.size = w; l.size_y = d
    if kind == 'POINT': l.shadow_soft_size = w
    if kind == 'SPOT': l.spot_size = math.radians(spot or 90); l.spot_blend = .8; l.shadow_soft_size = w
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = (x, -z, y); o.rotation_euler = rot; return o
def clear():
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o, do_unlink=True)
FLU = (.93, 1, .82); WARM = (1, .72, .4); TEAL = (.45, .95, .85); MOON = (.42, .6, 1)
def screens(k):
    for x0, z, w, n in ((19, 8, 3, 3), (17, 4, 2, 2), (20, 4, 2, 2), (23, 4, 2, 2)):
        for i in range(n): light('AREA', gx(x0) + (w - 1) / 2 + (i - (n - 1) / 2) * .72 - (.1 if n == 2 else 0), 1.02, gz(z) - .1, 2.2 * k, TEAL, .6, .34, (math.radians(90), 0, 0))
    for i in range(3): light('AREA', gx(17) + i * 2.35, 1.42, gz(2) - .36, 9 * k, TEAL, 2.0, .9, (math.radians(90), 0, 0))
def moon(k):
    for z in (3, 6, 9.2): light('AREA', gx(24) + 1.3, 1.9, gz(z) + .2, 26 * k, MOON, 1.0, 1.5, (0, math.radians(62), 0))
    light('AREA', gx(1.5), 3.6, gz(9.8), 12 * k, MOON, 3, 1.5, (math.radians(-30), 0, 0))
def setup(state):
    clear(); bg.inputs[0].default_value = (.32, .4, .55, 1)
    if state == 'main':
        bg.inputs[1].default_value = .1
        for x in (17, 20, 23): [light('AREA', gx(x), 3.1, gz(z), 46, FLU, 1.6, .5) for z in (4.4, 8.8)]
        for x in (7.4, 11.4): light('AREA', gx(x), 2.7, gz(6.5), 21, FLU, 1.5, .25)
        light('AREA', gx(7.5), 2.8, gz(10.4), 24, (.85, .95, 1), 1.2, .3); light('AREA', gx(12), 2.7, gz(10.4), 26, (1, .86, .62), 1, .4); light('AREA', gx(3), 2.9, gz(6), 25, FLU, .3, 1.5)
        for l in LAMPS: light('SPOT', *l, 26, WARM, .06, spot=125)
        screens(.55); moon(.35); light('AREA', gx(2.5), 7.5, gz(1.2), 60, MOON, 3, 3); light('POINT', gx(.6), 5.3, gz(3.1), 3.5, (1, .10, .05), .05)
    if state == 'emer':
        bg.inputs[1].default_value = .035
        for x, y, z, e in ((14.7, 1.95, 7.6, 22), (24.2, 1.95, 7.7, 15), (19.5, 1.95, 2.0, 10), (6.4, 1.95, 7.2, 9), (12.9, 1.95, 6.0, 7), (8.9, 1.95, 9.0, 10), (11, 1.95, 10.8, 11), (3.6, 1.95, 4.1, 14), (16, 1.95, 11.3, 13), (21, 1.95, 11.3, 13), (10, 1.95, 7.4, 8)): light('POINT', gx(x), y, gz(z), e, (1, .33, .12), .1)
        screens(.22); moon(.4)
    if state == 'dawn':
        bg.inputs[0].default_value = (.55, .62, .85, 1); bg.inputs[1].default_value = .30
        for x in (17, 20, 23): [light('AREA', gx(x), 3.1, gz(z), 15, FLU, 1.6, .5) for z in (4.4, 8.8)]
        light('AREA', gx(11.4), 2.7, gz(6.5), 9, FLU, 1.5, .25); light('AREA', gx(12), 2.7, gz(10.4), 12, (1, .86, .62), 1, .4)
        d = bpy.data.lights.new('sun', 'SUN'); d.energy = 3.4; d.color = (1, .56, .30); d.angle = .03; o = bpy.data.objects.new('sun', d); sc.collection.objects.link(o); o.rotation_euler = (math.radians(8), math.radians(74), 0)
        for z in (3, 6, 9.2): light('AREA', gx(24) + 1.3, 1.9, gz(z) + .2, 46, (1, .70, .46), 1.0, 1.5, (0, math.radians(68), 0))
        screens(.5)
    if state == 'dark':
        bg.inputs[1].default_value = .035; moon(1.0); light('AREA', gx(2.5), 6.5, gz(1.2), 22, MOON, 3, 3); light('AREA', gx(9), 5.5, gz(9), 40, MOON, 9, 4, (math.radians(25), 0, 0)); light('POINT', gx(6.7), 1.7, gz(6.0), .8, (.3, 1, .5), .1); light('POINT', gx(7.3), 1.1, gz(11), .7, (.4, 1, .5), .2)
def outside(state):
    """Light for the outside of the building, on its own: moon, street lamps and the red light on the mast, or sunrise."""
    clear(); sun = state == 'dawn'
    bg.inputs[0].default_value = (.55, .62, .85, 1) if sun else (.32, .4, .55, 1); bg.inputs[1].default_value = .30 if sun else .05
    if sun: d = bpy.data.lights.new('sun', 'SUN'); d.energy = 3.4; d.color = (1, .56, .30); d.angle = .03; o = bpy.data.objects.new('sun', d); sc.collection.objects.link(o); o.rotation_euler = (math.radians(8), math.radians(74), 0); return
    light('AREA', gx(10), 13, gz(1), 620, MOON, 10, 6, (math.radians(-18), math.radians(14), 0)); light('POINT', gx(.6), 5.3, gz(3.1), 9, (1, .10, .05), .05)
    for x, z in ((4.2, 15), (21, 14.6)): light('SPOT', gx(x) + .35, .8, gz(z), 260, (1, .60, .26), .12, spot=150)
    for x in (16.6, 19.5, 22.4): light('AREA', gx(x), 1.3, gz(11.95), 7, FLU, 1.8, .9, (math.radians(90), 0, 0))
    light('AREA', gx(12.1), 1.3, gz(12.92), 6, (1, .80, .5), 1.2, .8, (math.radians(90), 0, 0))
os.makedirs('out', exist_ok=True)
def bake(state, keys, clear_=True, out_=False):
    (outside if out_ else setup)(state); t = time.time()
    for k, o in objs.items(): o.hide_render = k[2] in SKIP_BASE if clear_ else (k[2] in ('stairs14', 'wallE_off', 'wallW_off') or k[2] == 'lid' and not out_ or out_ and k[2] not in ('lid', 'roof', 'slab'))
    bpy.ops.object.select_all(action='DESELECT')
    for k in keys: objs[k].select_set(True)
    bpy.context.view_layer.objects.active = objs[keys[0]]
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=3, use_clear=clear_, margin_type='EXTEND'); print('bake', state, len(keys), round(time.time() - t, 1), flush=True)
base = [k for k in objs if k[2] not in SKIP_BASE]; extra = [k for k in objs if k[2] in SKIP_BASE and k[2] != 'lid']; lids = [k for k in objs if k[2] == 'lid']
for st in ('main', 'emer', 'dark', 'dawn'):
    bake(st, base); bake(st, extra, False); bake(st, lids, False, True); a = np.zeros(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a); np.save(f'out/lm_{st}.npy', a.reshape(SIZE, SIZE, 4)[..., :3][::-1].astype(np.float16)); print(st, 'mean', a.reshape(-1, 4)[:, :3].mean(0), 'max', np.percentile(a, 99.5), flush=True)
# ---- geometry for the game: merged by material, position + normal + uv + light uv + colour + which piece it belongs to ----
out = {'groups': []}; blob = bytearray()
for key, o in objs.items():
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles) * 3; li = np.zeros(n, np.int32); me.loop_triangles.foreach_get('loops', li); vi = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); uv = np.zeros(len(me.loops) * 2); me.uv_layers['lm'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    p = parts[key]; P = np.array(p.p); src = np.array(p.f).ravel() if len(p.f) * 3 == n else None
    pos = co[vi[li]]; pos = np.c_[pos[:, 0], pos[:, 2], -pos[:, 1]]
    if src is None:   # some sliver triangles were merged away: find each corner again by position
        from scipy.spatial import cKDTree
        tn = np.cross(pos[1::3] - pos[0::3], pos[2::3] - pos[0::3]); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-9; q = np.c_[pos, np.repeat(tn, 3, 0) * .05]; src = cKDTree(np.c_[P, np.array(p.n) * .05]).query(q)[1]
    N = np.array(p.n)[src]; U = np.array(p.uv)[src]; Cc = np.clip(np.array(p.c)[src], 0, 1); L = uv[li]; full = np.c_[pos, N, U, L, Cc].astype(np.float32); u, inv = np.unique(np.round(full, 5), axis=0, return_inverse=True); inv = inv.ravel()
    v = np.zeros(len(u), dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('uv', '<f4', 2), ('lm', '<u2', 2), ('c', 'u1', 4)]); v['p'] = u[:, :3]; v['n'][:, :3] = np.round(u[:, 3:6] * 127); v['uv'] = u[:, 6:8]; v['lm'] = np.round(np.clip(u[:, 8:10], 0, 1) * 65535); v['c'][:, :3] = np.round(np.sqrt(u[:, 10:13]) * 255); v['c'][:, 3] = 255
    out['groups'].append({'room': key[0], 'mat': key[1], 'grp': key[2], 'v': len(u), 'vo': len(blob), 'i': len(inv)}); blob += v.tobytes(); blob += b'\0' * (-len(blob) % 4); out['groups'][-1]['io'] = len(blob); blob += inv.astype('<u4').tobytes()
out['stride'] = 32; open('bin/room.bin', 'wb').write(blob); json.dump(out, open('bin/room.json', 'w'), separators=(',', ':')); print('geometry', len(blob) // 1024, 'KB', len(out['groups']), 'groups')
