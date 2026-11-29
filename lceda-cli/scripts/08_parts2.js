const ids = ['C1525','C15850','C25744','C11702','C25741','C1555','C2286','C157341',
 'C2480','C2316','C492403','C1779','C52923','C221909','C82942','C9900004348','C9900000097'];
const out = [];
for (const id of ids) {
  try {
    const r = await eda.lib_Device.searchByProperties({ supplierId: id });
    if (!r || !r.length) { out.push({ id, miss: true }); continue; }
    const d = r[0];
    out.push({ id, name: d.name, uuid: d.uuid, lcsc: (d.otherProperty||{})['Supplier Part'],
      fp: d.footprint && d.footprint.name, op: (d.otherProperty||{})['Supplier Footprint'],
      desc: (d.description||'').slice(0,45) });
  } catch (e) { out.push({ id, error: String(e && e.message ? e.message : e) }); }
}
return out;
