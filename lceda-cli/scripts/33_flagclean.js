const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const ends = new Set();
for (const w of await eda.sch_PrimitiveWire.getAll()) {
  const l = w.getState_Line();
  ends.add(l[0] + ',' + l[1]); ends.add(l[2] + ',' + l[3]);
}
const stale = [];
const keep = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  if (pins.length !== 1) continue;
  const k = pins[0].x + ',' + pins[0].y;
  const nm = c.getState_Name ? c.getState_Name() : null;
  if (ends.has(k)) keep.push([nm, k]); else stale.push({ id, nm, k });
}
if (stale.length) await eda.sch_PrimitiveComponent.delete(stale.map((s) => s.id));
return { staleDeleted: stale.length, stale, kept: keep.length, flags3v3: keep.filter((x) => x[0] === '3V3').length, flagsGnd: keep.filter((x) => x[0] === 'GND').length };
