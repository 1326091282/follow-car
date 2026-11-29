const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2000);
const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
const out = [];
for (const g of arr) for (const sub of (g.list || [])) for (const e of (sub.list || [])) {
  out.push({ rule: e.ruleName, type: e.errorType, sub: sub.name,
    o1: e.obj1 && { suffix: e.obj1.suffix, type: e.obj1.type, net: e.obj1.net, layer: e.obj1.layer },
    o2: e.obj2 && { suffix: e.obj2.suffix, type: e.obj2.type, net: e.obj2.net, layer: e.obj2.layer },
    net: e.net, pos: e.pos, str: e.explanation && e.explanation.str });
}
return out;
