"""Fast look at a portrait: python3 quick.py <id> [mood] [px] [spp] [angle]"""
import sys, os; a = sys.argv[1:]; sys.argv = ['x', 'none', 'x']; import people as P, bpy, time, math
from mathutils import Vector
cid = a[0]; m = a[1] if len(a) > 1 else 'calm'; px = int(a[2]) if len(a) > 2 else 360; spp = int(a[3]) if len(a) > 3 else 14; wide = len(a) > 4
bpy.ops.wm.read_factory_settings(use_empty=True); P.studio(); t = time.time(); P.build(cid, 'scared' if m == 'scared' else 'stand', m, big=1.12, detail=2, gaze=(4, 0)); print('build', time.time() - t); P.portrait_view(m); s = bpy.context.scene
if wide: h = Vector(P.cv(P.HEADC)); g = math.radians(float(a[4])); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'CAMERA']; P.camera(h + Vector((math.sin(g) * 2.2, -math.cos(g) * 2.2, .25)), h + Vector((0, 0, -.16)), lens=110); s.world.node_tree.nodes['Background'].inputs[1].default_value = 1.2
s.render.resolution_x = s.render.resolution_y = px; s.cycles.samples = spp; s.render.filepath = f'out/k_{cid}{a[4] if wide else ""}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print('render', time.time() - t)
