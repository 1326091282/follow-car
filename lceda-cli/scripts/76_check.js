const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const comps = await eda.sch_PrimitiveComponent.getAll();
out.odd = [];
for (const c of comps) {
  const n = c.getState_Name();
  const d = c.getState_Designator();
  if (n === '3V3' || n === 'GND') {
    const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
    if (pins.length !== 1) out.odd.push({ id: c.getState_PrimitiveId(), des: d, name: n, lcsc: c.getState_SupplierId(), fp: c.getState_Footprint(), npins: pins.length, pins: pins.map((p) => p.pinNumber + '@' + p.x + ',' + p.y), bom: c.getState_AddIntoBom() });
  }
}
const d = await eda.sch_Drc.check(true, false, true);
out.drcType = Array.isArray(d) ? 'array' : typeof d;
const j = JSON.parse(JSON.stringify(d));
out.drc = Array.isArray(j) ? j.map((g) => ({ name: g.name, n: (g.list || []).length })) : Object.keys(j);
out.drcRaw = Array.isArray(j) ? j.map((g) => ({ name: g.name, sub: (g.list || []).map((s) => s.name + ':' + ((s.list || []).length)) })) : j;
return out;
