import re,sys
txt=open(sys.argv[1],encoding='utf-8',errors='replace').read().replace('\r','')
body=txt[txt.rindex(']')+1:]
blocks=re.findall(r'\(\s*\n(.*?)\n\)', body, re.S)
nets={}
for b in blocks:
    lines=[l for l in b.split('\n') if l.strip()]
    if not lines: continue
    name=lines[0].strip()
    pins=[l.split()[0] for l in lines[1:] if re.match(r'^[A-Z]+\d+-\d+',l.strip())]
    nets.setdefault(name,[]).extend(pins)
print("total nets:",len(nets))
for n in sorted(nets):
    print(f"{n:12s} {len(nets[n]):3d} {' '.join(sorted(nets[n]))}")
