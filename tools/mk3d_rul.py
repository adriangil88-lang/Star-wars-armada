#!/usr/bin/env python3
"""Reglas propias de cada nave (ships/<fac>/<clase>/ruler.obj) -> index.json ships[k]['rl']. Ejecutar tras mk3d.py/orient.py."""
import sys, os, json
sys.argv = [sys.argv[0]] + sys.argv[1:4]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mk3d.py')).read().split('# ---- barcos')[0])
idx = json.load(open(OUT + '/index.json')); n = 0
for k, v in gd['ships'].items():
    d, var = split_card(v['card'], v['f'], 'ships')
    if not d or k not in idx['ships']: continue
    p = f"{SRC}/ships/{v['f']}/{d}/ruler.obj"
    if not os.path.exists(p):
        for f2 in os.listdir(f'{SRC}/ships'):
            p2 = f'{SRC}/ships/{f2}/{d}/ruler.obj'
            if os.path.exists(p2): p = p2; break
    if os.path.exists(p):
        idx['ships'][k]['rl'] = write_bin(p, f'rl_{d}'); n += 1
json.dump(idx, open(OUT + '/index.json', 'w'), separators=(',', ':')); print('rulers', n, 'of', len(idx['ships']))
