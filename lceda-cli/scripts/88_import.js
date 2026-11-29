const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
try { out.r1 = await eda.pcb_Document.importChanges(); } catch (e) { out.r1 = 'ERR ' + String(e && e.message ? e.message : e); }
await sleep(3000);
try { out.comps = (await eda.pcb_PrimitiveComponent.getAll()).length; } catch (e) { out.comps = 'ERR'; }
return out;
