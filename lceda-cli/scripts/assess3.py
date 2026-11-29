import json, math, collections
d = json.load(open('evidence/124_pcb.json', encoding='utf-8-sig'))['value']
comps, pads = d['comps'], d['pads']
poly = [(0,0),(1530,0),(1535,-5),(1550.241,-2602.3469),(4.866,-2602.3469)]
def inside(pt, poly=poly):
    x,y=pt; n=len(poly); c=False
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if ((y1>y)!=(y2>y)) and (x < (x2-x1)*(y-y1)/(y2-y1)+x1): c = not c
    return c
padByComp = collections.defaultdict(list)
for p in pads:
    for c in comps:
        if p['id'].startswith(c['id']):
            padByComp[c['des']].append(p); break
out={}
for des,ps in sorted(padByComp.items()):
    o=[p for p in ps if not inside((p['x'],p['y']))]
    if o: out[des]=[(p['num'],p['net'],round(p['x']),round(p['y'])) for p in o]
print('pads outside board outline:')
for k,v in out.items(): print('  ',k,v)
print('total pads outside:', sum(len(v) for v in out.values()))
# pad-level clearance between different nets (min distance), sampling
allp=[(p,des) for des,ps in padByComp.items() for p in ps]
worst=[]
for i in range(len(allp)):
    pi,di=allp[i]
    for j in range(i+1,len(allp)):
        pj,dj=allp[j]
        if di==dj or pi['net']==pj['net']: continue
        dd=math.hypot(pi['x']-pj['x'], pi['y']-pj['y'])
        if dd<40: worst.append((round(dd,1),di+'.'+str(pi['num']),pi['net'],dj+'.'+str(pj['num']),pj['net']))
worst.sort()
print('\nclosest pad pairs of different nets (<40 mil):')
for w in worst[:12]: print('  ',w)
print('count:', len(worst))
