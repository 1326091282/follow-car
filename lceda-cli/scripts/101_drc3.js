const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(3000);
const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
const out = [];
let total = 0;
for (const g of arr) for (const sub of (g.list || [])) {
  const n = (sub.list || []).length; total += n;
  out.push({ group: g.name, sub: sub.name, n, sample: (sub.list || []).slice(0, 4).map((e) => [e.obj1 && e.obj1.suffix, e.obj2 && e.obj2.suffix, e.net, e.pos && Math.round(e.pos.x * 10) / 10, e.pos && Math.round(e.pos.y * 10) / 10]) });
}
return { total, out };
