import json, math, collections
d = json.load(open('evidence/124_pcb.json', encoding='utf-8-sig'))['value']
comps, pads = d['comps'], d['pads']
X0, X1, Y0, Y1 = 0.0, 1550.0, -2602.4, 0.0   # board bbox (mil)

padByComp = collections.defaultdict(list)
for p in pads:
    pid = p['id']
    hit = None
    for c in comps:
        if pid.startswith(c['id']):
            hit = c['des']; break
    padByComp[hit or '?'].append(p)

print('=== comps without pad match:', [p for p in padByComp if p == '?'])
def bbox(ps):
    xs=[p['x'] for p in ps]; ys=[p['y'] for p in ps]
    return min(xs),max(xs),min(ys),max(ys)

print('\n%-6s %8s %8s %5s %-6s %s' % ('des','x','y','rot','layer','pads bbox / edge gaps (mil)'))
rows=[]
for c in sorted(comps, key=lambda c: c['des']):
    ps = padByComp[c['des']]
    if not ps: continue
    x0,x1,y0,y1 = bbox(ps)
    gl = x0-X0; gr = X1-x1; gt = Y1-y1; gb = y0-Y0
    rows.append((c['des'],c,x0,x1,y0,y1,gl,gr,gt,gb))
    flag = ' OUTSIDE' if (gl<0 or gr<0 or gt<0 or gb<0) else ''
    print('%-6s %8.1f %8.1f %5s %-6s x[%6.1f,%6.1f] y[%7.1f,%7.1f] L%5.1f R%5.1f T%5.1f B%5.1f%s' % (
        c['des'],c['x'],c['y'],c['rot'],c['layer'],x0,x1,y0,y1,gl,gr,gt,gb,flag))

# net -> pads
netpads = collections.defaultdict(list)
for p in pads:
    netpads[p['net'] or '(none)'].append(p)
print('\n=== nets with pad coords')
for n in sorted(netpads):
    ps = netpads[n]
    print('%-14s %2d pads: %s' % (n, len(ps), ', '.join('%s.%s(%.0f,%.0f)' % ('', p['num'], p['x'], p['y']) for p in ps[:6])))
