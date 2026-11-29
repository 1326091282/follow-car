const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { comps: [], nets: {}, wires: 0, labels: [] };
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(2000);
const comps = await eda.sch_PrimitiveComponent.getAll();
const wires = await eda.sch_PrimitiveWire.getAll();
out.wires = wires.length;
for (const c of comps) {
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out.comps.push({
    id,
    des: c.getState_Designator(),
    name: c.getState_Name(),
    lcsc: c.getState_SupplierId(),
    fp: c.getState_Footprint(),
    x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(),
    npins: pins.length,
    pins: pins.length > 1 ? pins.map((p) => p.pinNumber + ':' + (p.getState_PinName ? p.getState_PinName() : '') + '@' + p.x + ',' + p.y) : null,
  });
}
for (const w of wires) {
  const n = w.getState_Net();
  (out.nets[n] = out.nets[n] || []).push(w.getState_Line());
}
try {
  const attrs = await eda.sch_PrimitiveAttribute.getAll();
  out.attrCount = attrs.length;
  for (const a of attrs) {
    const k = a.getState_Key ? a.getState_Key() : null;
    if (k === 'Name') out.labels.push({ v: a.getState_Value ? a.getState_Value() : null, x: a.getState_X && a.getState_X(), y: a.getState_Y && a.getState_Y() });
  }
} catch (e) { out.attrErr = String(e && e.message ? e.message : e); }
return out;
