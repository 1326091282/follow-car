const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r = {};
try { r.tab = await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7'); } catch (e) { r.tab = 'ERR ' + e.message; }
await sleep(4000);
try { r.wires = (await eda.sch_PrimitiveWire.getAll()).length; } catch (e) { r.wires = 'ERR ' + e.message; }
try { r.comps = (await eda.sch_PrimitiveComponent.getAll()).length; } catch (e) { r.comps = 'ERR ' + e.message; }
return r;
