"""Lights and bakes the world round the building: lamps on, lamps out, and sunrise. python3 bake_world.py [size] [samples]"""
src = open('bake_line.py').read().replace('import line as Ln', 'import world as Ln').replace('from line import parts, LAMPS, SPOTS', 'from world import parts, LAMPS, SPOTS').replace("line_{st}.webp", "world_{st}.webp").replace('"line.bin"', '"world.bin"').replace('"line.json"', '"world.json"')
src = src.replace("os.makedirs('out', exist_ok=True)", "import bpy as b_\nfor cx, cz, w, d in ((2.5, .6, 20.8, 12), (-10, -.4, 4.6, 8.6)): b_.ops.mesh.primitive_cube_add(size=1, location=(cx / 9, -cz / 9, 5 / 18 - .05)); b_.context.object.scale = (w / 9, d / 9, 5 / 9)\nos.makedirs('out', exist_ok=True)")
# nothing here is ever closer than a street away, so brighter lamps and no rail spotlights
src = src.replace("5.6 if k == \"s\" else 4.6", "8.5 if k == \"s\" else 1.9"); exec(src)
