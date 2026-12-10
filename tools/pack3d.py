#!/usr/bin/env python3
"""Empaqueta los modelos para el artefacto web (límite de archivos y de tipos servidos):
paquetes .js por facción (assets/m3d/pk_*.js) + index.js. Uso: python3 tools/pack3d.py <assets/m3d> <gd.json> <salida>"""
import sys, os, json, base64
src, gd, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
gd = json.load(open(gd)); idx = json.load(open(src + '/index.json'))
fac = {}
for k, v in gd['ships'].items(): fac.setdefault(idx['ships'][k]['m'], v['f'])
def pack_of(n):
    if n.startswith('sh_'): f = fac.get(n, 'rebel'); return 'pk_sh_' + ('sep' if f in ('separatist', 'republic') else f)
    if n.startswith('sq_'): f = n.split('_')[1]; return 'pk_sq_' + ('sep' if f in ('separatist', 'republic') else f)
    return 'pk_misc'
P = {}; pm = {}
for f in sorted(os.listdir(src)):
    if f.endswith('.bin'):
        n = f[:-4]; P.setdefault(pack_of(n), {})[n] = base64.b64encode(open(f'{src}/{f}', 'rb').read()).decode(); pm[n] = pack_of(n)
for k, d in P.items():
    s = f"(window.__J=window.__J||{{}})['assets/m3d/{k}.json']=" + json.dumps(d, separators=(',', ':')) + ';'
    open(f'{out}/{k}.js', 'w').write(s); print(k, len(d), round(len(s) / 1e6, 1), 'MB')
idx['packs'] = {n: k + '.json' for n, k in pm.items()}
open(f'{out}/index.js', 'w').write("(window.__J=window.__J||{})['assets/m3d/index.json']=" + json.dumps(idx, separators=(',', ':')) + ';')
