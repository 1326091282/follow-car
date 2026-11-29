import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
v = d['value']
comps = [c for c in v['comps'] if c['npins'] > 1]
flags = [c for c in v['comps'] if c['npins'] == 1]
print('wires', v['wires'], 'comps', len(comps), 'flags', len(flags), 'labels', len(v.get('labels') or []), 'attrCount', v.get('attrCount'))
print('--- components ---')
for c in sorted(comps, key=lambda x: (x['des'] or '')):
    print(f"{c['des']:<6} {c['name'][:22]:<22} lcsc={c['lcsc']:<12} fp={(c['fp'] or {}).get('name','')[:34]:<34} ({c['x']},{c['y']}) rot={c['rot']} pins={c['npins']}")
print('--- nets ---')
nets = v['nets']
for n in sorted(nets):
    print(f"{n}: {len(nets[n])} segs")
print('--- flags by net ---')
from collections import Counter
print(Counter(f['name'] for f in flags))
