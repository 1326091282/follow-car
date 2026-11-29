import json, math, collections
d = json.load(open('evidence/124_pcb.json', encoding='utf-8-sig'))['value']
comps, pads = d['comps'], d['pads']
padByComp = collections.defaultdict(list)
for p in pads:
    for c in comps:
        if p['id'].startswith(c['id']):
            padByComp[c['des']].append(p); break
def dist(a,b): return math.hypot(a['x']-b['x'], a['y']-b['y'])
print('=== J1 pads')
for p in sorted(padByComp['J1'], key=lambda p:(p['y'],p['x'])): print('  num=%s net=%s (%.0f,%.0f) pad=%s' % (p['num'],p['net'],p['x'],p['y'],p['pad']))
print('=== U5 pads')
for p in sorted(padByComp['U5'], key=lambda p:(p['y'],p['x'])): print('  num=%s net=%s (%.0f,%.0f)' % (p['num'],p['net'],p['x'],p['y']))
print('=== H2 pads')
for p in sorted(padByComp['H2'], key=lambda p:(p['y'],p['x'])): print('  num=%s net=%s (%.0f,%.0f)' % (p['num'],p['net'],p['x'],p['y']))
print('=== U1 3V3 / GND pads')
for p in sorted(padByComp['U1'], key=lambda p:(int(p['num']))):
    if p['net'] in ('3V3','GND'):
        print('  pin%-3s %-4s (%4.0f,%6.0f)' % (p['num'], p['net'], p['x'], p['y']))
caps = {k:padByComp[k] for k in padByComp if k.startswith('C')}
print('\n=== distance from each U1 power pad to nearest cap pad of matching net (mil)')
for p in padByComp['U1']:
    if p['net'] not in ('3V3','GND'): continue
    best=(1e9,None)
    for k,ps in caps.items():
        for q in ps:
            if q['net']==p['net']:
                dd=dist(p,q)
                if dd<best[0]: best=(dd,k)
    print('  pin%-3s %-4s -> %s %.0f' % (p['num'], p['net'], best[1], best[0]))
print('\n=== crystal chain')
for k in ['Y1','C6','C7','U1']:
    for p in padByComp[k]:
        if p['net'] in ('HSE_IN','HSE_OUT') or (k=='Y1'):
            print('  %-3s pin%-2s %-8s (%4.0f,%6.0f)' % (k,p['num'],p['net'],p['x'],p['y']))
print('\n=== power chain')
for k in ['J1','D1','U3','C1','C2','C3','C4','R1','LED1','LED2','C5','U5']:
    xs=[p['x'] for p in padByComp[k]]; ys=[p['y'] for p in padByComp[k]]
    print('  %-4s center=(%.0f,%.0f) nets=%s' % (k,(min(xs)+max(xs))/2,(min(ys)+max(ys))/2, sorted({p['net'] for p in padByComp[k]})))
print('\n=== key distances')
def d2(a,b):
    A=padByComp[a]; B=padByComp[b]
    return min(dist(p,q) for p in A for q in B)
for a,b in [('J1','D1'),('D1','U3'),('J1','U3'),('U3','U1'),('LED2','U1'),('KEY1','U1'),('U2','U1'),('H2','U1'),('U5','U1'),('Y1','U1'),('C12','U1'),('C10','U1')]:
    print('  %-4s <-> %-4s %.0f mil (%.1f mm)' % (a,b,d2(a,b),d2(a,b)*0.0254))
