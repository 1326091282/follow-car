import re, sys, json
txt = open(sys.argv[1], encoding='utf-8', errors='replace').read()
# part definitions: name, footprint
parts = {}
m = re.search(r'\[\s*\n(.*?)\n\]\n', txt, re.S)
head = txt[:txt.find('\n]\n')] if '\n]\n' in txt else ''
for line in head.splitlines():
    mm = re.match(r'^([A-Za-z]+\d+)\s+(\S+)', line.strip())
    if mm:
        parts[mm.group(1)] = mm.group(2)
nets = {}
body = txt[txt.find('\n]\n') + 3:]
for blk in re.finditer(r'\n\(\s*\n?\s*([^\n\)]+?)\s*\n(.*?)\n\)', body, re.S):
    name = blk.group(1).strip()
    pins = []
    for line in blk.group(2).splitlines():
        mm = re.match(r'^\s*([A-Za-z]+\d+)-(\d+)\s', line)
        if mm:
            pins.append((mm.group(1), mm.group(2)))
    if pins:
        nets.setdefault(name, []).extend(pins)
print('parts:', len(parts), 'nets:', len(nets))
for n in sorted(nets):
    ps = sorted(set(nets[n]), key=lambda x: (x[0], int(x[1])))
    print(f"{n:<12} {len(ps):>3}  " + ' '.join(f"{a}.{b}" for a, b in ps))
print('--- footprints ---')
for p in sorted(parts):
    print(p, parts[p])
