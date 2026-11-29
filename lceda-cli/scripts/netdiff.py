import re, sys, json, collections

def parse(path):
    raw = open(path, 'rb').read()
    try:
        txt = raw.decode('utf-8')
    except UnicodeDecodeError:
        txt = raw.decode('utf-16')
    nets = {}
    i = txt.find('\n]\n')
    body = txt[i+3:] if i >= 0 else txt
    for m in re.finditer(r'\n\(\s*\n?([A-Za-z0-9_$/*+-]+)\s*\n(.*?)\n\)', body, re.S):
        name, block = m.group(1), m.group(2)
        pins = []
        for line in block.splitlines():
            mm = re.match(r'^([A-Za-z]+\d+)-(\d+)\s', line.strip())
            if mm:
                pins.append(mm.group(1) + '.' + mm.group(2))
        if pins:
            nets.setdefault(name, set()).update(pins)
    return nets

a = parse(sys.argv[1])
b = parse(sys.argv[2])
ka, kb = set(a), set(b)
print('nets A=%d B=%d' % (len(ka), len(kb)))
print('only in A:', sorted(ka - kb))
print('only in B:', sorted(kb - ka))
bad = 0
for n in sorted(ka & kb):
    if a[n] != b[n]:
        bad += 1
        print('DIFF', n, 'A-B', sorted(a[n]-b[n]), 'B-A', sorted(b[n]-a[n]))
print('diff nets:', bad)
pinmapA = {}
for n, ps in a.items():
    for p in ps:
        pinmapA.setdefault(p, set()).add(n)
pinmapB = {}
for n, ps in b.items():
    for p in ps:
        pinmapB.setdefault(p, set()).add(n)
onlyp = set(pinmapA) - set(pinmapB)
print('pins A only:', sorted(onlyp)[:20], 'count', len(onlyp))
print('pins B only:', sorted(set(pinmapB)-set(pinmapA))[:20], 'count', len(set(pinmapB)-set(pinmapA)))
multi = {p: sorted(v) for p, v in pinmapB.items() if len(v) > 1}
print('pins on >1 net (B):', multi)
