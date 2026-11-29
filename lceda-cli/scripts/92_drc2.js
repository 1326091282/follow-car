const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(3000);
const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
const summ = [];
for (const g of arr) {
  const items = [];
  for (const sub of (g.list || [])) {
    if (sub.list) for (const e of sub.list) items.push({ sub: sub.name, obj: e.obj1 && e.obj1.suffix, obj2: e.obj2 && e.obj2.suffix, net: e.net, type: e.errorType, rule: e.ruleName, str: e.explanation && e.explanation.str });
    else items.push({ sub: sub.name, type: sub.errorType });
  }
  summ.push({ name: g.name, count: (g.list || []).length, items: items.slice(0, 12) });
}
return summ;
