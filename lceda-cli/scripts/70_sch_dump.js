const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { comps: [], nets: {}, wires: 0, flags: 0 };
const info = await eda.dmt_Project.getCurrentProjectInfo();
out.project = { uuid: info.uuid, name: info.name, friendlyName: info.friendlyName };
const sched = (info.schematics || []).map((s) => ({ uuid: s.uuid, name: s.name, pages: (s.pages || []).map((p) => ({ uuid: p.uuid, name: p.name })) }));
out.schematics = sched;
const pageUuid = sched[0].pages[0].uuid;
out.pageUuid = pageUuid;
const tab = await eda.dmt_EditorControl.openDocument(pageUuid);
await sleep(2500);
const comps = await eda.sch_PrimitiveComponent.getAll();
const wires = await eda.sch_PrimitiveWire.getAll();
out.wires = wires.length;
for (const c of comps) {
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  const rec = {
    id: c.getState_PrimitiveId(),
    designator: c.getState_Designator(),
    name: c.getState_Name(),
    device: c.getState_DeviceName(),
    x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(),
    pins: pins.length,
    pinList: pins.map((p) => ({ n: p.pinNumber, x: p.x, y: p.y, name: p.getState_PinName ? p.getState_PinName() : null })),
  };
  out.comps.push(rec);
  if (pins.length === 1) out.flags++;
}
for (const w of wires) {
  const n = w.getState_Net();
  const line = w.getState_Line ? w.getState_Line() : null;
  out.nets[n] = out.nets[n] || [];
  out.nets[n].push(line);
}
return out;
