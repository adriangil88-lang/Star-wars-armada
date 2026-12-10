#!/usr/bin/env python3
"""Convierte los .obj del mod de TTS a binarios compactos para el visor 3D.
Uso: python3 tools/mk3d.py <dir assets TTS> <gd.json> <out assets/m3d>
Formato .bin: u32 magic'AM3D', nv, ni, ib(2|4) | f32 bbox min(3) max(3) | f32 uvmin(2) uvmax(2)
 | pos int16[nv*3] | uv uint16[nv*2] | nrm int8[nv*4] | idx uint16/uint32[ni]"""
import sys, os, json, hashlib, struct, re
import numpy as np
from PIL import Image

SRC, GD, OUT = sys.argv[1:4]
gd = json.load(open(GD))
os.makedirs(OUT + '/tex', exist_ok=True)
cache = {}
seen = {}


def parse_obj(path):
    V = []; T = []; N = []; F = []
    for ln in open(path, 'r', errors='ignore'):
        if ln.startswith('v '):
            V.append(ln.split()[1:4])
        elif ln.startswith('vt '):
            T.append(ln.split()[1:3])
        elif ln.startswith('vn '):
            N.append(ln.split()[1:4])
        elif ln.startswith('f '):
            F.append(ln.split()[1:])
    V = np.array(V, dtype=np.float32); T = np.array(T, dtype=np.float32) if T else np.zeros((1, 2), np.float32)
    N = np.array(N, dtype=np.float32) if N else np.zeros((1, 3), np.float32)
    vmap = {}; pos = []; uv = []; nr = []; idx = []
    for f in F:
        ids = []
        for tok in f:
            if tok in vmap:
                ids.append(vmap[tok]); continue
            p = tok.split('/')
            vi = int(p[0]); vi = vi - 1 if vi > 0 else len(V) + vi
            ti = int(p[1]) if len(p) > 1 and p[1] else 0
            ti = (ti - 1 if ti > 0 else len(T) + ti) if ti else 0
            ni = int(p[2]) if len(p) > 2 and p[2] else 0
            ni = (ni - 1 if ni > 0 else len(N) + ni) if ni else 0
            vmap[tok] = len(pos); ids.append(len(pos))
            pos.append(V[vi]); uv.append(T[ti]); nr.append(N[ni])
        for i in range(1, len(ids) - 1):
            idx += [ids[0], ids[i], ids[i + 1]]
    return np.array(pos, np.float32), np.array(uv, np.float32), np.array(nr, np.float32), np.array(idx, np.uint32)


def write_bin(src, name):
    h = hashlib.md5(open(src, 'rb').read()).hexdigest()
    if h in seen:
        return seen[h]
    pos, uv, nr, idx = parse_obj(src)
    mn = pos.min(0); mx = pos.max(0); ext = np.maximum(mx - mn, 1e-6)
    q = np.round((pos - mn) / ext * 65535 - 32768).astype(np.int16)
    umn = uv.min(0); umx = uv.max(0); uext = np.maximum(umx - umn, 1e-6)
    uq = np.round((uv - umn) / uext * 65535).astype(np.uint16)
    nl = np.linalg.norm(nr, axis=1, keepdims=True); nl[nl == 0] = 1
    nq = np.zeros((len(nr), 4), np.int8); nq[:, :3] = np.round(nr / nl * 127).astype(np.int8)
    ib = 2 if len(pos) < 65536 else 4
    out = open(f'{OUT}/{name}.bin', 'wb')
    out.write(struct.pack('<4I', 0x44334D41, len(pos), len(idx), ib))
    out.write(struct.pack('<10f', *mn, *mx, *umn, *umx))
    out.write(q.tobytes()); out.write(uq.tobytes()); out.write(nq.tobytes())
    out.write(idx.astype(np.uint16 if ib == 2 else np.uint32).tobytes()); out.close()
    L = mx[2] - mn[2]; a = pos[pos[:, 2] > mx[2] - L * .18]; b = pos[pos[:, 2] < mn[2] + L * .18]
    wa = (a[:, 0].max() - a[:, 0].min()) if len(a) else 0; wb = (b[:, 0].max() - b[:, 0].min()) if len(b) else 0
    info = {'m': name, 'nv': len(pos), 'bb': [float(x) for x in (*mn, *mx)], 'fz': 1 if wa < wb else -1}
    seen[h] = info
    return info


def tex(src, name):
    if not os.path.exists(src):
        return None
    dst = f'{OUT}/tex/{name}.jpg'
    if not os.path.exists(dst):
        im = Image.open(src).convert('RGB')
        s = 1024 / max(im.size)
        if s < 1:
            im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        im.save(dst, quality=80)
    return name


def dirs(kind, fac):
    p = f'{SRC}/{kind}/{fac}'
    return sorted([d for d in os.listdir(p) if os.path.isdir(f'{p}/{d}')], key=lambda d: -len(d))


