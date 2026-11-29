import json
v = json.load(open('evidence/74.json', encoding='utf-8'))['value']
want = {'U1','U2','CN1','LED2','U4','OLED1','H2','J1','D1','Y1','U3','NREST','R1','R2','R4','R5'}
for c in v['comps']:
    if c.get('des') in want and c['pins']:
        print(c['des'], c['name'], c['lcsc'], (c['fp'] or {}).get('name'), f"({c['x']},{c['y']}) rot={c['rot']}")
        print('   ', '; '.join(c['pins']))
