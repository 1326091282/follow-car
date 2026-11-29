const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const comps = await eda.sch_PrimitiveComponent.getAll();
const real = [];
for (const c of comps) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (/^[A-Z]+\d+$/.test(des)) real.push(des);
}
out.designators = real.sort();
out.compCount = real.length;
out.wires = (await eda.sch_PrimitiveWire.getAll()).length;
out.info = null;
try {
  const i = await eda.dmt_Project.getCurrentProjectInfo();
  out.info = { friendlyName: i.friendlyName, name: i.name, uuid: i.uuid };
} catch (e) { out.info = 'ERR ' + e.message; }
await eda.sch_Document.save();
out.saved = true;
return out;
