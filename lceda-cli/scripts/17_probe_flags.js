await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1200));
const comps = await eda.sch_PrimitiveComponent.getAll();
const flagLike = [];
for (const c of comps) {
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  if (pins.length !== 1) continue;
  const name = c.getState_Name ? c.getState_Name() : null;
  const dev = c.getState_DeviceName ? c.getState_DeviceName() : null;
  const sym = c.getState_SymbolName ? c.getState_SymbolName() : null;
  flagLike.push({ id: c.getState_PrimitiveId(), des: c.getState_Designator && c.getState_Designator(),
    net: c.getState_Net && c.getState_Net(), name, dev, sym, type: c.getState_PrimitiveType && c.getState_PrimitiveType() });
}
const attrs = await eda.sch_PrimitiveAttribute.getAll();
const near = [];
for (const a of attrs) {
  const x = a.getState_X && a.getState_X(); const y = a.getState_Y && a.getState_Y();
  if (x === null || y === null) continue;
  if (Math.abs(x - 770) <= 25 && Math.abs(y - 615) <= 25) {
    const row = { id: a.getState_PrimitiveId(), x, y };
    for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(a) || {}).filter((n) => n.startsWith('getState_'))) {
      try { row[k] = a[k](); } catch (e) {}
    }
    near.push(row);
  }
}
return { flagCount: flagLike.length, samples: flagLike.slice(0, 4), attrNear: near.slice(0, 5) };
