"""Lights THE LINE at night and bakes it: with the town awake, and with every lamp out. python3 bake_line.py [size] [spp]"""
import sys, numpy as np, json, cv2
src = open('bake.py').read(); a = src.index("import bpy"); b = src.index("FLU = ("); head = src[a:b].replace("import room as Rm\n", "").replace("from room import parts, gx, gz, LAMPS", "import line as Ln\nfrom line import parts, LAMPS, SPOTS").replace("cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 5", "cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 3").replace("SKIP_BASE = ('stairs15', 'false_on')", "SKIP_BASE = ()").replace("bpy.ops.mesh.remove_doubles(threshold=.0002, use_sharp_edge_from_normals=False); ", ""); exec(head)
def setup(state):
    clear(); bg.inputs[0].default_value = (.20, .30, .55, 1); bg.inputs[1].default_value = .17
    s = bpy.data.lights.new('m', 'SUN'); s.energy = .42; s.color = (.45, .62, 1); s.angle = .05; o = bpy.data.objects.new('m', s); sc.collection.objects.link(o); o.rotation_euler = (math.radians(38), math.radians(-32), 0)
    if state == 'dawn': s.energy = 2.6; s.color = (1, .60, .36); s.angle = .02; o.rotation_euler = (math.radians(12), math.radians(76), 0); bg.inputs[0].default_value = (.50, .58, .85, 1); bg.inputs[1].default_value = .55
    if state == 'lit':
        for x, y, z, k in LAMPS: light('POINT', x, y, z, 5.6 if k == "s" else 4.6, (1, .50, .16) if k == 's' else (1, .92, .72), .03)
        for x, y, z in SPOTS: d = np.array([-3.6 - x, -y, 5.6 - z]); l = light('SPOT', x, y, z, 210, (.90, 1, .90), .05, spot=112); from mathutils import Vector; l.rotation_euler = Vector((d[0], -d[2], d[1])).to_track_quat('-Z', 'Y').to_euler()
os.makedirs('out', exist_ok=True); keys = list(objs); S_ = {}
for st in ('lit', 'out', 'dawn'):
    setup(st); t = time.time(); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs.values()]; bpy.context.view_layer.objects.active = objs[keys[0]]; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=3, use_clear=True, margin_type='EXTEND'); print('bake', st, round(time.time() - t, 1), flush=True)
    a = np.zeros(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a); a = np.nan_to_num(np.clip(a.reshape(SIZE, SIZE, 4)[..., :3][::-1], 0, 60)); s = float(np.percentile(a[a > 0], 99.7)); e = (np.sqrt(np.clip(a / s, 0, 1)) * 255).astype(np.uint8); e = cv2.medianBlur(e, 3); d = cv2.fastNlMeansDenoisingColored(cv2.cvtColor(e, cv2.COLOR_RGB2BGR), None, 5, 8, 5, 13); cv2.imwrite(f'../game/art/line_{st}.webp', d, [cv2.IMWRITE_WEBP_QUALITY, 88]); S_[st] = s; print(st, s, a.mean(), flush=True)
g = src[src.index("out = {'groups': []}"):].replace("room.bin", "line.bin").replace("room.json", "line.json").replace("out['stride'] = 32;", "out['stride'] = 32; out['light'] = S_;"); exec(g)
