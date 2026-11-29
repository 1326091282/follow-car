const ids = [
  'C1525','C15850','C25744','C11702','C25741','C1555','C2286','C157341',
  'C2480','C2316','C492403','C1779','C52923','C221909','C82942','C8734','C42419011',
  'C9900004348'
];
const out = [];
for (const id of ids) {
  try {
    const d = await eda.lib_Device.getByLcscIds([id]);
    const one = Array.isArray(d) ? d[0] : d;
    if (!one) { out.push({ id, miss: true }); continue; }
    out.push({
      id,
      name: one.name,
      uuid: one.uuid,
      lcsc: one.supplierId,
      fp: one.footprintName || one.footprint || null,
      desc: (one.description || '').slice(0, 70)
    });
  } catch (e) {
    out.push({ id, error: String(e && e.message ? e.message : e) });
  }
}
return out;
