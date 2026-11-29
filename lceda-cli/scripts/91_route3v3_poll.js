const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { polls: [] };
for (let i = 0; i < 25; i++) {
  const s = await eda.pcb_Document.getAutoJobStatus('autoroute-3');
  out.polls.push(s.state + ':' + s.progress);
  if (s && ['completed', 'failed', 'cancelled', 'canceled'].includes(s.state)) break;
  await sleep(3000);
}
await eda.pcb_Document.save();
await sleep(1500);
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
return out;
