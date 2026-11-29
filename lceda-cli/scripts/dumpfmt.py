import json,sys
d=json.load(open(sys.argv[1],encoding='utf-8'))
for c in d['value']:
    if not c['pins'] and not c.get('des'): continue
    print(f"== {c.get('des')} id={c['id']} pos=({c['x']},{c['y']}) rot={c.get('rot')}")
    print("   " + "  ".join(f"{n}:{nm}@{x},{y}" for n,nm,x,y in c['pins']))
