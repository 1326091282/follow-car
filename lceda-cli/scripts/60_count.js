const comps = await eda.sch_PrimitiveComponent.getAll();
const rows = [];
for (const c of comps) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const nm = c.getState_Name ? c.getState_Name() : '';
  rows.push((des || '(no-des)') + '|' + nm + '|' + c.getState_X() + ',' + c.getState_Y());
}
return { n: comps.length, rows: rows.filter((r) => !/^\(no-des\)\|(3V3|GND)\|/.test(r)) };
