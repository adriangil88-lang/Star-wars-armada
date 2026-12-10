#!/usr/bin/env python3
"""Objetos sueltos del mod (peanas, fichas, diales, objetivo, pozo, mina, iniciativa, dados). Añade 'misc' a index.json.
Uso: python3 tools/mk3d_misc.py <assets TTS> <gd.json> <assets/m3d>"""
import sys, os, json
sys.argv = [sys.argv[0]] + sys.argv[1:4]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mk3d.py')).read().split('# ---- barcos')[0])
from PIL import Image
M = SRC + '/misc/'
def tx(path, name, bg=(20, 24, 40)):
    if not os.path.exists(path): return None
    dst = f'{OUT}/tex/{name}.jpg'
    im = Image.open(path)
    if im.mode == 'RGBA':
        b = Image.new('RGB', im.size, bg); b.paste(im, mask=im.split()[3]); im = b
    im = im.convert('RGB'); s = 512 / max(im.size)
    if s < 1: im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    im.save(dst, quality=82); return name
idx = json.load(open(OUT + '/index.json')); mi = {}
def add(key, obj, texfile=None, texname=None):
    i = write_bin(M + obj, 'mi_' + key); mi[key] = dict(i, t=tx(M + texfile, 'mi_' + (texname or key)) if texfile else None)
for k in ('small', 'medium', 'large', 'huge'): add('base_' + k, f'bases/{k}.obj')
add('squadbase', 'bases/squad.obj')
for k in ('brace', 'contain', 'evade', 'redirect', 'scatter'): add('def_' + k, 'defense_tokens/mesh.obj', f'defense_tokens/{k}.png', 'def_' + k)
add('def_salvo', 'defense_tokens/mesh.obj', 'defense_tokens/salvo.jpg', 'def_salvo')
for n in range(5): add(f'speed{n}', f'speed_dials/{n}.obj', 'speed_dials/diffuse.jpg', 'speeddial')
for k, f in (('nav', 'nav'), ('sq', 'squad'), ('rep', 'eng'), ('con', 'confire')): add('dial_' + k, 'command_dials/mesh.obj', f'command_dials/{f}.jpg', 'dial_' + k)
for k, f in (('nav', 'token_nav'), ('sq', 'token_squ'), ('rep', 'token_eng'), ('con', 'token_con')): add('tok_' + k, 'token_single.obj', f + '.jpg', 'tok_' + k)
add('objective', 'obstacles/tokens/objective.obj', 'obstacles/tokens/objective_diffuse.jpg', 'objective')
add('well', 'obstacles/tokens/well.obj', 'gravity_well.jpg', 'well')
add('mine', 'obstacles/tokens/ignition.obj', 'ignition.jpg', 'mine')
add('initiative', 'initiative.obj', 'initiative.jpg', 'initiative')
for c in ('red', 'blue', 'black'): add('die_' + c, 'dice.obj', f'dice_{c}.png', 'die_' + c)
add('ruler', 'stick_ruler.obj', 'stick_ruler.jpg', 'ruler')
for n in ('start','mid','end'): add('nav_' + n, f'navruler/{n}.obj')
for n in range(1, 7): add(f'round{n}', 'token_single.obj', f'token_{n}_diffuse.jpg', f'round{n}')
for n in range(7): add(f'shield{n}', 'token_single.obj', f'shields/shield_{n}.png', f'shield{n}')
add('victory_ri', 'token_victory.obj', 'victory_reb_imp.jpg', 'victory_ri')
add('victory_rc', 'token_victory.obj', 'victory_rep_cis.jpg', 'victory_rc')
for k in ('small', 'medium', 'large', 'huge'): add('rl_' + k, f'rulers/ship/{k}/mesh.obj')
for k in ('1', '2', '3', '4', '5', 'close'): add('rs_' + k, f'rulers/squad/{k}.obj')
for tb in ('frozen', 'dockyard', 'shield'):
    im0 = Image.open(SRC + f'/tables/rob_{tb}.jpg').convert('RGB')
    im0.crop((375, 340, 1910, 1875)).resize((1024, 1024), Image.LANCZOS).save(OUT + f'/tex/table_{tb}.jpg', quality=82)
    im0.resize((2048, 1117), Image.LANCZOS).save(OUT + f'/tex/floor_{tb}.jpg', quality=78)
Image.open(SRC + '/tables/rob_frozen.jpg').convert('RGB').resize((2048, 1117), Image.LANCZOS).save(OUT + '/tex/floor.jpg', quality=78)
idx['misc'] = mi; json.dump(idx, open(OUT + '/index.json', 'w'), separators=(',', ':'))
print({k: (v['nv'], v['t']) for k, v in mi.items()})
