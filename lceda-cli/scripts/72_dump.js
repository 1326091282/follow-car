const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { comps: [], netlines: {}, wires: 0, onePinComps: [] };
const tab = await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
out.tab = tab;
await sleep(2500);
const comps = await eda.sch_PrimitiveComponent.getAll();
const wires = await eda.sch_PrimitiveWire.getAll();
out.wires = wires.length;
for (const c of comps) {
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  const rec = {
    id,
    des: c.getState_Designator(),
    name: c.getState_Name(),
    dev: c.getState_DeviceName(),
    x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(),
  };
  out.comps.push(rec);
  if (pins.length === 1) out.onePinComps.push({ des: rec.des, name: rec.name, x: rec.x, y: rec.y });
}
for (const w of wires) {
  const n = w.getState_Net();
  (out.netlines[n] = out.netlines[n] || []).push(w.getState_Line());
}
return out;
