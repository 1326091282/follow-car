const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { polls: [] };
for (let i = 0; i < 40; i++) {
  const s = await eda.pcb_Document.getAutoJobStatus('autoroute-2');
  out.polls.push(s);
  if (s && ['completed', 'failed', 'cancelled', 'canceled'].includes(s.state)) break;
  await sleep(3000);
}
try { out.lineCount = (await eda.pcb_PrimitiveLine.getAll()).length; } catch (e) { out.lineCount = 'ERR'; }
try { out.viaCount = (await eda.pcb_PrimitiveVia.getAll()).length; } catch (e) { out.viaCount = 'ERR'; }
try { out.log = (await eda.pcb_Document.getAutoJobLog('autoroute-2')); } catch (e) { out.log = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
