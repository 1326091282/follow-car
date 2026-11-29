await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1000));
const attrs = await eda.sch_PrimitiveAttribute.getAll();
const info = attrs.map((a) => ({
  id: a.getState_PrimitiveId ? a.getState_PrimitiveId() : null,
  type: a.getState_PrimitiveType ? a.getState_PrimitiveType() : null,
  text: a.getState_Text ? a.getState_Text() : null,
  x: a.getState_X ? a.getState_X() : null,
  y: a.getState_Y ? a.getState_Y() : null
}));
const del = [];
for (const a of info) {
  if (a.text === 'TESTNET' && a.id) { await eda.sch_PrimitiveAttribute.delete(a.id); del.push(a.id); }
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  const wid = w.getState_PrimitiveId();
  const n = w.getState_Net ? w.getState_Net() : null;
  if (n === 'TESTNET' || wid === '9928568252251c6d') { await eda.sch_PrimitiveWire.delete(wid); del.push(wid); }
}
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const c of comps) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const net = c.getState_Net ? c.getState_Net() : '';
  if (net === 'TEST3V3' || des === '') {
    const cid = c.getState_PrimitiveId();
    if (cid === '3a545fe677adf419' ) continue;
  }
  if (net === 'TEST3V3') { await eda.sch_PrimitiveComponent.delete(c.getState_PrimitiveId()); del.push('flag:' + c.getState_PrimitiveId()); }
}
return { attrCount: attrs.length, deleted: del, sample: info.slice(0, 30) };
