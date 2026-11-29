await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 800));
const attrs = await eda.sch_PrimitiveAttribute.getAll();
const hits = [];
for (const a of attrs) {
  const x = a.getState_X ? a.getState_X() : null;
  const y = a.getState_Y ? a.getState_Y() : null;
  if (x === null || y === null) continue;
  if (x >= 150 && x <= 260 && y >= 740 && y <= 820) {
    const id = a.getState_PrimitiveId();
    const row = { id, x, y };
    for (const k of ['getState_Net','getState_Text','getState_NetLabel','getState_AttributeType','getState_Key','getState_Value']) {
      try { if (typeof a[k] === 'function') row[k] = a[k](); } catch (e) {}
    }
    hits.push(row);
  }
}
for (const h of hits) { try { await eda.sch_PrimitiveAttribute.delete(h.id); } catch (e) {} }
return { hits };
