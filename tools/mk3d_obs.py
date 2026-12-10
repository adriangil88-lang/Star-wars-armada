#!/usr/bin/env python3
"""Malla interior de los obstáculos (mesh.obj) -> index.json['obs_in'][tipo]=[info...]. Uso: mk3d_obs.py <assets TTS> <gd.json> <assets/m3d>"""
import sys, os, json
sys.argv = [sys.argv[0]] + sys.argv[1:4]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mk3d.py')).read().split('# ---- barcos')[0])
idx = json.load(open(OUT + '/index.json')); OB = {'asteroid': ['asteroid1', 'asteroid4', 'asteroid5'], 'debris': ['debris2', 'debris3'], 'station': ['station'], 'dust': ['gascloud1', 'gascloud2'], 'purrgil': ['purrgil1', 'purrgil2'], 'rift': ['rift'], 'exogorth': ['exogorth1', 'exogorth2']}
res = {}
for t, ds in OB.items():
    res[t] = []
    for d in ds:
        f = f'{SRC}/misc/obstacles/{d}/mesh.obj'
        if os.path.exists(f):
            i = write_bin(f, f'obm_{d}'); res[t].append(dict(i, t='ob_' + d))
idx['obs_in'] = res; json.dump(idx, open(OUT + '/index.json', 'w'), separators=(',', ':'))
print({k: [(x['m'], x['nv']) for x in v] for k, v in res.items()})
