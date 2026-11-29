await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1000));
const before = (await eda.sch_PrimitiveWire.getAll()).length;
const w1 = await eda.sch_PrimitiveWire.create([100, 60, 200, 60]);
const w2 = await eda.sch_PrimitiveWire.create([100, 40, 200, 40]);
let rIds = 'n/a', rObjs = 'n/a';
try { rIds = await eda.sch_PrimitiveWire.delete([w1.getState_PrimitiveId(), w2.getState_PrimitiveId()]); }
catch (e) { rIds = 'ERR ' + String(e && e.message ? e.message : e); }
const w3 = await eda.sch_PrimitiveWire.create([100, 20, 200, 20]);
const w4 = await eda.sch_PrimitiveWire.create([100, 10, 200, 10]);
try { rObjs = await eda.sch_PrimitiveWire.delete([w3, w4]); }
catch (e) { rObjs = 'ERR ' + String(e && e.message ? e.message : e); }
const after = (await eda.sch_PrimitiveWire.getAll()).length;
return { before, rIds, rObjs, after };
