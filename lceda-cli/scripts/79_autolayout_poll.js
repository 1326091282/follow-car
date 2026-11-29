const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { polls: [] };
for (let i = 0; i < 20; i++) {
  const s = await eda.pcb_Document.getAutoJobStatus('autoroute-1');
  out.polls.push(s);
  if (s && (s.state === 'finished' || s.state === 'completed' || s.state === 'failed' || s.state === 'cancelled' || s.state === 'canceled')) break;
  await sleep(3000);
}
try { out.comps = (await eda.pcb_PrimitiveComponent.getAll()).map((c) => ({ des: c.getState_Designator(), x: Math.round(c.getState_X() * 10) / 10, y: Math.round(c.getState_Y() * 10) / 10, rot: Math.round(c.getState_Rotation()) })); } catch (e) { out.comps = 'ERR'; }
return out;
