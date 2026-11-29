const out = {};
const sig = (n) => { try { return String(eda.pcb_Document[n]).slice(0, 600); } catch (e) { return 'ERR ' + e; } };
for (const n of ['autoRouting', 'startAutoRouting', 'getAutoJobStatus', 'getAutoJobLog', 'importChanges', 'autoLayout', 'startAutoLayout', 'fanout', 'getAutoRoutingUserConfig', 'clearRouting', 'importAutoRouteJsonFile', 'importAutoLayoutJsonFile']) out[n] = sig(n);
try { out.cfg = await eda.pcb_Document.getAutoRoutingUserConfig(); } catch (e) { out.cfg = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
