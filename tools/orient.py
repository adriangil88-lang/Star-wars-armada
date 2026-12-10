#!/usr/bin/env python3
"""Decide la proa de cada modelo comparando su perfil de anchura con la silueta de la carta (proa arriba)."""
import json, struct, numpy as np, sys
from PIL import Image
R='/home/claude/armada/assets'
idx=json.load(open(R+'/m3d/index.json'))
gd=json.load(open(sys.argv[1]))
def prof_model(name,n=10):
    b=open(f'{R}/m3d/{name}.bin','rb').read();nv=struct.unpack('<4I',b[:16])[1];f=struct.unpack('<10f',b[16:56])
    q=np.frombuffer(b,np.int16,nv*3,56).reshape(-1,3).astype(float);t=(q+32768)/65535;p=np.array(f[:3])+t*(np.array(f[3:6])-np.array(f[:3]))
    z=p[:,2];edges=np.linspace(z.min(),z.max(),n+1);out=[]
    for i in range(n):
        m=(z>=edges[i])&(z<=edges[i+1]);out.append(p[m,0].max()-p[m,0].min() if m.sum()>3 else 0)
    return np.array(out[::-1])  # índice 0 = extremo +z
def prof_card(card,n=10):
    im=np.array(Image.open(f'{R}/cards/{card}.jpg').convert('RGB')).astype(int);h,w,_=im.shape;sx=w/303;sy=h/520
    y0,y1,x0,x1=int(262*sy),int(440*sy),int(190*sx),int(252*sx)
    c=im[y0:y1,x0:x1];r,g,b=c[...,0],c[...,1],c[...,2]
    m=(b>205)&(g>165)&(r<g-8)&(r<205)
    rows=np.where(m.sum(1)>2)[0]
    if len(rows)<8:return None
    a,z=rows.min(),rows.max();ed=np.linspace(a,z+1,n+1);out=[]
    for i in range(n):
        mm=m[int(ed[i]):max(int(ed[i+1]),int(ed[i])+1)];out.append(mm.sum(1).max() if len(mm) else 0)
    return np.array(out,float)
def corr(a,b):
    a=a-a.mean();b=b-b.mean();d=np.sqrt((a*a).sum()*(b*b).sum());return (a*b).sum()/d if d else 0
res={};
for k,v in gd['ships'].items():
    inf=idx['ships'][k];pm=prof_model(inf['m']);pc=prof_card(v['card'])
    if pc is None:res[k]=(None,0);continue
    pm=pm/pm.max();pc=pc/pc.max()
    c1=corr(pm,pc);c2=corr(pm[::-1],pc)   # c1: +z arriba (proa=+z)
    res[k]=(1 if c1>c2 else -1,round(float(c1-c2),2),inf['fz'])
ch=0
for k,v in res.items():
    if v[0] is None:continue
    if abs(v[1])>=0.15 and idx['ships'][k]['fz']!=v[0]:idx['ships'][k]['fz']=v[0];ch+=1
json.dump(idx,open(R+'/m3d/index.json','w'),separators=(',',':'));print('cambiados',ch)
