await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1500));
const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const id = c.getState_PrimitiveId ? c.getState_PrimitiveId() : c.primitiveId;
  const des = c.getState_Designator ? c.getState_Designator() : '';
  let pins = [];
  try { pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id); } catch (e) {}
  out.push({ des, id, x: c.getState_X ? c.getState_X() : null, y: c.getState_Y ? c.getState_Y() : null,
    rot: c.getState_Rotation ? c.getState_Rotation() : null,
    pins: pins.map((p) => [p.pinNumber, (p.getState_PinName ? p.getState_PinName() : ''), p.x, p.y]) });
}
return out;
