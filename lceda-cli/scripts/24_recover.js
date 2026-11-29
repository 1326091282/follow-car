const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r = {};
try { await eda.sch_Document.save(); r.save = 'ok'; } catch (e) { r.save = 'ERR ' + e.message; }
try { const tab = await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7'); r.tab = tab && tab.tabId ? tab.tabId : String(tab); } catch (e) { r.tab = 'ERR ' + e.message; }
await sleep(3000);
try { const w = await eda.sch_PrimitiveWire.create([60, 60, 120, 60]); r.createTest = w ? w.getState_PrimitiveId() : 'null'; } catch (e) { r.createTest = 'ERR ' + e.message; }
r.wires = (await eda.sch_PrimitiveWire.getAll()).length;
return r;