SPECIAL={'empireexecutorI':('ssd','executor_I'),'empireexecutorII':('ssd','executor_II'),'empiresdassault':('ssd','assault'),'empiresdcommand':('ssd','command')}

def split_card(card, fac, kind):
    if card in SPECIAL: return SPECIAL[card]
    for d in dirs(kind, fac):
        if card.startswith(fac + d):
            return d, card[len(fac + d):]
    return None, None


res = {'ships': {}, 'sqs': {}}
miss = []
# ---- barcos
for k, v in gd['ships'].items():
    d, var = split_card(v['card'], v['f'], 'ships')
    if not d:
        miss.append(('ship', k)); continue
    mesh = f"{SRC}/ships/{v['f']}/{d}/mesh.obj"
    if not os.path.exists(mesh):  # misma clase en otra facción
        for f2 in os.listdir(f'{SRC}/ships'):
            p2 = f'{SRC}/ships/{f2}/{d}/mesh.obj'
            if os.path.exists(p2): mesh = p2; break
    if not os.path.exists(mesh):
        miss.append(('shipmesh', k, v['card'])); continue
    info = write_bin(mesh, f'sh_{d}')
    t = tex(f"{SRC}/ships/{v['f']}/{d}/{var}_diffuse.jpg", f"sh_{v['f']}_{d}_{var}")
    res['ships'][k] = dict(info, t=t)
    if not t: miss.append(('shiptex', k, var))

# ---- escuadrones
AB = {'bomber': 'bo', 'rogue': 'ro', 'counter': 'co', 'grit': 'gr', 'heavy': 'he', 'swarm': 'sw', 'escort': 'es', 'adept': 'ad',
      'relay': 're', 'aias': 'ai', 'aibat': 'ai', 'snipe': 'sn', 'intel': 'in', 'assault': 'as', 'screen': 'sc', 'dodge': 'do', 'cloak': 'cl'}
for k, v in gd['sqs'].items():
    d, var = split_card(v['card'], v['f'], 'squadrons')
    if not d:
        miss.append(('sq', k, v['card'])); continue
    base = f"{SRC}/squadrons/{v['f']}/{d}"
    models = [f for f in os.listdir(base) if f.endswith('model.obj')]
    kws = {AB[x] for x in v['kw'] if x in AB}
    best = None; bs = -99
    for m in models:
        ab = set(m.replace('_model.obj', '').split('_'))
        sc = -len(ab ^ kws) * 1.0 + len(ab & kws) * 0.5
        if sc > bs: bs = sc; best = m
    if not best:
        miss.append(('sqmesh', k)); continue
    info = write_bin(f'{base}/{best}', f"sq_{v['f']}_{d}_{best.replace('_model.obj', '')}")
    cands = [f'{var}_diffuse', 'ace_diffuse' if v['ace'] else 'base_diffuse', 'unique_diffuse', 'base_diffuse']
    t = None
    for c in cands:
        t = tex(f'{base}/{c}.jpg', f"sq_{v['f']}_{d}_{c.replace('_diffuse', '')}")
        if t: break
    res['sqs'][k] = dict(info, t=t)
# ---- obstáculos y mesa
OB = {'asteroid': ['asteroid1', 'asteroid4', 'asteroid5'], 'debris': ['debris2', 'debris3'], 'station': ['station'], 'dust': ['gascloud1', 'gascloud2'],
      'purrgil': ['purrgil1', 'purrgil2'], 'rift': ['rift'], 'exogorth': ['exogorth1', 'exogorth2']}
res['obs'] = {}
for t, ds in OB.items():
    res['obs'][t] = []
    for d in ds:
        base = f'{SRC}/misc/obstacles/{d}'
        tx = None
        for c in ('diffuse.jpg',):
            tx = tex(f'{base}/{c}', f'ob_{d}')
        for n in (1, 2, 3):
            if os.path.exists(f'{base}/{n}.obj'):
                i = write_bin(f'{base}/{n}.obj', f'ob_{d}_{n}'); res['obs'][t].append(dict(i, t=tx))
im = Image.open(f'{SRC}/tables/rob_frozen.jpg').convert('RGB').crop((375, 340, 1910, 1875)).resize((1024, 1024), Image.LANCZOS)
im.save(f'{OUT}/tex/table.jpg', quality=82)
json.dump(res, open(f'{OUT}/index.json', 'w'), separators=(',', ':'))
print('ships', len(res['ships']), 'sqs', len(res['sqs']), 'miss', miss)
tot = sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT) if f.endswith('.bin'))
tt = sum(os.path.getsize(f'{OUT}/tex/{f}') for f in os.listdir(OUT + '/tex'))
print('bin MB', tot / 1e6, 'tex MB', tt / 1e6, 'nbin', len([f for f in os.listdir(OUT) if f.endswith('.bin')]))
