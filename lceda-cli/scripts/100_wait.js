const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { polls: [] };
for (let i = 0; i < 40; i++) {
  const s = await eda.pcb_Document.getAutoJobStatus('autoroute-5');
  out.polls.push(s.state + ':' + s.progress);
  if (s && ['completed', 'failed', 'cancelled', 'canceled'].includes(s.state)) break;
  await sleep(5000);
}
await sleep(2000);
await eda.pcb_Document.save();
await sleep(2000);
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
return out;
