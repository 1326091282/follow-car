const r = {};
try {
  const w = await eda.sch_PrimitiveWire.create([40, 40, 100, 40]);
  r.id = w ? w.getState_PrimitiveId() : 'null';
  r.net = w ? w.getState_Net() : null;
  r.del = await eda.sch_PrimitiveWire.delete(r.id);
} catch (e) { r.err = String(e && e.message ? e.message : e); }
return r;
