cd /home/claude/night-turn/art; python3 bake.py 1536 40 > out/bake.log 2>&1 && python3 lightmaps.py >> out/bake.log 2>&1; echo baked >> out/progress
