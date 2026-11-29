await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1200));
const flag = await eda.sch_PrimitiveComponent.createNetFlag('Power', 'TEST3V3', 60, 780, 0);
const fid = flag.getState_PrimitiveId();
const fpins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(fid);
const w = await eda.sch_PrimitiveWire.create([[120, 780, 200, 780]]);
const wid = w.getState_PrimitiveId ? w.getState_PrimitiveId() : null;
const label = await eda.sch_PrimitiveAttribute.createNetLabel(200, 780, 'TESTNET');
const lid = label && label.getState_PrimitiveId ? label.getState_PrimitiveId() : null;
const wtxt = await eda.sch_PrimitiveWire.get(wid);
const keys = Object.keys(Object.getPrototypeOf(wtxt) || {});
const methods = [];
let o = wtxt;
while (o) { methods.push(...Object.getOwnPropertyNames(o).filter((k) => k.startsWith('getState_'))); o = Object.getPrototypeOf(o); }
return {
  flagPins: fpins.map((p) => [p.pinNumber, p.x, p.y]),
  wid, lid,
  wireMethods: Array.from(new Set(methods)).slice(0, 40),
  wireNet: wtxt.getState_Net ? wtxt.getState_Net() : 'n/a'
};
