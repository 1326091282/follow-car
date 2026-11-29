await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 800));
const wires = await eda.sch_PrimitiveWire.getAll();
const comps = await eda.sch_PrimitiveComponent.getAll();
let onePin = 0;
for (const c of comps) {
  const p = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  if (p.length === 1) onePin++;
}
return { wires: wires.length, comps: comps.length, onePin };
