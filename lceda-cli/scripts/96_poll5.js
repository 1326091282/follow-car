const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { polls: [] };
for (let i = 0; i < 30; i++) {
  const s = await eda.pcb_Document.getAutoJobStatus('autoroute-4');
  out.polls.push(s.state + ':' + s.progress);
  if (s && ['completed', 'failed', 'cancelled', 'canceled'].includes(s.state)) break;
  await sleep(4000);
}
await sleep(2000);
await eda.pcb_Document.save();
await sleep(3000);
const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
out.drc = arr.map((g) => ({ name: g.name, count: (g.list || []).length, sub: (g.list || []).map((s) => s.name) }));
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
return out;
