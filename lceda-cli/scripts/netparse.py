import re,sys,collections
txt=open(sys.argv[1],encoding='utf-8',errors='replace').read()
blocks=[b for b in txt.split('\r\n[\r\n')]
nets={}
for b in blocks:
    lines=[l for l in b.replace('\r','').split('\n') if l.strip()]
    if lines and lines[0]=='NET':
        name=lines[1]
        pins=[l for l in lines[2:] if re.match(r'^[A-Z]+\d+-',l)]
        nets[name]=pins
print(f"nets={len(nets)}")
for n in sorted(nets, key=lambda k:(k!='GND',k!='3V3',k)):
    print(f"{n:12s} {len(nets[n]):3d}  {' '.join(sorted(nets[n]))}")
