#!/usr/bin/env python3
"""Lee las definiciones LUA del mod (src/defs/<fac>/{ships,squadrons}.ttslua) y fija para cada carta su malla, textura y regla exactas.
Uso: python3 tools/mk3d_lua.py <TTS_armada dir> <gd.json> <assets/m3d>   (ejecutar tras mk3d.py, orient.py, mk3d_rul.py)"""
import sys, os, re, json
ROOT, GD, OUT = sys.argv[1:4]
sys.argv = [sys.argv[0], ROOT + '/assets', GD, OUT]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mk3d.py')).read().split('# ---- barcos')[0])
idx = json.load(open(OUT + '/index.json'))
bycard = {'ships': {v['card']: k for k, v in gd['ships'].items()}, 'squadrons': {v['card']: k for k, v in gd['sqs'].items()}}
A = lambda s: s.replace('ASSETS_ROOT..', '').strip().strip('"')
def card_key(front):
    m = re.search(r'(ships|squadrons)/(\w+)/(\w+)/(\w+?)_card\.jpg', front)
    return (m.group(1), m.group(2) + m.group(3) + m.group(4)) if m else (None, None)
bycard['squadrons'].update({'empiredefbase': 'tiedefender', 'empirephabase': 'tiephantom'})
chg = {'ships': 0, 'sqs': 0}; rep = []
for fac in os.listdir(ROOT + '/src/defs'):
    for kind in ('ships', 'squadrons'):
        f = f'{ROOT}/src/defs/{fac}/{kind}.ttslua'
        if not os.path.exists(f): continue
        txt = open(f).read()
        groups = {}
        for m in re.finditer(r'^(\w+)\s*=\s*\{\s*(?:\n\s*)?mesh\s*=\s*ASSETS_ROOT\.\.("[^"]+")', txt, re.M): groups[m.group(1)] = A(m.group(2))
        for m in re.finditer(r'(?:Squadron|Ship):new\((\w+)\s*,\s*\w+\s*,\s*\{(.*?)\n\}\)', txt, re.S):
            g, body = m.groups()
            g_ = lambda k: (re.search(k + r'\s*=\s*ASSETS_ROOT\.\.("[^"]+")', body) or [None, None])[1]
            front = g_('front'); kk, key = card_key(A(front) if front else '')
            if not key: continue
            mesh = g_('mesh'); mesh = A(mesh) if mesh else groups.get(g)
            dif = g_('diffuse'); dif = A(dif) if dif else None
            if not dif and kind == 'squadrons' and key.endswith('base'): dif = f"squadrons/{A(front).split('/')[1]}/{A(front).split('/')[2]}/base_diffuse.jpg"
            rul = g_('ruler'); rul = A(rul) if rul else None
            tab = idx['ships'] if kind == 'ships' else idx['sqs']
            gk = bycard[kind].get(key)
            if gk not in tab: rep.append(('nokey', key)); continue
            e = tab[gk]; key = gk; fac_ = A(front).split('/')[1]; dr = A(front).split('/')[2]
            if mesh and os.path.exists(f'{ROOT}/assets/{mesh}'):
                nm = (f'sh_{mesh.split("/")[2]}' if kind == 'ships' else f"sq_{mesh.split('/')[1]}_{mesh.split('/')[2]}_{mesh.split('/')[3].replace('_model.obj', '')}")
                if kind == 'ships': nm = 'sh_' + mesh.split('/')[2]
                else: nm = f"sq_{mesh.split('/')[1]}_{mesh.split('/')[2]}_{os.path.basename(mesh).replace('_model.obj', '')}"
                if e['m'] != nm:
                    rep.append(('mesh', key, e['m'], nm)); keep = {k_: e[k_] for k_ in ('rl', 't') if k_ in e}; e.clear(); e.update(write_bin(f'{ROOT}/assets/{mesh}', nm)); e.update(keep); chg[kind[:2] if kind == 'ships' else 'sqs'] += 1
            if dif and os.path.exists(f'{ROOT}/assets/{dif}'):
                p = dif.split('/'); tn = f"{'sh' if kind == 'ships' else 'sq'}_{p[1]}_{p[2]}_{p[3].replace('_diffuse.jpg', '')}"
                if e.get('t') != tn:
                    rep.append(('tex', key, e.get('t'), tn)); e['t'] = tex(f'{ROOT}/assets/{dif}', tn) or e.get('t')
print(len(rep)); 
for r in rep[:60]: print(r)

json.dump(idx, open(OUT + '/index.json', 'w'), separators=(',', ':')); print('aplicado', chg)
