const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
try { out.import = await eda.pcb_Document.importChanges(undefined, true); } catch (e) { out.import = 'ERR ' + String(e && e.message ? e.message : e); }
await sleep(2500);
out.comps = (await eda.pcb_PrimitiveComponent.getAll()).length;
try { out.start = await eda.pcb_Document.startAutoRouting({ layers: [1, 2], RoutingNets: ['3V3'], existingPrimitiveMode: 'remove' }); } catch (e) { out.start = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
