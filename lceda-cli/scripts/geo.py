import json, math, collections, sys
d = json.load(open('evidence/124_pcb.json', encoding='utf-8-sig'))
v = d['value']
comps = v['comps']; pads = v['pads']
byid = {c['id']: c for c in comps}
def comp_of_pad(padid):
    s = padid.split('@')[0] if '@' in padid else padid
    return s
# map pads to comps by nearest comp? use pad id prefix
padByComp = collections.defaultdict(list)
for p in pads:
    pre = p['id'].split('@')[0] if '@' in p['id'] else p['id'].split('_')[0]
    padByComp[pre].append(p)
print('comps', len(comps), 'pads', len(pads))
print('pad id sample', pads[0]['id'], pads[1]['id'])
for c in sorted(comps, key=lambda c: c['des']):
    print('%-5s x=%8.1f y=%8.1f rot=%5s layer=%s fp=%s' % (c['des'], c['x'], c['y'], c['rot'], c['layer'], c['fp']['name']))
