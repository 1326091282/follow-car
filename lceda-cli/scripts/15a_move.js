await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1200));
const moves = [
  ['d01cb2454beb5925', 700, 250], ['145e5c3b452283b5', 780, 250], ['a06e27e5dbb61314', 860, 250],
  ['595254b568e8cb73', 940, 250], ['5ee801fbe713b152', 1020, 250], ['f911ae19a4e99cdc', 1100, 250],
  ['b107d4c0f977acc2', 620, 620], ['45850414b176e468', 620, 540], ['1173dcbbc6b1da14', 620, 450]
];
for (const [id, x, y] of moves) await eda.sch_PrimitiveComponent.modify(id, { x, y });
await new Promise((r) => setTimeout(r, 1000));
const out = [];
for (const [id, x, y] of moves) {
  const c = await eda.sch_PrimitiveComponent.get(id);
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out.push({ des: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), pins: pins.map((p) => [String(p.pinNumber), p.x, p.y]) });
}
return out;
