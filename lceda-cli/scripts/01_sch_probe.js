const pageUuid = '104cd0a593dba7b7';
await eda.dmt_EditorControl.openDocument(pageUuid);
await new Promise((r) => setTimeout(r, 2500));
const comps = await eda.sch_PrimitiveComponent.getAll();
const list = comps.map((c) => ({
  id: c.getState_PrimitiveId && c.getState_PrimitiveId(),
  designator: c.getState_Designator && c.getState_Designator(),
  name: c.getState_Name && c.getState_Name(),
  device: c.getState_DeviceName && c.getState_DeviceName()
}));
let wires = 0;
try {
  wires = (await eda.sch_PrimitiveWire.getAllPrimitiveId()).length;
} catch (e) {
  wires = 'err:' + (e && e.message);
}
return { pageUuid, componentCount: list.length, components: list.slice(0, 60), wireCount: wires };
