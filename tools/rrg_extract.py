import re,json
units=[]
for p in range(2,37):
    t=open(f'/tmp/aud/p/{p}.txt').read()
    t=t.replace('\u25ca','◊').replace('◊ ◊','◊')
    # split on bullet markers / Q:/A: / headings(all caps lines)
    lines=[l.strip() for l in t.split('\n')]
    cur=None;head=''
    out=[]
    for l in lines:
        if not l: continue
        m=re.match(r'^([•◊+]|Q:|A:)\s*(.*)',l)
        if re.match(r'^[A-Z0-9 ,’\'/\-–&()]{4,}$',l) and not m and len(l)<60:
            if cur: out.append(cur)
            cur=None;head=l;continue
        if m:
            if cur: out.append(cur)
            cur=[head,m.group(1),m.group(2)]
        elif cur: cur[2]+=' '+l
        else: cur=[head,'','' + l]
    if cur: out.append(cur)
    for h,k,x in out:
        units.append({'p':p,'h':h,'k':k,'t':x})
json.dump(units,open('units.json','w'),ensure_ascii=False)
print(len(units))
import collections
print(collections.Counter(u['p'] for u in units))
